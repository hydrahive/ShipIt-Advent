import { LAENDER, KONTINENTE, herkunftsbegriffe } from './laender.ts';
import type { Allergen, Filter, Rezept, Unvertraeglichkeit, Zutat } from '../core/types.ts';
import { info } from './ableitung.ts';
import { REZEPTE } from './rezepte/index.ts';
import { ZUTATEN } from './zutaten/index.ts';

export const ALKOHOL_NAME = 'Alkohol';
export const ALLERGEN_NAMEN: Record<Allergen,string> = {
  gluten:'🌾 Gluten', krebstiere:'🦐 Krebstiere', ei:'🥚 Ei', fisch:'🐟 Fisch', erdnuss:'🥜 Erdnuss',
  soja:'🫘 Soja', milch:'🥛 Milch', nuesse:'🌰 Schalenfrüchte/Nüsse', sellerie:'[Se] Sellerie',
  senf:'[Sf] Senf', sesam:'[Sa] Sesam', sulfite:'[SO₂] Sulfite', lupine:'[Lu] Lupine', weichtiere:'🐚 Weichtiere',
};
export const UNVERTRAEGLICH_NAMEN: Record<Unvertraeglichkeit,string> = {
  laktose:'[L] Laktose', fruktose:'[F] Fruktose', sorbit:'[S] Sorbit', histamin:'[H] Histamin',
};
export const HINWEIS = 'Angaben ohne Gewähr, keine medizinische Beratung, Verpackung prüfen (Spuren). Unverträglichkeiten sind nur grob eingestuft. Diabetes-Filter: bis 5 g zugesetzter Zucker pro Stück oder Portion; gesamte Kohlenhydrate beachten.';

export function normalisiere(s:string): string {
  return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}

// Damerau-Levenshtein bis Abstand 1: Ab der ersten Abweichung muss
// der Rest nach genau einer Einfügung, Löschung, Ersetzung oder Drehung passen.
function fast(a:string, b:string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.length > b.length
    ? a.slice(i+1) === b.slice(i) : a.slice(i) === b.slice(i+1);
  return a.slice(i+1) === b.slice(i+1) ||
    (a[i] === b[i+1] && a[i+1] === b[i] && a.slice(i+2) === b.slice(i+2));
}
// Für Komposita reichen Fenster mit höchstens einer Längendifferenz.
function teilwort(wort:string, kandidat:string): boolean {
  if (fast(wort,kandidat)) return true;
  if (kandidat.length < 8 || kandidat.length <= wort.length) return false;
  for (let start = 0; start <= kandidat.length - wort.length + 1; start++) {
    for (let n = wort.length - 1; n <= wort.length + 1 && start + n <= kandidat.length; n++) {
      if (fast(wort,kandidat.slice(start,start+n))) return true;
    }
  }
  return false;
}
// Eindeutige Ortsnamen nicht unscharf mit Zutaten (z. B. Asien / Prisen) verwechseln.
const ortsnamen = new Set([
  ...Object.values(LAENDER).map(l => l.name), ...Object.values(KONTINENTE), 'Skandinavien',
].map(normalisiere));
function rang(r:Rezept, woerter:string[]): number {
  if (!woerter.length) return 1;
  const ort = herkunftsbegriffe(r.herkunft);
  const felder = [r.titel, r.untertitel ?? '', [...r.schlagworte,ort].join(' '),
    r.zutaten.map(({z}) => ZUTATEN[z]?.name).join(' ')].map(normalisiere);
  let summe = 0;
  for (const wort of woerter) {
    if (ortsnamen.has(wort) && !normalisiere(ort).split(' ').includes(wort)) return 0;
    let bester = 0;
    for (const [i, feld] of felder.entries()) {
      const basis = (felder.length-i)*4;
      if (feld.includes(wort)) bester = Math.max(bester, basis + (feld.startsWith(wort) ? 2 : 1));
      else if (wort.length >= 5 && feld.split(' ').some(w => teilwort(wort,w))) bester = Math.max(bester,basis);
    }
    if (!bester) return 0;
    summe += bester;
  }
  return summe;
}
const begriffe = (text:string) => normalisiere(text).split(' ').filter(Boolean);
export function suche(text:string, rezepte:readonly Rezept[] = REZEPTE): Rezept[] {
  const woerter = begriffe(text);
  return rezepte.map(r => ({r, punkte:rang(r,woerter)})).filter(t => t.punkte)
    .sort((a,b) => b.punkte-a.punkte).map(t => t.r);
}

function konflikt(a:Pick<Zutat,'allergene'|'unvertraeglich'|'tierisch'>, f:Filter): boolean {
  return (f.vegan && a.tierisch !== 'nein') || (f.vegetarisch && a.tierisch === 'fleisch') ||
    [...a.allergene,...a.unvertraeglich].some(x => f.ohne.includes(x));
}
export function passt(r:Rezept, f:Filter): boolean {
  if (f.kategorie && f.kategorie !== r.kategorie) return false;
  if (f.land && f.land !== r.herkunft.land) return false;
  if (f.kontinent && f.kontinent !== LAENDER[r.herkunft.land].kontinent) return false;
  const a = info(r);
  if (f.ohneAlkohol && (a.alkohol || a.unbekannteZutaten.length)) return false;
  if (a.unbekannteZutaten.length && (f.ohne.length || f.vegan || f.vegetarisch || f.diabetes)) return false;
  return (!f.vegan || a.vegan) && (!f.vegetarisch || a.vegetarisch) && (!f.diabetes || a.diabetesGeeignet) &&
    ![...a.allergene,...a.unvertraeglich].some(x => f.ohne.includes(x)) && rang(r,begriffe(f.text)) > 0;
}

export function tauschTipps(r:Rezept, f:Filter): string[] {
  const tipps = new Set<string>();
  for (const {z} of r.zutaten) {
    const a = ZUTATEN[z];
    for (const t of a?.tausch ?? []) {
      const ersatz = ZUTATEN[t.gegen];
      const relevant = t.loest.some(x => x === 'vegan' ? f.vegan : f.ohne.includes(x)) ||
        (f.diabetes && ersatz?.naehrwert.zuckerZugesetzt < a.naehrwert.zuckerZugesetzt);
      if (relevant && ersatz && !konflikt(ersatz,f)) tipps.add(`${a.name} → ${ersatz.name}: ${t.hinweis}`);
    }
  }
  return [...tipps];
}
