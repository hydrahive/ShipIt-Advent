import { arrange, type Phrase } from '../score';

// Stille Nacht · Franz Xaver Gruber (1818); Melodie aus dem Gedächtnis,
// eigene Begleitung. Sechs Achtel pro Takt, C-Dur.
const opening: Phrase = [[67, 3], [69, 1], [67, 2]];
const answer: Phrase = [[64, 6]];
const turning: Phrase = [[69, 3], [69, 1], [72, 2]];
const descent: Phrase = [[71, 3], [69, 1], [67, 2]];
const bars: readonly Phrase[] = [
  opening, answer, opening, answer,
  [[74, 4], [74, 2]], [[71, 6]], [[72, 4], [72, 2]], [[67, 6]],
  turning, descent, opening, answer, turning, descent, opening, answer,
  [[74, 4], [74, 2]], [[77, 3], [74, 1], [71, 2]], [[72, 6]], [[76, 6]],
  [[72, 2], [67, 2], [64, 2]], [[67, 3], [65, 1], [62, 2]], [[60, 6]],
];
const c = [48, 55, 60, 64], f = [41, 57, 60, 65], g = [43, 55, 59, 62];
const g7 = [43, 55, 59, 65], am = [45, 57, 60, 64];
const chords = [c, c, c, c, g, g, c, c, f, c, c, am, f, g7, c, c, g, g7, c, am, c, g7, c];
const setting = { meter: 6, bars, chords, pattern: 'sustain' } as const;

export const desk = arrange({ ...setting, bpm: 142, lead: 'celesta', backing: 'pad' });
export const chapel = arrange({ ...setting, bpm: 138, lead: 'choir', backing: 'choir', transpose: -2 });
export const gramophone = arrange({ ...setting, bpm: 168, lead: 'reed', backing: 'pizz', pattern: 'pluck', gramophone: true });
