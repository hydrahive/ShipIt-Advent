import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertPortFree } from './tools/port-guard.mjs';
import { chromium } from 'playwright-core';

// node tests/fx.mjs — alternativ SHIPIT_URL zu einem laufenden Dev-/Preview-Server.
const project = fileURLToPath(new URL('../', import.meta.url));
const gitDir = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: project, encoding: 'utf8' }).trim();
const output = resolve(process.env.SHIPIT_SCREENSHOTS ?? join(dirname(gitDir), '_work', 'fx'));
const url = new URL(process.env.SHIPIT_URL ?? 'http://127.0.0.1:18221/');
if (!process.env.SHIPIT_URL) await assertPortFree(Number(url.port));
url.searchParams.set('debug', '');
const profiles = ['low', 'medium', 'high'];
const errors = [];
let server, browser, page;
try {
  await mkdir(output, { recursive: true });
  if (!process.env.SHIPIT_URL) {
    server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', url.port, '--strictPort'], { cwd: project });
    await new Promise((ready, reject) => {
      const limit = setTimeout(() => reject(new Error('Vite nicht bereit')), 9000);
      server.stdout.on('data', data => {
        if (data.toString().includes(url.origin)) { clearTimeout(limit); ready(); }
      });
      server.stderr.on('data', data => process.stderr.write(data));
      server.once('error', error => { clearTimeout(limit); reject(error); });
      server.once('exit', code => { clearTimeout(limit); reject(new Error(`Vite beendet: ${code}`)); });
    });
  }
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
  });
  page = await browser.newPage({ viewport: { width: 720, height: 405 }, deviceScaleFactor: 2 });
  page.setDefaultTimeout(25000);
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', res => { if (res.status() >= 400) errors.push(`HTTP ${res.status()}: ${res.url()}`); });
  await page.addInitScript(() => {
    // Signaturen der tatsächlich mit Web Audio verbundenen SFX-/Chor-Filter.
    const connect = AudioNode.prototype.connect;
    const schedule = AudioParam.prototype.setValueAtTime;
    AudioParam.prototype.setValueAtTime = function (value, time) {
      if (Math.abs(value - 783.9909) < .02) window.fxAudio.chime++;
      return schedule.call(this, value, time);
    };
    window.fxAudio = { glass: 0, chime: 0, choir: 0 };
    AudioNode.prototype.connect = function (dest, ...args) {
      if (this instanceof BiquadFilterNode && this.type === 'bandpass') {
        if (this.frequency.value === 4900) window.fxAudio.glass++;
        if (this.frequency.value === 310) window.fxAudio.choir++;
      }
      return connect.call(this, dest, ...args);
    };
  });
  const wait = (fn, arg) => page.waitForFunction(fn, arg);
  const state = name => wait(s => window.__SHIPIT__.state() === s, name);
  const fx = () => page.evaluate(() => window.__SHIPIT__.fxInfo());
  const shot = name => page.screenshot({ path: join(output, `${name}.png`), scale: 'css' });
  async function quality(level, visible = false) {
    if (visible) await page.selectOption('#quality', level);
    else await page.locator('#quality').evaluate((select, q) => {
      select.value = q; select.dispatchEvent(new Event('change', { bubbles: true }));
    }, level);
    const ratio = { low: 1, medium: 1.5, high: 2 }[level];
    await wait(r => { const p = window.__SHIPIT__.fxInfo().post; return p.pixelRatio === r && p.active === (r > 1) &&
      (r === 1 || p.bloom[0] === Math.round(p.buffer[0] * (r === 2 ? 1 : .5))); }, ratio);
    const p = (await fx()).post;
    assert.equal(p.shadows, level !== 'low');
    assert.equal(p.vignette > 0, level !== 'low');
    assert.equal(p.samples, { low: 0, medium: 2, high: 4 }[level], 'MSAA in Chromium/SwiftShader');
  }
  async function sample(name, level) {
    const items = await page.evaluate(async () => {
      const d = window.__SHIPIT__;
      const calls = [];
      for (let i = 0; i < 3; i++) {
        await new Promise(requestAnimationFrame);
        calls.push(d.info().render.calls);
      }
      return calls;
    });
    const calls = Math.max(...items);
    assert.ok(calls > 0 && calls < 300, `${name}/${level}: ${calls} Draw Calls`);
    console.log(`${name.padEnd(13)} ${level.padEnd(6)} ${calls} Draw Calls`);
  }
  async function matrix(name) {
    for (const q of profiles) {
      await quality(q, name === 'Schreibtisch');
      await sample(name, q);
      if (name === 'Dorf' && q !== 'low') assert.equal((await fx()).post.shadowSize, 2048);
    }
    await quality('medium', name === 'Schreibtisch');
  }
  async function useAnchor(id) {
    await page.evaluate(id => {
      const d = window.__SHIPIT__, [x, , z] = d.anchors()[id]; d.teleport(x, z);
    }, id);
    await wait(id => window.__SHIPIT__.snapshot().nearest === id, id);
    assert.equal(await page.evaluate(() => window.__SHIPIT__.interactNearest()), true);
  }

  await page.goto(url.href, { timeout: 10000 });
  await wait(() => window.__SHIPIT__?.info().render.calls > 0);
  await wait(() => window.__SHIPIT__.fxInfo().steam > 0);
  await shot('01-schreibtisch');
  await matrix('Schreibtisch');
  await quality('low', true);
  await page.click('#shake'); // entsperrt Web Audio; Transienten werden anschließend erneut geprüft
  await wait(() => Math.abs(window.__SHIPIT__.fxInfo().deskTilt) > .035);
  await shot('02-schneewirbel');
  await page.click('#shake');
  await wait(() => (window.__SHIPIT_AUDIO__?.['sfx:glass'] ?? 0) > 0 && (window.__SHIPIT_AUDIO__?.['sfx:chime'] ?? 0) > 0);
  console.log('Audio: glass + chime angefordert (__SHIPIT_AUDIO__, Lead #029)');
  for (const [q, count] of [['low', 900], ['medium', 1600], ['high', 2100]]) {
    await quality(q, true);
    await wait(n => window.__SHIPIT__.fxInfo().liquidSnow.total === n, count);
    assert.equal((await fx()).liquidSnow.outside, 0);
    await sample('Schneewirbel', q);
  }
  await quality('low', true);
  // Re-impulse after quality switch to test settling independent of GPU warmup.
  await page.click('#shake');
  // The dome-height assertion belongs to the single, fixed-tick shake in
  // r9-shots --snow. These rapid repeated shakes start with redistributed flakes.
  await wait(() => window.__SHIPIT__.fxInfo().liquidSnow.awake > 0);
  // Lead #057: Seit 045a ist die Luftsäule über dem Boden ~3,5× so hoch (Boden 35 % statt 62 % der Kugel), Sinken nur ×2 skaliert.
  // Längeres Treiben ist gewollt (N10 „nicht so voll“); geprüft wird das Absetzen nach 18 s Spielzeit statt 9,5 s.
  await page.waitForFunction(() => window.__SHIPIT__.fxInfo().liquidSnow.age >= 18, null, { timeout: 90000 });
  const snow = (await fx()).liquidSnow;
  const enhancedSnow = await page.evaluate(() => window.__SHIPIT__.flags.kugelSchnee);
  assert.ok(snow.outside === 0 && (enhancedSnow
    ? snow.awake < snow.total * .25 && snow.ambientAirborne > 0 : snow.airborne < snow.total * .25), JSON.stringify(snow));
  await wait(() => window.__SHIPIT__.fxInfo().swirl === 0 && Math.abs(window.__SHIPIT__.fxInfo().deskTilt) < .002);
  console.log('Flocken nach 18 s:', JSON.stringify(snow));
  await shot('03-schnee-gesetzt');
  await page.click('#start');
  await state('flyin'); await sample('Einflug', 'low');
  await state('village');
  await matrix('Dorf');
  await page.keyboard.press('q');
  await wait(() => window.__SHIPIT__.fxInfo().swirl > 0 && Math.abs(window.__SHIPIT__.snapshot().roll) > .005);
  assert.ok(await page.evaluate(() => window.__SHIPIT__.events.some(e => e.name === 'shake' && e.payload.source === 'quake')));
  await shot('04-q-boee');
  await page.keyboard.down('s');
  try { await wait(() => window.__SHIPIT__.fxInfo().footprints >= 2); } finally { await page.keyboard.up('s'); }

  await useAnchor('door:bakery'); await state('interior');
  await wait(() => window.__SHIPIT__.fxInfo().scent > 0);
  await matrix('Bäckerei');
  await shot('05-baeckerei');
  await useAnchor('exit:bakery'); await state('village');
  await useAnchor('sleigh'); await state('sleigh');
  await page.keyboard.down('Space');
  await page.keyboard.down('w');
  try { await wait(() => window.__SHIPIT__.snapshot().position[1] > 6 && window.__SHIPIT__.fxInfo().sparks > 35); }
  finally { await page.keyboard.up('w'); await page.keyboard.up('Space'); }
  await page.evaluate(() => window.__SHIPIT__.look(0, 52));
  assert.equal((await fx()).trailSources, 0b1111, 'Alle vier animierten Hufe emittieren');
  await shot('06-schlitten-funken');
  await matrix('Schlitten');
  // Der bestehende E2E prüft Landung und E; hier folgen reproduzierbare Finale-Kamerakoordinaten.
  assert.equal(await page.evaluate(() => window.__SHIPIT__.go('village')), true);
  await page.evaluate(() => { const d = window.__SHIPIT__; d.teleport(0, 21); d.look(d.snapshot().yaw / .0018, -160 * .0025 / .0018); }); // LOOK_TURN 0,0018 (Lead #126)
  assert.equal(await page.evaluate(() => window.__SHIPIT__.finale()), true);
  await wait(() => window.__SHIPIT__.fxInfo().fireworks > 60);
  await shot('07-finale');
  await matrix('Finale');
  await quality('low');
  await wait(() => (window.__SHIPIT_AUDIO__?.['music:finale'] ?? 0) > 0);
  // Lead #040: SwiftShader rendert das PBR-Dorf mit ~8 FPS; dt ist auf .05 begrenzt (app.ts:153), Spielzeit läuft dann ~0,4×.
  // 8 Salven à 1,17 s + Ausklingen ≈ 28 s real > 25 s Default → eigenes Limit.
  // Lead #057: Mit Außenlandschaft fällt SwiftShader im Finale zeitweise auf 3–19 FPS (dt-Deckel .05) → 8 Salven brauchen bis ~60 s real.
  // Auf der GPU ~130 FPS (fps-gpu.mjs). Geprüft wird weiter, dass das Feuerwerk vollständig ausklingt.
  await page.waitForFunction(() => window.__SHIPIT__.fxInfo().finale && window.__SHIPIT__.fxInfo().fireworks === 0, null, { timeout: 150000 });
  console.log('Audio: Finale-Musik angefordert');
  assert.deepEqual(errors, []);
  console.log('FX OK · keine Konsolen-, Seiten- oder HTTP-Fehler');
} finally {
  await browser?.close();
  server?.kill();
}
