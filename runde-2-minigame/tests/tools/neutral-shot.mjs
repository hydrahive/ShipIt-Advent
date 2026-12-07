// Neutrales Desktop-GPU-Bild für die Realismus-Vorab-Regel (Lead 017). Gleiche Einstellung wie media/02-stube.png:
// 1920×1080, ?q=high, ohne Titelkarte, Schlittenflug abgewartet, UI-Knöpfe ausgeblendet. Optional Handy-FPS (low).
//   SHIPIT_PORT=… bash $S node tests/tools/neutral-shot.mjs <ordner> [--fps]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, preview } from './browser.mjs';
import { watchGpuPage, waitForGpuPage } from './gpu-page.mjs';

const out = process.argv[2];
if (!out) throw Error('Aufruf: node tests/tools/neutral-shot.mjs <ordner> [--fps]');
mkdirSync(out, { recursive: true });
const srv = await preview();
const browser = await launch({ gpu: true });
const result = {};
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await watchGpuPage(page);
  await page.goto(`${srv.url}?q=high&titel=0`);
  await waitForGpuPage(page);
  await page.waitForFunction(() => !window.__SHIPIT_TUNE__.scene.getObjectByName('nikolaus-schlitten')?.visible, null, { timeout: 60000 });
  await page.addStyleTag({ content: 'body *:not(canvas):not(#app) { visibility: hidden !important; } #app, canvas { visibility: visible !important; }' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(out, 'desktop-neutral.png') });
  Object.assign(result, await page.evaluate(() => {
    const r = window.__SHIPIT_TUNE__.renderer, gl = r.getContext(), d = gl.getExtension('WEBGL_debug_renderer_info');
    return { desktopCalls: r.info.render.calls, gpu: d && gl.getParameter(d.UNMASKED_RENDERER_WEBGL) };
  }));
  result.errors = errors;
  if (process.argv.includes('--fps')) {
    const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
    await watchGpuPage(phone);
    await phone.goto(`${srv.url}?q=low&titel=0`);
    await waitForGpuPage(phone);
    await phone.waitForTimeout(1500);
    Object.assign(result, await phone.evaluate(() => new Promise(done => {
      let n = 0; const t0 = performance.now();
      const step = () => { n++; if (performance.now() - t0 < 5000) requestAnimationFrame(step);
        else done({ handyFps: +(n * 1000 / (performance.now() - t0)).toFixed(2), handyCalls: window.__SHIPIT_TUNE__.renderer.info.render.calls }); };
      requestAnimationFrame(step);
    })));
    await phone.screenshot({ path: join(out, 'handy-neutral.png') });
  }
} finally {
  await browser.close(); srv.stop();
}
writeFileSync(join(out, 'messung.json'), JSON.stringify(result, null, 1));
console.log(JSON.stringify(result));
