import { arrange, type Phrase } from '../score';

// Kling, Glöckchen · überlieferte Melodie (19. Jh.).
// Handgesetzte Liedfassung mit bewusst schlichter Spieluhr-Harmonik.
const call: Phrase = [[67, 1], [64, 0.5], [67, 0.5]];
const bells: Phrase = [[64, 0.25], [65, 0.25], [67, 0.5], [69, 0.25], [67, 0.25], [65, 0.5]];
const answer: Phrase = [[64, 1], [62, 0.5], [64, 0.5]];
const close: Phrase = [[60, 2]];
const bars: readonly Phrase[] = [
  call, bells, answer, close,
  [[64, 0.5], [65, 0.5], [67, 0.5], [69, 0.5]], [[67, 0.5], [65, 0.5], [64, 1]],
  [[62, 0.5], [64, 0.5], [65, 0.5], [67, 0.5]], [[65, 0.5], [64, 0.5], [62, 1]],
  [[65, 0.5], [67, 0.5], [69, 0.5], [71, 0.5]], [[72, 0.5], [71, 0.5], [69, 1]],
  [[67, 0.5], [69, 0.5], [67, 0.5], [65, 0.5]], [[64, 0.5], [62, 0.5], [67, 1]],
  call, bells, answer, close,
];
const c = [48, 55, 60, 64], f = [41, 57, 60, 65], g = [43, 55, 59, 62], em = [52, 55, 59, 64];
const chords = [c, f, g, c, c, c, g, g, f, f, g, em, c, f, g, c];
const setting = { meter: 2, bars, chords, lead: 'box' } as const;

export const bakery = arrange({ ...setting, bpm: 105, backing: 'pizz', pattern: 'waltz', transpose: 5 });
export const livingroom = arrange({ ...setting, bpm: 89, backing: 'pad', pattern: 'sustain' });
