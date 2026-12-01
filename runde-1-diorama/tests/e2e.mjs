import { FLY_RADIUS, GLOBE_CENTER } from '../src/config/layout.ts';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertPortFree } from './tools/port-guard.mjs';
import { chromium } from 'playwright-core';

// node tests/e2e.mjs — startet eigenen Vite-Server auf 18200.
// SHIPIT_URL=http://127.0.0.1:18201/… nutzt stattdessen einen vorhandenen Server.
// SHIPIT_POINTER_LOCK=1 prüft zusätzlich den normalen Browserpfad ohne Debug-Hooks.
const project = fileURLToPath(new URL('../', import.meta.url));
const gitDir = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: project, encoding: 'utf8' }).trim();
const output = resolve(process.env.SHIPIT_SCREENSHOTS ?? join(dirname(gitDir), '_work', 'gameplay'));
const executablePath = process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome');
const url = new URL(process.env.SHIPIT_URL ?? 'http://127.0.0.1:18200/');
if (!process.env.SHIPIT_URL) await assertPortFree(Number(url.port));
url.searchParams.set('debug', '');
let server;
let browser;
let page;
const errors = [];

try {
  await mkdir(output, { recursive: true });
  if (!process.env.SHIPIT_URL) {
    await new Promise((ready, reject) => {
      let startup = '';
      const limit = setTimeout(() => reject(new Error(`Vite startet nicht:\n${startup}`)), 8000);
      server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '18200', '--strictPort'], { cwd: project });
      const receive = (chunk) => { startup += chunk.toString(); if (startup.includes('http://127.0.0.1:18200/')) { clearTimeout(limit); ready(); } };
      server.stdout.on('data', receive); server.stderr.on('data', receive);
      server.on('error', (error) => { clearTimeout(limit); reject(error); });
      server.on('exit', (code) => { clearTimeout(limit); reject(new Error(`Vite beendet (${code}):\n${startup}`)); });
    });
  }
  browser = await chromium.launch({ executablePath, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.setDefaultTimeout(15000);
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (res) => { if (res.status() >= 400) errors.push(`HTTP ${res.status()}: ${res.url()}`); });

  const evaluate = (fn, arg) => page.evaluate(fn, arg);
  const wait = (fn, arg, timeout = 10000) => page.waitForFunction(fn, arg, { timeout });
  const state = (name) => wait((name) => window.__SHIPIT__.state() === name, name);
  const snapshot = () => evaluate(() => window.__SHIPIT__.snapshot());
  const eventCount = (name) => evaluate((name) => window.__SHIPIT__.events.filter((e) => e.name === name).length, name);
  const text = (id) => page.locator(id).textContent();
  const press = (key) => page.keyboard.press(key);
  const hold = async (keys, work) => {
    for (const key of keys) await page.keyboard.down(key);
    try { await work(); } finally { for (const key of keys.reverse()) await page.keyboard.up(key); }
  };
  const aim = (dx, dy = 0) => evaluate(([dx, dy]) => window.__SHIPIT__.look(dx, dy), [dx, dy]);
  const teleport = (x, z) => evaluate(([x, z]) => window.__SHIPIT__.teleport(x, z), [x, z]);
  async function byAnchor(id, hook = false) {
    const [x, , z] = await evaluate((id) => window.__SHIPIT__.anchors()[id], id);
    assert.equal(await teleport(x, z), true);
    await wait((id) => window.__SHIPIT__.snapshot().nearest === id && !document.querySelector('#prompt').hidden, id);
    if (hook) assert.equal(await evaluate(() => window.__SHIPIT__.interactNearest()), true);
    else await press('e');
  }
  async function station(number, name, extra = '') {
    const path = join(output, `${number}-${name}.png`);
    await page.screenshot({ path });
    const info = await evaluate(() => window.__SHIPIT__.info());
    assert.ok(info.render.calls > 0 && info.render.calls < 300, `Draw Calls ${name}: ${info.render.calls}`);
    console.log(`${number} ${name}: ${info.render.calls} Draw Calls · ${path}${extra ? ` · ${extra}` : ''}`);
  }

  const navigationStart = performance.now();
  await page.goto(url.href, { waitUntil: 'commit', timeout: 10000 });
  await wait(() => window.__SHIPIT__?.state() === 'desk' && window.__SHIPIT__.info().render.calls > 0);
  const loadMs = performance.now() - navigationStart;
  const startInfo = await evaluate(() => ({ cabin: Boolean(window.__SHIPIT__.cabin),
    timings: performance.getEntriesByType('measure').filter(entry => entry.name.startsWith('shipit:'))
      .map(entry => [entry.name, Math.round(entry.duration)]) }));
  console.log('Startmessung', Math.round(loadMs), 'ms', JSON.stringify(startInfo));
  assert.ok(loadMs < Number(process.env.SHIPIT_FIRST_FRAME_MS ?? 10000), `Ladezeit ${Math.round(loadMs)} ms`);
  assert.equal(await evaluate(() => window.__SHIPIT__.go('sleigh')), false, 'Ungültiger Zustandswechsel');
  await station('01', 'schreibtisch', `erster Frame ${Math.round(loadMs)} ms`);
  const initial = await snapshot();
  if (startInfo.cabin) {
    // The cabin has a fixed eye position and turns only on a drag, not hover.
    const cabinYaw = await evaluate(() => window.__SHIPIT__.cabin().yaw);
    const canvas = await page.locator('canvas').boundingBox();
    assert.ok(canvas);
    const x = canvas.x + canvas.width * .49, y = canvas.y + canvas.height * .45;
    await page.mouse.move(x, y); await page.mouse.down();
    await page.mouse.move(x + 115, y - 25, { steps: 4 }); await page.mouse.up();
    // 115 px × 0,0028 rad/px ergeben −0,322 rad nach dem Nachführen.
    await wait(yaw => Math.abs(window.__SHIPIT__.cabin().yaw - yaw + .322) < .02, cabinYaw);
  } else {
    await page.mouse.move(900, 20);
    await wait(start => {
      const pos = window.__SHIPIT__.snapshot().camera;
      return Math.abs(pos[0] - start[0]) > 6 && Math.abs(pos[1] - start[1]) > 3;
    }, initial.camera);
  }
  await page.click('#shake');
  assert.equal(await eventCount('shake'), 1);
  await station('02', 'schuetteln', 'Federwackeln ausgelöst');
  await page.click('#music'); assert.match(await text('#music'), /aus/);
  await page.click('#music'); assert.match(await text('#music'), /an/);
  await page.selectOption('#quality', 'low'); assert.equal(await eventCount('quality:change'), 1);
  await page.mouse.move(480, 270);
  // In der Seite messen, damit Screenshot und Playwright-Latenz die Flugdauer nicht verfälschen.
  await evaluate(() => {
    let start = 0, flightMs = 0, flashed = false;
    const inspect = (t) => {
      const s = window.__SHIPIT__.state();
      if (s === 'flyin' && !start) start = t;
      if (start && document.querySelector('#flash').getAnimations().length) flashed = true;
      if (s === 'village' && start) {
        flightMs = t - start; window.__flightCheck = { flightMs, flashed }; return;
      }
      requestAnimationFrame(inspect);
    };
    requestAnimationFrame(inspect);
  });
  await page.click('#start'); await state('flyin'); await station('03', 'einflug');
  await state('village'); await wait(() => window.__flightCheck);
  const flight = await evaluate(() => window.__flightCheck);
  const transition = await evaluate(() => window.__SHIPIT__.flags.transition);
  // Lead #123: Auf echter GPU (Vulkan) misst der Einflug genau 4 500 ms (main und Maus-Fix gleich,
  // _work/lead-tests/123-maus). Unter SwiftShader dauert ein Bild hier >1 s; die Wanduhr endet dann
  // erst an der nächsten Bildgrenze. Untergrenze bleibt streng, Obergrenze trägt eine Bilddauer Puffer.
  const nominal = transition ? 4500 : 3500;
  assert.ok(flight.flashed && flight.flightMs >= nominal - 500 && flight.flightMs <= nominal + 2500, JSON.stringify(flight));
  assert.equal((await snapshot()).data.view, 'third');
  await station('04', 'dorf-third', `Einflug ${Math.round(flight.flightMs)} ms, Glasblitz erkannt`);
  await press('v'); await wait(() => window.__SHIPIT__.snapshot().data.view === 'first');
  const ego = await snapshot(); assert.ok(Math.abs(ego.camera[2] - ego.position[2]) < .02);
  assert.equal(ego.lock, false, 'Der Debug-Durchlauf darf keinen Pointer Lock benötigen');
  await station('05', 'dorf-first');
  // Beide Pointer-Lock-Achsen nutzen jetzt 0,0018 rad/px.
  await aim(180, 15); await wait(() => {
    const { yaw, pitch } = window.__SHIPIT__.snapshot();
    return Math.abs(yaw + .324) < .01 && Math.abs(pitch + .177) < .01;
  });
  await aim(-180, -15); await wait(() => Math.abs(window.__SHIPIT__.snapshot().yaw) < .02);
  await hold(['w'], () => wait(() => window.__SHIPIT__.snapshot().position[2] < 11));
  await hold(['s'], () => wait(() => window.__SHIPIT__.snapshot().position[2] > 11.6));
  await hold(['a'], () => wait(() => window.__SHIPIT__.snapshot().position[0] < -1));
  await hold(['Shift', 'd'], () => wait(() => window.__SHIPIT__.snapshot().position[0] > .3));
  await press('Space'); await wait(() => window.__SHIPIT__.snapshot().position[1] > .35);
  await wait(() => Math.abs(window.__SHIPIT__.snapshot().position[1] - window.__SHIPIT__.snapshot().ground) < 0.03);
  // Baum (Radius 2,5 m) und Bäckerei (Radius 4 m) blockieren bei gleicher Vorwärtsrichtung.
  for (const [label, x, z, centerZ, minDistance] of [['Baum', 0, 5, 0, 2.85], ['Bäckerei', -18, -1.5, -8, 4.35]]) {
    assert.equal(await teleport(x, z), true);
    await hold(['w'], async () => {
      await wait((edge) => window.__SHIPIT__.snapshot().position[2] <= edge, centerZ + minDistance + .09);
      const edge = (await snapshot()).position[2];
      // 12 Renderframes später steht der weiterhin nach vorne laufende Spieler immer noch am Rand.
      await evaluate(() => new Promise((done) => {
        let frames = 12;
        const tick = () => --frames > 0 ? requestAnimationFrame(tick) : done();
        requestAnimationFrame(tick);
      }));
      const actual = (await snapshot()).position[2] - centerZ;
      assert.ok(actual >= minDistance && Math.abs(edge - centerZ - actual) < .1, `${label}: Abstand ${actual}`);
      console.log(`Kollision ${label}: Abstand ${actual.toFixed(2)} m`);
    });
  }
  await press('v'); await wait(() => window.__SHIPIT__.snapshot().data.view === 'third');
  for (const [index, house, prop] of [['06', 'bakery', 'oven:bakery'], ['07', 'livingroom', 'fireplace:livingroom']]) {
    await byAnchor(`door:${house}`); await state('interior');
    const inside = await snapshot();
    assert.equal(inside.data.currentHouse, house);
    assert.deepEqual(inside.roots, { desk: false, village: false, interiors: true });
    await byAnchor(prop); await wait((prop) => window.__SHIPIT__.snapshot().data.flags[prop] === true, prop);
    await station(index, house, await text('#toast'));
    await byAnchor(`exit:${house}`); await state('village');
    assert.deepEqual((await snapshot()).roots, { desk: true, village: true, interiors: false });
  }

  for (const npc of ['snowman', 'baker']) {
    await byAnchor(`npc:${npc}`);
    await page.locator(`#speech[data-npc=${npc}]`).waitFor({ state: 'visible' });
    assert.equal(await page.locator('#speech p').count(), 2);
    if (npc === 'snowman') await station('08', 'npc');
  }
  await byAnchor('sleigh'); await state('sleigh');
  await wait(() => window.__SHIPIT__.snapshot().camera[1] > 2 && window.__SHIPIT__.snapshot().yaw > .4);
  await aim(0, -300);
  // Lead #119: Mit cabin läuft SwiftShader langsamer; der dt-Deckel verlängert den Steigflug.
  await hold(['w'], () => wait(() => window.__SHIPIT__.snapshot().position[1] > 15, null, 45000));
  await aim(0, 276); // von +35° auf etwa −3°, gleicht den leichten Auftrieb aus
  const beforeTurn = (await snapshot()).yaw;
  await aim(145); await wait((yaw) => window.__SHIPIT__.snapshot().yaw < yaw - .3, beforeTurn);
  await press('e'); await wait(() => document.querySelector('#toast').textContent.includes('Erst landen'));
  await hold(['w'], () => wait(() => window.__SHIPIT__.snapshot().data.flags.sleighDeflections > 0, null, 45000));
  const [fx, fy, fz] = (await snapshot()).position;
  const distance = Math.hypot(fx - GLOBE_CENTER.x, fy - GLOBE_CENTER.y, fz - GLOBE_CENTER.z);
  assert.ok(distance > FLY_RADIUS - 4 && distance <= FLY_RADIUS + .05 && fy > 10, `Umlenkung bei d=${distance}`);
  await station('09', 'schlitten-flug', `Umlenkung bei ${distance.toFixed(2)} m`);
  await aim(0, 300);
  await hold(['s'], () => wait(() => document.querySelector('#prompt').textContent.includes('Schlitten verlassen'), null, 60000));
  { const s = await snapshot(); assert.ok(Math.abs(s.position[1] - s.ground) < 0.03, `Landung y=${s.position[1]} Boden=${s.ground}`); }
  await station('10', 'schlitten-landung');
  await press('e'); await state('village');
  assert.equal(await eventCount('sleigh:enter'), 1);
  assert.equal(await eventCount('sleigh:exit'), 1);

  await byAnchor('npc:elf', true);
  await page.locator('#speech[data-npc=elf]').waitFor({ state: 'visible' });
  assert.equal(await page.locator('#speech p').count(), 2);
  assert.match(await text('#quests'), /5 Geschenke verteilen · 0\/5/);
  await station('11', 'quest-start');
  const targets = await evaluate(() => Object.keys(window.__SHIPIT__.anchors()).filter((id) => id.startsWith('present:')));
  assert.deepEqual(targets, ['present:bakery', 'present:livingroom', 'present:chapel', 'present:house5', 'present:house6']);
  for (const [i, id] of targets.entries()) {
    await byAnchor(id);
    await wait((n) => window.__SHIPIT__.snapshot().data.presents === n, i + 1);
    console.log(`Geschenk ${i + 1}/5: ${id.split(':')[1]}`);
  }
  assert.equal(await text('#counters'), `Geschenke 5/5 · Sterne 0/${await evaluate(() => window.__SHIPIT__.flags.stars ? 12 : 0)}`);
  assert.match(await text('#quests'), /✓.*5\/5/);
  assert.match(await text('#toast'), /Geschafft!/);
  assert.equal(await eventCount('present:delivered'), 5);
  assert.equal(await eventCount('finale:start'), 1);
  await station('12', 'quest-fertig', '5/5, einmal finale:start');
  await press('Escape'); await state('pause');
  assert.match(await text('#controls-help'), /Leertaste/);
  assert.match(await text('#return-desk'), /Zurück zum Schreibtisch/);
  await station('13', 'pause');
  await page.click('#resume'); await state('village');
  await press('p'); await state('pause'); await page.click('#return-desk'); await state('flyout'); await state('desk');
  assert.equal((await snapshot()).data.presents, 0, 'Neue Runde startet mit leeren Zählern');
  await station('14', 'zurueck');
  assert.deepEqual(errors, [], 'Keine Konsolen-, Seiten- oder HTTP-Fehler');
  if (process.env.SHIPIT_POINTER_LOCK === '1') {
    const regular = new URL(url); regular.searchParams.delete('debug');
    await page.goto(regular.href);
    assert.equal(await evaluate(() => typeof window.__SHIPIT__), 'undefined');
    await page.click('#start');
    await page.locator('#counters').waitFor({ state: 'visible' });
    await wait(() => document.pointerLockElement instanceof HTMLCanvasElement);
    await evaluate(() => {
      document.addEventListener('mousemove', (e) => {
        window.__mouseCheck = { trusted: e.isTrusted, movementX: e.movementX, locked: document.pointerLockElement?.tagName };
      }, { once: true });
    });
    await page.mouse.move(700, 160);
    const mouse = await evaluate(() => window.__mouseCheck);
    assert.ok(mouse?.trusted && mouse.movementX !== 0 && mouse.locked === 'CANVAS', JSON.stringify(mouse));
    await press('p');
    await page.locator('#pause-menu').waitFor({ state: 'visible' });
    await wait(() => document.pointerLockElement === null);
    assert.deepEqual(errors, []);
    console.log(`Pointer Lock ohne Debug: ${mouse.locked}, vertrauenswürdiges movementX=${mouse.movementX}, Pause gibt Lock frei`);
  }
  console.log('E2E OK · 0 Konsolen-, Seiten- und HTTP-Fehler');
} catch (error) {
  if (page) {
    await page.screenshot({ path: join(output, 'fehler.png'), timeout: 3000 }).catch(() => {});
    console.error(await page.evaluate(() => ({ state: window.__SHIPIT__?.state(), info: window.__SHIPIT__?.snapshot() })).catch(() => null));
  }
  console.error(error, errors);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server?.kill();
}
