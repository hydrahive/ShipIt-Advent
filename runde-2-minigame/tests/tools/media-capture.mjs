// R1-Medienwerkzeug bdcfbaa, angepasst an R2 und ANGLE/Vulkan in Echtzeit.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { launch, preview } from './browser.mjs';
import { watchGpuPage, waitForGpuPage } from './gpu-page.mjs';

const output = resolve(process.env.MEDIA_OUT ?? 'media');
const desktop = { width: 1920, height: 1080 };
const phone = { width: 390, height: 844 };
const shots = ['titel', 'stube', 'puzzle', 'memory', 'simon', 'catch', 'stiefel', 'finale'];
const games = ['puzzle', 'memory', 'simon', 'catch', 'boots'];
const wait = ms => new Promise(ok => setTimeout(ok, ms));
const state = (page, value) => page.waitForFunction(value => window.__R2__?.ctx.state.current === value, value);
const title = page => page.locator('.r2-title');
const finale = page => page.locator('.r2-finale:not([hidden])');
const start = async page => { await title(page).locator('button').click(); await title(page).waitFor({ state: 'detached' }); await state(page, 'room'); };
const open = async (page, id) => {
  assert(await page.evaluate(id => {
    if (window.__R2__.ctx.state.current !== 'room') return false;
    window.__R2__.open(id);
    return true;
  }, id));
  await state(page, 'game');
};
const close = async page => { await page.getByRole('button', { name: 'Schließen', exact: true }).click(); await state(page, 'room'); };
const puzzleMove = async page => {
  await page.locator('.pz-board:not(.pz-loading)').waitFor();
  await page.locator('.pz-tile[aria-disabled=false]').first().click();
  assert.equal(await page.locator('.pz-moves').textContent(), '1');
};
const memoryMove = async page => {
  await page.locator('.mem-card').first().click();
  await page.locator('.mem-card[data-state="up"]').first().waitFor();
};
const solve = async page => assert(await page.evaluate(() => window.__R2_DEBUG__.solve()));
const sleighVisible = page => page.evaluate(() => window.__R2__.ctx.scene.getObjectByName('nikolaus-schlitten').visible);
const summon = page => page.evaluate(() => window.__R2_LIFE__.sleighNow());

async function ready(page, url, mobile) {
  await watchGpuPage(page);
  await page.addInitScript(() => {
    // Reproduzierbare Spielbretter und Effekte, kein Eingriff in die Zeitachse.
    let seed = 0x4e696b6f;
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  });
  const errors = [];
  let stable = false;
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  page.on('console', m => {
    // NVIDIA-Kaltstart: Shader-Validierung vor Wiederherstellung ist bekannt.
    if (m.type() === 'error' && (stable || !m.text().includes('VALIDATE_STATUS'))) errors.push(m.text());
  });
  await page.goto(`${url}?q=${mobile ? 'low' : 'high'}&titel=1`);
  const events = await waitForGpuPage(page);
  const gpu = await page.evaluate(() => {
    const { renderer } = window.__SHIPIT_TUNE__;
    const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
  });
  assert.match(gpu, /NVIDIA.*Vulkan/i);
  await title(page).waitFor();
  const lost = events.filter(e => e.kind === 'lost').length;
  stable = true;
  console.log(`${mobile ? 'Handy' : 'Desktop'}: ${gpu}; GPU-Start: ${JSON.stringify(events)}`);
  return async () => {
    assert.deepEqual(errors, [], 'Browser-/HTTP-Fehler');
    assert.equal(await page.evaluate(() => window.__gpuPage.events.filter(e => e.kind === 'lost').length), lost, 'WebGL-Kontext nach Aufnahmebeginn verloren');
  };
}

async function playShot(page, id) {
  if (id === 'puzzle') await puzzleMove(page);
  if (id === 'memory') await memoryMove(page);
  if (id === 'simon') {
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await page.locator('.km[data-phase="repeat"]').waitFor();
    const note = await page.evaluate(() => window.__R2_DEBUG__.sequence()[0]);
    await page.locator(`.km-pad[data-candle="${note}"]`).click();
    await page.locator('.km[data-phase="repeat"]').waitFor();
  }
  if (id === 'catch') await page.waitForFunction(() => window.__R2_DEBUG__?.state().items.length >= 2);
  if (id === 'boots') {
    await page.waitForFunction(() => window.__R2_DEBUG__?.state().inRange);
    await page.locator('.stiefel-drop').click();
    await page.waitForFunction(() => window.__R2_DEBUG__?.state().used === 1);
  }
}

async function stills(browser, url, mobile) {
  const ctx = await browser.newContext(mobile ? { viewport: phone, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: desktop });
  try {
    const page = await ctx.newPage();
    const validate = await ready(page, url, mobile);
    const shot = async i => {
      await validate();
      const name = `${mobile ? 'h' : '0'}${i + 1}-${shots[i]}.png`;
      await page.screenshot({ path: join(output, name), scale: 'device' });
      console.log(name);
    };
    await shot(0);
    await start(page);
    if (!await sleighVisible(page)) await summon(page);
    await page.waitForFunction(() => !window.__R2__.ctx.scene.getObjectByName('nikolaus-schlitten').visible);
    const calls = await page.evaluate(() => window.__R2__.ctx.renderer.info.render.calls);
    if (!mobile) assert(calls > 0 && calls < 200, `Desktop Draw Calls: ${calls}`);
    console.log(`Stube: ${calls} Draw Calls`);
    await shot(1);
    for (const [i, id] of games.entries()) {
      await open(page, id);
      await playShot(page, id);
      await shot(i + 2);
      await solve(page);
      await close(page);
    }
    await finale(page).waitFor();
    await shot(7);
    await validate();
  } finally { await ctx.close(); }
}

if (process.argv.slice(2).some(arg => arg !== '--nur-screenshots')) throw Error('Aufruf: node tests/tools/media-capture.mjs [--nur-screenshots]');
await mkdir(output, { recursive: true });
const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18273));
let browser;
try {
  browser = await launch({ gpu: true });
  const cdp = await browser.newBrowserCDPSession();
  try { await cdp.send('SystemInfo.getInfo'); } finally { await cdp.detach(); }
  await stills(browser, srv.url, false);
  await stills(browser, srv.url, true);
} finally {
  try { await browser?.close(); } finally { srv.stop(); }
}
