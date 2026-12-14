import type { Einheit, Rezept, RezeptInfo, RezeptZutat } from '../core/types.ts';
import { ZUTATEN } from './zutaten/index.ts';

// KE fehlt noch im Kernvertrag. Lokal ergänzen, ohne den gemeinsamen Typ zu ändern.
type Info = RezeptInfo & { jeStueck: RezeptInfo['jeStueck'] & { ke: number } };
export function info(r: Rezept): Info {
  const jeStueck = { kh:0, zucker:0, zuckerZugesetzt:0, kcal:0, be:0, ke:0 };
  const wert: Info = { allergene:new Set(), unvertraeglich:new Set(), vegan:true,
    vegetarisch:true, jeStueck, diabetesGeeignet:false, unbekannteZutaten:[],
    gesamtMinuten:r.schritte.reduce((sum,s) => sum + (s.minuten ?? 0) * (s.art === 'backen' ? r.bleche ?? 1 : 1), 0) };
  for (const { z, menge, einheit } of r.zutaten) {
    const a = ZUTATEN[z];
    if (!a) { wert.unbekannteZutaten.push(z); continue; }
    a.allergene.forEach(x => wert.allergene.add(x));
    a.unvertraeglich.forEach(x => wert.unvertraeglich.add(x));
    wert.vegan &&= a.tierisch === 'nein';
    wert.vegetarisch &&= a.tierisch !== 'fleisch';
    const gewicht = einheit === 'g' || einheit === 'ml' ? 1 : a.gramm?.[einheit];
    if (!gewicht) throw new Error(`Umrechnung fehlt: ${z} (${einheit})`);
    for (const k of ['kh','zucker','zuckerZugesetzt','kcal'] as const)
      jeStueck[k] += a.naehrwert[k] * menge * gewicht / 100;
  }
  for (const k of ['kh','zucker','zuckerZugesetzt','kcal'] as const) jeStueck[k] /= r.stueck;
  jeStueck.be = jeStueck.kh / 12;
  jeStueck.ke = jeStueck.kh / 10;
  if (wert.unbekannteZutaten.length) wert.vegan = wert.vegetarisch = false;
  else wert.diabetesGeeignet = jeStueck.zuckerZugesetzt <= 5;
  return wert;
}

export function skaliere(r: Rezept, faktor: number): RezeptZutat[] {
  if (!Number.isFinite(faktor) || faktor <= 0) throw new RangeError('Faktor muss positiv sein');
  return r.zutaten.map(a => {
    const roh = a.menge * faktor;
    const schritt = a.einheit === 'tl' || a.einheit === 'el' ? 0.25 :
      (a.einheit === 'g' || a.einheit === 'ml') && roh >= 20 ? 5 : 1;
    return { ...a, menge: Math.max(1, Math.round(roh / schritt)) * schritt };
  });
}

export function format(menge: number, einheit: Einheit, z?: string): string {
  const a = z ? ZUTATEN[z] : undefined;
  const etikett = { g:'g', ml:'ml', el:'EL', tl:'TL', prise:menge === 1 ? 'Prise' : 'Prisen',
    pck:'Päckchen', stk:a ? (menge === 1 ? a.name : a.plural ?? a.name) : 'Stück' };
  const bruch = ['', '¼', '½', '¾'][(menge % 1) * 4];
  const zahl = bruch ? (menge >= 1 ? `${Math.floor(menge)} ` : '') + bruch : menge.toLocaleString('de-DE');
  return `${zahl} ${etikett[einheit]}`;
}
