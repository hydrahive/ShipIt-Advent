// Nach npm run build unter der Browser-Sperre: node tests/fangen.mjs [--gpu <Bildordner>]
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, preview } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';

const gpu = process.argv[2] === '--gpu';
const out = resolve(process.argv[3] ?? '../_work/qa/fangen');
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const desktop = { viewport: { width: 1280, height: 720 } };
const state = page => page.evaluate(() => window.__R2_DEBUG__.state());
const game = page => page.locator('.catch-field canvas');

async function ready(page, url, quality) {
  await page.goto(`${url}?q=${quality}`);
  await page.waitForFunction(() => window.__R2__?.ctx.state.current === 'room' &&
    window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0, null, { timeout: 10000 });
}
async function open(page, touch) {
  if (touch) {
    const xy = await page.evaluate(() => {
      const { world, ctx } = window.__R2__;
      const p = world.presents.find(p => p.id === 'catch').root.getWorldPosition(ctx.camera.position.clone());
      p.y += .10; p.project(ctx.camera);
      return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
    });
    await page.touchscreen.tap(xy.x, xy.y);
  } else {
    await page.evaluate(() => window.__R2__.open('catch'));
  }
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game', null, { timeout: 8000 });
  assert.equal(await page.locator('.r2-panel-title').textContent(), 'Geschenke fangen');
}
function watchErrors(page) {
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  return errors;
}
async function checkFit(page) {
  // Nach Viewport-Wechsel erst den Canvas-Resize (ResizeObserver/RAF) abwarten.
  await page.waitForFunction(() => {
    const canvas = document.querySelector('.catch-field canvas');
    return canvas && canvas.width === Math.round(canvas.clientWidth * devicePixelRatio);
  });
  const fit = await page.evaluate(() => {
    const panel = document.querySelector('.r2-panel');
    const rect = panel.getBoundingClientRect();
    const canvas = panel.querySelector('canvas');
    const field = canvas.getBoundingClientRect();
    const pageScroll = document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth;
    return { viewport: `${innerWidth}×${innerHeight}`, pageScroll, panelOverflow: panel.scrollHeight > panel.clientHeight,
      inside: rect.top >= 0 && rect.left >= 0 && rect.bottom <= innerHeight && rect.right <= innerWidth && field.bottom <= rect.bottom,
      canvasCss: canvas.clientWidth, canvasPixels: canvas.width, dpr: devicePixelRatio };
  });
  assert(fit.inside && !fit.pageScroll && !fit.panelOverflow, JSON.stringify(fit));
  assert.equal(fit.canvasPixels, Math.round(fit.canvasCss * fit.dpr));
  return fit;
}
async function catchByDrag(page) {
  const box = await game(page).boundingBox();
  const initial = await state(page);
  assert.equal(initial.lives, 3);
  assert.equal(initial.score, 0);
  const cdp = await page.context().newCDPSession(page);
  const input = (type, fraction = 0) => cdp.send('Input.dispatchTouchEvent', { type,
    touchPoints: type === 'touchEnd' ? [] : [{ x: box.x + box.width * fraction, y: box.y + box.height * .88 }] });
  await input('touchStart', .15);
  await input('touchMove', .85);
  const moved = (await state(page)).sackX;
  assert(moved > initial.sackX + 80, `Sack nicht gewischt: ${moved}`);

  // Dem aktuellen Päckchen per Finger folgen, bis es in den Sack fällt. Kein solve() für diesen Fang.
  const deadline = Date.now() + 15000;
  let caught;
  while (Date.now() < deadline) {
    const s = await state(page);
    if (s.score > 0) { caught = s; break; }
    if (s.ended) break;
    const drop = s.items.find(p => !p.coal);
    if (drop) await input('touchMove', Math.max(.02, Math.min(.98, drop.x / s.field)));
    await new Promise(done => setTimeout(done, 28));
  }
  await input('touchEnd');
  await cdp.detach();
  assert(caught?.score > 0, 'Kein Geschenk durch echten Touch-Drag gefangen');
  assert.equal(caught.lives, 3, 'Erster Fang darf kein Herz kosten');
  return { vorher: initial.sackX, nachDrag: Math.round(moved), score: caught.score, leben: caught.lives };
}

