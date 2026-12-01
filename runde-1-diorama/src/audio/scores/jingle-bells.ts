import { arrange, type Phrase } from '../score';

// Jingle Bells · James Lord Pierpont (1857). Refrain, C-Dur.
const jingle: Phrase = [[64, 1], [64, 1], [64, 2]];
const call: Phrase = [[64, 1], [67, 1], [60, 1.5], [62, 0.5]];
const ring: Phrase = [[64, 4]];
const snow: Phrase = [[65, 1], [65, 1], [65, 1.5], [65, 0.5]];
const ride: Phrase = [[65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5]];
const bars: readonly Phrase[] = [
  jingle, jingle, call, ring, snow, ride, [[64, 1], [62, 1], [62, 1], [64, 1]], [[62, 2], [67, 2]],
  jingle, jingle, call, ring, snow, ride, [[67, 1], [67, 1], [65, 1], [62, 1]], [[60, 3], [0, 1]],
];
const c = [48, 55, 60, 64], f = [41, 57, 60, 65], g = [43, 55, 59, 65];
const chords = [c, c, c, c, f, c, g, g, c, c, c, c, f, c, g, c];
const setting = { meter: 4, bars, chords, bells: true } as const;

export const sleigh = arrange({ ...setting, bpm: 149, lead: 'glock', backing: 'pizz', pattern: 'pluck' });
export const finale = arrange({ ...setting, bpm: 122, lead: 'reed', backing: 'pad', pattern: 'tutti', transpose: 2 });
