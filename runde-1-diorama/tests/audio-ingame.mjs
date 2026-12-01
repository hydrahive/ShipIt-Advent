// Audio im Spiel (A1, A2, U2): misst den echten Ausgangspegel am AudioContext.destination.
// Start: node tests/audio-ingame.mjs   (baut nicht selbst; nutzt `vite preview` auf SHIPIT_PORT, Standard 18230)
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const project = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.SHIPIT_PORT ?? 18230);
// Vite direkt (nicht über npx) und als eigene Prozessgruppe starten, damit server.kill/process.kill(-pid) alles beendet.
const server = spawn(process.execPath, [join(project, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(port), '--strictPort', '--bypass-lock'],
  { cwd: project, stdio: 'ignore', detached: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
});
const errors = [];
try {
  await sleep(1500);
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  // Messgerät: jede Verbindung zu einem destination wird zusätzlich in einen Analyser geleitet.
  await page.addInitScript(() => {
    const contexts = [];
    const Orig = window.AudioContext;
    window.AudioContext = class extends Orig { constructor(...a) { super(...a); contexts.push(this); } };
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...rest) {
      if (dest instanceof AudioDestinationNode) {
        const ctx = dest.context;
        if (!ctx.__meter) { ctx.__meter = ctx.createAnalyser(); ctx.__meter.fftSize = 2048; }
        connect.call(this, ctx.__meter);
      }
      return connect.call(this, dest, ...rest);
    };
    window.__audioTest = {
      count: () => contexts.length,
      rms: () => {
        const c = contexts[0]; if (!c?.__meter) return 0;
        const buf = new Float32Array(c.__meter.fftSize); c.__meter.getFloatTimeDomainData(buf);
        return Math.sqrt(buf.reduce((s, v) => s + v * v, 0) / buf.length);
      },
      state: () => contexts[0]?.state ?? 'none',
    };
  });
  await page.goto(`http://127.0.0.1:${port}/?debug`);
  await page.waitForFunction(() => window.__SHIPIT__?.state() === 'desk', null, { timeout: 15000 });
  const peak = async (ms = 1500) => { let m = 0; for (let t = 0; t < ms; t += 100) { m = Math.max(m, await page.evaluate(() => window.__audioTest.rms())); await sleep(100); } return m; };

  const before = await page.evaluate(() => window.__audioTest.count());
  await sleep(1000);
  assert.equal(before, 0, 'AudioContext vor dem ersten Klick');
  console.log('A1 vor Klick: 0 AudioContexts ✓');

  await page.click('[data-action="shake"], button:has-text("Schütteln")');
  const deskRms = await peak(2500);
  console.log(`A1 nach Klick „Schütteln“: ${await page.evaluate(() => window.__audioTest.count())} Context, Zustand ${await page.evaluate(() => window.__audioTest.state())}, RMS max ${deskRms.toFixed(4)}`);
  assert.ok(deskRms > 0.003, 'Musik/SFX hörbar nach Klick');

  await page.click('[data-action="music"], button:has-text("Musik")');
  await sleep(1200);
  const mutedRms = await peak(1200);
  console.log(`A1 Musik aus: RMS max ${mutedRms.toFixed(5)}`);
  assert.ok(mutedRms < deskRms * 0.1, 'Stummschalten wirkt');
  await page.click('[data-action="music"], button:has-text("Musik")');
  await sleep(1200);
  const unmutedRms = await peak(1500);
  console.log(`A1 Musik wieder an: RMS max ${unmutedRms.toFixed(4)}`);
  assert.ok(unmutedRms > 0.003, 'Wieder hörbar');

  await page.evaluate(() => window.__SHIPIT__.go ? window.__SHIPIT__.go('flyin') : null);
  await page.waitForFunction(() => window.__SHIPIT__.state() === 'village', null, { timeout: 20000 });
  const villageRms = await peak(2500);
  console.log(`U2 im Dorf (Lowpass + Ambiente): RMS max ${villageRms.toFixed(4)}`);
  assert.ok(villageRms > 0.002, 'Dorf hörbar');

  await page.keyboard.press('m'); await sleep(1200);
  const mKey = await peak(1200);
  console.log(`A1 Taste M im Dorf: RMS max ${mKey.toFixed(5)}`);
  assert.ok(mKey < villageRms * 0.15, 'M schaltet stumm');

  assert.deepEqual(errors, [], 'keine Konsolenfehler');
  console.log('AUDIO IM SPIEL OK · 0 Konsolenfehler');
} finally {
  await browser.close();
  try { process.kill(-server.pid, 'SIGTERM'); } catch { server.kill(); }
}
