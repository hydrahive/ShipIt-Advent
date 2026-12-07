// Kaltstart-Rundgang auf echter GPU (R-Kaltstart, T8). Unter mit-sperre.sh starten; vorher npm run build.
//   bash tests/tools/mit-sperre.sh node tests/tools/kaltstart.mjs <ausgabe-ordner> [puzzle]
// Bilder: desktop-start, desktop-offen, desktop-rueckkehr, handy-start, handy-offen; danach Kachelvergleich start↔rueckkehr.
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { launch, preview } from './browser.mjs';
import { watchGpuPage, waitForGpuPage } from './gpu-page.mjs';

const out = process.argv[2] ?? `../_work/qa/${new Date().toISOString().slice(0, 16).replace(':', '')}`;
const gameId = process.argv[3] ?? 'puzzle';
mkdirSync(out, { recursive: true });
const srv = await preview(Number(process.env.SHIPIT_PORT ?? 18241));
const browser = await launch({ gpu: true });
const report = { out, gameId, views: {} };
try {
  for (const [name, vp] of [['desktop', { width: 1280, height: 720 }], ['handy', { width: 390, height: 844, hasTouch: true, isMobile: true }]]) {
    const { width, height, ...rest } = vp;
    const page = await browser.newPage({ viewport: { width, height }, ...rest });
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(e.message));
    await watchGpuPage(page);
    await page.goto(srv.url + (name === 'handy' ? '?q=low' : '?q=high'));
    const gpuEvents = await waitForGpuPage(page);
    await page.waitForTimeout(1500);
    const info = await page.evaluate(() => {
      const r = window.__SHIPIT_TUNE__.renderer, gl = r.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      return { gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL), calls: r.info.render.calls, tris: r.info.render.triangles };
    });
    await page.screenshot({ path: `${out}/${name}-start.png` });
    await page.evaluate(id => window.__R2__.open(id), gameId);
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game', null, { timeout: 8000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/${name}-offen.png` });
    await page.evaluate(() => window.__R2__.close());
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room', null, { timeout: 8000 });
    await page.mouse.move(width / 2, height / 2);   // Parallax wie beim Start zurück auf Mitte
    await page.waitForTimeout(2000);
    await page.screenshot({ path: `${out}/${name}-rueckkehr.png` });
    report.views[name] = { ...info, gpuEvents: gpuEvents.map(e => e.kind), errors: errors.filter(e => !/VALIDATE_STATUS/.test(e)) };
    await page.close();
  }
} finally { await browser.close(); srv.stop(); }
for (const name of Object.keys(report.views)) {
  try {
    report.views[name].kachel = execFileSync('python3', ['tests/tools/kachel.py', `${out}/${name}-start.png`, `${out}/${name}-rueckkehr.png`, '--max', '20'], { encoding: 'utf8' }).split('\n')[0];
  } catch (e) { report.views[name].kachel = 'ÜBER GRENZE: ' + String(e.stdout).split('\n')[0]; }
}
console.log(JSON.stringify(report, null, 1));
