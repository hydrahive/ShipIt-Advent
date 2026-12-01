// npm run build && node tests/tools/r9-shots.mjs [--desk-only]
// PROBE_PORT=18289, SHIPIT_SCREENSHOTS=<Ausgabeordner>, CHROMIUM_EXECUTABLE optional.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { assertPortFree } from './port-guard.mjs';

const project = fileURLToPath(new URL('../../', import.meta.url));
const gitDir = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: project, encoding: 'utf8' }).trim();
const timestamp = new Date().toISOString().replaceAll(':', '-');
const output = resolve(process.env.SHIPIT_SCREENSHOTS ?? join(dirname(gitDir), '_work', 'r9', timestamp));
const port = Number(process.env.PROBE_PORT ?? 18289);
const url = `http://127.0.0.1:${port}`;
const onlyDesk = process.argv.includes('--desk-only');
const shots = {
  'r9-schreibtisch': { position: [0,70,260], target: [0,0,0], fov: 35 },
  'r9-kugel-nah': { position: [0,10,205], target: [0,-19,0], fov: 47 },
  'r9-dorf': { position: [11,1.72,14], target: [-9,2.1,-13], fov: 65 },
  'r9-nikolaus': { position: [-20,-98.68,1.3], target: [-20,-98.98,-1.48], fov: 57 },
};
await assertPortFree(port);
await mkdir(output, { recursive: true });
let server, browser;
try {
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--host', '127.0.0.1', '--strictPort', '--bypass-lock'],
    { cwd: project, detached: true });
  await writeFile(join(output, 'preview.pid'), `${server.pid}\n`);
  await new Promise((ok, fail) => {
    const timer = setTimeout(() => fail(new Error('Preview nicht bereit')), 10000);
    server.stdout.on('data', data => { if (data.toString().includes(url)) { clearTimeout(timer); ok(); } });
    server.stderr.on('data', data => process.stderr.write(data));
    server.once('error', e => { clearTimeout(timer); fail(e); });
    server.once('exit', code => { clearTimeout(timer); fail(new Error(`Preview beendet (${code})`)); });
  });
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(45000);
  const errors = [], metrics = {};
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  await page.goto(`${url}/?debug`);
  await page.waitForFunction(() => window.__SHIPIT__?.info().render.calls > 0);
  await page.selectOption('#quality', 'medium');
  await page.addStyleTag({ content: '.ship-ui { visibility:hidden!important }' });
  await page.evaluate(() => {
    const renderer = window.__SHIPIT_TUNE__.renderer;
    const render = renderer.render;
    renderer.render = function (scene, camera) {
      const shot = window.__R9_SHOT__;
      if (shot && scene === window.__SHIPIT_SCENE__) {
        camera.position.set(...shot.position);
        camera.lookAt(...shot.target);
        camera.fov = shot.fov;
        camera.updateProjectionMatrix();
      }
      return render.call(this, scene, camera);
    };
  });
  async function capture(name) {
    await page.evaluate(shot => { window.__R9_SHOT__ = shot; }, shots[name]);
    await page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok)))));
    const file = join(output, `${name}.png`);
    await page.screenshot({ path: file, scale: 'css' });
    metrics[name] = await page.evaluate(() => window.__SHIPIT__.info().render.calls);
    assert.ok(metrics[name] > 0 && metrics[name] < 300);
    console.log(`${file}: ${metrics[name]} Draw Calls`);
  }
  await capture('r9-schreibtisch');
  if (!onlyDesk) {
    await capture('r9-kugel-nah');
    await page.evaluate(() => {
      window.__R9_SHOT__ = null;
      document.querySelector('#start').click();
      window.__SHIPIT__.skipFlyin();
    });
    await page.waitForFunction(() => window.__SHIPIT__.state() === 'village');
    await capture('r9-dorf');
    await page.evaluate(() => {
      window.__R9_SHOT__ = null;
      const d = window.__SHIPIT__, [x,,z] = d.anchors()['door:livingroom'];
      d.teleport(x, z);
    });
    await page.waitForFunction(() => window.__SHIPIT__.snapshot().nearest === 'door:livingroom');
    await page.keyboard.press('e');
    await page.waitForFunction(() => window.__SHIPIT__.state() === 'interior');
    await page.waitForFunction(() => window.__SHIPIT_SCENE__.getObjectByName('model:santa'));
    await page.evaluate(() => window.__SHIPIT__.teleport(-20, -1.7));
    await page.keyboard.down('s');
    try {
      await page.waitForFunction(() => window.__SHIPIT_SCENE__.getObjectByName('santa').rotation.y < 1 && window.__SHIPIT__.snapshot().position[2] > -1.55);
      await page.evaluate(() => window.__SHIPIT__.go('pause'));
    } finally { await page.keyboard.up('s'); }
    await capture('r9-nikolaus');
  }
  assert.deepEqual(errors, []);
  await writeFile(join(output, 'messung.json'), JSON.stringify({ width: 1280, height: 720, quality: 'medium', shots, metrics }, null, 2) + '\n');
} finally {
  try { await browser?.close(); } finally {
    if (server?.pid && server.exitCode === null && server.signalCode === null) {
      const stopped = new Promise(ok => server.once('exit', ok));
      try { process.kill(-server.pid, 'SIGTERM'); } catch (e) { if (e.code !== 'ESRCH') throw e; }
      await stopped;
    }
  }
  await assertPortFree(port);
  console.log(`Preview beendet, Port ${port} frei.`);
}
