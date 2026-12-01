// FPS-Messung auf echter GPU (ANGLE/Vulkan, headless) – Lead #048.
// Misst je Station und Qualitätsstufe die Bildrate über 4 s per requestAnimationFrame.
// Nutzung: npm run build && node tests/tools/fps-gpu.mjs   (Port: FPS_PORT, Standard 18291)
// Hinweis: Headless-Chromium begrenzt rAF ggf. auf 60 Hz; „60“ heißt also „Ziel erreicht“, nicht „Obergrenze der GPU“.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { assertPortFree } from './port-guard.mjs';

const project = fileURLToPath(new URL('../../', import.meta.url));
const port = Number(process.env.FPS_PORT ?? 18291);
await assertPortFree(port);
const server = spawn(process.execPath, [join(project, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(port), '--strictPort', '--bypass-lock', '--host', '127.0.0.1'],
  { cwd: project, stdio: 'ignore', detached: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let browser;
const rows = [];
try {
  await sleep(1500);
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
    args: ['--use-gl=angle', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--ignore-gpu-blocklist', '--disable-frame-rate-limit=false'],
  });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  // Diagnose: Bei Link-Fehlern Ursache (Info-Log, Shader-Logs, Profil) ausgeben – SwiftShader zeigt diese Fehler nicht.
  await page.addInitScript(() => {
    const orig = WebGL2RenderingContext.prototype.linkProgram;
    WebGL2RenderingContext.prototype.linkProgram = function (prog) {
      orig.call(this, prog);
      if (this.getProgramParameter(prog, this.LINK_STATUS)) return;
      const sh = this.getAttachedShaders(prog);
      const logs = sh.map(s => (this.getShaderParameter(s, this.SHADER_TYPE) === this.VERTEX_SHADER ? 'V' : 'F') + ':' + this.getShaderParameter(s, this.COMPILE_STATUS) + ':' + (this.getShaderInfoLog(s) || '').slice(0, 400)).join(' | ');
      const src = sh.map(s => this.getShaderSource(s)).join('\n');
      console.error('LINKFAIL ' + JSON.stringify({ err: this.getError(), info: this.getProgramInfoLog(prog), logs, profile: src.match(/#define FIGURE_PROFILE \d/)?.[0] ?? null, dorf: /dorfAlbedo/.test(src), depth: /DEPTH_PACKING/.test(src), lost: this.isContextLost(), defines: (src.match(/#define [A-Z_]+[^\n]*/g) || []).filter(d => !/PI|EPSILON|RECIPROCAL|LOG2|saturate|whiteComplement|SHADER_TYPE|SHADER_NAME|HIGH_PRECISION|NUM_|PHYSICAL|STANDARD|LEGACY|GAMMA/.test(d)).slice(0, 40), len: src.length, head: src.slice(0, 160) }));
    };
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); if (m.text().startsWith('LINKFAIL')) console.log('  ↳ Shader-Linkfehler hier'); } });
  await page.goto(`http://127.0.0.1:${port}/?debug`, { timeout: 20000 });
  await page.waitForFunction(() => window.__SHIPIT__?.state?.() === 'desk', null, { timeout: 30000 });
  const gl = await page.evaluate(() => {
    const c = document.createElement('canvas').getContext('webgl2');
    const ext = c?.getExtension('WEBGL_debug_renderer_info');
    return ext ? c.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unbekannt';
  });
  console.log('GPU:', gl);
  const fps = () => page.evaluate(() => new Promise(resolve => {
    let n = 0; const t0 = performance.now(); const frames = [];
    let last = t0;
    const step = now => { n++; frames.push(now - last); last = now; if (now - t0 < 4000) requestAnimationFrame(step); else {
      frames.sort((a, b) => a - b);
      resolve({ fps: n / ((now - t0) / 1000), p95: frames[Math.floor(frames.length * .95)] });
    } };
    requestAnimationFrame(step);
  }));
  const stations = [
    ['Schreibtisch', async () => { await page.evaluate(() => window.__SHIPIT__.go('desk')); }],
    ['Dorf', async () => {
      await page.evaluate(() => window.__SHIPIT__.go('village'));
      await page.evaluate(() => { const d = window.__SHIPIT__; d.teleport(11, 14); });
    }],
    ['Finale', async () => {
      await page.evaluate(() => window.__SHIPIT__.go('village'));
      await page.evaluate(() => { const d = window.__SHIPIT__; d.teleport(0, 21); d.finale?.(); });
    }],
  ];
  for (const level of ['low', 'medium', 'high']) {
    await page.evaluate(l => { const s = document.getElementById('quality'); if (s) { s.value = l; s.dispatchEvent(new Event('change', { bubbles: true })); } }, level);
    for (const [name, go] of stations) {
      await go(); await sleep(2500);
      const r = await fps();
      rows.push({ level, name, fps: +r.fps.toFixed(1), p95ms: +r.p95.toFixed(1) });
      console.log(`${name.padEnd(13)} ${level.padEnd(6)} ${r.fps.toFixed(1)} FPS · p95 ${r.p95.toFixed(1)} ms`);
    }
  }
  if (errors.length) console.log('Fehler:', errors);
  console.log('JSON', JSON.stringify({ gpu: gl, rows }));
} finally {
  await browser?.close();
  try { process.kill(-server.pid, 'SIGTERM'); } catch {}
}
