// Unter Browser-Sperre mit gebautem dist/ ausführen. Optional: --gpu <Bildordner>.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, preview } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';

const gpu = process.argv[2] === '--gpu';
const out = resolve(process.argv[3] ?? '../_work/qa/stiefel');
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const desktop = { viewport: { width: 1280, height: 720 } };
const WAIT = 30000;
const clockStart = new Date('2026-12-07T12:00:00Z');
const clockPause = new Date('2026-12-07T12:05:00Z');
const state = page => page.evaluate(() => window.__R2_DEBUG__.state());
const star = page => page.evaluate(() => window.__R2__.world.presents.find(p => p.id === 'boots').root.getObjectByName('stern').visible);
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('nikolausabend.v1') ?? '{}').boots ?? null);
const button = page => page.locator('.stiefel-drop');

async function ready(page, url, quality) {
  await page.goto(`${url}?q=${quality}`);
  await page.waitForFunction(() => window.__R2__?.ctx.state.current === 'room' &&
    window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0, null, { timeout: WAIT });
}
async function open(page, touch) {
  const xy = await page.evaluate(() => {
    const { world, ctx } = window.__R2__;
    const p = world.presents.find(p => p.id === 'boots').root.getWorldPosition(ctx.camera.position.clone());
    p.y += .10; p.project(ctx.camera);
    return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
  });
  if (touch) await page.touchscreen.tap(xy.x, xy.y);
  else await page.mouse.click(xy.x, xy.y);
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game', null, { timeout: WAIT });
  assert.equal(await page.locator('.r2-panel-title').textContent(), 'Stiefel füllen');
}
function watchErrors(page) {
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  return errors;
}
async function checkFit(page) {
  const fit = await page.evaluate(() => {
    const panel = document.querySelector('.r2-panel');
    const rect = panel.getBoundingClientRect();
    const field = panel.querySelector('.stiefel-field').getBoundingClientRect();
    const pageScroll = document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth;
    return { viewport: `${innerWidth}×${innerHeight}`, pageScroll, panelOverflow: panel.scrollHeight > panel.clientHeight,
      inside: rect.top >= 0 && rect.left >= 0 && rect.bottom <= innerHeight && rect.right <= innerWidth && field.bottom <= rect.bottom };
  });
  assert(fit.inside && !fit.pageScroll && !fit.panelOverflow, JSON.stringify(fit));
  return fit;
}
// Logiklauf: Pendel zwischen Zielbeobachtung und echtem Browser-Input anhalten.
// Die gewertete Position bleibt gleich, auch wenn CDP/Eingabe unter Last warten.
async function waitState(page, matches, description) {
  const deadline = Date.now() + WAIT;
  let s;
  do {
    s = await state(page);
    if (matches(s)) return s;
    await page.clock.runFor(64); // führt auch die regulären Spiel-rAFs aus
  } while (Date.now() < deadline);
  assert.fail(`${description}: ${JSON.stringify(s)}`);
}
async function waitAim(page, target) {
  await waitState(page, s => s.phase === 'swing' &&
    (target ? Math.abs(s.x - s.center) < 8 : Math.abs(s.x - s.center) > 67),
  target ? 'Pendel mittig' : 'Pendel seitlich');
}
async function waitUsed(page, used) {
  const s = await state(page);
  assert.equal(s.phase, 'fall', `Eingabe für Wurf ${used} nicht angenommen: ${JSON.stringify(s)}`);
  await waitState(page, s => s.used === used, `Wurf ${used} abgeschlossen`);
}

