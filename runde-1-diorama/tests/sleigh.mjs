import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { assertPortFree } from './tools/port-guard.mjs';

// npm run build && node tests/sleigh.mjs (oder SHIPIT_URL für einen bestehenden Server).
const project = fileURLToPath(new URL('../', import.meta.url));
const gitDir = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: project, encoding: 'utf8' }).trim();
const output = resolve(process.env.SHIPIT_SCREENSHOTS ?? join(dirname(gitDir), '_work', 'gameplay', 'schlitten-maus', 'sleigh'));
const executablePath = process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome');
const port = '18264', origin = `http://127.0.0.1:${port}/`;
if (!process.env.SHIPIT_URL) await assertPortFree(Number(port));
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
  const wait = (fn, arg) => page.waitForFunction(fn, arg);
  const state = (name) => wait(name => window.__SHIPIT__.state() === name, name);
  const snapshot = () => page.evaluate(() => window.__SHIPIT__.snapshot());
  const look = (x, y) => page.evaluate(([x, y]) => window.__SHIPIT__.look(x, y), [x, y]);
  const clearance = (s) => s.position[1] - s.ground;
  const above = (y) => wait((y) => {
    const s = window.__SHIPIT__.snapshot(); return s.position[1] - s.ground > y;
  }, y);
  // Lead #050: Ausgleiten bis zum Aufsetzen dauert unter SwiftShader (~8 FPS, dt-Deckel .05) real bis ~30 s.
  const landed = () => page.waitForFunction(() => document.querySelector('#prompt').textContent.trim().endsWith('Schlitten verlassen'), null, { timeout: 60000 });
  const press = (key) => page.keyboard.press(key);
  async function hold(key, run) {
    await page.keyboard.down(key);
    try { await run(); } finally { await page.keyboard.up(key); }
  }
  async function station(file) {
    const path = join(output, `${file}.png`);
    await page.screenshot({ path });
    const calls = await page.evaluate(() => window.__SHIPIT__.info().render.calls);
    assert.ok(calls > 0 && calls < 300);
    console.log(`${file}: ${calls} Draw Calls · ${path}`);
  }

  await page.goto(url.href); await state('desk');
  await page.selectOption('#quality', 'low'); await page.click('#start');
  await page.evaluate(() => window.__SHIPIT__.skipFlyin()); await state('village');
  await page.evaluate(() => {
    const d = window.__SHIPIT__, [x, , z] = d.anchors().sleigh;
    d.teleport(x, z);
  });
  await wait(() => window.__SHIPIT__.snapshot().nearest === 'sleigh');
  await press('e'); await state('sleigh');
  assert.match(await page.locator('#toast').textContent(), /Maus: lenken & steigen\/sinken/);
  assert.equal(await page.evaluate(() => Array.from({ length: 4 }, (_, i) => window.__SHIPIT__.object(`sleigh-reindeer:${i}`)?.visible).filter(Boolean).length), 4);

  // W allein hebt ab. Danach steigen und sinken nur durch Maus-Y, ohne Space/C.
  await hold('w', () => above(.8));
  const takeoff = await snapshot();
  await look(0, -300); await above(6);
  const climb = await snapshot();
  assert.ok(climb.pitch > .32 && climb.pitch <= 35 * Math.PI / 180 + .001);
  await station('01-maus-steigflug');
  await press('e'); await wait(() => document.querySelector('#toast').textContent.includes('Erst landen'));
  const beforeDescent = await snapshot();
  // Nur die Sitz- und Dorfkamera wurden gedrosselt: 80 px × 0,0032 = 0,256 rad Yaw.
  await look(80, 600);
  await wait(({ y, yaw }) => {
    const s = window.__SHIPIT__.snapshot(); return s.position[1] < y - 1 && s.pitch < -.20 && s.yaw < yaw - .15;
  }, { y: beforeDescent.position[1], yaw: beforeDescent.yaw });
  const descent = await snapshot();
  assert.ok(descent.pitch >= -35 * Math.PI / 180 - .001);

  // Capture flare and final contact as the game frames advance, not after a timed sleep.
  // S only regulates speed: neither vertical-assist key is used for this landing.
  // .catch: Schlägt die Landung fehl, soll ihr Fehler erscheinen, nicht „Target closed“ dieser Hintergrund-Messung.
  const landingTrace = page.evaluate(() => new Promise(resolve => {
    const trail = [];
    const frame = () => {
      const s = window.__SHIPIT__.snapshot();
      trail.push({ height: s.position[1] - s.ground, pitch: s.pitch, position: s.position });
      if (trail.length >= 1800 || document.querySelector('#prompt').textContent.trim().endsWith('Schlitten verlassen')) resolve(trail);
      else requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  })).catch(error => ({ error }));
  await hold('s', landed);
  const frames = await landingTrace;
  if (!Array.isArray(frames)) throw frames.error;
  const touchdown = await snapshot();
  const low = frames.filter(({ height }) => height > .07 && height < .30);
  assert.ok(low.length >= 4, 'Flare muss die letzten Dezimeter über mehrere Frames ausgleiten');
  assert.ok(low.some(({ pitch }) => Math.abs(pitch) < .07), 'Im Flare richtet sich die Nase waagerecht aus');
  assert.ok(frames.every(({ height }) => height >= -.005) && Math.abs(clearance(touchdown)) < .006);
  await station('02-flare-und-landung');
  console.log(`W-Abheben: ${clearance(takeoff).toFixed(2)} m; Maus hoch: ${clearance(climb).toFixed(2)} m; Maus runter: ${(beforeDescent.position[1] - descent.position[1]).toFixed(2)} m Höhenverlust; Bodenabstand nach S: ${clearance(touchdown).toFixed(3)} m.`);

  // From the same landing area verify auxiliary vertical keys still work at standstill.
  await page.locator('canvas').click({ position: { x: 25, y: 25 } });
  await hold('Space', () => above(3.2));
  const assist = await snapshot();
  await hold('ControlLeft', async () => {
    await wait((start) => {
      const s = window.__SHIPIT__.snapshot(); return s.position[1] - s.ground < start - 1;
    }, clearance(assist));
    await landed();
  });
  await press('e'); await state('village');
  const events = await page.evaluate(() => window.__SHIPIT__.events.map(({ name }) => name).filter(n => n.startsWith('sleigh:')));
  assert.deepEqual(events, ['sleigh:enter', 'sleigh:exit']);
  await station('03-ausstieg');
  assert.deepEqual(errors, []);
  console.log('Schlitten OK · Maus-X/Y, W, S, Space/Strg und E · 4 Rentiere · 0 Konsolen-/Seiten-/HTTP-Fehler');
} finally {
  try { await browser?.close(); }
  finally {
    if (server?.pid && server.exitCode === null) {
      try { process.kill(-server.pid, 'SIGTERM'); } catch (e) { if (e.code !== 'ESRCH') throw e; }
    }
  }
}