const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18257));
let browser;
try {
  browser = await launch({ gpu });
  if (gpu) {
    mkdirSync(out, { recursive: true });
    for (const [name, options] of [['desktop', desktop], ['handy', phone]]) {
      const page = await browser.newPage(options);
      const errors = watchErrors(page);
      await watchGpuPage(page);
      await ready(page, srv.url, name === 'handy' ? 'low' : 'high');
      const gpuEvents = await waitForGpuPage(page);
      const renderer = await page.evaluate(() => {
        const gl = window.__SHIPIT_TUNE__.renderer.getContext();
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        return ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      });
      assert(renderer && !/swiftshader|llvmpipe|software/i.test(renderer), `Keine Hardware-GPU: ${renderer}`);
      await open(page, name === 'handy');
      await page.waitForFunction(() => window.__R2_DEBUG__.state().items.some(p => p.vy > 0 && p.y > 177 && p.y < 225));
      const path = resolve(out, `${name}-fangen.png`);
      await page.screenshot({ path });
      assert.deepEqual(errors.filter(error => !/VALIDATE_STATUS/.test(error)), []);
      console.log(JSON.stringify({ gpu: name, renderer, gpuEvents: gpuEvents.map(e => e.kind), path }));
      await page.close();
    }
  } else {
    const context = await browser.newContext(phone);
    const page = await context.newPage();
    const errors = watchErrors(page);
    await ready(page, srv.url, 'low');
    await open(page, true);
    const drag = await catchByDrag(page);
    assert(await page.evaluate(() => window.__R2_DEBUG__.solve()));
    assert.equal(await page.evaluate(() => window.__R2_DEBUG__.solve()), false);
    await page.getByText('Gefangen: 6 Geschenke').waitFor();
    await page.getByText('Bestwert: 6').waitFor();
    const highscore = await page.evaluate(() => JSON.parse(localStorage.getItem('nikolausabend.v1')).catch);
    assert.deepEqual(highscore, { best: { score: 6 }, plays: 1 });
    assert(await page.evaluate(() => window.__R2__.progress.done('catch')));
    await page.getByRole('button', { name: 'Nochmal' }).tap();
    await page.waitForFunction(() => !window.__R2_DEBUG__.state().ended);
    assert.equal((await state(page)).lives, 3);
    assert.equal((await state(page)).score, 0);
    await page.getByRole('button', { name: 'Schließen' }).tap();
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room');
    assert.equal(await page.evaluate(() => typeof window.__R2_DEBUG__), 'undefined');
    await ready(page, srv.url, 'low');
    await open(page, true);
    assert.equal(await page.locator('.catch-best').textContent(), '6');
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForFunction(() => innerWidth === 360 && innerHeight === 640);
    const smallFit = await checkFit(page);

    const wide = await browser.newPage(desktop);
    const wideErrors = watchErrors(wide);
    await ready(wide, srv.url, 'low');
    await open(wide, false);
    const wideFit = await checkFit(wide);
    const box = await game(wide).boundingBox();
    await wide.mouse.move(box.x + box.width * .2, box.y + box.height * .8);
    const left = (await state(wide)).sackX;
    await wide.mouse.move(box.x + box.width * .8, box.y + box.height * .8);
    const right = (await state(wide)).sackX;
    assert(right > left + 180, 'Sack folgt der Maus nicht');
    assert.deepEqual([...errors, ...wideErrors], []);
    console.log(JSON.stringify({ ok: true, touch: '390×844', drag, maus: [Math.round(left), Math.round(right)],
      highscore, nachNeuladen: 6, nochmal: true, debugNachSchließen: 'entfernt', format: [smallFit, wideFit], konsolenfehler: 0 }));
  }
} finally {
  try { await browser?.close(); } finally { srv.stop(); }
}
