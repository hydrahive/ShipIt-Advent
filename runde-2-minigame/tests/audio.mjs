// A1–A3 Pegelprobe (schneekugel-audio, übernommen vom Lead). Start im Rundenordner: bash tests/tools/mit-sperre.sh node tests/audio.mjs
// Aus dem R2-Projektordner starten; SHIPIT_PORT=18251 über die gemeinsame Testsperre.
import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const fromProject = path => import(pathToFileURL(resolve(path)).href);
const { launch, preview } = await fromProject('tests/tools/browser.mjs');
const { watchGpuPage, waitForGpuPage } = await fromProject('tests/tools/gpu-page.mjs');
const gpu = process.argv.includes('--gpu');
const srv = await preview();
let browser;
try {
  browser = await launch({ gpu });
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
  const requests = [], errors = [];
  page.on('request', req => { if (/\/audio\/|\.mp3(?:\?|$)/.test(req.url())) requests.push(req.url()); });
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  if (gpu) await watchGpuPage(page);
  await page.addInitScript(() => {
    const contexts = [], nodes = new Map(), meters = new Map();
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
        const musicBus = roomInputs.find(node => node !== fireBus);
        const sfx = feeders(master).find(node => node instanceof GainNode && Math.abs(node.gain.value - .74) < .001);
        const inDb = roomInputs.map(highDb);
        const input = 10 * Math.log10(inDb.reduce((sum, db) => sum + 10 ** (db / 10), 0));
        return {
          contexts: contexts.length, state: ctx.state, rms: rms(master), sfx: rms(sfx),
          fire: rms(fireBus), music: rms(musicBus), cutoff: roomFilter.frequency.value,
          fireFiltered: firePaths.length > 0 && firePaths.every(path => path.includes(roomFilter)),
          highDelta: highDb(roomFilter) - input,
          sfxBypasses: paths(sfx, ctx.destination).every(path => !path.includes(roomFilter)),
        };
      },
    };
  });
  const shot = name => gpu ? page.screenshot({ path: `${process.env.SHIPIT_AUDIO_QA}/${name}.png` }) : Promise.resolve();
  await page.goto(srv.url + '?q=low');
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
  const toggle = page.locator('#r2-sound-toggle');
  const snap = () => page.evaluate(() => window.__audioProbe.snapshot());
  async function samples(count = 12) {
    const result = [];
    for (let i = 0; i < count; i++) { result.push(await snap()); await sleep(45); }
    return result;
  }
  const max = (arr, name) => Math.max(...arr.map(x => x[name]));
  const band = arr => {
    const v = arr.map(x => x.highDelta).filter(Number.isFinite).sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)];
  };
  const fmt = n => n.toFixed(5);
  const before = await snap();
  assert.deepEqual(before, { contexts: 0, rms: 0, state: 'none' });
  console.log(`A1 vor Klick: Context=${before.contexts}, RMS=${fmt(before.rms)}`);
  await shot('01-stube');
  await toggle.tap();
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  assert.equal((await snap()).contexts, 0);
  console.log('A1 erster Tap auf Stumm: Context=0, RMS=0.00000');
  await toggle.tap();
  await sleep(1100);
  const room = await samples();
  assert.ok(room.every(s => s.contexts === 1 && s.state === 'running'));
  assert.ok(max(room, 'rms') > .001 && max(room, 'music') > .001 && max(room, 'fire') > .001);
  console.log(`A1/A2 nach Tap: Context=1/running, RMS max=${fmt(max(room, 'rms'))}, Musik=${fmt(max(room, 'music'))}, Feuer=${fmt(max(room, 'fire'))}`);
  const gift = await page.evaluate(() => {
    const { world, ctx } = window.__R2__;
    const p = world.presents.find(p => p.id === 'puzzle').root.getWorldPosition(ctx.camera.position.clone());
    p.y += .1; p.project(ctx.camera);
    return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
  });
  await page.touchscreen.tap(gift.x, gift.y);
  const unpack = max(await samples(14), 'sfx');
  assert.ok(unpack > .001);
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'game');
  await sleep(240);
  const panel = await samples(18);
  assert.ok(panel.every(x => x.cutoff === 500 && x.fireFiltered && x.sfxBypasses));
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
  await shot('03-panel-stumm');
  await toggle.tap();
  await sleep(250);
  assert.ok(max(await samples(6), 'rms') > .001);
  await page.evaluate(() => window.__R2_DEBUG__.solve());
  const won = max(await samples(12), 'sfx');
  assert.ok(won > .001);
  console.log(`A2 echter Puzzle-Sieg: SFX-RMS max=${fmt(won)}`);
  await page.getByRole('button', { name: 'Schließen', exact: true }).tap();
  await page.waitForFunction(() => window.__R2__.ctx.state.current === 'room');
  await sleep(180);
  const returned = await samples();
  assert.equal(returned[0].cutoff, 19000);
  assert.ok(band(returned) > band(panel) + 15);
  console.log(`A3 nach Schließen: ${returned[0].cutoff} Hz; Hochband ${band(returned).toFixed(1)} dB`);
  await shot('04-rueckkehr');
  const ids = ['window', 'candle:out', 'candle:on', 'ornament:0', 'ornament:1', 'fireplace', 'boot', 'cat', 'cat:look', 'unbekannt'];
  const effectLevels = {};
  for (const id of ids) {
    assert.ok((await snap()).sfx < .00001, `SFX vor ${id} nicht abgeklungen`);
    await page.evaluate(id => window.__R2__.ctx.events.emit('room:tap', { id }), id);
    const peak = max(await samples(10), 'sfx');
    assert.ok(peak > .0004, `${id} unhörbar: ${peak}`);
    effectLevels[id] = fmt(peak);
    await sleep(570);
  }
  console.log('A2 Raumereignisse (SFX-RMS max):', JSON.stringify(effectLevels));
  await toggle.tap();
  await page.reload();
  await page.waitForFunction(() => window.__R2__?.ctx.state.current === 'room');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  assert.equal((await snap()).contexts, 0);
  await page.touchscreen.tap(9, 9);
  await sleep(400);
  assert.equal((await snap()).rms, 0);
  console.log('A1 Stumm nach Reload und erneutem Tap: RMS=0.00000');
  assert.deepEqual(requests, []);
  if (!gpu) assert.deepEqual(errors, []);
  console.log(`Audio-Anfragen=${requests.length}, Konsolenfehler=${errors.length}`);
} finally {
  await browser?.close();
  srv.stop();
}
