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
// L3: Der Schlitten fliegt von selbst vorbei – Vergleichsbilder nur ohne Schlitten aufnehmen (gewolltes Ereignis, kein Zustandsrest).
const sleighGone = page => page.waitForFunction(() => !window.__SHIPIT_TUNE__.scene.getObjectByName('nikolaus-schlitten')?.visible, null, { timeout: 60000 });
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
      return { gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL), calls: r.info.render.calls, tris: r.info.render.triangles, autoReset: r.info.autoReset };
    });
    await sleighGone(page);
    await page.screenshot({ path: `${out}/${name}-start.png` });
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${out}/${name}-start-b.png` });   // Rauschboden (Flammen, Schnee, Flackern)
    await page.evaluate(id => window.__R2__.open(id), gameId);
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game', null, { timeout: 8000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/${name}-offen.png` });
    await page.evaluate(() => window.__R2__.close());
    await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room', null, { timeout: 8000 });
    await page.mouse.move(width / 2, height / 2);   // Parallax wie beim Start zurück auf Mitte
    await page.waitForTimeout(2000);
    await sleighGone(page);
    await page.screenshot({ path: `${out}/${name}-rueckkehr.png` });
    report.views[name] = { ...info, gpuEvents: gpuEvents.map(e => e.kind), errors: errors.filter(e => !/VALIDATE_STATUS/.test(e)) };
    await page.close();
  }
} finally { await browser.close(); srv.stop(); }
// R-Kachel mit Rauschboden: Grenze = max(20, Kachel-Max zweier Startbilder + 5). Animierte Flächen (Kamin) zählen so nicht als Zustandsrest.
const kachel = (a, b, max) => {
  try { return { ok: true, text: execFileSync('python3', ['tests/tools/kachel.py', a, b, '--max', String(max)], { encoding: 'utf8' }).split('\n')[0] }; }
  catch (e) { return { ok: false, text: String(e.stdout).split('\n')[0] }; }
};
for (const name of Object.keys(report.views)) {
  const noise = kachel(`${out}/${name}-start.png`, `${out}/${name}-start-b.png`, 255).text;
  const noiseMax = Number(/Kachel-Maximum ([\d.]+)/.exec(noise)?.[1] ?? 0);
  const limit = Math.max(20, noiseMax + 5);
  const r = kachel(`${out}/${name}-start.png`, `${out}/${name}-rueckkehr.png`, limit);
  report.views[name].rauschboden = noise;
  report.views[name].kachel = (r.ok ? '' : 'ÜBER GRENZE: ') + r.text;
}
console.log(JSON.stringify(report, null, 1));
const failed = Object.values(report.views).some(v => v.errors.length || String(v.kachel).startsWith('ÜBER GRENZE'));
if (failed) console.error('kaltstart: FEHLER (Konsole oder Kachelgrenze, siehe oben)');
process.exit(failed ? 1 : 0);
