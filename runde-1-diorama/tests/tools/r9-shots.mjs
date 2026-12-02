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
const candleOnly = process.argv.includes('--candle');
const cabinShots = candleOnly || process.argv.includes('--cabin');
const cabinOn = candleOnly || process.argv.includes('--cabin-on');
const flightShots = process.argv.includes('--flight');
const flightOnly = process.argv.includes('--flight-only');
const filmOnly = process.argv.includes('--film');
const snowOnly = process.argv.includes('--snow');
// Lead #101: R9_FLAGS (main) und SHIPIT_FLAGS (Dorf-Branches) gelten beide.
const flags = [cabinOn ? 'cabin:1' : '', process.env.R9_FLAGS ?? '', process.env.SHIPIT_FLAGS ?? ''].filter(Boolean).join(',');
const pageUrl = new URL('/?debug', url);
if (flags) pageUrl.searchParams.set('ff', flags);
const local = ([x,y,z]) => [x * 800, GLOBE_CENTER.y + (y-.995) * 800, z * 800];
const cabinShot = (position,target,fov) => ({position:local(position),target:local(target),fov});
const onlyDesk = process.argv.includes('--desk-only');
const shots = {
  'kerze-nah': cabinShot([.26,.907,.285],[.211,.874,.051],27),
  'k1-totale': cabinShot([.10,1.31,1.68],[.07,1.02,-.35],55),
  'k1-kamin': cabinShot([.94,1.12,.66],[.82,.48,-.55],49),
  'k1-kamin-aus': cabinShot([.94,1.12,.66],[.82,.48,-.55],49),
  'k1-fenster': cabinShot([-.44,1.39,-.19],[-.65,1.41,-1.13],58),
  'r9-schreibtisch': deskShot([0,70,260], [0,0,0], 35),
  'r9-kugel-nah': deskShot([0,10,205], [0,-19,0], 47),
  'p4-finale': { position: [1,3.8,24], target: [0,10,-16], fov: 63 },
  'r9-dorf': { position: [11,1.72,14], target: [-9,2.1,-13], fov: 65 },
  'r9-nikolaus': roomShot([-20,-98.68,1.3], [-20,-98.98,-1.48], 57),
  'g1-frontal': { position: [0,GLOBE_CENTER.y,3.8 * GLOBE_RADIUS], target: [0,GLOBE_CENTER.y,0], fov: 37 },
  'h5-kuppelblick': { position: [11,3,14], target: [0,16,-14], fov: 68 },
};
await assertPortFree(port);
await mkdir(output, { recursive: true });
let server, browser;
try {
  const dist = process.env.SHIPIT_DIST ?? process.env.R9_DIST; // Lead #108: beide Namen gelten
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--host', '127.0.0.1', '--strictPort', '--bypass-lock', ...(dist ? ['--outDir', dist] : [])],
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
    args: process.env.R9_GPU === 'vulkan'
      ? ['--use-gl=angle', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--ignore-gpu-blocklist']
      : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(45000);
  const errors = [], metrics = {};
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  if (filmOnly) await page.addInitScript(() => {
    let seed = 0x348e;
    Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  });
  const startUrl = new URL(pageUrl);
  if (cabinShots || snowOnly) startUrl.searchParams.set('manualClock', '');
  await page.goto(startUrl.href);
  if (cabinShots || snowOnly) await page.waitForFunction(() => window.__SHIPIT__?.manualClock);
  if (candleOnly) {
    await page.waitForFunction(() => {
      const gl = window.__SHIPIT_TUNE__.renderer.getContext();
      if (gl.isContextLost()) return false;
      window.__SHIPIT__.step(.05);
      return !gl.isContextLost() && window.__SHIPIT__.info().render.calls > 0;
    }, null, { polling: 150 });
  } else if (cabinShots && !snowOnly) await page.evaluate(() => window.__SHIPIT__.step(.05));
  if (!snowOnly) await page.waitForFunction(() => window.__SHIPIT__?.info().render.calls > 0);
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
  async function captureFlight() {
    const manual = new URL(pageUrl); manual.searchParams.set('manualClock', '');
    const level = process.env.R9_QUALITY ?? 'medium';
    await page.goto(manual.href, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__SHIPIT__?.manualClock);
    await page.selectOption('#quality', level);
    await page.addStyleTag({ content: '.ship-ui > :not(#flash), #christmas-card { visibility:hidden!important }' });
    const dpr = { center: GLOBE_CENTER, radius: GLOBE_RADIUS };
    await page.evaluate(() => { window.__SHIPIT__.step(.04); document.querySelector('#start').click(); });
    const lens = await page.evaluate(() => window.__SHIPIT__.flags.transition);
    let t = 0;
    for (const [index, threshold] of [1.73, 1, .77].entries()) {
      const sample = await page.evaluate(({ t, threshold, center, radius }) => {
        const d = window.__SHIPIT__;
        let radial;
        const dt = .02;
        do {
          d.step(dt, false); t += dt;
          const [x,y,z] = d.snapshot().camera;
          radial = Math.hypot(x-center.x, y-center.y, z-center.z) / radius;
        } while (radial > threshold && d.state() === 'flyin' && t < 5);
        d.step(.001); t += .001;
        const flash = document.querySelector('#flash').getAnimations()[0];
        if (flash) { flash.pause(); flash.currentTime = threshold === 1 ? 80 : 350; }
        return { t, radial, ...d.fxInfo().post, calls: d.info().render.calls };
      }, { t, threshold, ...dpr });
      t = sample.t;
      assert.ok(sample.radial <= threshold && sample.t < (lens ? 4.5 : 3.5));
      if (lens && level !== 'low') {
        if (index === 0) assert.ok(sample.focus > .5);
        if (index === 1) assert.ok(sample.cross > .5);
        if (index === 2) assert.equal(sample.cross, 0);
      }
      const name = `einflug-${index + 1}`;
      await page.screenshot({path: join(output, `${name}.png`)});
      metrics[name] = sample;
      console.log(name, JSON.stringify(sample));
      assert.ok(sample.calls > 0 && sample.calls < 300, `${name}: ${sample.calls} Draw Calls`);
    }
    const trip = await page.evaluate(({ t, duration }) => {
      const d = window.__SHIPIT__;
      const advance = seconds => { for (let k = 0; k < Math.ceil(seconds / .04); k++) d.step(.04, false); d.step(.001); };
      advance(duration - t + .04);
      const landed = d.state();
      const crossedIn = window.__SHIPIT_AUDIO__['sfx:whoosh'];
      d.go('pause'); d.go('flyout');
      advance(duration + .04);
      return { landed, returned: d.state(), crossedIn, crossedOut: window.__SHIPIT_AUDIO__['sfx:whoosh'], post: d.fxInfo().post };
    }, { t, duration: lens ? 4.5 : 3.5 });
    assert.deepEqual([trip.landed, trip.returned, trip.crossedIn, trip.crossedOut], ['village', 'desk', 1, 2]);
    if (trip.post.bars !== undefined) assert.equal(trip.post.bars, 0);
    assert.equal(trip.post.focus, 0); assert.equal(trip.post.cross, 0);
    console.log('Hin- und Rückflug OK:', JSON.stringify(trip));
    if (!flightOnly) {
      await page.goto(pageUrl.href);
      await page.waitForFunction(() => window.__SHIPIT__?.info().render.calls > 0);
      await setupCamera();
    }
  }
  const filmCheck = process.argv.includes('--film-check');
  if (filmCheck) {
    const manual = new URL(pageUrl); manual.searchParams.set('manualClock', '');
    await page.goto(manual.href, { waitUntil: 'networkidle' });
    const result = await page.evaluate(() => {
      const d = window.__SHIPIT__, cabin = window.__SHIPIT_CABIN_WORLD__;
      if (!d.flags.filmlook || !cabin) throw new Error('Filmlook und Hütte erforderlich');
      const march = n => { for (let i=0; i<n; i++) d.step(.04, false); };
      const post = () => d.fxInfo().post;
      march(32); d.step(.04);
      const on = post().warmth, desk = post().bars;
      cabin.controls.setFire(false); march(75); d.step(.04);
      const off = post().warmth;
      d.go('flyin'); march(25); d.step(.04);
      const into = post().bars;
      march(100); d.step(.04);
      const village = post().bars, landed = d.state();
      d.go('pause'); d.go('flyout'); march(25); d.step(.04);
      const out = post().bars;
      march(100); d.step(.04);
      return {on,off,desk,into,village,out,returned:d.state(),end:post().bars,landed,aspect:innerWidth/innerHeight};
    });
    console.log('Film-Funktionsprüfung', JSON.stringify(result));
    assert.ok(result.on - result.off > .5, 'Kamin muss die Farbtemperatur ändern');
    assert.deepEqual([result.desk,result.village,result.end,result.landed,result.returned],[0,0,0,'village','desk']);
    const expected = .5 * (1-result.aspect/2.39);
    assert.ok(Math.abs(result.into-expected)<.001 && Math.abs(result.out-expected)<.001);
    metrics.film = result;
  }
  if (snowOnly) {
    await page.waitForLoadState('networkidle');
    const advance = async (target, name) => {
      const sample = await page.evaluate(({ target, shot }) => {
        const d = window.__SHIPIT__;
        window.__R9_SHOT__ = shot;
        for (let i=1; i<=target; i++) d.step(.02, i === target);
        return { ...d.fxInfo().liquidSnow, calls: d.info().render.calls };
      }, { target, shot: cabinOn ? shots['k1-totale'] : shots['r9-kugel-nah'] });
      await page.screenshot({path:join(output, `${name}.png`)});
      metrics[name] = sample;
      console.log(name, JSON.stringify(sample));
      assert.equal(sample.outside, 0);
    };
    await advance(1500, 'ruhe-30s');
    await page.evaluate(() => document.getElementById('shake').click());
    let last = 0;
    for (const [seconds, name] of [[.5,'0-5s'], [2,'2s'], [6,'6s'], [18,'18s']]) {
      await advance(Math.round((seconds-last)*50), `schuetteln-${name}`); last = seconds;
    }
    if (await page.evaluate(() => window.__SHIPIT__.flags.kugelSchnee)) {
      const rest = metrics['ruhe-30s'], final = metrics['schuetteln-18s'];
      assert.ok(rest.airborne > 0 && rest.ambientAirborne / rest.total >= .04 && rest.ambientAirborne / rest.total <= .08);
      assert.ok(metrics['schuetteln-0-5s'].highest >= .9 * final.ceiling);
      assert.ok(final.awake < .25 * final.total);
    }
  }
  if (flightShots || flightOnly) await captureFlight();
  if (flightOnly || filmCheck || snowOnly) { /* Nur die angeforderte Prüfung. */ }
  else if (filmOnly) {
    await page.evaluate(() => { const d = window.__SHIPIT__; d.go('flyin'); d.skipFlyin(); });
    await page.waitForFunction(() => window.__SHIPIT__.state() === 'village');
    assert.equal(await page.evaluate(() => window.__SHIPIT__.fxInfo().post.bars), 0);
    await capture('r9-dorf');
    await capture('h5-kuppelblick');
    assert.equal(await page.evaluate(() => window.__SHIPIT__.finale()), true);
    await page.waitForFunction(() => window.__SHIPIT__.fxInfo().fireworks > 0);
    await capture('p4-finale');
    console.log('Filmlook:', JSON.stringify(await page.evaluate(() => window.__SHIPIT__.fxInfo().post)));
  }
  else if (candleOnly) {
    await page.waitForLoadState('networkidle');
    const gpu = await page.evaluate(() => {
      const gl = window.__SHIPIT_TUNE__.renderer.getContext();
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      return info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
    });
    console.log('GPU:', gpu);
    if (process.env.R9_GPU === 'vulkan') assert.ok(gpu?.includes('Vulkan') && !gpu.includes('SwiftShader'));
    await capture('kerze-nah');
    await capture('k1-totale');
  }
  else if (cabinShots) {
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