const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18259));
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
      const touch = name === 'handy';
      await open(page, touch);
      await checkFit(page);
      const path = resolve(out, `${name}-stiefel.png`);
      await page.screenshot({ path });
      assert(await page.evaluate(() => window.__R2_DEBUG__.solve()));
      const endPath = resolve(out, `${name}-stiefel-voll.png`);
      await page.screenshot({ path: endPath });
      assert.deepEqual(errors.filter(error => !/VALIDATE_STATUS/.test(error)), []);
      console.log(JSON.stringify({ gpu: name, renderer, gpuEvents: gpuEvents.map(e => e.kind), path, endPath }));
      await page.close();
    }
  } else {
    const page = await browser.newPage(phone);
    const errors = watchErrors(page);
    await page.clock.install({ time: clockStart });
    await ready(page, srv.url, 'low');
    assert.equal(await star(page), false);
    await open(page, true);
    await page.clock.pauseAt(clockPause);
    const hitbox = await button(page).boundingBox();
    const tap = () => page.touchscreen.tap(hitbox.x + hitbox.width / 2, hitbox.y + hitbox.height * .6);
    const rounds = [];
    for (let i = 0; i < 10; i++) {
      const target = ![1, 4].includes(i);
      await waitAim(page, target);
      await tap();
      await waitUsed(page, i + 1);
      const s = await state(page);
      rounds.push(s.score - (rounds.at(-1)?.score ?? 0) > 0 ? { hit: true, score: s.score } : { hit: false, score: s.score });
      assert.equal(rounds.at(-1).hit, target, `Berührung ${i + 1} falsch gewertet`);
      if (i < 9) assert.equal(await saved(page), null, 'Vor dem Rundenende nichts speichern');
    }
    await page.clock.resume();
    await page.getByText('Stiefel voll! 8 von 10 getroffen').waitFor();
    await page.getByText('Bestwert: 8', { exact: true }).waitFor();
    assert.equal(await page.locator('.stiefel-pile > g').count(), 8);
    assert(await star(page));
    assert.deepEqual(await saved(page), { best: { score: 8 }, plays: 1 });
    assert.equal(await page.evaluate(() => window.__R2_DEBUG__.solve()), false);
    await page.getByRole('button', { name: 'Nochmal' }).tap();
    assert.equal((await state(page)).used, 0);
    assert.equal((await state(page)).score, 0);
    assert(await page.evaluate(() => window.__R2_DEBUG__.solve()));
    await page.getByText('Stiefel voll! 7 von 10 getroffen').waitFor();
    assert.deepEqual(await saved(page), { best: { score: 8 }, plays: 2 });
    await page.getByRole('button', { name: 'Schließen' }).tap();
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room');
    assert(await star(page));
    assert.equal(await page.evaluate(() => typeof window.__R2_DEBUG__), 'undefined');
    await ready(page, srv.url, 'low');
    assert(await star(page));
    await open(page, true);
    assert.equal(await page.locator('.stiefel-best').textContent(), '8');
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForFunction(() => innerWidth === 360 && innerHeight === 640);
    const smallFit = await checkFit(page);

    await page.close(); // Kein zweiter rendernder Tab während des Desktop-Wurfs.
    const wide = await browser.newPage(desktop);
    const wideErrors = watchErrors(wide);
    await wide.clock.install({ time: clockStart });
    await ready(wide, srv.url, 'low');
    await open(wide, false);
    const wideFit = await checkFit(wide);
    await wide.clock.pauseAt(clockPause);
    const box = await button(wide).boundingBox();
    await waitAim(wide, false);
    await wide.mouse.click(box.x + box.width / 2, box.y + box.height * .65);
    await waitUsed(wide, 1);
    assert.equal((await state(wide)).score, 0);
    await waitAim(wide, true);
    await wide.keyboard.press('Space');
    await waitUsed(wide, 2);
    assert.equal((await state(wide)).score, 1);
    assert.deepEqual([...errors, ...wideErrors], []);
    console.log(JSON.stringify({ ok: true, touch: '390×844', taps: rounds.map(r => Number(r.hit)), echterScore: 8, gestapelt: 8,
      bestwert: 8, nachNeuladen: 8, sternNachNeuladen: true, nochmal: true, debugScore: 7, plays: 2,
      maus: 'Fehlwurf', leertaste: 'Treffer', format: [smallFit, wideFit], konsolenfehler: 0 }));
  }
} finally {
  try { await browser?.close(); } finally { srv.stop(); }
}
