// FPS-Messung auf echter GPU (ANGLE/Vulkan, headless) – Lead #048.
// Misst je Station und Qualitätsstufe die Bildrate über 4 s per requestAnimationFrame.
// Nutzung: npm run build && node tests/tools/fps-gpu.mjs   (Port: FPS_PORT, Standard 18291)
// Hinweis: Headless-Chromium begrenzt rAF ggf. auf 60 Hz; „60“ heißt also „Ziel erreicht“, nicht „Obergrenze der GPU“.
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { assertPortFree } from './port-guard.mjs';

const project = fileURLToPath(new URL('../../', import.meta.url));
const port = Number(process.env.FPS_PORT ?? 18291);
await assertPortFree(port);
const server = spawn(process.execPath, [join(project, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(port), '--strictPort', '--bypass-lock', '--host', '127.0.0.1', ...(process.env.FPS_DIST ? ['--outDir', process.env.FPS_DIST] : [])],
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
  const trace = process.env.FPS_TRACE === '1';
  const output = process.env.FPS_SCREENSHOTS;
  if (output) await mkdir(output, { recursive: true });
  const capture = process.env.FPS_CAPTURE;
  if (capture) {
    await mkdir(capture, { recursive: true });
    await page.exposeFunction('saveFailedProgram', async ({ ordinal, vertex, fragment }) => {
      await Promise.all([writeFile(join(capture, `fail-${ordinal}-v.glsl`), vertex),
        writeFile(join(capture, `fail-${ordinal}-f.glsl`), fragment)]);
    });
  }
  // Diagnose: Bei Link-Fehlern verursachenden Draw, Programme und Shader ausgeben.
  await page.addInitScript(({ trace, native, capture }) => {
    if (trace) window.__SHIPIT_GPU_TRACE__ = { native };
    if (native) return;
    // WebGL sometimes returns no valid shader type after a failed link. Record
    // source and type at submission, before consulting the driver.
    const proto = WebGL2RenderingContext.prototype;
    const shaderTypes = new WeakMap(), sources = new WeakMap(), attached = new WeakMap();
    if (capture) {
      const { createShader, shaderSource, attachShader, detachShader } = proto;
      proto.createShader = function (type) {
        const shader = createShader.call(this, type);
        if (shader) shaderTypes.set(shader, type);
        return shader;
      };
      proto.shaderSource = function (shader, source) {
        sources.set(shader, source);
        return shaderSource.call(this, shader, source);
      };
      proto.attachShader = function (program, shader) {
        if (!attached.has(program)) attached.set(program, new Set());
        attached.get(program).add(shader);
        return attachShader.call(this, program, shader);
      };
      proto.detachShader = function (program, shader) {
        attached.get(program)?.delete(shader);
        return detachShader.call(this, program, shader);
      };
    }
    window.__gpuCapturePending = [];
    let links = 0;
    const orig = proto.linkProgram;
    WebGL2RenderingContext.prototype.linkProgram = function (prog) {
      const ordinal = ++links;
      orig.call(this, prog);
      if (this.getProgramParameter(prog, this.LINK_STATUS) === true) return;
      const sh = this.getAttachedShaders(prog) ?? [];
      const src = sh.map(s => this.getShaderSource(s)).join('\n');
      const logs = sh.map(s => ({ type: this.getShaderParameter(s, this.SHADER_TYPE), compiled: this.getShaderParameter(s, this.COMPILE_STATUS),
        log: this.getShaderInfoLog(s) }));
      if (capture) {
        const shaders = [...(attached.get(prog) ?? [])];
        const source = type => sources.get(shaders.find(s => shaderTypes.get(s) === type)) ?? '';
        window.__gpuCapturePending.push(window.saveFailedProgram({ ordinal,
          vertex: source(this.VERTEX_SHADER), fragment: source(this.FRAGMENT_SHADER) }));
      }
      const trace = window.__SHIPIT_GPU_TRACE__;
      console.error('LINKFAIL ' + JSON.stringify({ ordinal, draw: trace?.draw, programs: trace?.programs?.(), info: this.getProgramInfoLog(prog), logs,
        profile: src.match(/#define FIGURE_PROFILE \d/)?.[0] ?? null, dorf: /dorfAlbedo/.test(src), lost: this.isContextLost(),
        defines: [...new Set(src.match(/^#define (?:DOUBLE_SIDED|USE_\w+|SHADOWMAP_TYPE_\w+|DEPTH_PACKING)\b[^\n]*/gm))] }));
    };
  }, { trace, native: !capture && process.env.FPS_NATIVE === '1', capture: Boolean(capture) });
  if (capture) await page.exposeFunction('saveCrownPositions', (positions) =>
    writeFile(join(capture, 'crowns.json'), JSON.stringify(positions)));
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); if (m.text().startsWith('LINKFAIL')) console.log(m.text()); } });
  const started = performance.now();
  await page.goto(`http://127.0.0.1:${port}/?debug${process.env.FPS_FLAGS ? `&ff=${process.env.FPS_FLAGS}` : ''}`, { timeout: 20000 });
  await page.waitForFunction(() => window.__SHIPIT__?.state?.() === 'desk', null, { timeout: 30000 });
  await page.waitForFunction(() => window.__SHIPIT__.info().render.calls > 0);
  console.log('Erster gerenderter Frame:', Math.round(performance.now() - started), 'ms');
  if (capture) {
    await page.evaluate(async () => {
      const scene = window.__SHIPIT_SCENE__;
      const tree = scene.getObjectByName('village-tree').children.find(o => o.material?.side === 2);
      const forest = scene.getObjectByName('forest-instances');
      await window.saveCrownPositions({ tree: Array.from(tree.geometry.attributes.position.array),
        forest: Array.from(forest.geometry.attributes.position.array), instances: forest.count });
    });
  }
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
  if (process.argv.includes('--flight')) {
    await page.selectOption('#quality', 'medium');
    const result = await page.evaluate(async () => {
      const d = window.__SHIPIT__;
      const frames = [];
      for (let k = 0; k < 4; k++) {
        if (d.state() !== 'desk') throw new Error('Nicht am Schreibtisch');
        d.go('flyin');
        const trip = await new Promise(resolve => {
          const rows = [];
          let last = 0;
          const step = now => {
            if (d.state() !== 'flyin') { resolve(rows); return; }
            if (last) rows.push([now - last, d.info().render.calls]);
            last = now;
            requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
        if (k > 0) frames.push(...trip); // erste Fahrt: Shader-Warmup
        if (!d.go('pause') || !d.go('flyout')) throw new Error('Rückflug nicht gestartet');
        await new Promise(resolve => {
          const step = () => { if (d.state() === 'desk') resolve(); else requestAnimationFrame(step); };
          requestAnimationFrame(step);
        });
      }
      const ms = frames.map(r => r[0]).sort((a,b) => a-b);
      return { samples: ms.length, p95ms: ms[Math.floor(.95 * (ms.length - 1))],
        maxCalls: Math.max(...frames.map(r => r[1])) };
    });
    console.log('Flug Mittel', JSON.stringify(result));
    if (!result.samples || !Number.isFinite(result.p95ms) || errors.length) process.exitCode = 1;
  } else {
  // The normal state machine rejects desk → village and finale → desk.
  // Use the real path and verify each station before measuring it.
  const stations = [
    ['Schreibtisch', 'desk', async () => {
      await page.evaluate(() => {
        const d = window.__SHIPIT__;
        if (d.state() === 'village') { d.go('pause'); d.go('flyout'); }
      });
    }],
    ['Dorf', 'village', async () => {
      await page.evaluate(() => { const d = window.__SHIPIT__; d.go('flyin'); d.skipFlyin(); d.teleport(11, 14); });
    }],
    ['Finale', 'village', async () => {
      await page.evaluate(() => { const d = window.__SHIPIT__; d.teleport(0, 21); d.finale?.(); });
    }],
  ];
  for (const level of (process.env.FPS_LEVELS ?? 'low,medium,high').split(',')) {
    await page.evaluate(l => { const s = document.getElementById('quality'); if (s) { s.value = l; s.dispatchEvent(new Event('change', { bubbles: true })); } }, level);
    for (const [name, expected, go] of stations) {
      if (process.env.FPS_STATION && process.env.FPS_STATION !== name) continue;
      await go();
      await page.waitForFunction(expected => window.__SHIPIT__.state() === expected, expected);
      if (name === 'Finale') await page.waitForFunction(() => window.__SHIPIT__.fxInfo().finale);
      await sleep(2500);
      if (output && name === 'Dorf') await page.screenshot({ path: join(output, `dorf-${level}.png`) });
      const r = await fps();
      rows.push({ level, name, fps: +r.fps.toFixed(1), p95ms: +r.p95.toFixed(1) });
      console.log(`${name.padEnd(13)} ${level.padEnd(6)} ${r.fps.toFixed(1)} FPS · p95 ${r.p95.toFixed(1)} ms`);
    }
  }
  }
  if (capture) await page.evaluate(() => Promise.all(window.__gpuCapturePending));
  console.log('Konsolen-/Seitenfehler:', errors.length);
  if (errors.length) { console.log('Fehler:', errors); process.exitCode = 1; }
  const budget = Number(process.env.FPS_MIN_MEDIUM ?? 0);
  if (budget && rows.some(r => r.level === 'medium' && r.fps < budget)) {
    console.error(`FPS-Budget auf Mittel unterschritten: ${budget}`); process.exitCode = 1;
  }
  console.log('JSON', JSON.stringify({ gpu: gl, rows }));
} finally {
  await browser?.close();
  try { process.kill(-server.pid, 'SIGTERM'); } catch {}
}
