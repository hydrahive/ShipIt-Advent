import { arrange, type Phrase } from '../score';

// O Tannenbaum · traditionelle Melodie; Textfassung Ernst Anschütz (1824).
// C-Dur mit Auftakt; eigenständige Pizzicato-Begleitung.
const first: Phrase = [[60, 1.5], [60, 0.5], [60, 0.5], [62, 0.5]];
const second: Phrase = [[64, 1.5], [64, 0.5], [64, 0.5], [64, 0.5]];
const third: Phrase = [[62, 0.5], [64, 0.5], [65, 1], [59, 1]];
const bars: readonly Phrase[] = [
  [[0, 2], [55, 1]], first, second, third, [[62, 1], [60, 1], [55, 1]],
  first, second, third, [[62, 1], [60, 2]],
  [[67, 1.5], [67, 0.5], [64, 0.5], [69, 0.5]], [[67, 1.5], [67, 0.5], [65, 0.5], [65, 0.5]],
  [[65, 1.5], [62, 0.5], [67, 0.5], [65, 0.5]], [[65, 1], [64, 2]],
  [[67, 1.5], [67, 0.5], [64, 0.5], [69, 0.5]], [[67, 1.5], [67, 0.5], [65, 0.5], [65, 0.5]],
  [[65, 1.5], [62, 0.5], [67, 0.5], [65, 0.5]], [[65, 1], [64, 1], [55, 1]],
  first, second, third, [[62, 1], [60, 2]],
];
const c = [48, 55, 64], f = [41, 57, 65], g7 = [43, 59, 65];
const chords = [c, c, c, g7, c, c, c, g7, c, c, f, g7, c, c, f, g7, c, c, c, g7, c];
const setting = { meter: 3, bars, chords, backing: 'pizz' } as const;

export const village = arrange({ ...setting, bpm: 107, lead: 'glock', pattern: 'waltz', transpose: 5 });
export const workshop = arrange({ ...setting, bpm: 132, lead: 'celesta', pattern: 'pluck', transpose: 2 });
