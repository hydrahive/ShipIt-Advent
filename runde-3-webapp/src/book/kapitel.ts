import type { Kategorie } from '../core/types';

export function kapitelbild(kategorie: Kategorie): string {
  const motiv = kategorie === 'kuchen-stollen' || kategorie === 'suesses' ? 'kuchen' : kategorie;
  return `./bilder/deko/kapitel-${motiv}.webp`;
}
