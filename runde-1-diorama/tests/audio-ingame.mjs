// Audio im Spiel (A1, A2, U2): misst den echten Ausgangspegel am AudioContext.destination.
// Start: node tests/audio-ingame.mjs   (baut nicht selbst; nutzt `vite preview` auf SHIPIT_PORT, Standard 18230)
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertPortFree } from './tools/port-guard.mjs';
import { chromium } from 'playwright-core';

const project = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.SHIPIT_PORT ?? 18230);
await assertPortFree(Number(port));
// Vite direkt (nicht über npx) und als eigene Prozessgruppe starten, damit server.kill/process.kill(-pid) alles beendet.
const server = spawn(process.execPath, [join(project, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(port), '--strictPort', '--bypass-lock'],
  { cwd: project, stdio: 'ignore', detached: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let browser;
const errors = [];
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME, '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required'],
  });
  await sleep(1500);
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  // Messgerät: jede Verbindung zu einem destination wird zusätzlich in einen Analyser geleitet.
  await page.addInitScript(() => {
    const contexts = [], loads = [], decoded = [], started = [];
    const sources = new Map(), connections = new WeakMap();
    const urls = new WeakMap(), names = new WeakMap();
    const fetch = window.fetch;
    window.fetch = (...args) => {
      const name = String(args[0]).match(/\/audio\/music\/([^/?]+)\.mp3$/)?.[1];
      if (!name) return fetch(...args);
      loads.push(name);
      return fetch(...args).then(response => {
        const read = response.arrayBuffer.bind(response);
        response.arrayBuffer = () => read().then(bytes => { urls.set(bytes, name); return bytes; });
        return response;
      });
    };
    const Orig = window.AudioContext;
    window.AudioContext = class extends Orig {
      constructor(...a) { super(...a); contexts.push(this); }
      async decodeAudioData(bytes) {
        const audio = await super.decodeAudioData(bytes);
        const name = urls.get(bytes);
        let peak = 0;
        for (const x of audio.getChannelData(0)) peak = Math.max(peak, Math.abs(x));
        decoded.push({ name, duration: audio.duration, peak });
        names.set(audio, name);
        return audio;
      }
      createBufferSource() {
        const src = super.createBufferSource(), start = src.start.bind(src);
        src.start = (...args) => {
          if (names.has(src.buffer)) {
            const name = names.get(src.buffer);
            started.push(name);
            sources.set(name, src);
          }
          start(...args);
        };
        return src;
      }
    };
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...rest) {
      if (dest instanceof AudioNode) {
        if (!connections.has(this)) connections.set(this, new Set());
        connections.get(this).add(dest);
      }
      if (dest instanceof AudioDestinationNode) {
        const ctx = dest.context;
        if (!ctx.__meter) { ctx.__meter = ctx.createAnalyser(); ctx.__meter.fftSize = 2048; }
        connect.call(this, ctx.__meter);
      }
      return connect.call(this, dest, ...rest);
    };
    window.__audioTest = {
      count: () => contexts.length,
      loads, decoded, started,
      // Cutoff auf den tatsächlich verbundenen Pfaden des MP3-Players, nicht der erste Filter im Context.
      path: (name) => {
        const paths = [];
        const walk = (node, cutoff, visited) => {
          if (visited.has(node)) return;
          if (node instanceof BiquadFilterNode && node.type === 'lowpass') cutoff = Math.min(cutoff, node.frequency.value);
          if (node instanceof AudioDestinationNode) paths.push(cutoff);
          else for (const next of connections.get(node) ?? []) walk(next, cutoff, new Set([...visited, node]));
        };
        const start = sources.get(name);
        if (start) walk(start, Infinity, new Set());
        return paths.length ? { cutoff: Math.min(...paths), bypass: paths.some(hz => hz === Infinity) } : null;
      },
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
  assert.deepEqual(await page.evaluate(() => window.__audioTest.loads), [], 'kein Datei-Fetch vor Klick');
  assert.equal(before, 0, 'AudioContext vor dem ersten Klick');
  console.log('A1 vor Klick: 0 AudioContexts ✓');
  // Taste M zweimal vor jedem Klick: darf keinen Ton starten (Befund schneekugel-audio, Fix Lead #029)
  // zwei getrennte Tastendrücke (je eigener Frame): stumm an, stumm aus → Zustand danach wieder „an“
  // Jeder Druck wird erst abgewartet (Schalter-Text), damit es auch bei niedriger Bildrate unter Last stabil ist.
  const musicLabel = () => page.evaluate(() => document.querySelector('[data-action="music"], #music')?.textContent ?? '');
  await page.keyboard.press('m'); await page.waitForFunction(() => (document.querySelector('[data-action="music"], #music')?.textContent ?? '').includes('aus'), null, { timeout: 10000 });
  await page.keyboard.press('m'); await page.waitForFunction(() => !(document.querySelector('[data-action="music"], #music')?.textContent ?? '').includes('aus'), null, { timeout: 10000 });
  await sleep(1000);
  const preM = await peak(1000);
  assert.ok(!(await musicLabel()).includes('aus'), 'Musik-Schalter nach 2× M wieder „an“');
  console.log(`A1 Taste M vor Klick: ${await page.evaluate(() => window.__audioTest.count())} Context, RMS max ${preM.toFixed(5)}`);
  assert.ok(preM < 0.0005, 'M vor Klick bleibt still');

  await page.click('[data-action="shake"], button:has-text("Schütteln")');
  await page.waitForFunction(() => window.__audioTest.started.includes('desk'));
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

  // AUFTRAG.md:88: „Die Schreibtisch-Musik wird beim Eintauchen per Lowpass dumpf“.
  // ZIEL.md U2: „Musik wird per Lowpass dumpf, Dorf-Ambiente blendet ein“.
  // Nur die Außenmusik liegt hinter Glas. Dorfmusik und Kapelle müssen am Filter vorbei.
  const path = name => page.evaluate(name => window.__audioTest.path(name), name);
  assert.ok((await path('desk'))?.cutoff >= 15000, 'Außenmusik vor dem Eintauchen offen');
  assert.equal(await page.evaluate(() => window.__SHIPIT__.go('flyin')), true);
  const diving = await (await page.waitForFunction(() => {
    const path = window.__audioTest.path('desk');
    return window.__SHIPIT__.state() === 'flyin' && path && !path.bypass && path.cutoff < 8000 && path.cutoff;
  }, null, { timeout: 10000 })).jsonValue();
  console.log(`A2 Einflug: Außenmusik bei ${diving.toFixed(1)} Hz gefiltert`);
  await page.waitForFunction(() => window.__SHIPIT__.state() === 'village', null, { timeout: 20000 });
  await page.waitForFunction(() => window.__audioTest.started.includes('village'));
  const clearPath = async name => {
    const result = await path(name);
    assert.deepEqual(result, { cutoff: Infinity, bypass: true }, `${name}: ungefilterter Pfad zur Ausgabe (Cutoff ≥ 15 kHz)`);
  };
  await clearPath('village');
  const villageRms = await peak(2500);
  console.log(`U2 im Dorf: Dorfmusik ohne Tiefpass, RMS max ${villageRms.toFixed(4)}`);
  assert.ok(villageRms > 0.002, 'Dorf hörbar');

  const names = ['desk', 'village', 'bakery', 'livingroom', 'workshop', 'chapel', 'sleigh', 'finale'];
  // 8 MP3 dekodieren dauert unter SwiftShader-Last länger als 30 s (Lead #034): 90 s Zeitlimit, Fortschritt ausgeben
  await page.waitForFunction(count => window.__audioTest.decoded.length >= count, names.length, { timeout: 90000 })
    .catch(async (e) => { console.log('bisher:', JSON.stringify(await page.evaluate(() => ({ loads: window.__audioTest.loads, decoded: window.__audioTest.decoded })))); throw e; });
  const { loads, decoded } = await page.evaluate(() => window.__audioTest);
  assert.equal(loads[0], 'desk');
  assert.deepEqual([...loads].sort(), [...names].sort(), 'jede Musikdatei genau einmal angefragt');
  for (const { name, duration, peak } of decoded) {
    const minDuration = name === 'chapel' ? 25 : 29;
    assert.ok(names.includes(name) && duration > minDuration && duration < 32 && peak > 0.02 && peak < 1);
    console.log(`DATEI ${name}: decodiert, ${duration.toFixed(2)} s, Peak ${peak.toFixed(4)}`);
  }
  await page.keyboard.press('m'); await sleep(1200);
  const mKey = await peak(1200);
  console.log(`A1 Taste M im Dorf: RMS max ${mKey.toFixed(5)}`);
  assert.ok(mKey < villageRms * 0.15, 'M schaltet stumm');

  await page.keyboard.press('m');
  await page.evaluate(() => {
    const app = window.__SHIPIT__;
    const [x, , z] = app.anchors()['door:chapel'];
    app.teleport(x, z);
  });
  await page.waitForFunction(() => window.__SHIPIT__.snapshot().nearest === 'door:chapel');
  assert.equal(await page.evaluate(() => window.__SHIPIT__.interactNearest()), true);
  await page.waitForFunction(() => window.__audioTest.started.includes('chapel'));
  await clearPath('chapel');
  console.log('KAPELLE: eigener MP3-Buffer ohne Tiefpass gestartet');

  // Der Rückflug muss auch nach der Kapelle auf die Außenmusik wechseln.
  const deskStarts = await page.evaluate(() => window.__audioTest.started.filter(name => name === 'desk').length);
  // Observe the actual filter in-page. Playwright's rAF polling can miss the
  // short lens-filter window when SwiftShader stalls between rendered frames.
  const returning = await page.evaluate(async previousStarts => {
    const app = window.__SHIPIT__, audio = window.__audioTest;
    if (!app.go('pause') || !app.go('flyout')) throw new Error('Rückflug nicht gestartet');
    return new Promise(resolve => {
      let minCutoff = Infinity;
      const sample = () => {
        const path = audio.path('desk');
        if (app.state() === 'flyout' && path && !path.bypass
            && audio.started.filter(name => name === 'desk').length > previousStarts) {
          minCutoff = Math.min(minCutoff, path.cutoff);
        }
      };
      const timer = setInterval(sample, 10);
      // A render can begin before a timer gets another turn. Snapshot the
      // effective frequency before the next glide replaces its automation.
      const ramp = AudioParam.prototype.linearRampToValueAtTime;
      AudioParam.prototype.linearRampToValueAtTime = function (...args) {
        sample();
        return ramp.apply(this, args);
      };
      let frame;
      const finish = () => {
        cancelAnimationFrame(frame); clearInterval(timer); clearTimeout(limit);
        AudioParam.prototype.linearRampToValueAtTime = ramp;
        resolve({ minCutoff, state: app.state(), starts: audio.started.filter(name => name === 'desk').length });
      };
      const limit = setTimeout(finish, 20000);
      const checkLanding = () => {
        sample();
        if (app.state() === 'desk') finish();
        else frame = requestAnimationFrame(checkLanding);
      };
      frame = requestAnimationFrame(checkLanding);
    });
  }, deskStarts);
  assert.ok(returning.state === 'desk' && returning.minCutoff < 8000, JSON.stringify(returning));
  await page.waitForFunction(() => window.__SHIPIT__.state() === 'desk' && window.__audioTest.path('desk')?.cutoff >= 15000);
  assert.equal(await page.evaluate(() => window.__audioTest.started.filter(name => name === 'desk').length), deskStarts + 1,
    'Rückflug startet die Außenmusik einmal, Landung startet sie nicht erneut');
  console.log(`A2 Rückflug: Außenmusik bei ${returning.minCutoff.toFixed(1)} Hz gefiltert, am Schreibtisch offen`);
  assert.deepEqual(errors, [], 'keine Konsolenfehler');
  // Den ersten Renderer freigeben, bevor der Fallback eine frische Seite lädt.
  await page.close();

  // Simuliert eine beschädigte MP3 / HTML-Antwort eines statischen Fallback-Hosts.
  const fallback = await browser.newPage();
  const fallbackErrors = [];
  fallback.on('pageerror', e => fallbackErrors.push(String(e)));
  await fallback.route('**/audio/music/desk.mp3', route => route.fulfill({ contentType: 'audio/mpeg', body: 'invalid mp3' }));
  await fallback.addInitScript(() => {
    const original = window.AudioContext;
    window.failedDecode = false;
    window.fallbackVoices = 0;
    window.AudioContext = class extends original {
      decodeAudioData(bytes) {
        return super.decodeAudioData(bytes).catch(error => { window.failedDecode = true; throw error; });
      }
      createOscillator() {
        if (window.failedDecode) window.fallbackVoices++;
        return super.createOscillator();
      }
    };
  });
  await fallback.goto(`http://127.0.0.1:${port}/?debug`);
  await fallback.waitForFunction(() => window.__SHIPIT__?.state() === 'desk');
  // Klick auf den Canvas statt Schütteln: keine SFX-Oszillatoren als Fehlmessung.
  await fallback.locator('canvas').click();
  await fallback.waitForFunction(() => window.failedDecode && window.fallbackVoices > 3);
  assert.deepEqual(fallbackErrors, [], 'Dateifehler darf keinen Seitenfehler auslösen');
  console.log('FALLBACK: defekte Desk-Datei abgefangen, Partitur sequenziert weiter');
  console.log('AUDIO IM SPIEL OK · 0 Konsolenfehler');
} finally {
  await browser?.close();
  try { process.kill(-server.pid, 'SIGTERM'); } catch { server.kill(); }
}
