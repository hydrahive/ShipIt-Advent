import type { Audio, SfxName } from '../core/types';
import { hz, Synth, unit } from './synth';

type Options = Parameters<Audio['sfx']>[1];

export const effects: Record<SfxName, (v: Voice) => void> = {
  bell: v => v.ring(0, 620, 0.85, 0.29),
  chime: v => [79, 84, 88].forEach((n, i) => v.ring(i * 0.075, hz(n), 0.56, 0.20)),
  glass: v => {
    v.noise(0, 0.14, 0.22, 4900, 2900);
    [1382, 2017, 2630, 3314, 1793].forEach((f, i) => v.ring(i * 0.031, f, 0.22 + 0.03 * i, 0.12));
  },
  step: v => { v.tone(0, 0.13, 0.24, 132, 58, 'triangle'); v.noise(0.014, 0.13, 0.25, 690, 300); },
  step_snow: v => {
    v.tone(0, 0.14, 0.16, 105, 50);
    [0, 0.027, 0.048, 0.081].forEach((t, i) => v.noise(t, 0.095, 0.28 - 0.04 * i, 1950 - i * 275, 430));
  },
  door: v => {
    v.tone(0, 0.31, 0.15, 207, 123, 'triangle');
    v.noise(0, 0.29, 0.35, 560, 850);
    v.tone(0.25, 0.17, 0.27, 105, 46, 'triangle');
  },
  sleighbells: v => [0, 0.071, 0.19, 0.255].forEach((t, i) => {
    v.noise(t, 0.08, 0.20, 6300, 3500);
    v.ring(t, 1420 + i % 2 * 485, 0.18, 0.16);
  }),
  whoosh: v => v.noise(0, 0.57, 0.66, 420, 2300, 0.14),
  pop: v => v.tone(0, 0.095, 0.31, 460, 110, 'triangle'),
  snowball_throw: v => v.noise(0, 0.23, 0.47, 650, 3100, 0.045),
  snowball_hit: v => { v.noise(0, 0.21, 0.52, 2000, 300); v.tone(0, 0.10, 0.20, 160, 62); },
  laugh: v => [260, 310, 245].forEach((f, i) => {
    v.tone(i * 0.13, 0.15, 0.20, f, f * 0.76, 'triangle');
    v.noise(i * 0.13, 0.12, 0.15, 1300, 820);
  }),
  present: v => [72, 76, 79, 84].forEach((n, i) => v.ring(i * 0.086, hz(n), 0.43, 0.18)),
  star: v => [84, 91, 96].forEach((n, i) => v.ring(i * 0.042, hz(n), 0.48, 0.15)),
  fire: v => [0, 0.043, 0.14, 0.21].forEach((t, i) => v.noise(t, 0.067, 0.30, 2100 + 420 * i, 440)),
  click: v => v.tone(0, 0.042, 0.29, 980, 530, 'triangle'),
  firework: v => {
    v.noise(0, 0.37, 0.33, 330, 4200, 0.11);
    v.noise(0.34, 0.53, 0.62, 740, 320);
    v.tone(0.34, 0.27, 0.34, 125, 40);
    for (let i = 0; i < 9; i++) v.noise(0.43 + 0.043 * i, 0.070, 0.22, 3100 + 190 * i, 900);
  },
  heart: v => [0, 0.17].forEach((t, i) => v.tone(t, 0.16, 0.33 - i * 0.08, 132 - i * 30, 54, 'triangle')),
};

class Voice {
  constructor(private synth: Synth, private out: AudioNode, private at: number,
    private pitch: number, private volume: number) {}

  tone(t: number, length: number, level: number, from: number, to = from, wave: OscillatorType = 'sine', fm = 0) {
    this.synth.tone(this.out, this.at + t, length, level * this.volume, from * this.pitch,
      { to: to * this.pitch, wave, fm, ratio: 2.67 });
  }

  noise(t: number, length: number, level: number, from: number, to: number, attack = 0.005) {
    this.synth.burst(this.out, this.at + t, length, level * this.volume, from * this.pitch, to * this.pitch, 0.8, attack);
  }

  ring(t: number, f: number, length: number, level: number) {
    this.tone(t, length, level, f, f, 'sine', 0.32);
    this.tone(t, length * 0.36, level * 0.29, f * 2.38);
  }
}

export function playEffect(synth: Synth, out: AudioNode, name: SfxName, at: number, opts?: Options) {
  const volume = unit(opts?.volume ?? 1);
  if (!volume) return;
  const rawPitch = opts?.pitch ?? 1;
  const pitch = Number.isFinite(rawPitch) ? Math.min(2, Math.max(0.5, rawPitch)) : 1;
  const x = opts?.at?.x;
  if (x != null && Number.isFinite(x) && x !== 0) {
    const pan = synth.ctx.createStereoPanner();
    pan.pan.value = Math.max(-1, Math.min(1, x / 24)); // Welt-X; kein Listener im Audio-Vertrag.
    pan.connect(out);
    effects[name](new Voice(synth, pan, at, pitch, volume));
    // Der letzte Effekt klingt nach < 1 Sekunde aus. Kein Echtzeit-Timer nötig.
    const cleanup = synth.ctx.createConstantSource();
    cleanup.onended = () => pan.disconnect();
    cleanup.start(at);
    cleanup.stop(at + 1);
  } else {
    effects[name](new Voice(synth, out, at, pitch, volume));
  }
}
