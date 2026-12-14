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
export const HINWEIS = 'Angaben ohne Gewähr, keine medizinische Beratung, Verpackung prüfen (Spuren). Unverträglichkeiten sind nur grob eingestuft. Diabetes-Filter: bis 5 g freier Zucker pro Stück oder Portion; gesamte Kohlenhydrate beachten. Fruktose-Filter: grobe Orientierung bei Fruktosemalabsorption, nicht geeignet bei hereditärer Fruktoseintoleranz (HFI).';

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
    r.zutaten.map(({z}) => ZUTATEN[z]?.name.split(',')[0]).join(' ')].map(normalisiere);
  let summe = 0;
  for (const wort of woerter) {
    if (ortsnamen.has(wort) && !normalisiere(ort).split(' ').includes(wort)) return 0;
    let bester = 0;
    for (const [i, feld] of felder.entries()) {
      const basis = (felder.length-i)*4;
      if (wort.length < 3 ? feld.split(' ').includes(wort) : feld.includes(wort)) bester = Math.max(bester, basis + (feld.startsWith(wort) ? 2 : 1));
      else if (wort.length >= 5 && feld.split(' ').some(w => teilwort(wort,w))) bester = Math.max(bester,basis);
    }
    if (!bester) return 0;
    summe += bester;
  }
  return summe;
}
const begriffe = (text:string) => normalisiere(text).split(' ').filter(Boolean);
type Ausschluss = Filter['ohne'][number];
type Absicht = Ausschluss | 'alkohol' | 'zucker' | 'zuckerzusatz' | 'mehl';
const alias:Record<string,Absicht> = {
  eier:'ei', eiern:'ei', eiweiss:'ei', fische:'fisch', krebstier:'krebstiere', krebstieren:'krebstiere',
  mandeln:'nuesse', mandel:'nuesse', haselnusse:'nuesse', walnusse:'nuesse', butter:'milch', weizen:'gluten',
  nuss:'nuesse', nusse:'nuesse', nussen:'nuesse', nuessen:'nuesse', schalenfruchte:'nuesse',
  schalenfruechte:'nuesse', erdnusse:'erdnuss', erdnuesse:'erdnuss', erdnussen:'erdnuss',
  schalenfruchten:'nuesse', schalenfruechten:'nuesse', erdnuessen:'erdnuss', milchprodukte:'milch', milchprodukten:'milch', sulfit:'sulfite', sulfiten:'sulfite',
  lupinen:'lupine', weichtier:'weichtiere', weichtieren:'weichtiere', lactose:'laktose', fructose:'fruktose',
};
function absicht(wort:string): Absicht | undefined {
  if (Object.hasOwn(alias,wort)) return alias[wort];
  if (Object.hasOwn(ALLERGEN_NAMEN,wort) || Object.hasOwn(UNVERTRAEGLICH_NAMEN,wort)) return wort as Ausschluss;
  if (wort==='alkohol' || wort==='zucker' || wort==='zuckerzusatz' || wort==='mehl') return wort;
}
export type Suchfilter = Filter & { ohneZuckerzusatz?:boolean; zuckerfrei?:boolean; ohneMehl?:boolean; unbekannterAusschluss?:string };

/** Filter für Chips; text enthält nur die übrigen, normalisierten Suchwörter. */
export function erkannteFilter(text:string): Suchfilter {
  const f:Suchfilter = {text:'',ohne:[],vegan:false,vegetarisch:false,diabetes:false};
  const woerter = begriffe(text);
  const rest:string[] = [];
  let ohne = false;
  for (let i=0; i<woerter.length; i++) {
    const w=woerter[i];
    if (/^vegan(e|er|es|en|em)?$/.test(w)) { f.vegan=true; continue; }
    if (/^vegetarisch(e|er|es|en|em)?$/.test(w)) { f.vegetarisch=true; continue; }
    if (w==='diabetes' || w==='zuckerarm') { f.diabetes=true; continue; }
    if (w==='ohne') { ohne=true; continue; }
    if (w==='und' && (woerter[i+1]==='ohne' || woerter[i+1]?.endsWith('frei'))) continue;
    if (ohne && (w==='und' || w==='oder')) continue;
    if (ohne && /^zugesetzt(e|en|em|er)?$/.test(w) && woerter[i+1]==='zucker') {
      f.ohneZuckerzusatz=true; i++; continue;
    }
    const frei = w.match(/^(.+?)frei(?:e|er|es|en|em)?$/);
    const getrennt = /^frei(?:e|er|es|en|em)?$/.test(woerter[i+1]);
    let art = absicht(frei ? frei[1] : w);
    if (art && (ohne || frei || getrennt)) {
      if (getrennt) i++;
      if (woerter[i+1]==='zusatz') { i++; if (art==='zucker') art='zuckerzusatz'; }
      if (art==='alkohol') f.ohneAlkohol=true;
      else if (art==='zuckerzusatz' || (art==='zucker' && !frei && !getrennt)) f.ohneZuckerzusatz=true;
      else if (art==='zucker') f.zuckerfrei=true;
      else if (art==='mehl') f.ohneMehl=true;
      else if (!f.ohne.includes(art)) f.ohne.push(art);
      continue;
    }
    // Nicht unterstützte Ausschlüsse nie als positive Zutat suchen.
    if (frei || getrennt || (ohne && ['ohne','und','oder'].includes(woerter[i-1]))) f.unbekannterAusschluss=w;
    else rest.push(w);
    ohne=false;
  }
  f.text=rest.join(' ');
  return f;
}

