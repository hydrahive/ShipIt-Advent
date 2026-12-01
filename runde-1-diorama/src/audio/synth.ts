export const unit = (value: number) => Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

// Eigene Rauschquelle: wiederholbar im Offline-Rendering, keine Samples.
export function noiseBuffer(ctx: BaseAudioContext) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  let seed = 0x7f4a7c15;
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = seed / 2147483648 - 1;
  }
  return buffer;
}

export function filter(ctx: BaseAudioContext, type: BiquadFilterType, frequency: number, q: number) {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  return node;
}

export class Synth {
  readonly noise: AudioBuffer;
  private offset = 0;

  constructor(readonly ctx: BaseAudioContext) {
    this.noise = noiseBuffer(ctx);
  }

  private envelope(out: AudioNode, at: number, length: number, peak: number, attack: number, sustain: number) {
    const env = this.ctx.createGain();
    const rise = Math.min(attack, length * 0.3);
    const end = at + length;
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(peak, at + rise);
    env.gain.linearRampToValueAtTime(peak * sustain, at + Math.max(rise, length * 0.60));
    env.gain.linearRampToValueAtTime(0, end);
    env.connect(out);
    return env;
  }

  tone(out: AudioNode, at: number, length: number, peak: number, from: number,
    options: { to?: number; wave?: OscillatorType; attack?: number; sustain?: number; fm?: number; ratio?: number } = {}) {
    const { to = from, wave = 'sine', attack = 0.008, sustain = 0.20, fm = 0, ratio = 2 } = options;
    const env = this.envelope(out, at, length, peak, attack, sustain);
    const osc = this.ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + length);
    osc.connect(env);
    if (fm) {
      const mod = this.ctx.createOscillator();
      const depth = this.ctx.createGain();
      mod.frequency.value = from * ratio;
      depth.gain.setValueAtTime(from * fm, at);
      depth.gain.exponentialRampToValueAtTime(1, at + length);
      mod.connect(depth).connect(osc.frequency);
      mod.start(at);
      mod.stop(at + length);
      mod.onended = () => { mod.disconnect(); depth.disconnect(); };
    }
    osc.start(at);
    osc.stop(at + length);
    osc.onended = () => { osc.disconnect(); env.disconnect(); };
  }

  resonance(out: AudioNode, at: number, frequency: number, peak: number, decay: number) {
    // Freie, exponentiell gedämpfte Schwingung (−60 dB nach ~7 Zeitkonstanten).
    const osc = this.ctx.createOscillator();
    osc.frequency.value = frequency;
    const env = this.ctx.createGain();
    const attack = at + 0.0015;
    const end = attack + decay * 7;
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(peak, attack);
    env.gain.exponentialRampToValueAtTime(peak * 0.001, end);
    osc.connect(env).connect(out);
    osc.start(at);
    osc.stop(end);
    osc.onended = () => { osc.disconnect(); env.disconnect(); };
  }

  burst(out: AudioNode, at: number, length: number, peak: number, from: number,
    to = from, q = 0.8, attack = 0.008, type: BiquadFilterType = 'bandpass') {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const band = filter(this.ctx, type, from, q);
    band.frequency.setValueAtTime(from, at);
    band.frequency.exponentialRampToValueAtTime(to, at + length);
    const env = this.envelope(out, at, length, peak, attack, 0.25);
    src.connect(band).connect(env);
    this.offset = (this.offset + 0.137) % this.noise.duration;
    src.start(at, this.offset);
    src.stop(at + length);
    src.onended = () => { src.disconnect(); band.disconnect(); env.disconnect(); };
  }
}
