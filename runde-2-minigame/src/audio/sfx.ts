import type { Audio, SfxName } from '../core/types';
import { hz, Synth, unit } from './synth';

type Options = Parameters<Audio['sfx']>[1];

type Modes = readonly (readonly [ratio: number, level: number, decay: number])[];
// Unterschiedliche Körpermoden und Abklingzeiten statt FM-Obertönen.
const bronze: Modes = [[0.50, 0.20, .120], [1, 0.50, .097], [1.20, 0.17, .061], [1.50, 0.30, .055], [2, 0.22, .038], [2.41, 0.11, .016]];
const glassModes: Modes = [[1, .61, .060], [1.58, .36, .038], [2.18, .24, .024], [2.82, .17, .013], [3.51, .12, .010]];
const steel: Modes = [[1, .48, .029], [1.27, .33, .021], [1.83, .48, .015], [2.54, .31, .010], [3.12, .13, .006]];

export type RoomSfxName = 'candleOut' | 'candleOn' | 'catPurr' | 'catLook';

const effects: Record<SfxName | RoomSfxName, (v: Voice) => void> = {
  candleOut: v => {
    v.noise(0, .28, .24, 980, 490, .061); // Atem
    v.noise(.085, .15, .16, 4900, 1700, .017); // Docht zischt
  },
  candleOn: v => {
    v.noise(0, .037, .29, 3400, 1150, .002); // Streichholzstreifer
    v.noise(.035, .053, .17, 2000, 500, .004);
    v.noise(.078, .16, .14, 4600, 1600, .013);
  },
  catPurr: v => {
    // Sanft modulierte tiefe Pulse; Obertöne sind auch auf Handy-Lautsprechern hörbar.
    for (let i = 0; i < 21; i++) {
      const t = i * .041;
      const level = Math.sin(Math.PI * (i + 1) / 22);
      v.tone(t, .077, .052 * level, 114, 94, 'triangle');
      v.noise(t, .053, .041 * level, 260, 145, .013);
    }
  },
  catLook: v => {
    v.tone(0, .14, .12, 323, 482, 'triangle', .17);
    v.tone(.086, .24, .085, 470, 240, 'triangle', .24);
    v.noise(.12, .17, .043, 1160, 590, .024);
  },
  bell: v => v.strike(0, 665, .32, bronze),
  chime: v => [[0, 1640, .22], [.036, 1936, .13], [.083, 1415, .15]].forEach(([t, f, level]) => v.strike(t, f, level, bronze)),
  glass: v => {
    v.strike(0, 1326, .30, glassModes);
    v.strike(.033, 1709, .18, glassModes);
    v.strike(.087, 1278, .10, glassModes);
  },
  step: v => { v.tone(0, 0.13, 0.24, 132, 58, 'triangle'); v.noise(0.014, 0.13, 0.25, 690, 300); },
  step_snow: v => {
    v.tone(0, .092, .15, 105, 46);
    v.noise(0, .14, .28, 790, 350, .025);
    // Verdichtung unter der Sohle: viele kurze, überlappende Kristallbrüche.
    const grains = [0, .013, .021, .034, .047, .056, .070, .091, .105, .122, .143, .166];
    grains.forEach((t, i) => v.noise(t, .018 + (i % 3) * .007,
      .31 * (1 - i / 15), 3800 - i * 185 + (i % 3) * 390, 1050 - i * 39, .0015));
  },
  door: v => {
    v.strike(0, 1140, .13, steel); // Klinke
    // Haft-/Gleitimpulse des Scharniers, danach Riegel und dumpfer Rahmenanschlag.
    for (let i = 0; i < 10; i++) {
      const t = .040 + i * .019 + (i % 3) * .005;
      const f = 375 + 24 * i + (i % 3) * 29;
      v.tone(t, .036, .074, f, f * .85, 'triangle');
      v.noise(t, .040, .09, 1600, 790);
    }
    v.noise(.27, .09, .27, 820, 250, .002);
    v.tone(.27, .11, .27, 124, 48, 'triangle');
    v.strike(.29, 1260, .055, steel);
  },
  sleighbells: v => [0, .075, .180, .264].forEach((t, i) => {
    for (let j = 0; j < 3; j++) v.strike(t + (j * j + j) * .006,
      1640 + j * 290 + (i % 3) * 49, .19 / (1 + j * .45), steel);
  }),
  whoosh: v => {
    // Druckstoß am Durchtritt: tiefer Impuls, fallendes Luftrauschen und ein kurzes Glasnachschwingen.
    v.tone(0, .24, .24, 136, 50);
    v.noise(0, .36, .51, 1350, 260, .018);
    v.strike(.033, 1742, .19, glassModes);
    v.strike(.071, 1307, .085, glassModes);
  },
  pop: v => v.tone(0, 0.095, 0.31, 460, 110, 'triangle'),
  snowball_throw: v => v.noise(0, 0.23, 0.47, 650, 3100, 0.045),
  snowball_hit: v => { v.noise(0, 0.21, 0.52, 2000, 300); v.tone(0, 0.10, 0.20, 160, 62); },
  laugh: v => [260, 310, 245].forEach((f, i) => {
    v.tone(i * 0.13, 0.15, 0.20, f, f * 0.76, 'triangle');
    v.noise(i * 0.13, 0.12, 0.15, 1300, 820);
  }),
  present: v => [72, 76, 79, 84].forEach((n, i) => v.ring(i * 0.086, hz(n), 0.43, 0.18)),
  star: v => [84, 91, 96].forEach((n, i) => v.ring(i * 0.042, hz(n), 0.48, 0.15)),
  fire: v => [0, .018, .059, .16, .168, .23].forEach((t, i) =>
    v.noise(t, .018 + i % 3 * .012, .40 / (1 + i * .23), 3700 + 270 * i, 720, .001)),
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

  strike(t: number, f: number, level: number, modes: Modes) {
    this.noise(t, .013, level * .45, f * 3.2, f * 1.7, .001);
    for (const [ratio, weight, decay] of modes) {
      this.synth.resonance(this.out, this.at + t, f * ratio * this.pitch, level * weight * this.volume, decay);
    }
  }

  ring(t: number, f: number, length: number, level: number) {
    this.tone(t, length, level, f, f, 'sine', 0.32);
    this.tone(t, length * 0.36, level * 0.29, f * 2.38);
  }
}

export function playEffect(synth: Synth, out: AudioNode, name: SfxName | RoomSfxName, at: number, opts?: Options) {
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
