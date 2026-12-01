import { filter, Synth } from './synth';

// Alle Rampen dieses Parameters laufen hierüber. Beim Retargeting wird ihr Wert
// aus der Audio-Zeit berechnet (auch in Browsern ohne cancelAndHoldAtTime).
const ramps = new WeakMap<AudioParam, { from: number; to: number; start: number; end: number }>();
export function glide(param: AudioParam, next: number, at: number, span: number) {
  const ramp = ramps.get(param);
  const mix = ramp ? Math.max(0, Math.min(1, (at - ramp.start) / (ramp.end - ramp.start))) : 0;
  const held = ramp ? ramp.from + (ramp.to - ramp.from) * mix : param.value;
  param.cancelScheduledValues(at);
  // Bei einer laufenden Rampe ihren bisherigen Teil erhalten; setValue löst den nächsten Start aus.
  if (ramp && ramp.start < at && at < ramp.end) param.linearRampToValueAtTime(held, at);
  param.setValueAtTime(held, at);
  param.linearRampToValueAtTime(next, at + span);
  ramps.set(param, { from: held, to: next, start: at, end: at + span });
}

// Eigenes, vorab berechnetes Wind-/Feuerbett. Überblendung der Naht im Samplepuffer.
function loop(synth: Synth, fire: boolean) {
  const { ctx } = synth;
  const rate = ctx.sampleRate, length = rate * (fire ? 11 : 9), seam = Math.round(rate * .06);
  const buffer = ctx.createBuffer(1, length, rate);
  const raw = new Float32Array(length + seam);
  let seed = fire ? 14019 : 19427;
  function rand() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
  let body = 0, air = 0, crack = 0, tick = 0;
  let nextPop = Math.round(rate * .18);
  const bodyRate = 1 - Math.exp(-2 * Math.PI * 160 / rate);
  const airRate = 1 - Math.exp(-2 * Math.PI * 970 / rate);
  const crackDecay = .996 ** (48000 / rate), tickDecay = .969 ** (48000 / rate);
  for (let i = 0; i < raw.length; i++) {
    const white = rand() * 2 - 1;
    body += (white - body) * bodyRate;
    air += (white - air) * airRate;
    if (fire) {
      if (i === nextPop) {
        crack = .12 + rand() ** 2 * .67;
        tick = .13 + rand() * .28;
        nextPop += Math.max(1, Math.round(rate * (rand() < .32 ? .012 + rand() * .05 : .06 + rand() * .47)));
      }
      crack *= crackDecay;
      tick *= tickDecay;
      raw[i] = body * .14 + air * (crack + .043) + (white - air) * tick;
    } else {
      const t = i / rate;
      const gust = .62 + .18 * Math.sin(2 * Math.PI * t / 3.3) + .18 * Math.sin(2 * Math.PI * t / 6.7 + 1);
      raw[i] = (body * .76 + air * .24) * gust;
    }
  }
  const data = buffer.getChannelData(0);
  for (let i = 0; i < seam; i++) {
    const mix = i / seam;
    data[i] = raw[length + i] * (1 - mix) + raw[i] * mix;
  }
  data.set(raw.subarray(seam, length), seam);
  return buffer;
}

function bed(synth: Synth, out: AudioNode, buffer: AudioBuffer, frequency: number, speed: number, depth: number) {
  const { ctx } = synth;
  const src = ctx.createBufferSource();
  src.loop = true;
  src.buffer = buffer;
  src.playbackRate.value = speed;
  const band = filter(ctx, 'bandpass', frequency, 0.53);
  const motion = ctx.createGain();
  motion.gain.value = 0.75;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = frequency < 500 ? 0.28 : 0.53;
  const wobble = ctx.createGain();
  wobble.gain.value = depth;
  lfo.connect(wobble).connect(motion.gain);
  const level = ctx.createGain();
  level.gain.value = 0;
  src.connect(band).connect(motion).connect(level).connect(out);
  src.start();
  lfo.start();
  return { level: level.gain, frequency: band.frequency };
}

export function createBeds(synth: Synth, out: AudioNode) {
  const air = loop(synth, false);
  const beds = {
    fire: bed(synth, out, loop(synth, true), 1280, 1, 0.09),
    village: bed(synth, out, air, 290, 0.63, 0.18),
    wind: bed(synth, out, air, 410, 0.89, 0.24),
  };
  const speedWind = bed(synth, out, air, 600, 1.15, 0.22);
  return {
    scene(name: keyof typeof beds | 'none', gain: number) {
      const t = synth.ctx.currentTime;
      for (const key of ['fire', 'village', 'wind'] as const) {
        glide(beds[key].level, key === name ? gain * (key === 'fire' ? 0.50 : 0.29) : 0, t, 0.85);
      }
    },
    wind(intensity: number) {
      const t = synth.ctx.currentTime;
      glide(speedWind.level, intensity ** 1.35 * 0.63, t, 0.18);
      glide(speedWind.frequency, 410 + 1050 * intensity, t, 0.18);
    },
  };
}
