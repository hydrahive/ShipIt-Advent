// Draw-Call-Aufschlüsselung am Schreibtisch (Lead-Werkzeug): zählt sichtbare Meshes je Wurzelgruppe/Name.
// node tests/tools/drawcall-breakdown.mjs [qualität]
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const project = fileURLToPath(new URL('../../', import.meta.url));
const port = Number(process.env.PROBE_PORT ?? 18291);
const q = process.argv[2] ?? 'medium';
const server = spawn(process.execPath, [join(project, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(port), '--strictPort', '--bypass-lock'],
  { cwd: project, stdio: 'ignore', detached: true });
const browser = await chromium.launch({ executablePath: join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  await new Promise((r) => setTimeout(r, 1500));
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(`http://127.0.0.1:${port}/?debug&q=${q}`);
  await page.waitForFunction(() => window.__SHIPIT__?.state() === 'desk', null, { timeout: 20000 });
  await page.waitForTimeout(1500);
  const out = await page.evaluate(() => {
    const s = window.__SHIPIT__; const info = s.info(); const scene = s.scene?.() ?? null;
    return { info, hasScene: !!scene };
  });
  console.log(JSON.stringify(out.info));
  const groups = await page.evaluate(() => {
    const res = {}; const scene = window.__SHIPIT_SCENE__;
    if (!scene) return null;
    scene.traverseVisible((o) => {
      if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
      let top = o; const path = [];
      while (top.parent && top.parent.parent) { path.unshift(top.name || top.type); top = top.parent; }
      const key = path.slice(0, 3).join(' / ');
      const mats = Array.isArray(o.material) ? o.material.length : 1;
      res[key] = (res[key] ?? 0) + mats * (o.castShadow ? 2 : 1);
    });
    return Object.entries(res).sort((a, b) => b[1] - a[1]).slice(0, 30);
  });
  console.log(groups ? groups.map(([k, v]) => `${String(v).padStart(4)}  ${k}`).join('\n') : 'Szene nicht erreichbar (__SHIPIT_SCENE__ fehlt)');
} finally { await browser.close(); try { process.kill(-server.pid); } catch {} }
