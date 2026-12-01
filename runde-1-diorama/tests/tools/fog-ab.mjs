// Nebel/Belichtung-A/B (Lead #033). node tests/tools/fog-ab.mjs <ausgabe-präfix>
// Ego-Blick weit ins Dorf, Varianten: Dunst 1/0, Belichtung, Umgebungslicht. Misst Kontrast (Graustufen p2–p98).
import { spawn } from 'node:child_process'; import { join } from 'node:path'; import { chromium } from 'playwright-core';
const project = process.cwd(); const port = Number(process.env.PROBE_PORT ?? 18297); const out = process.argv[2];
const server = spawn(process.execPath, [join(project, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(port), '--strictPort', '--bypass-lock'], { cwd: project, stdio: 'ignore', detached: true });
const b = await chromium.launch({ executablePath: join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'), args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
try {
  await new Promise(r => setTimeout(r, 1500));
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(`http://127.0.0.1:${port}/?debug&ff=${process.env.SHIPIT_FLAGS ?? ""}`, { timeout: 90000 }); await p.waitForFunction(() => window.__SHIPIT__?.state() === 'desk', null, { timeout: 90000 });
  await p.evaluate(() => window.__SHIPIT__.go('flyin')); await p.waitForFunction(() => window.__SHIPIT__.state() === 'village', null, { timeout: 90000 });
  await p.keyboard.press('v'); await p.waitForTimeout(500);
  await p.evaluate(() => window.__SHIPIT__.teleport(-20, 20)); await p.waitForTimeout(1500);
  await p.evaluate(() => window.__SHIPIT__.look(300, 0)); await p.waitForTimeout(1500);
  const base = await p.evaluate(() => ({ exp: window.__SHIPIT_TUNE__.renderer.toneMappingExposure, env: window.__SHIPIT_SCENE__.environmentIntensity }));
  console.log('Basis', JSON.stringify(base));
  const variants = process.env.VARIANTS ? JSON.parse(process.env.VARIANTS) : [['ist', 1, base.exp, base.env], ['dunst-0', 0, base.exp, base.env]];
  const hemis = await p.evaluate(() => { const r = []; window.__SHIPIT_SCENE__.traverse(o => { if (o.isHemisphereLight) { o.userData.i0 ??= o.intensity; r.push(o.userData.i0); } }); return r; });
  console.log('Hemisphere-Lichter', JSON.stringify(hemis));
  for (const [name, fog, exp, env, tm = 'agx', hemi = 1] of variants) {
    await p.evaluate(([f, e, n, m, h]) => { const t = window.__SHIPIT_TUNE__; t.fog.value = f; t.renderer.toneMappingExposure = e; window.__SHIPIT_SCENE__.environmentIntensity = n;
      t.renderer.toneMapping = { agx: 6, aces: 4, neutral: 7, none: 0 }[m];
      window.__SHIPIT_SCENE__.traverse(o => { if (o.isHemisphereLight) o.intensity = o.userData.i0 * h; }); }, [fog, exp, env, tm, hemi]);
    await p.waitForTimeout(1500); await p.screenshot({ path: `${out}-${name}.png` }); console.log('shot', name);
  }
} finally { await b.close(); try { process.kill(-server.pid); } catch {} }
