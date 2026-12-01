// Dev-Server separat starten: npm run dev -- --host 127.0.0.1 --port 18216 --strictPort
// node src/audio/verify.mjs http://127.0.0.1:18216 /absoluter/pfad/_work/audio
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const [base, out] = process.argv.slice(2);
assert.ok(base && out, 'Basis-URL und Ausgabeordner angeben');
await mkdir(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome`,
  args: ['--autoplay-policy=user-gesture-required'],
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(7500);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => {
    const native = window.AudioContext;
    window.audioProbe = { contexts: [], filters: [], gains: [], tracks: [] };
    window.AudioContext = class extends native {
      constructor(...args) { super(...args); audioProbe.contexts.push(this); }
      createBiquadFilter() { const n = super.createBiquadFilter(); audioProbe.filters.push(n); return n; }
      createGain() {
        const n = super.createGain();
        audioProbe.gains.push(n);
        const connect = n.connect.bind(n);
        n.connect = (...args) => {
          if (args[0] instanceof GainNode && args[0].gain.value === 0.82) audioProbe.tracks.push(n);
          return connect(...args);
        };
        return n;
      }
    };
  });
  await page.goto(`${base}/src/audio/demo.html`, { timeout: 10000 });
  assert.equal(await page.locator('#music button').count(), 9);
  assert.equal(await page.locator('#sfx button').count(), 18);
  assert.equal(await page.evaluate(() => audioProbe.contexts.length), 0);
  await page.click('#start');
  await page.waitForFunction(() => audioProbe.contexts[0]?.state === 'running');
  assert.equal(await page.locator('#status').textContent(), 'Audio freigegeben.');
  await page.evaluate(() => {
    const c = audioProbe.contexts[0];
    const meter = c.createAnalyser();
    meter.fftSize = 4096;
    audioProbe.gains[0].connect(meter); // Master misst beide Musikbusse und bleibt hinter dem Mute
    audioProbe.measure = () => {
      const samples = new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(samples);
      return Math.sqrt(samples.reduce((sum, n) => sum + n * n, 0) / samples.length);
    };
  });
  await page.waitForFunction(() => audioProbe.measure() > 0.012);
  await page.keyboard.press('m');
  assert.equal(await page.locator('#mute').getAttribute('aria-pressed'), 'true');
  await page.waitForFunction(() => audioProbe.measure() < 0.00001);
  await page.click('#mute');
  assert.equal(await page.locator('#mute').getAttribute('aria-pressed'), 'false');
  await page.waitForFunction(() => audioProbe.measure() > 0.012);
  assert.equal(await page.evaluate(() => audioProbe.contexts.length), 1);
  console.log('LIVE: vor Klick 0 Contexts, danach genau 1 laufender Context; M → RMS < 1e-5, Button → RMS > 0.012');

  const nextTrackIndex = await page.evaluate(() => audioProbe.tracks.length);
  await page.click('#flyin');
  await page.waitForFunction(() => {
    const freq = audioProbe.filters[0].frequency.value;
    return freq < 16000 && freq > 2400;
  });
  await page.waitForFunction(() => Math.abs(audioProbe.filters[0].frequency.value - 1035) < 12);
  assert.equal(await page.locator('#lowpass').inputValue(), '0.8');
  await page.waitForFunction(() => audioProbe.gains.some(g => Math.abs(g.gain.value - 0.29) < 0.00001));
  await page.waitForFunction((index) => {
    const [old, next] = audioProbe.tracks.slice(index - 1, index + 1).map(n => n.gain.value);
    return old > 0.15 && old < 0.85 && next > 0.15 && next < 0.85;
  }, nextTrackIndex);
  await page.waitForFunction((index) => {
    const [old, next] = audioProbe.tracks.slice(index - 1, index + 1).map(n => n.gain.value);
    return old < 0.00001 && next > 0.99999;
  }, nextTrackIndex);
  console.log('LIVE: Desk → Village mit überlappenden Gain-Rampen; Endpegel 0 und 1.');
  await page.locator('#wind').focus();
  await page.keyboard.press('End');
  await page.waitForFunction(() => audioProbe.gains.some(g => Math.abs(g.gain.value - 0.63) < 0.00001));
  await page.click('#sfx button:text-is("glass")');
  console.log('LIVE: Einflug 0 → 0,8 (~1035 Hz), Dorf-Ambiente eingeblendet, Fahrtwind 1, Glas-Knopf ausgelöst');

  const measurements = await page.evaluate(async () => {
    const { scores } = await import('/src/audio/scores/index.ts');
    const { createGraph } = await import('/src/audio/graph.ts');
    const { scheduleWindow, trackInput } = await import('/src/audio/score.ts');
    const { playEffect, effects } = await import('/src/audio/sfx.ts');
    const { createBeds } = await import('/src/audio/ambience.ts');
    const rate = 44100;
    async function render(seconds, schedule, lowpass = 0) {
      const ctx = new OfflineAudioContext(2, Math.ceil(rate * seconds), rate);
      schedule(ctx, createGraph(ctx, false, lowpass));
      const result = await ctx.startRendering();
      const channels = [result.getChannelData(0), result.getChannelData(1)];
      let peak = 0, sum = 0;
      for (const channel of channels) {
        for (const x of channel) { peak = Math.max(peak, Math.abs(x)); sum += x * x; }
      }
      return { result, channels, peak, rms: Math.sqrt(sum / (result.length * 2)) };
    }
    function wav({ channels: [left, right], result }) {
      const bytes = new Uint8Array(44 + result.length * 4);
      const data = new DataView(bytes.buffer);
      const text = (offset, value) => bytes.set(new TextEncoder().encode(value), offset);
      text(0, 'RIFF'); data.setUint32(4, bytes.length - 8, true); text(8, 'WAVE');
      text(12, 'fmt '); data.setUint32(16, 16, true); data.setUint16(20, 1, true);
      data.setUint16(22, 2, true); data.setUint32(24, rate, true); data.setUint32(28, rate * 4, true);
      data.setUint16(32, 4, true); data.setUint16(34, 16, true);
      text(36, 'data'); data.setUint32(40, result.length * 4, true);
      for (let i = 0; i < result.length; i++) {
        data.setInt16(44 + i * 4, Math.round(left[i] * 32767), true);
        data.setInt16(46 + i * 4, Math.round(right[i] * 32767), true);
      }
      let binary = '';
      for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
      return btoa(binary);
    }
    const tracks = [];
    for (const [name, score] of Object.entries(scores)) {
      const audio = await render(10, (ctx, g) => {
        const { gain } = trackInput(ctx, g.music, score);
        scheduleWindow(score, g.synth, gain, 0.02, 0.02, 10);
      });
      const boundary = await render(1.0, (ctx, g) => {
        const { gain } = trackInput(ctx, g.music, score);
        // Grenze bei t=.5, absichtlich auf zwei Fenster aufgeteilt wie beim Echtzeit-Lookahead.
        scheduleWindow(score, g.synth, gain, 0.5 - score.duration, 0, 0.5);
        scheduleWindow(score, g.synth, gain, 0.5 - score.duration, 0.5, 1.0);
      });
      tracks.push({ name, duration: score.duration, peak: audio.peak, rms: audio.rms,
        wrapRms: boundary.rms, wav: wav(audio) });
    }
    const sfx = [];
    for (const name of Object.keys(effects)) {
      const { peak, rms } = await render(1.2, (_, g) => playEffect(g.synth, g.sfx, name, 0.02));
      sfx.push({ name, peak, rms });
    }
    const glass = (_, g) => playEffect(g.synth, g.outsideMusic, 'glass', 0.02);
    const [open, filtered] = await Promise.all([render(0.7, glass), render(0.7, glass, 1)]);
    const panned = await render(0.7, (_, g) => playEffect(g.synth, g.sfx, 'bell', 0.02, { at: { x: -24 } }));
    const [leftPeak, rightPeak] = panned.channels.map(ch => ch.reduce((peak, x) => Math.max(peak, Math.abs(x)), 0));
    const ambiences = [];
    for (const name of ['village', 'fire', 'wind', 'speed']) {
      const { rms } = await render(2, (_, g) => {
        const b = createBeds(g.synth, g.ambience);
        if (name === 'speed') b.wind(1); else b.scene(name, 1);
      });
      ambiences.push({ name, rms });
    }
    return { tracks, sfx, ambiences, leftPeak, rightPeak, open: open.rms, filtered: filtered.rms };
  });
  for (const { name, peak, rms, wrapRms, duration, wav } of measurements.tracks) {
    assert.ok(peak < 1 && rms > 0.001 && wrapRms > 0.001 && duration <= 90, name);
    await writeFile(join(out, `${name}.wav`), Buffer.from(wav, 'base64'));
    console.log(`WAV ${name}: Peak ${peak.toFixed(5)} / RMS ${rms.toFixed(5)}; Loop ${duration.toFixed(2)} s`);
  }
  for (const { name, peak, rms } of measurements.sfx) {
    assert.ok(peak < 1 && rms > 0.001, name);
    console.log(`SFX ${name}: Peak ${peak.toFixed(5)} / RMS ${rms.toFixed(5)}`);
  }
  for (const { name, rms } of measurements.ambiences) {
    assert.ok(rms > 0.001, name);
    console.log(`AMBIENTE ${name}: RMS ${rms.toFixed(5)}`);
  }
  assert.ok(measurements.leftPeak > 0.01 && measurements.rightPeak < 0.00001);
  console.log(`PANORAMA: Welt-X −24: links ${measurements.leftPeak.toFixed(5)}, rechts ${measurements.rightPeak.toFixed(5)}`);
  assert.ok(measurements.filtered < measurements.open * 0.25);
  console.log(`LOWPASS (Glas, Außenbus): RMS ${measurements.open.toFixed(5)} → ${measurements.filtered.toFixed(5)}`);
  assert.deepEqual(errors, []);
  console.log('OK: 9 Tracks, 18 SFX, 4 Ambiente-/Windbetten; keine Browserfehler.');
} finally {
  await browser.close();
}