/** Kompatible Array-API; für die Oberfläche zusätzlich erkannteFilter(text). */
export function suche(text:string, rezepte:readonly Rezept[] = REZEPTE): Rezept[] {
  const f = erkannteFilter(text);
  const woerter = begriffe(f.text);
  return rezepte.filter(r=>erfuellt(r,f)).map(r => ({r, punkte:rang(r,woerter)})).filter(t => t.punkte)
    .sort((a,b) => b.punkte-a.punkte).map(t => t.r);
}
export function sucheMitFiltern(text:string, rezepte:readonly Rezept[] = REZEPTE) {
  return {treffer:suche(text,rezepte), erkannteFilter:erkannteFilter(text)};
}

function konflikt(a:Pick<Zutat,'allergene'|'unvertraeglich'|'tierisch'>, f:Filter): boolean {
  return (f.vegan && a.tierisch !== 'nein') || (f.vegetarisch && a.tierisch === 'fleisch') ||
    [...a.allergene,...a.unvertraeglich].some(x => f.ohne.includes(x));
}
export function passt(r:Rezept, f:Suchfilter): boolean {
  if (!f.text) return erfuellt(r,f);
  const erkannt=erkannteFilter(f.text);
  return erfuellt(r,f) && erfuellt(r,erkannt) && rang(r,begriffe(erkannt.text)) > 0;
}
function erfuellt(r:Rezept, f:Suchfilter): boolean {
  if (f.unbekannterAusschluss) return false;
  if (f.kategorie && f.kategorie !== r.kategorie) return false;
  if (f.land && f.land !== r.herkunft.land) return false;
  if (f.kontinent && f.kontinent !== LAENDER[r.herkunft.land].kontinent) return false;
  if (!f.ohne.length && !f.vegan && !f.vegetarisch && !f.diabetes && !f.ohneAlkohol &&
      !f.ohneZuckerzusatz && !f.zuckerfrei && !f.ohneMehl) return true;
  const a = info(r);
  if (a.unbekannteZutaten.length) return false;
  if (f.ohneAlkohol && a.alkohol) return false;
  if (f.ohneZuckerzusatz && a.jeStueck.zuckerZugesetzt > 0) return false;
  if (f.zuckerfrei && a.jeStueck.zucker > 0) return false;
  if (f.ohneMehl && r.zutaten.some(({z})=>/mehl|semmelbrösel/i.test(ZUTATEN[z].name))) return false;
  return (!f.vegan || a.vegan) && (!f.vegetarisch || a.vegetarisch) && (!f.diabetes || a.diabetesGeeignet) &&
    ![...a.allergene,...a.unvertraeglich].some(x => f.ohne.includes(x));
}

export function tauschTipps(r:Rezept, f:Filter): string[] {
  // Lead 023: Teilfilter (z. B. {ohne:['nuesse']}) dürfen nicht abstürzen – fehlende Felder als leer behandeln.
  const erkannt=erkannteFilter(f.text ?? '');
  f={...f,ohne:[...(f.ohne ?? []),...erkannt.ohne],vegan:f.vegan || erkannt.vegan,
    vegetarisch:f.vegetarisch || erkannt.vegetarisch,diabetes:f.diabetes || erkannt.diabetes,
    ohneAlkohol:f.ohneAlkohol || erkannt.ohneAlkohol};
  const tipps = new Set<string>();
  for (const {z} of r.zutaten) {
    const a = ZUTATEN[z];
    for (const t of a?.tausch ?? []) {
      const ersatz = ZUTATEN[t.gegen];
      const relevant = t.loest.some(x => x === 'vegan' ? f.vegan : f.ohne.includes(x)) ||
        (f.diabetes && ersatz?.naehrwert.zuckerZugesetzt < a.naehrwert.zuckerZugesetzt);
      if (relevant && ersatz && !(f.ohneAlkohol && ersatz.alkohol) && !konflikt(ersatz,f)) tipps.add(`${a.name} → ${ersatz.name}: ${t.hinweis}`);
    }
  }
  return [...tipps];
}
