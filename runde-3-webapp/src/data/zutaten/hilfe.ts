import type { Abteilung, Zutat } from '../../core/types.ts';

export function fach(ZUTATEN: Record<string, Zutat>, abteilung: Abteilung) {
  return (id: string, name: string, kh: number, zucker: number, kcal: number,
    extra: Partial<Pick<Zutat, 'allergene'|'unvertraeglich'|'tierisch'|'gramm'|'plural'|'tausch'|'alkohol'>> & { zusatz?: number } = {}) => {
    const { zusatz = 0, ...felder } = extra;
    if (Object.hasOwn(ZUTATEN,id)) throw new Error(`Doppelte Zutat-ID: ${id}`);
    ZUTATEN[id] = { id, name, abteilung, allergene: [], unvertraeglich: [], tierisch: 'nein', alkohol: false,
      naehrwert: { kh, zucker, zuckerZugesetzt: zusatz, kcal }, ...felder };
  };
}
