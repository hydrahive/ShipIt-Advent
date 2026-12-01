// npm run build && node tests/npc.mjs; optional SHIPIT_URL für einen bestehenden Server.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertPortFree } from './tools/port-guard.mjs';
import { chromium } from 'playwright-core';

const project = fileURLToPath(new URL('../', import.meta.url));
const gitDir = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: project, encoding: 'utf8' }).trim();
const output = process.env.SHIPIT_SCREENSHOTS ?? join(dirname(gitDir), '_work', 'npc');
const port = '18239';
await assertPortFree(Number(port));
const url = new URL(process.env.SHIPIT_URL ?? `http://127.0.0.1:${port}/`);
url.searchParams.set('debug', '');
const executablePath = process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome');
let server, browser, page;
const errors = [];

try {
  await mkdir(output, { recursive: true });
  if (!process.env.SHIPIT_URL) {
    await new Promise((resolve, reject) => {
      let startup = '';
      const limit = setTimeout(() => reject(new Error(`Preview startet nicht:\n${startup}`)), 8000);
      server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--bypass-lock', '--host', '127.0.0.1', '--port', port, '--strictPort'], { cwd: project });
      const receive = (chunk) => {
        startup += chunk;
        if (startup.includes(`http://127.0.0.1:${port}/`)) { clearTimeout(limit); resolve(); }
      };
      server.stdout.on('data', receive); server.stderr.on('data', receive);
      server.once('error', (error) => { clearTimeout(limit); reject(error); });
      server.once('exit', (code) => { clearTimeout(limit); reject(new Error(`Preview beendet (${code}):\n${startup}`)); });
    });
  }
  browser = await chromium.launch({ executablePath, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.setDefaultTimeout(12000);
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (res) => { if (res.status() >= 400) errors.push(`HTTP ${res.status()}: ${res.url()}`); });
  const wait = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 12000 });
  const state = (s) => wait((s) => window.__SHIPIT__?.state() === s, s);
  const data = () => page.evaluate(() => window.__SHIPIT__.snapshot().data);
  const events = (name) => page.evaluate((name) => window.__SHIPIT__.events.filter((e) => e.name === name).map((e) => e.payload), name);
  const text = (selector) => page.locator(selector).textContent();
  const screenshot = async (name, focus) => {
    if (focus) {
      const want = await page.evaluate(([id, dx, dz]) => {
        const api = window.__SHIPIT__;
        const [x, , z] = api.anchors()[id];
        api.teleport(x + dx, z + dz);
        const yaw = Math.atan2(dx, dz);
        api.look((api.snapshot().yaw - yaw) / .0018, 0); // LOOK_TURN in player.ts (Lead #126)
        return yaw;
      }, focus);
      await wait((yaw) => Math.abs(window.__SHIPIT__.snapshot().yaw - yaw) < .02, want);
    }
    const path = join(output, `${name}.png`);
    await page.screenshot({ path });
    console.log(`Bild: ${path}`);
  };
  async function approach(id) {
    const anchor = await page.evaluate((id) => window.__SHIPIT__.anchors()[id], id);
    assert.ok(anchor, `Anker ${id}`);
    const [x, , z] = anchor;
    assert.equal(await page.evaluate(([x, z]) => window.__SHIPIT__.teleport(x, z), [x, z]), true);
    await wait((id) => window.__SHIPIT__.snapshot().nearest === id && !document.querySelector('#prompt').hidden, id);
  }
  async function use(id) {
    await approach(id);
    await page.keyboard.press('e');
  }
  async function speech(id, pattern) {
    const bubble = page.locator(`#speech[data-npc="${id}"]`);
    await bubble.waitFor({ state: 'visible' });
    if (pattern) await wait(([id, source]) => {
      const bubble = document.querySelector('#speech');
      return bubble.dataset.npc === id && !bubble.hidden && new RegExp(source).test([...bubble.querySelectorAll('p')].map((p) => p.textContent).join(' '));
    }, [id, pattern.source]);
    const lines = await bubble.locator('p').allTextContents();
    assert.ok(lines.length >= 2 && lines.length <= 4 && lines.every(Boolean), `${id}: ${lines}`);
    if (pattern) assert.match(lines.join(' '), pattern);
    return lines.join(' ');
  }
  async function talk(id, pattern) {
    await use(`npc:${id}`);
    return speech(id, pattern);
  }
  async function room(id, prop) {
    await use(`door:${id}`); await state('interior');
    assert.equal((await data()).currentHouse, id);
    if (prop) {
      await use(prop);
      await wait((prop) => window.__SHIPIT__.snapshot().data.flags[prop] === true, prop);
    }
  }
  async function leave(id) { await use(`exit:${id}`); await state('village'); }
  async function progress(id, n, done) {
    await wait(([id, n, done]) => window.__SHIPIT__.events.some(({ name, payload }) => name === 'quest:update' &&
      payload.questId === id && payload.progress === n && payload.done === done), [id, n, done]);
  }

  await page.goto(url.href); await state('desk');
  await page.selectOption('#quality', 'low');
  await page.click('#start'); await state('flyin');
  await page.evaluate(() => window.__SHIPIT__.skipFlyin()); await state('village');
  await talk('elf', /fünf Geschenke/);
  await progress('presents', 0, false);
  await talk('baker', /Komm herein/);
  await talk('elf', /Noch 5 Geschenke/);
  const jokes = new Set();
  for (let i = 0; i < 6; i++) {
    jokes.add(await talk('snowman'));
    await page.keyboard.press('e');
    await page.locator('#speech').waitFor({ state: 'hidden' });
  }
  assert.equal(jokes.size, 6);
  await talk('child-1', /Nase/); await progress('carrot', 0, false);
  await talk('child-2', /Teich/);
  assert.match(await text('#quests'), /Karottennase · 0\/2/);
  console.log('Dialoge: Elf (Angebot + aktiv), Bäckerin am Eingang, 6 verschiedene Frostbert-Sprüche, Mina und Fiete');
  await use('carrot:pond'); await progress('carrot', 1, false);
  assert.equal((await data()).carrying, 'carrot');
  await talk('snowman', /passt wie angegossen/); await progress('carrot', 2, true);
  assert.equal((await data()).carrying, null);
  assert.match(await text('#quests'), /✓ Karottennase · 2\/2/);
  await screenshot('01-karottennase', ['npc:snowman', .8, 2.4]);
  console.log('Karottennase: Angebot → Karotte getragen → Frostbert, 2/2');

  await room('bakery', 'oven:bakery');
  await talk('baker:inside', /Plätzchen.*Zimt/); await progress('cinnamon', 0, false);
  assert.match(await text('#toast'), /warmes Plätzchen/);
  await leave('bakery');
  await room('workshop', 'bench:workshop');
  await use('cinnamon:workshop'); await progress('cinnamon', 1, false);
  assert.equal((await data()).carrying, 'cinnamon');
  await leave('workshop');
  await room('bakery');
  await talk('baker:inside', /Danke, Nikolaus/); await progress('cinnamon', 2, true);
  assert.equal((await data()).carrying, null);
  assert.deepEqual(await page.locator('#quests li').allTextContents(), [
    '5 Geschenke verteilen · 0/5', '✓ Karottennase · 2/2', '✓ Zimt für die Bäckerin · 2/2',
  ]);
  await screenshot('02-zimt', ['npc:baker:inside', -1.6, 1.8]); await leave('bakery');
  console.log('Zimt: Plätzchen + Angebot → Werkstatt → Abgabe, 2/2; alle drei Quests im HUD');

  for (const [id, prop] of [['livingroom', 'fireplace:livingroom'], ['chapel', 'candle:chapel']]) {
    await room(id, prop); await leave(id);
  }
  console.log('Vier begehbare Häuser: Bäckerei, Wohnstube, Werkstatt und Kapelle, je eine Inneninteraktion');
  for (let i = 1; i <= 3; i++) {
    await talk(`choir-${i}`, [/Schnee zuhört/, /tiefen Töne/, /auf Reisen/][i - 1]);
    assert.equal((await events('location:change')).at(-1).location, 'chapel');
    if (i === 1) await screenshot('03-chor', ['npc:choir-2', 0, 3.2]);
    await talk(`choir-${i}`, /Danke fürs Zuhören/);
    assert.equal((await events('location:change')).at(-1).location, 'village');
  }
  for (let i = 1; i <= 2; i++) {
    await talk(`reindeer-${i}`, /Flocke|Knopf/);
    assert.match(await text('#toast'), /Streicheleinheit/);
    assert.equal((await events('interact')).filter(({ id }) => id === 'pet:reindeer').length, i);
  }
  await screenshot('04-rentiere', ['pet:reindeer-2', -4, -1.55]);
  console.log('Chor: 3 Sänger, Musikumschaltung hin/zurück; beide Stallrentiere mit pet:reindeer');

  const hit = async (id) => {
    await approach(`npc:${id}`);
    assert.equal(await page.evaluate((id) => window.__SHIPIT__.emitSnowballHit(`npc:${id}`), id), true);
  };
  await hit('child-1'); assert.match(await text('#toast'), /Mina.*kichernd/);
  await hit('elf'); assert.match(await text('#toast'), /Elf-Vorarbeiter lacht/);
  await hit('snowman'); await speech('snowman', /Nachschub/);
  assert.equal((await events('snowball:hit')).length, 3);
  await screenshot('05-schneeball', ['npc:snowman', .8, 2.4]);
  console.log('Schneeball-Event: Kind kichert, Elf lacht, Schneemann kommentiert');

  await page.keyboard.press('Escape'); await state('pause');
  await page.click('#return-desk'); await state('desk');
  assert.deepEqual(await page.locator('#quests li').allTextContents(), []);
  const reset = await data();
  assert.equal(reset.carrying, null);
  for (const id of ['carrot', 'cinnamon', 'presents']) assert.equal(reset.flags[id], undefined);
  assert.deepEqual(errors, []);
  // Den ersten Renderer samt seinen GPU-Ressourcen vor der zweiten Seite freigeben.
  await page.close();
  page = undefined;
  // Eigene Spieluhr: exakt 3 s, unabhängig von der Hostlast und ohne Render-Schleife.
  const traffic = await browser.newPage({ viewport: { width: 640, height: 360 } });
  traffic.on('pageerror', e => errors.push(e.message));
  traffic.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  traffic.on('response', res => { if (res.status() >= 400) errors.push(`HTTP ${res.status()}: ${res.url()}`); });
  try {
    const manual = new URL(url); manual.searchParams.set('manualClock', '');
    await traffic.goto(manual.href, { waitUntil: 'domcontentloaded' });
    await traffic.waitForFunction(() => window.__SHIPIT__?.step);
    const result = await traffic.evaluate(() => {
      const api = window.__SHIPIT__;
      api.go('flyin'); api.skipFlyin(); api.teleport(0, -20);
      // Nur den überprüften Konflikt erzeugen: sonst kann ein Spaziergänger
      // nach Frostberts Freigabe den Korridor erneut blockieren.
      const scene = window.__SHIPIT_SCENE__;
      const snow = scene.getObjectByName('character:snowman');
      for (const npc of snow.parent.children) {
        if (npc !== snow && npc.name.startsWith('character:')) npc.position.set(30, 0, -30);
      }
      for (const { id, kind } of api.villageLife()) {
        if (kind === 'walker') scene.getObjectByName(id).position.set(29, 0, 28);
      }
      api.step(.05, false);
      const get = () => api.villageLife().find(a => a.kind === 'carriage');
      const before = get();
      const [x, y, z] = before.position;
      snow.position.set(x + 3.76 * Math.sin(before.yaw), y, z + 3.76 * Math.cos(before.yaw));
      const walk = steps => { for (let i=0; i<steps; ++i) api.step(.05, false); };
      const distance = (a,b) => Math.hypot(a[0]-b[0], a[2]-b[2]);
      walk(60);
      const after = get(), npc = snow.getWorldPosition(snow.position.clone()).toArray();
      const clearance = Math.min(...api.villageLife().filter(a => a.kind === 'reindeer').map(a => distance(a.position,npc)));
      snow.position.set(0,0,-13); walk(16);
      return { clearance, shift: distance(before.position,after.position), resumed: distance(after.position,get().position), before, player: api.snapshot().position };
    });
    assert.ok(result.clearance > 1.2 && result.shift < .12 && result.resumed > .25, JSON.stringify(result));
    console.log(`Gespann: nach 3 s NPC-Abstand ${result.clearance.toFixed(2)} m, Halt, nach Freigabe weiter`);
  } finally { await traffic.close(); }
  assert.deepEqual(errors, []);
  console.log('NPC OK · 0 Konsolen-, Seiten- und HTTP-Fehler');
} catch (error) {
  if (page) {
    await page.screenshot({ path: join(output, 'fehler.png'), timeout: 3000 }).catch(() => {});
    console.error(await page.evaluate(() => ({ snapshot: window.__SHIPIT__?.snapshot(), prompt: document.querySelector('#prompt')?.textContent })).catch(() => null));
  }
  console.error(error, errors);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server?.kill();
}
