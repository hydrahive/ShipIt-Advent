import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertPortFree } from './tools/port-guard.mjs';
import { chromium } from 'playwright-core';

// npm run build && node tests/gameplay-m2.mjs (oder SHIPIT_URL für einen bestehenden Server).
const project = fileURLToPath(new URL('../', import.meta.url));
const gitDir = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: project, encoding: 'utf8' }).trim();
const output = resolve(process.env.SHIPIT_SCREENSHOTS ?? join(dirname(gitDir), '_work', 'gameplay', 'm2'));
const executablePath = process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome');
const port = '18218', origin = `http://127.0.0.1:${port}/`;
await assertPortFree(Number(port));
const url = new URL(process.env.SHIPIT_URL ?? origin);
url.searchParams.set('debug', '');
let server, browser, page;
const errors = [];

try {
  await mkdir(output, { recursive: true });
  if (!process.env.SHIPIT_URL) {
    await new Promise((ready, reject) => {
      let startup = '';
      const limit = setTimeout(() => reject(new Error(`Vite startet nicht:\n${startup}`)), 8000);
      server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--bypass-lock', '--host', '127.0.0.1', '--port', port, '--strictPort'], { cwd: project, detached: true });
      const receive = (chunk) => { startup += chunk.toString(); if (startup.includes(origin)) { clearTimeout(limit); ready(); } };
      server.stdout.on('data', receive); server.stderr.on('data', receive);
      server.on('error', (error) => { clearTimeout(limit); reject(error); });
      server.on('exit', (code) => { clearTimeout(limit); reject(new Error(`Vite beendet (${code}):\n${startup}`)); });
    });
  }
  browser = await chromium.launch({ executablePath, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.setDefaultTimeout(15000);
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (res) => { if (res.status() >= 400) errors.push(`HTTP ${res.status()}: ${res.url()}`); });
  const evalPage = (fn, arg) => page.evaluate(fn, arg);
  const wait = (fn, arg) => page.waitForFunction(fn, arg);
  const press = (key) => page.keyboard.press(key);
  const state = (name) => wait((name) => window.__SHIPIT__.state() === name, name);
  const snapshot = () => evalPage(() => window.__SHIPIT__.snapshot());
  const object = (id) => evalPage((id) => window.__SHIPIT__.object(id), id);
  const flag = (id, value) => wait(([id, value]) => window.__SHIPIT__.snapshot().data.flags[id] === value, [id, value]);
  const anchors = () => evalPage(() => window.__SHIPIT__.anchors());
  const teleport = (x, z) => evalPage(([x, z]) => window.__SHIPIT__.teleport(x, z), [x, z]);
  const byAnchor = async (id) => { const [x, , z] = (await anchors())[id]; assert.equal(await teleport(x, z), true); };
  const events = (name) => evalPage((name) => window.__SHIPIT__.events.filter((e) => e.name === name).map((e) => e.payload), name);
  const waitEvents = (name, count) => wait(([name, count]) => window.__SHIPIT__.events.filter((e) => e.name === name).length >= count, [name, count]);
  const aim = (dx, dy = 0) => evalPage(([dx, dy]) => window.__SHIPIT__.look(dx, dy), [dx, dy]);
  async function act(id) {
    await byAnchor(id);
    await wait((id) => window.__SHIPIT__.snapshot().nearest === id && !document.querySelector('#prompt').hidden, id);
    const count = (await events('interact')).length;
    await press('e'); await waitEvents('interact', count + 1);
    assert.equal((await events('interact')).at(-1).id, id);
  }
  async function station(number, name, extra = '') {
    const path = join(output, `${number}-${name}.png`);
    await page.screenshot({ path });
    const calls = await evalPage(() => window.__SHIPIT__.info().render.calls);
    assert.ok(calls > 0 && calls < 300, `Draw Calls ${name}: ${calls}`);
    console.log(`${number} ${name}: ${calls} Draw Calls · ${path}${extra ? ` · ${extra}` : ''}`);
  }

  await page.goto(url.href); await state('desk');
  await page.selectOption('#quality', 'low');
  await page.click('#start'); await evalPage(() => window.__SHIPIT__.skipFlyin()); await state('village');
  assert.match(await page.locator('#counters').textContent(), /Sterne 0\/12/);

  // Erhalte die bisherigen Wurfwinkel trotz geringerer Dorf-Empfindlichkeit.
  const playerTurn = .0018, previousPlayerTurn = .0025;
  await teleport(0, 27); await aim(0, -65 * previousPlayerTurn / playerTurn);
  // Capture the arc and the short-lived spray on animation frames, independently of screenshot latency.
  await evalPage(() => {
    window.__snowCheck = { heights: [], spray: 0 };
    const sample = () => {
      const d = window.__SHIPIT__, check = window.__snowCheck;
      const ball = d.object('snowball-pool');
      if (ball.count) check.heights.push(Number(ball.xyz.split(',')[1]));
      check.spray = Math.max(check.spray, d.object('snowball-spray').count);
      if (!check.spray) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await press('f'); await waitEvents('snowball:hit', 1);
  const groundHit = (await events('snowball:hit'))[0];
  assert.equal(groundHit.targetId, null); assert.ok(Math.abs(groundHit.position.y - .13) < .02);
  await wait(() => window.__snowCheck.spray > 0);
  const spray = await evalPage(() => window.__snowCheck);
  assert.ok(spray.spray >= 8 && Math.max(...spray.heights) > spray.heights[0] + .1 && spray.heights.at(-1) < spray.heights[0], JSON.stringify(spray));
  const elf = (await anchors())['npc:elf'];
  const offset = 5.2 / Math.hypot(elf[0], elf[2]);
  await teleport(elf[0] * (1 - offset), elf[2] * (1 - offset));
  const { position: [throwX, , throwZ], yaw } = await snapshot();
  const targetYaw = Math.atan2(throwX - elf[0], throwZ - elf[2]);
  await aim((yaw - targetYaw) / playerTurn, 45 * previousPlayerTurn / playerTurn);
  await press('f'); await waitEvents('snowball:hit', 2);
  assert.equal((await events('snowball:hit'))[1].targetId, 'npc:elf');
  if (process.env.SHIPIT_NPC_REACTION === '1') {
    assert.match(await page.locator('#toast').textContent(), /Elf-Vorarbeiter lacht und klopft den Schnee ab/);
    console.log('NPC-Integration: Elf-Vorarbeiter reagiert sichtbar auf den F-Treffer.');
  }
  await station('01', 'schneeball', 'Boden + npc:elf, 8 Spritzer im Pool beobachtet');

  async function coast(x, z) {
    await teleport(x, z);
    await aim((await snapshot()).yaw / playerTurn);
    await page.keyboard.down('w');
    try { await wait((z) => window.__SHIPIT__.snapshot().position[2] < z - 2, z); }
    finally { await page.keyboard.up('w'); }
    return evalPage(() => new Promise((resolve) => {
      const start = window.__SHIPIT__.snapshot().position[2];
      let frames = 0;
      const sample = () => {
        if (++frames < 12) requestAnimationFrame(sample);
        else resolve(start - window.__SHIPIT__.snapshot().position[2]);
      };
      requestAnimationFrame(sample);
    }));
  }
  const land = await coast(0, 31);
  const prints = (await object('footprints')).count;
  assert.ok(prints > 0 && prints <= 80 && prints % 2 === 0);
  await station('02', 'fussspuren', `${prints} Abdrücke`);
  const ice = await coast(-28, 33);
  assert.ok(ice > land + .15, `Rutschen: Eis ${ice}, Land ${land}`);
  assert.equal((await object('footprints')).count, prints);
  await station('03', 'teich', `Nachlauf über 12 Frames: Eis ${ice.toFixed(2)} m, Land ${land.toFixed(2)} m`);

  const bellBefore = (await object('village-bell')).vertexVersion;
  await act('bell'); await flag('bell', true);
  await wait((v) => window.__SHIPIT__.object('village-bell').vertexVersion > v, bellBefore);
  const glow = (await object('plaza-lanterns')).glow;
  const dorfLook = await evalPage(() => window.__SHIPIT__.flags.dorfLook);
  if (dorfLook) assert.equal((await object('fx-lantern-glow')).visible, true);
  assert.ok(glow > 0); await act('lantern:0'); await flag('lanterns', false);
  if (dorfLook) await wait(() => window.__SHIPIT__.object('fx-lantern-glow').visible === false);
  if (dorfLook) assert.equal((await object('fx-window-glow')).visible, true, 'Fensterschein bleibt bei ausgeschalteten Laternen sichtbar');
  assert.equal((await object('plaza-lanterns')).glow, 0);
  await act('lantern:1'); await flag('lanterns', true);
  assert.equal((await object('plaza-lanterns')).glow, glow);
  if (dorfLook) await wait(() => window.__SHIPIT__.object('fx-lantern-glow').visible === true);
  await press('q'); await waitEvents('shake', 1);
  assert.deepEqual((await events('shake'))[0], { strength: 1, source: 'quake' });
  await wait(() => Math.abs(window.__SHIPIT__.snapshot().roll) > .005);
  await press('q'); await wait(() => Math.abs(window.__SHIPIT__.snapshot().roll) < .0001);
  assert.equal((await events('shake')).length, 1);
  await station('04', 'dorfaktionen', 'Glocke schwingt, Laternen aus/an, Q + Sperrzeit');

  for (const [index, room, actions, toggle] of [
    ['05', 'bakery', ['oven'], []],
    ['06', 'livingroom', ['fireplace', 'tree', 'stocking', 'gift', 'gramophone'], ['gramophone', 'tree', 'fireplace']],
    ['07', 'workshop', ['bench'], []],
    ['08', 'chapel', ['candle'], ['candle']],
  ]) {
    await act(`door:${room}`); await state('interior');
    assert.equal((await snapshot()).data.currentHouse, room);
    for (const id of ['bakery', 'livingroom', 'workshop', 'chapel']) assert.equal((await object(`room:${id}`)).visible, id === room);
    const previousHits = (await events('snowball:hit')).length;
    await press('f');
    for (const action of actions) { await act(`${action}:${room}`); await flag(`${action}:${room}`, true); }
    if (room === 'livingroom') assert.ok((await object('gift:livingroom')).visible);
    if (room === 'chapel') assert.ok((await object('chapel-flames')).visible);
    await station(index, room, actions.join(', '));
    for (const action of toggle) { await act(`${action}:${room}`); await flag(`${action}:${room}`, false); }
    if (room === 'chapel') assert.equal((await object('chapel-flames')).visible, false);
    assert.equal((await events('snowball:hit')).length, previousHits);
    const count = (await snapshot()).data.stars;
    await byAnchor(`star:${room}`); await wait((n) => window.__SHIPIT__.snapshot().data.stars === n, count + 1);
    await act(`exit:${room}`); await state('village');
  }

  const allStars = Object.entries(await anchors()).filter(([id]) => id.startsWith('star:'));
  assert.equal(allStars.length, 12);
  const [plazaX, , plazaZ] = (await anchors())['star:plaza'];
  await teleport(plazaX - 1.15, plazaZ);
  await wait(() => window.__SHIPIT__.snapshot().nearest === 'star:plaza');
  await press('e'); await waitEvents('star:collected', 5);
  for (const [id, [x, y, z]] of allStars) if (y >= 0 && id !== 'star:roof' && id !== 'star:plaza') {
    const count = (await snapshot()).data.stars;
    await teleport(x, z); await wait((n) => window.__SHIPIT__.snapshot().data.stars === n, count + 1);
  }
  const [roofX, roofY, roofZ] = (await anchors())['star:roof'];
  await teleport(roofX, roofZ);
  assert.equal((await snapshot()).data.stars, 11, 'Dachstern bleibt zu Fuß unerreichbar');
  await act('sleigh'); await state('sleigh');
  // Erst Richtung Dorf auf Dachhöhe steigen, dann waagerecht zum Stern eindrehen.
  await aim(0, -300);
  await page.keyboard.down('w');
  try { await wait((y) => window.__SHIPIT__.snapshot().position[1] > y - 1.2, roofY); }
  finally { await page.keyboard.up('w'); }
  await aim(0, 276);
  await wait(() => window.__SHIPIT__.snapshot().position[1] > 7);
  // Yaw ist pro Frame begrenzt. Den Zielwinkel deshalb anhand der jeweils
  // aktuellen Position nachführen, nicht per festem Winkel im ersten Frame.
  const approachFrames = await evalPage(([tx, ty, tz]) => new Promise((resolve) => {
    const d = window.__SHIPIT__;
    let nearest = Infinity, atNearest, frames = 0;
    let pitchTarget = 35 * Math.PI / 180 - 276 * .0024;
    const fly = () => {
      const { position: [x, y, z], yaw, data } = d.snapshot();
      const distance = Math.hypot(x - tx, z - tz);
      if (distance < nearest) { nearest = distance; atNearest = [x, y, z]; }
      if (data.stars === 12 || ++frames === 180) { resolve({ count: data.stars, nearest, atNearest }); return; }
      const heading = Math.atan2(x - tx, z - tz);
      const error = Math.atan2(Math.sin(yaw - heading), Math.cos(yaw - heading));
      // Längere Frames können beim Abfangen zusätzliche Höhe bringen.
      const pitch = Math.max(-.26, Math.min(.25, (ty - y) * .19 - .052));
      d.look(error / .0032, (pitchTarget - pitch) / .0024);
      pitchTarget = pitch;
      requestAnimationFrame(fly);
    };
    requestAnimationFrame(fly);
  }), [roofX, roofY, roofZ]);
  assert.equal(approachFrames.count, 12, `Anflug Dachstern ${JSON.stringify({ roofX, roofY, roofZ, ...approachFrames })}`);
  const collected = await events('star:collected');
  assert.deepEqual(collected.map(({ id }) => id).sort(), allStars.map(([id]) => id).sort());
  assert.deepEqual(collected.at(-1), { id: 'star:roof', count: 12, total: 12 });
  assert.match(await page.locator('#counters').textContent(), /Sterne 12\/12/);
  await station('09', 'sterne', '11 am Boden/per Haus und 1 im Schlitten; HUD 12/12');
  await aim(0, 300);
  await page.keyboard.down('s');
  try { await page.waitForFunction(() => document.querySelector('#prompt').textContent.includes('Schlitten verlassen'), null, { timeout: 60000 }); }
  finally { await page.keyboard.up('s'); }
  await press('e'); await state('village');
  assert.deepEqual(errors, []);
  console.log('Gameplay M2 OK · 0 Konsolen-/Seiten-/HTTP-Fehler');
} finally {
  try { await browser?.close(); }
  finally {
    if (server?.pid && server.exitCode === null) {
      try { process.kill(-server.pid, 'SIGTERM'); } catch (e) { if (e.code !== 'ESRCH') throw e; }
    }
  }
}
