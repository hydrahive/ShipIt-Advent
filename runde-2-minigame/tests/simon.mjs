// Unter der Browser-Sperre mit gebautem dist/ ausführen. Optional: --gpu <Bildordner>.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { launch, preview } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';

const gpu = process.argv[2] === '--gpu';
const out = process.argv[3];
if (gpu) { assert(out, 'Bildordner fehlt'); mkdirSync(out, { recursive: true }); }
const desktop = { width: 1280, height: 720 };
const phone = { width: 390, height: 844 };
const smallPhone = { width: 360, height: 640 };
const pad = (page, index) => page.locator(`.km-pad[data-candle="${index}"]`);
const stage = (page, phase) => page.locator(`.km[data-phase="${phase}"]`).waitFor();
const status = (page) => page.locator('.km-status').textContent();
const score = (page) => page.locator('.km-score').textContent();
const best = (page) => page.locator('.km-best').textContent();
const sequence = (page) => page.evaluate(() => window.__R2_DEBUG__.sequence());
const close = async page => {
  await page.getByRole('button', { name: 'Schließen' }).tap();
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room');
  assert.equal(await page.evaluate(() => typeof window.__R2_DEBUG__), 'undefined');
};

async function load(page, url, quality) {
  await page.goto(`${url}?q=${quality}`);
  await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
}

async function open(page, touch) {
  const xy = await page.evaluate(() => {
    const { world, ctx } = window.__R2__;
    const p = world.presents.find(present => present.id === 'simon').topCenter().project(ctx.camera);
    return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
  });
  if (touch) await page.touchscreen.tap(xy.x, xy.y);
  else await page.mouse.click(xy.x, xy.y);
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game');
  assert.equal(await page.getByRole('heading', { name: 'Kerzen-Melodie' }).count(), 1);
  return xy;
}

async function checkLayout(page) {
  const layout = await page.locator('.km').evaluate(root => {
    const within = (inner, outer) => inner.left >= outer.left - 1 && inner.top >= outer.top - 1
      && inner.right <= outer.right + 1 && inner.bottom <= outer.bottom + 1;
    const panel = root.closest('.r2-panel').getBoundingClientRect();
    const game = root.getBoundingClientRect();
    const viewport = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    const controls = [...root.querySelectorAll('button:not([hidden]), .km-tray, .km-board, .km-controls, .km-status')];
    const buttons = controls.filter(el => el.tagName === 'BUTTON').map(el => el.getBoundingClientRect());
    const content = controls.every(el => within(el.getBoundingClientRect(), game)
      && el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1);
    return { viewport: `${innerWidth}×${innerHeight}`, panel: [panel.width, panel.height],
      minButton: Math.floor(Math.min(...buttons.flatMap(({ width, height }) => [width, height]))),
      fits: within(panel, viewport) && within(game, panel) && content
        && document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth };
  });
  assert(layout.fits && layout.minButton >= 44, JSON.stringify(layout));
  return layout;
}

async function watchFlashes(page) {
  await page.evaluate(() => {
    const { ctx, world } = window.__R2__;
    const spy = window.__simonSpy = { flashes: [], wins: [], tones: [] };
    world.candles.slice(0, 4).forEach((candle, index) => {
      const flash = candle.flash.bind(candle);
      candle.flash = ms => {
        spy.flashes.push([index, ms, Number(document.querySelector('.km-lit')?.dataset.candle)]);
        flash(ms);
      };
    });
    ctx.events.on('game:win', ({ id, result }) => { if (id === 'simon') spy.wins.push(result); });
    const sfx = ctx.audio.sfx.bind(ctx.audio);
    ctx.audio.sfx = (name, opts) => {
      if (['chime', 'bell', 'pop'].includes(name)) spy.tones.push([name, opts?.pitch ?? null]);
      sfx(name, opts);
    };
  });
}

