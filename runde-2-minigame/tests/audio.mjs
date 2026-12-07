// Soundtrack und A1–A3 unter der gemeinsamen Testsperre prüfen (dist/ vorher bauen).
// SHIPIT_PORT=18252 node tests/audio.mjs [--gpu <Belegordner>]
// SHIPIT_URL=http://127.0.0.1:18104/ node tests/audio.mjs --gpu <Belegordner> (nur lesend)
import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launch } from './tools/browser.mjs';
import { watchGpuPage, waitForGpuPage } from './tools/gpu-page.mjs';
import { inspectFiles, serveNestedDist } from './audio-files.mjs';

const gpu = process.argv[2] === '--gpu';
const out = process.argv[3];
if (gpu) { assert(out, 'GPU-Belegordner fehlt'); await mkdir(out, { recursive: true }); }
const live = Boolean(process.env.SHIPIT_URL);
const target = live ? new URL(process.env.SHIPIT_URL) : undefined;
if (live) {
  assert(gpu, 'Die laufende Testseite wird nur mit --gpu geprüft.');
  assert.equal(target.href, 'http://127.0.0.1:18104/', 'Nur die lokale Testseite als Fremdserver zulässig.');
}
// Für die Zuordnung der Audiopuffer im Browser: Laufzeit-Referenz der unveränderten Assets.
const files = await inspectFiles(live ? 'public/audio/music' : undefined);
const srv = target ? { url: target.href, prefix: target.pathname } : await serveNestedDist();
const options = { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true };
const mp3 = /^.*\/audio\/music\/[^/]+\.mp3$/;
const snap = page => page.evaluate(() => window.__audioProbe.snapshot());
const expected = files.map(({ file }) => file);
const debug = page => page.evaluate(() => window.__R2_AUDIO__);
const state = (page, value) => page.waitForFunction(value => window.__R2__?.ctx.state.current === value, value);
const drawing = page => page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
const toggleFor = page => page.locator('#r2-sound-toggle');
const max = (arr, name) => Math.max(...arr.map(x => x[name]));
const fmt = n => n.toFixed(5);

