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

function bed(synth: Synth, out: AudioNode, frequency: number, speed: number, depth: number, crackle = false) {
  const { ctx } = synth;
  const src = ctx.createBufferSource();
  src.loop = true;
  src.buffer = synth.noise;
  if (crackle) {
    // Unregelmäßige Impulse im Kaminbett; der Loop beginnt und endet rasch auf Null.
    const data = synth.noise.getChannelData(0);
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 7, ctx.sampleRate);
    const wet = buffer.getChannelData(0);
    for (let i = 0; i < wet.length; i++) {
      const x = data[i % data.length];
      wet[i] = (x * 0.045 + (Math.abs(x) > 0.987 ? x * 0.8 : 0))
        * Math.min(1, i / 512, (wet.length - 1 - i) / 512);
    }
    src.buffer = buffer;
  }
  src.playbackRate.value = speed;
  const band = filter(ctx, 'bandpass', frequency, 0.66);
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
  const beds = {
    fire: bed(synth, out, 1600, 1, 0.18, true),
    village: bed(synth, out, 290, 0.63, 0.18),
    wind: bed(synth, out, 410, 0.89, 0.24),
  };
  const speedWind = bed(synth, out, 600, 1.15, 0.22);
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