const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18254));
let browser;
try {
  browser = await launch({ gpu });
  if (gpu) {
    for (const [name, viewport, touch] of [['desktop', desktop, false], ['handy', phone, true]]) {
      const page = await browser.newPage({ viewport, hasTouch: touch, isMobile: touch });
      const errors = [];
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', e => errors.push(e.message));
      await watchGpuPage(page);
      await load(page, srv.url, touch ? 'low' : 'medium');
      const gpuEvents = await waitForGpuPage(page);
      const renderer = await page.evaluate(() => {
        const gl = window.__SHIPIT_TUNE__.renderer.getContext();
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        return ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      });
      assert(renderer && !/swiftshader|llvmpipe/i.test(renderer), `Keine Hardware-GPU: ${renderer}`);
      await open(page, touch);
      await checkLayout(page);
      const start = page.getByRole('button', { name: 'Start', exact: true });
      const cdp = await page.context().newCDPSession(page);
      // Vor dem Tap beobachten; Playwrights Screenshot wartet sonst auf weitere Frames
      // und kann in der kurzen 450-ms-Leuchtphase zu spät aufnehmen.
      await page.evaluate(() => {
        const board = document.querySelector('.km-board');
        window.__simonLit = new Promise((resolve, reject) => {
          const observer = new MutationObserver(() => {
            const lit = board.querySelector('.km-lit');
            if (!lit) return;
            observer.disconnect();
            clearTimeout(deadline);
            requestAnimationFrame(() => resolve(Number(lit.dataset.candle)));
          });
          const deadline = setTimeout(() => { observer.disconnect(); reject(Error('Kein Kerzenimpuls')); }, 8000);
          observer.observe(board, { subtree: true, attributes: true, attributeFilter: ['class'] });
        });
      });
      const [, candle] = await Promise.all([
        touch ? start.tap() : start.click(),
        page.evaluate(() => window.__simonLit),
      ]);
      const path = `${out}/${name}-kerze-leuchtet.png`;
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(path, Buffer.from(data, 'base64'));
      const relevant = errors.filter(e => !gpuEvents.some(event => event.kind === 'restored') || !/VALIDATE_STATUS/.test(e));
      assert.deepEqual(relevant, []);
      console.log(JSON.stringify({ gpu: renderer, viewport, candle, gpuEvents: gpuEvents.map(e => e.kind), path, errors: relevant }));
      await page.close();
    }
  } else {
    const page = await browser.newPage({ viewport: phone, hasTouch: true, isMobile: true });
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(e.message));
    await load(page, srv.url, 'low');
    await watchFlashes(page);
    const xy = await open(page, true);
    await page.getByRole('button', { name: 'Start', exact: true }).tap();
    const expectedFlashes = [];
    const rounds = [];
    for (let length = 1; length <= 4; length++) {
      await stage(page, 'watch');
      const notes = await sequence(page);
      assert.equal(notes.length, length);
      if (length > 1) assert.deepEqual(notes.slice(0, -1), rounds.at(-1));
      rounds.push(notes);
      expectedFlashes.push(...notes.map(index => [index, 450, index]));
      if (length === 1) {
        const locked = pad(page, (notes[0] + 1) % 4);
        assert.equal(await locked.getAttribute('aria-disabled'), 'true');
        const box = await locked.boundingBox();
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        assert.equal(await score(page), '0');
      }
      await stage(page, 'repeat');
      if (length === 4) {
        await pad(page, (notes[0] + 1) % 4).tap();
      } else {
        for (const note of notes) await pad(page, note).tap();
        await stage(page, 'between');
        assert.equal(await score(page), String(length));
      }
    }
    await stage(page, 'ended');
    assert.match(await status(page), /Ergebnis: 3/);
    assert.equal(await best(page), '3');
    const again = page.getByRole('button', { name: 'Nochmal' });
    assert(await again.isVisible());
    assert.equal(await page.evaluate(() => window.__R2_DEBUG__.solve()), false);
    const spy = await page.evaluate(() => window.__simonSpy);
    assert.deepEqual(spy.flashes, expectedFlashes);
    const flashedIndices = [...new Set(spy.flashes.map(([index]) => index))].sort();
    assert.deepEqual(flashedIndices, [0, 1, 2, 3]);
    assert.deepEqual(spy.wins, [{ score: 3 }]);
    const notesHz = [...new Set(spy.tones.filter(([name, pitch]) => name === 'chime' && pitch !== null).map(([, pitch]) => pitch))]
      .sort((a, b) => a - b).map(pitch => Math.round(pitch * 1640));
    assert.deepEqual(notesHz, [1047, 1319, 1568, 2093]);
    assert.equal(spy.tones.filter(([name]) => name === 'bell').length, 3);
    assert(spy.tones.some(([name, pitch]) => name === 'pop' && pitch < 1));
    assert.deepEqual(await page.evaluate(() => window.__R2__.progress.best('simon')), { score: 3 });
    const star = await page.evaluate(() => window.__R2__.world.presents.find(p => p.id === 'simon').root.getObjectByName('stern').visible);
    assert.equal(star, true);

    const layout = [];
    for (const size of [phone, smallPhone, desktop]) {
      await page.setViewportSize(size);
      layout.push(await checkLayout(page));
    }
    await page.setViewportSize(phone);
    await again.tap();
    await stage(page, 'repeat');
    assert.equal(await score(page), '0');
    const restarted = await sequence(page);
    assert.equal(restarted.length, 1);
    await pad(page, (restarted[0] + 1) % 4).tap();
    assert.match(await status(page), /Ergebnis: 0/);
    assert.equal(await best(page), '3');
    assert.deepEqual(await page.evaluate(() => window.__simonSpy.wins), [{ score: 3 }]);

    // Sofort während der nächsten Wiedergabe schließen: kein Ton/Flash aus dem schließenden Panel.
    await again.tap();
    assert.equal(await page.evaluate(() => window.__R2__.ctx.state.current), 'game');
    // In einem Task schließen, damit der Beginn des Vorspiels nicht mit der Eingabe am Schließen-Knopf konkurriert.
    const flashesAtClose = await page.evaluate(() => { window.__R2__.close(); return window.__simonSpy.flashes.length; });
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room');
    assert.equal(await page.evaluate(() => window.__simonSpy.flashes.length), flashesAtClose);
    assert.equal(await page.evaluate(() => typeof window.__R2_DEBUG__), 'undefined');

    await load(page, srv.url, 'low');
    await open(page, true);
    const persisted = await page.evaluate(() => window.__R2__.progress.best('simon'));
    assert.deepEqual(persisted, { score: 3 });
    assert.equal(await best(page), '3');
    assert.equal(await page.evaluate(() => window.__R2_DEBUG__.solve()), true);
    assert.equal(await best(page), '5');
    assert.equal(await page.evaluate(() => window.__R2_DEBUG__.solve()), false);
    await close(page);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ ok: true, touch: '390×844', tap: xy, rounds: rounds.map(r => r.length),
      result: 3, highscore: persisted.score, flashSpy: { indices: flashedIndices, calls: spy.flashes.length, durationMs: 450, synchronized: true },
      chimeHz: notesHz, wins: spy.wins.length, star, nochmal: true, debugScore: 5, layout, errors }));
  }
} finally { await browser?.close(); srv.stop(); }
