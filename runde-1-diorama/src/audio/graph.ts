import { filter, Synth, unit } from './synth';

export function cutoff(amount: number) {
  return 19000 * (500 / 19000) ** unit(amount);
}

export function createGraph(ctx: BaseAudioContext, muted = false, lowpass = 0) {
  const master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.78;
  const low = filter(ctx, 'lowpass', cutoff(lowpass), 0.15);
  master.connect(low).connect(ctx.destination);
  function bus(gain: number) {
    const node = ctx.createGain();
    node.gain.value = gain;
    node.connect(master);
    return node;
  }
  return { master, low, music: bus(0.82), sfx: bus(0.74), ambience: bus(0.78), synth: new Synth(ctx) };
}
