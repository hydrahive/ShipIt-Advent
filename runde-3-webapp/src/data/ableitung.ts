import type { Einheit, Rezept, RezeptInfo, RezeptZutat } from '../core/types.ts';
import { ZUTATEN } from './zutaten/index.ts';

export function info(r: Rezept): RezeptInfo {
  const jeStueck = { kh:0, zucker:0, zuckerZugesetzt:0, freierZucker:0, kcal:0, be:0, ke:0 };
  const wert: RezeptInfo = { allergene:new Set(), unvertraeglich:new Set(), vegan:true,
    vegetarisch:true, alkohol:false, jeStueck, diabetesGeeignet:false, hinweisKH:false, unbekannteZutaten:[],
    gesamtMinuten:r.schritte.reduce((sum,s) => sum + (s.minuten ?? 0) * (s.art === 'backen' ? r.bleche ?? 1 : 1), 0) };
  for (const { z, menge, einheit } of r.zutaten) {
    const a = ZUTATEN[z];
    if (!a) { wert.unbekannteZutaten.push(z); continue; }
    a.allergene.forEach(x => wert.allergene.add(x));
    a.unvertraeglich.forEach(x => wert.unvertraeglich.add(x));
    wert.alkohol ||= a.alkohol;
    wert.vegan &&= a.tierisch === 'nein';
    wert.vegetarisch &&= a.tierisch !== 'fleisch';
    const gewicht = einheit === 'g' || einheit === 'ml' ? 1 : a.gramm?.[einheit];
    if (!gewicht) throw new Error(`Umrechnung fehlt: ${z} (${einheit})`);
    // Bei Saft, Honig und Sirup ist der gesamte Zucker frei. Nicht noch einmal
    // den bereits in diesem Wert enthaltenen Zuckerzusatz addieren.
    const frei = /saft|säfte|sirup|honig|nektar/i.test(a.name.split(',')[0])
      ? a.naehrwert.zucker : a.naehrwert.zuckerZugesetzt;
    jeStueck.freierZucker += frei * menge * gewicht / 100;
    for (const k of ['kh','zucker','zuckerZugesetzt','kcal'] as const)
      jeStueck[k] += a.naehrwert[k] * menge * gewicht / 100;
  }
  for (const k of ['kh','zucker','zuckerZugesetzt','kcal','freierZucker'] as const) jeStueck[k] /= r.stueck;
  jeStueck.be = jeStueck.kh / 12;
  jeStueck.ke = jeStueck.kh / 10;
  wert.hinweisKH = jeStueck.be >= 3;
  if (wert.unbekannteZutaten.length) wert.vegan = wert.vegetarisch = false;
  else wert.diabetesGeeignet = jeStueck.freierZucker <= 5;
  return wert;
}

export function skaliere(r: Rezept, faktor: number): RezeptZutat[] {
  if (!Number.isFinite(faktor) || faktor <= 0) throw new RangeError('Faktor muss positiv sein');
  return r.zutaten.map(a => {
    const roh = a.menge * faktor;
    const ei = a.einheit === 'stk' && ['ei','eiweiss','eigelb'].includes(a.z);
    const schritt = ei || a.einheit === 'pck' ? 0.5 : a.einheit === 'tl' || a.einheit === 'el' ? 0.25 :
      (a.einheit === 'g' || a.einheit === 'ml') && roh >= 20 ? 5 : 1;
    const menge = Math.max(1, Math.round(roh / schritt)) * schritt;
    if (ei && !Number.isInteger(menge)) {
      const tipp = `½ ${ZUTATEN[a.z].name}: verquirlen, Hälfte nehmen`;
      return { ...a, menge, notiz:[a.notiz,tipp].filter(Boolean).join('; ') };
    }
    return { ...a, menge };
  });
}

export function format(menge: number, einheit: Einheit, z?: string): string {
  const a = z ? ZUTATEN[z] : undefined;
  const etikett = { g:'g', ml:'ml', el:'EL', tl:'TL', prise:menge === 1 ? 'Prise' : 'Prisen',
    pck:'Päckchen', stk:a ? (menge <= 1 ? a.name : a.plural ?? a.name) : 'Stück' };
  const bruch = ['', '¼', '½', '¾'][(menge % 1) * 4];
  const zahl = bruch ? (menge >= 1 ? `${Math.floor(menge)} ` : '') + bruch : menge.toLocaleString('de-DE');
  return `${zahl} ${etikett[einheit]}`;
}

// Nur zur Anzeige; Grenzwerte immer an den ungerundeten Daten prüfen.
const anzeige = new Intl.NumberFormat('de-DE',{minimumFractionDigits:1, maximumFractionDigits:1});
export function rundeAnzeige(wert:number): string {
  return anzeige.format(wert);
}
