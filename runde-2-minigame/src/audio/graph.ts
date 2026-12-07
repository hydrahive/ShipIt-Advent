import { filter, Synth, unit } from './synth';

export function cutoff(amount: number) {
  return 19000 * (500 / 19000) ** unit(amount);
}

export function createGraph(ctx: BaseAudioContext, muted = false, lowpass = 0) {
  const master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.78;
  master.connect(ctx.destination);
  const outsideLowpass = filter(ctx, 'lowpass', cutoff(lowpass), 0.15);
  outsideLowpass.connect(master);
  function bus(gain: number, out: AudioNode = master) {
    const node = ctx.createGain();
    node.gain.value = gain;
    node.connect(out);
    return node;
  }
  return { master, outsideLowpass, outsideMusic: bus(0.82, outsideLowpass), music: bus(0.82), sfx: bus(0.74), ambience: bus(0.78, outsideLowpass), synth: new Synth(ctx) };
}
