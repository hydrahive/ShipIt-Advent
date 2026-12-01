// npm run build && node tests/tools/r9-shots.mjs [--desk-only]
// PROBE_PORT=18289, SHIPIT_SCREENSHOTS=<Ausgabeordner>, CHROMIUM_EXECUTABLE optional.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { deskShot, roomShot } from './layout-camera.mjs';
import { GLOBE_CENTER, GLOBE_RADIUS } from '../../src/config/layout.ts';
import { assertPortFree } from './port-guard.mjs';

const project = fileURLToPath(new URL('../../', import.meta.url));
const gitDir = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: project, encoding: 'utf8' }).trim();
const timestamp = new Date().toISOString().replaceAll(':', '-');
const output = resolve(process.env.SHIPIT_SCREENSHOTS ?? join(dirname(gitDir), '_work', 'r9', timestamp));
const port = Number(process.env.PROBE_PORT ?? 18289);
const url = `http://127.0.0.1:${port}`;
const cabinShots = process.argv.includes('--cabin');
const cabinOn = process.argv.includes('--cabin-on');
const local = ([x,y,z]) => [x * 800, GLOBE_CENTER.y + (y-.995) * 800, z * 800];
const cabinShot = (position,target,fov) => ({position:local(position),target:local(target),fov});
const onlyDesk = process.argv.includes('--desk-only');
const shots = {
  'k1-totale': cabinShot([.10,1.31,1.68],[.07,1.02,-.35],55),
  'k1-kamin': cabinShot([.94,1.12,.66],[.82,.48,-.55],49),
  'k1-kamin-aus': cabinShot([.94,1.12,.66],[.82,.48,-.55],49),
  'k1-fenster': cabinShot([-.44,1.39,-.19],[-.65,1.41,-1.13],58),
  'r9-schreibtisch': deskShot([0,70,260], [0,0,0], 35),
  'r9-kugel-nah': deskShot([0,10,205], [0,-19,0], 47),
  'r9-dorf': { position: [11,1.72,14], target: [-9,2.1,-13], fov: 65 },
  'r9-nikolaus': roomShot([-20,-98.68,1.3], [-20,-98.98,-1.48], 57),
  'g1-frontal': { position: [0,GLOBE_CENTER.y,3.8 * GLOBE_RADIUS], target: [0,GLOBE_CENTER.y,0], fov: 37 },
  'h5-kuppelblick': { position: [11,3,14], target: [0,16,-14], fov: 68 },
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
  await page.goto(`${url}/?debug${cabinOn ? '&ff=cabin:1' : ''}${cabinShots ? '&manualClock' : ''}`);
  if (cabinShots) {
    await page.waitForFunction(() => window.__SHIPIT__?.manualClock);
    await page.evaluate(() => window.__SHIPIT__.step(.05));
  }
  await page.waitForFunction(() => window.__SHIPIT__?.info().render.calls > 0);
  await page.selectOption('#quality', 'medium');
  async function setupCamera() {
    await page.addStyleTag({ content: '.ship-ui, #christmas-card { visibility:hidden!important }' });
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
  }
  await setupCamera();
  async function advance(count, draw = true) {
    await page.evaluate(([n, draw]) => {
      for (let i=0;i<n;i++) window.__SHIPIT__.step(.05, draw && i===n-1);
    }, [count, draw]);
  }
  async function capture(name) {
    await page.evaluate(shot => { window.__R9_SHOT__ = shot; }, shots[name]);
    if (cabinShots) await advance(2);
    else await page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok)))));
    const file = join(output, `${name}.png`);
    await page.screenshot({ path: file, scale: 'css' });
    metrics[name] = await page.evaluate(() => window.__SHIPIT__.info().render.calls);
    assert.ok(metrics[name] > 0 && metrics[name] < 300);
    if (cabinOn && name === 'k1-totale') assert.ok(metrics[name] <= 240, `K12-Totale: ${metrics[name]} Draw Calls (Budget 240)`);
    console.log(`${file}: ${metrics[name]} Draw Calls`);
  }
  if (cabinShots) {
    for (const name of ['k1-totale','k1-kamin','k1-fenster']) await capture(name);
    if (cabinOn) {
      await page.evaluate(() => { window.__R9_SHOT__ = null; window.__SHIPIT__.aimCabin('fire'); });
      await advance(30);
      await page.screenshot({path:join(output,'k1-sitzplatz-kamin.png')});
      await page.evaluate(() => window.__SHIPIT_CABIN_WORLD__.controls.setFire(false));
      await advance(40, false);
      assert.ok(await page.evaluate(() => window.__SHIPIT_CABIN_WORLD__.controls.fireLevel() < .025));
      await capture('k1-kamin-aus');
      await page.evaluate(() => {
        const c = window.__SHIPIT_CABIN_WORLD__;
        c.controls.setCandle(false); c.controls.setLamp(false);
      });
      await advance(40, false);
      await page.waitForFunction(() => {
        const c = window.__SHIPIT_CABIN_WORLD__;
        return c.root.getObjectByName('desk-candle-light').intensity < 450;
      });
      await page.evaluate(() => { window.__R9_SHOT__ = null; document.querySelector('#start').click(); });
      await advance(76);
      assert.equal(await page.evaluate(() => window.__SHIPIT__.state()), 'village');
      await capture('h5-kuppelblick');
    }
  } else {
  await capture('r9-schreibtisch');
  await capture('r9-kugel-nah');
  await capture('g1-frontal');
  if (!onlyDesk) {
    if (process.argv.includes('--flight')) {
      await page.goto(`${url}/?debug&manualClock`);
      await page.waitForFunction(() => window.__SHIPIT__?.manualClock);
      await page.addStyleTag({ content: '.ship-ui, #christmas-card { visibility:hidden!important }' });
      await page.evaluate(() => { const d = window.__SHIPIT__; d.step(.05); document.querySelector('#start').click(); });
      const distances = [];
      for (const [index, steps] of [7, 24, 26].entries()) {
        const camera = await page.evaluate(steps => {
          const d = window.__SHIPIT__;
          for (let i = 1; i < steps; i++) d.step(.05, false);
          d.step(.05); return d.snapshot().camera;
        }, steps);
        distances.push(Math.hypot(camera[0] - GLOBE_CENTER.x, camera[1] - GLOBE_CENTER.y, camera[2] - GLOBE_CENTER.z));
        await page.screenshot({path: join(output, `einflug-${index + 1}.png`)});
      }
      assert.ok(distances[0] > GLOBE_RADIUS && distances[2] < GLOBE_RADIUS && distances[1] < distances[0]);
      console.log('Einflug: Kameraabstände zum Kugelzentrum', distances.map(d => d.toFixed(2)).join(' → '));
      await page.goBack();
      await page.waitForFunction(() => window.__SHIPIT__?.info().render.calls > 0);
      await setupCamera();
    }
    await page.evaluate(() => {
      window.__R9_SHOT__ = null;
      document.querySelector('#start').click();
      window.__SHIPIT__.skipFlyin();
    });
    await page.waitForFunction(() => window.__SHIPIT__.state() === 'village');
    await capture('r9-dorf');
    await page.waitForFunction(() => window.__SHIPIT_SCENE__.getObjectByName('globe-glass').material.isShaderMaterial);
    await capture('h5-kuppelblick');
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