function watchNetwork(page) {
  const requests = [], responses = [], bad = [], failed = [], errors = [], uncaught = [];
  page.on('request', req => { if (mp3.test(req.url())) requests.push(new URL(req.url()).pathname); });
  page.on('response', r => {
    const row = { path: new URL(r.url()).pathname, status: r.status() };
    if (mp3.test(r.url())) responses.push(row);
    if (r.status() >= 400) bad.push(row);
  });
  page.on('requestfailed', r => failed.push(`${r.failure()?.errorText} ${r.url()}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => uncaught.push(e.message));
  return { requests, responses, bad, failed, errors, uncaught };
}

async function installProbe(page) {
  await page.addInitScript(files => {
    const contexts = [], nodes = new Map(), meters = new Map(), starts = new Map();
    const nativeStart = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when = 0, ...args) {
      const file = files.find(item => Math.abs(item.seconds - (this.buffer?.duration ?? 0)) < .15)?.file;
      if (this.loop && file) starts.set(file, { source: this, at: when, input: [...nodes.get(this)][0] });
      return nativeStart.call(this, when, ...args);
    };
    const Native = window.AudioContext;
    window.AudioContext = class extends Native {
      constructor(...args) { super(...args); contexts.push(this); }
    };
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...rest) {
      if (dest instanceof AudioNode) {
        if (!nodes.has(this)) nodes.set(this, new Set());
        nodes.get(this).add(dest);
        if (dest instanceof AudioDestinationNode) window.__audioProbe.master = this;
      }
      return connect.call(this, dest, ...rest);
    };
    const disconnect = AudioNode.prototype.disconnect;
    AudioNode.prototype.disconnect = function (...args) {
      if (!args.length) nodes.delete(this);
      if (args[0] instanceof AudioNode) nodes.get(this)?.delete(args[0]);
      return disconnect.apply(this, args);
    };
    function analyser(node) {
      if (!node) return;
      if (!meters.has(node)) {
        const meter = node.context.createAnalyser();
        meter.fftSize = 4096;
        meter.smoothingTimeConstant = 0;
        connect.call(node, meter);
        meters.set(node, meter);
      }
      return meters.get(node);
    }
    function rms(node) {
      const meter = analyser(node);
      if (!meter) return 0;
      const waveform = new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(waveform);
      return Math.sqrt(waveform.reduce((sum, x) => sum + x * x, 0) / waveform.length);
    }
    function highDb(node) {
      const meter = analyser(node);
      const spectrum = new Float32Array(meter.frequencyBinCount);
      meter.getFloatFrequencyData(spectrum);
      const step = meter.context.sampleRate / meter.fftSize;
      let energy = 0;
      for (let bin = Math.ceil(2500 / step); bin * step <= 6500; bin++) energy += 10 ** (spectrum[bin] / 10);
      return 10 * Math.log10(energy);
    }
    const feeders = node => [...nodes].filter(([, outs]) => outs.has(node)).map(([source]) => source);
    function paths(from, to, path = []) {
      if (from === to) return [[...path, from]];
      if (path.includes(from)) return [];
      return [...(nodes.get(from) ?? [])].flatMap(next => paths(next, to, [...path, from]));
    }
    window.__audioProbe = {
      master: null,
      snapshot() {
        const master = this.master;
        const ctx = contexts[0];
        if (!master) return { contexts: contexts.length, state: 'none', rms: 0 };
        const roomFilter = feeders(master).find(node => node instanceof BiquadFilterNode && node.type === 'lowpass');
        const [fire] = [...nodes.keys()].filter(node => node instanceof AudioBufferSourceNode && node.loop && Math.round(node.buffer?.duration) === 11);
        const firePaths = paths(fire, ctx.destination);
        const roomInputs = feeders(roomFilter);
        const fireBus = roomInputs.find(node => firePaths[0]?.includes(node));
        const roomMusic = roomInputs.find(node => node !== fireBus);
        const gameMusic = feeders(master).find(node => node instanceof GainNode && Math.abs(node.gain.value - .82) < .001);
        const sfx = feeders(master).find(node => node instanceof GainNode && Math.abs(node.gain.value - .74) < .001);
        const inDb = roomInputs.map(highDb);
        const input = 10 * Math.log10(inDb.reduce((sum, db) => sum + 10 ** (db / 10), 0));
        return {
          contexts: contexts.length, state: ctx.state, rms: rms(master), sfx: rms(sfx),
          fire: rms(fireBus), roomMusic: rms(roomMusic), gameMusic: rms(gameMusic), cutoff: roomFilter.frequency.value,
          t: ctx.currentTime,
          layers: Object.fromEntries([...starts].map(([file, { source, at, input }]) => {
            const route = paths(source, ctx.destination)[0];
            return [file, { at, gain: route ? input.gain.value : 0, rms: route ? rms(input) : 0,
              loop: source.loop, filtered: route?.includes(roomFilter) ?? false }];
          })),
          fireFiltered: firePaths.length > 0 && firePaths.every(path => path.includes(roomFilter)),
          highDelta: highDb(roomFilter) - input,
          sfxBypasses: paths(sfx, ctx.destination).every(path => !path.includes(roomFilter)),
        };
      },
    };
  }, files);
}

function assertNetwork(net, label, strict = true) {
  console.log(`${label}: MP3-Antworten=${JSON.stringify(net.responses)}; HTTP-Fehler=${net.bad.length}, ` +
    `fehlgeschlagen=${net.failed.length}, Konsolenfehler=${net.errors.length}, Seitenfehler=${net.uncaught.length}`);
  assert.deepEqual(net.bad, []);
  assert.deepEqual(net.failed, []);
  assert.deepEqual(net.uncaught, []);
  if (strict) assert.deepEqual(net.errors, []);
}

let browser;
try {
  browser = await launch({ gpu });
  await checkFilePlayback();
  if (live) await checkFallback('synth');
  else if (!gpu) for (const kind of ['404', 'Decode', 'synth']) await checkFallback(kind);
} finally {
  try { await browser?.close(); } finally { await srv.stop?.(); }
}

async function checkFilePlayback() {
  const page = await browser.newPage(options);
  const net = watchNetwork(page);
  if (gpu) await watchGpuPage(page);
  await installProbe(page);
  const shot = name => gpu ? page.screenshot({ path: join(out, `${name}.png`) }) : Promise.resolve();
  await page.goto(srv.url + (live ? '?q=low&titel=1' : '?q=low'));
  await page.waitForFunction(() => window.__SHIPIT_TUNE__?.renderer.info.render.calls > 0);
  if (gpu) {
    await waitForGpuPage(page);
    const renderer = await page.evaluate(() => {
      const gl = window.__SHIPIT_TUNE__.renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
    });
    assert.ok(renderer && !/swiftshader|llvmpipe/i.test(renderer), renderer);
    console.log(`GPU: ${renderer}`);
  }
  const toggle = toggleFor(page);
  async function samples(count = 12) {
    const result = [];
    for (let i = 0; i < count; i++) { result.push(await snap(page)); await sleep(45); }
    return result;
  }
  const band = arr => {
    const v = arr.map(x => x.highDelta).filter(Number.isFinite).sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)];
  };
  const before = await snap(page);
  assert.deepEqual(before, { contexts: 0, rms: 0, state: 'none' });
  assert.deepEqual(net.requests, []);
  console.log(`A1 vor Tap: MP3-Anfragen=${net.requests.length}, Context=${before.contexts}, RMS=${fmt(before.rms)}`);
  if (live) {
    await page.getByRole('button', { name: /Tippen zum Starten/ }).tap();
    await page.locator('.r2-title').waitFor({ state: 'detached' });
  } else {
    await shot('01-stube');
    await toggle.tap();
    assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
    assert.equal((await snap(page)).contexts, 0);
    console.log('A1 erster Tap auf Stumm: Context=0, RMS=0.00000');
    await toggle.tap();
  }
  await page.waitForFunction(() => window.__R2_AUDIO__?.loaded.length === 7);
  assert.deepEqual((await debug(page)).loaded, expected);
  assert.deepEqual(net.requests, expected.map(file => `${srv.prefix}audio/music/${file}`));
  await sleep(1450);
  const room = await samples();
  assert.ok(room.every(s => s.contexts === 1 && s.state === 'running'));
  assert.ok(max(room, 'rms') > .001 && max(room, 'roomMusic') > .001 && max(room, 'fire') > .001);
  console.log(`A1/A2 nach Tap: Context=1/running, RMS max=${fmt(max(room, 'rms'))}, Musik=${fmt(max(room, 'roomMusic'))}, Feuer=${fmt(max(room, 'fire'))}`);
  assert.deepEqual(await debug(page), { loaded: expected, failed: [], active: 'livingroom', fallback: false });
  assert.ok(room.some(x => x.layers['stube.mp3']?.rms > .001 && x.layers['stube.mp3'].filtered));
  if (live) {
    assert.equal(await toggle.isVisible(), true);
    assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
    await shot('01-stube');
  }
  const gift = await page.evaluate(() => {
    const { world, ctx } = window.__R2__;
    const p = world.presents.find(p => p.id === 'puzzle').root.getWorldPosition(ctx.camera.position.clone());
    p.y += .1; p.project(ctx.camera);
    return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
  });
  async function fade(from, to, action) {
    const trace = [await snap(page)];
    const previousStart = trace[0].layers[to]?.at;
    await Promise.all([action(), (async () => {
      const deadline = Date.now() + 5000;
      while (Date.now() < deadline) {
        const sample = await snap(page);
        trace.push(sample);
        const nowStart = sample.layers[to]?.at;
        if (nowStart !== undefined && nowStart !== previousStart && sample.t > nowStart + 1.5) return;
        await sleep(32);
      }
    })()]);
    const end = trace.at(-1);
    const start = end.layers[to]?.at;
    assert(start !== undefined && start !== previousStart, `${to} wurde nicht gestartet`);
    const during = trace.filter(s => {
      const dt = s.t - start;
      return dt > .18 && dt < 1.09 && s.layers[from]?.rms > .0001 && s.layers[to]?.rms > .0001;
    });
    assert(during.length >= 3, `${from} → ${to}: kein RMS-Überlapp`);
    const middle = during.find(s => s.t - start > .53 && s.t - start < .76);
    assert(middle, `${from} → ${to}: Messung in der Mitte fehlt`);
    const old = trace[0].layers[from]?.gain;
    const next = end.layers[to].gain;
    const frac = (middle.t - start) / 1.2;
    assert(Math.abs(middle.layers[from].gain / old - (1 - frac)) < .14);
    assert(Math.abs(middle.layers[to].gain / next - frac) < .14);
    const settled = trace.find(s => s.t >= start + 1.16 && s.layers[from]?.gain < .0005
      && Math.abs(s.layers[to]?.gain - next) < .0005);
    assert(settled && settled.t - start < 1.4 && next > 0, `${from} → ${to}: Fade nicht nach ≈1,2 s fertig (letzte Schichten: ${JSON.stringify(end.layers)})`);
    const at = Math.round((middle.t - start) * 1000);
    const duration = Math.round((settled.t - start) * 1000);
    console.log(`Crossfade ${from} → ${to}: bei ${at} ms Gain ${fmt(middle.layers[from].gain)} / ${fmt(middle.layers[to].gain)}, RMS ${fmt(middle.layers[from].rms)} / ${fmt(middle.layers[to].rms)}; vollendet gemessen bei ${duration} ms`);
    return { trace, start, from, to };
  }
  const opening = await fade('stube.mp3', 'puzzle.mp3', () => page.touchscreen.tap(gift.x, gift.y));
  const unpack = max(opening.trace, 'sfx');
  assert.ok(unpack > .001);
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game');
  await sleep(240);
  const panel = await samples(18);
  assert.ok(panel.every(x => x.cutoff === 500 && x.fireFiltered && x.sfxBypasses));
  assert.equal((await debug(page)).active, 'bakery');
  assert.ok(panel.some(x => x.gameMusic > .001 && x.layers['puzzle.mp3'].loop && !x.layers['puzzle.mp3'].filtered));
  assert.ok(band(panel) < band(room) - 15, 'Hochband 2,5–6,5 kHz muss im Panel sinken');
  console.log(`A2 Päckchen (echter Tap): SFX-RMS max=${fmt(unpack)}`);
  console.log(`A3 Tiefpass: ${room[0].cutoff} → ${panel[0].cutoff} Hz; Hochband 2,5–6,5 kHz (Median Ausgang/Eingang) ${band(room).toFixed(1)} → ${band(panel).toFixed(1)} dB; Feuer gefiltert, Spiel-SFX direkt`);
  assert.equal(await page.locator('.r2-panel #r2-sound-toggle').count(), 1);
  await shot('02-panel');
  await toggle.tap();
  await sleep(250);
  const silent = max(await samples(8), 'rms');
  assert.ok(silent < .00001);
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  console.log(`A1 Stumm über offenem Panel: RMS max=${fmt(silent)}`);
  if (!live) await shot('03-panel-stumm');
  await toggle.tap();
  await sleep(250);
  assert.ok(max(await samples(6), 'rms') > .001);
  if (!live) {
    await page.evaluate(() => window.__R2_DEBUG__.solve());
    const won = max(await samples(12), 'sfx');
    assert.ok(won > .001);
    console.log(`A2 echter Puzzle-Sieg: SFX-RMS max=${fmt(won)}`);
  }
  const closing = await fade('puzzle.mp3', 'stube.mp3', () => page.getByRole('button', { name: 'Schließen', exact: true }).tap());
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room');
  await sleep(180);
  const returned = await samples();
  assert.equal(returned[0].cutoff, 19000);
  assert.ok(band(returned) > band(panel) + 15);
  console.log(`A3 nach Schließen: ${returned[0].cutoff} Hz; Hochband ${band(returned).toFixed(1)} dB`);
  if (live) {
    assert.equal((await debug(page)).active, 'livingroom');
    assert.ok(returned.some(s => s.layers['stube.mp3']?.rms > .001));
    assert.equal(await toggle.isVisible(), true);
    await waitForGpuPage(page);
  }
  await shot('04-rueckkehr');
  if (gpu) {
    const curves = [opening, closing].map(({ trace, start, from, to }) => ({ from, to,
      samples: trace.map(s => ({ ms: Math.round((s.t - start) * 1000), master: s.rms, fire: s.fire,
        out: s.layers[from]?.rms ?? 0, in: s.layers[to]?.rms ?? 0,
        gainOut: s.layers[from]?.gain ?? 0, gainIn: s.layers[to]?.gain ?? 0, cutoffHz: s.cutoff })) }));
    await writeFile(join(out, 'rms-verlauf.json'), JSON.stringify(curves, null, 2));
    await writeFile(join(out, 'pegelkurve.svg'), curveSvg(curves));
    console.log(`GPU-Tonprobe: ${join(out, 'rms-verlauf.json')} und ${join(out, 'pegelkurve.svg')}`);
  }
  if (live) {
    assert.deepEqual(net.responses, expected.map(file => ({ path: `${srv.prefix}audio/music/${file}`, status: 200 })));
    assertNetwork(net, 'Testseite Datei-Modus');
    await page.close();
    return;
  }
  for (const [id, track, file, level] of [['memory', 'workshop', 'memory.mp3', .30],
    ['simon', 'chapel', 'simon.mp3', .105], ['catch', 'sleigh', 'fangen.mp3', .30],
    ['boots', 'village', 'stiefel.mp3', .30]]) {
    await page.evaluate(id => { void window.__R2__.open(id); }, id);
    await state(page, 'game');
    await page.waitForFunction(({ file, level }) => Math.abs((window.__audioProbe.snapshot().layers[file]?.gain ?? 0) - level) < .0001, { file, level });
    assert.equal((await debug(page)).active, track);
    const voice = (await snap(page)).layers[file];
    assert.ok(voice.loop && !voice.filtered);
    console.log(`${id}: ${file}, Loop, Gain ${voice.gain.toFixed(3)}, direkter Musikbus`);
    await page.evaluate(() => { void window.__R2__.close(); });
    await state(page, 'room');
  }
  await page.evaluate(() => window.__R2__.finale());
  await page.waitForFunction(() => window.__audioProbe.snapshot().layers?.['finale.mp3']?.rms > .001);
  assert.equal((await debug(page)).active, 'finale');
  console.log('Finale: finale.mp3, RMS > 0');
  assert.deepEqual(net.responses, expected.map(file => ({ path: `${srv.prefix}audio/music/${file}`, status: 200 })));
  assert.deepEqual(net.bad, []);
  assert.deepEqual(net.failed, []);
  assert.deepEqual(net.uncaught, []);
  if (!gpu) assert.deepEqual(net.errors, []);
  console.log('Anfragen im Pages-Unterordner:', JSON.stringify(net.responses));
  console.log(`HTTP-Fehler=${net.bad.length}, fehlgeschlagen=${net.failed.length}, Konsolenfehler=${net.errors.length}, Seitenfehler=${net.uncaught.length}`);
  const ids = ['window', 'candle:out', 'candle:on', 'ornament:0', 'ornament:1', 'fireplace', 'boot', 'cat', 'cat:look', 'unbekannt'];
  const effectLevels = {};
  for (const id of ids) {
    assert.ok((await snap(page)).sfx < .00001, `SFX vor ${id} nicht abgeklungen`);
    await page.evaluate(id => window.__R2__.ctx.events.emit('room:tap', { id }), id);
    const peak = max(await samples(10), 'sfx');
    assert.ok(peak > .0004, `${id} unhörbar: ${peak}`);
    effectLevels[id] = fmt(peak);
    await sleep(570);
  }
  console.log('A2 Raumereignisse (SFX-RMS max):', JSON.stringify(effectLevels));
  await toggle.tap();
  await sleep(250);
  const silentRoom = max(await samples(8), 'rms');
  assert.equal(silentRoom, 0);
  console.log(`A1 Stumm im Raum: RMS max=${fmt(silentRoom)}`);
  const beforeReload = net.requests.length;
  await page.reload();
  await page.waitForFunction(() => window.__R2__?.ctx.state.current === 'room');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  assert.equal((await snap(page)).contexts, 0);
  assert.equal(net.requests.length, beforeReload);
  await page.touchscreen.tap(9, 9);
  await sleep(400);
  assert.equal((await snap(page)).rms, 0);
  console.log('A1 Stumm nach Reload und erneutem Tap: RMS=0.00000');
  assert.deepEqual(net.uncaught, []);
  if (!gpu) assert.deepEqual(net.errors, []);
  await page.close();
}

async function checkFallback(kind) {
  const page = await browser.newPage(options);
  try {
    const net = watchNetwork(page);
    if (live) await watchGpuPage(page);
    await installProbe(page);
    if (kind === '404') await page.route(mp3, route => route.fulfill({ status: 404, body: 'Fehlt (Test)' }));
    if (kind === 'Decode') await page.route(mp3, route => route.fulfill({ status: 200, contentType: 'audio/mpeg', body: 'Ungültige MP3 (Test)' }));
    await page.goto(`${srv.url}?q=low&titel=1${kind === 'synth' ? '&musik=synth' : ''}`);
    await drawing(page);
    if (live) await waitForGpuPage(page);
    assert.deepEqual(net.requests, []);
    assert.equal((await snap(page)).rms, 0);
    await page.getByRole('button', { name: /Tippen zum Starten/ }).tap();
    if (kind !== 'synth') await page.waitForFunction(() => window.__R2_AUDIO__?.failed.length === 7);
    await page.waitForFunction(() => window.__audioProbe.snapshot().roomMusic > .001);
    assert.deepEqual(await debug(page), { loaded: [], failed: kind === 'synth' ? [] : expected, active: 'livingroom', fallback: true });
    if (live) {
      await page.locator('.r2-title').waitFor({ state: 'detached' });
      const stube = Math.max(...await Promise.all([0, 100, 200].map(async ms => { await sleep(ms); return (await snap(page)).roomMusic; })));
      assert(stube > .001);
      assert.deepEqual(net.requests, []);
      console.log(`Testseite Synth: 0 MP3-Anfragen vor/nach Titel-Tap, RMS Stube=${fmt(stube)}`);
      assertNetwork(net, 'Testseite Synth-Modus');
      return;
    }
    const roomPeak = (await snap(page)).roomMusic;
    await page.evaluate(() => { void window.__R2__.open('puzzle'); });
    await state(page, 'game');
    await page.waitForFunction(() => window.__audioProbe.snapshot().gameMusic > .001);
    const gamePeak = (await snap(page)).gameMusic;
    assert.equal((await debug(page)).active, 'bakery');
    assert.equal((await debug(page)).fallback, true);
    assert.equal(net.requests.length, kind === 'synth' ? 0 : 7);
    assert.deepEqual(net.uncaught, []);
    assert.deepEqual(net.failed, []);
    if (kind === '404') {
      assert.deepEqual(net.bad, expected.map(file => ({ path: `${srv.prefix}audio/music/${file}`, status: 404 })));
      // Chromium meldet den absichtlich erzeugten HTTP-Fehler selbst (kein App- oder JS-Fehler).
      assert.deepEqual(net.errors.filter(text => !/^Failed to load resource:.*404/.test(text)), []);
    } else {
      assert.deepEqual(net.bad, []);
      assert.deepEqual(net.errors, []);
    }
    console.log(`Fallback ${kind}: ${net.requests.length} MP3-Anfragen, RMS Stube=${fmt(roomPeak)}, Puzzle=${fmt(gamePeak)}, ${net.uncaught.length} unbehandelte Seitenfehler, ${net.errors.length} Browsermeldungen, Status=[${net.responses.map(r => r.status)}]`);
  } finally { await page.close(); }
}

function curveSvg(curves) {
  const series = [['master', '#171717'], ['out', '#ad4100'], ['in', '#0a66bc']];
  const peak = Math.max(.001, ...curves.flatMap(c => c.samples.flatMap(s => series.map(([key]) => s[key]))));
  const x = ms => 55 + (ms + 200) / 2000 * 800;
  const plots = curves.map(({ from, to, samples }, i) => {
    const top = 70 + 250 * i;
    const y = rms => top + 175 * (1 - rms / peak);
    return `<text x="55" y="${top - 14}">${from} → ${to}</text>
      <path d="M55 ${top}v175h800" fill="none" stroke="#bbb"/>
      ${[0, 400, 800, 1200, 1600].map(ms => `<path d="M${x(ms)} ${top}v175" stroke="#ddd"/><text x="${x(ms)}" y="${y(0) + 18}" text-anchor="middle">${ms} ms</text>`).join('')}
      ${[0, peak / 2, peak].map(rms => `<text x="49" y="${y(rms) + 4}" text-anchor="end">${rms.toFixed(3)}</text>`).join('')}
      ${series.map(([key, color]) => `<polyline points="${samples.filter(s => s.ms >= -200 && s.ms <= 1800).map(s => `${x(s.ms)},${y(s[key])}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2"/>`).join('')}`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="590" font-family="sans-serif" font-size="13">
    <rect width="100%" height="100%" fill="white"/><text x="55" y="24">GPU-Echtzeit · RMS (linear) · Zeit relativ zum Start der neuen Musikschicht</text>
    ${plots.join('')}<text x="55" y="561">${series.map(([key, color], i) => `<tspan x="${55 + 130 * i}" fill="${color}">${({ master: 'Master', out: 'Ausgehend', in: 'Eingehend' })[key]}</tspan>`).join('')}</text></svg>
`;
}
