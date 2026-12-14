import { gehe } from '../core/router';
import type { Rezept } from '../core/types';
import { ALLERGEN_NAMEN, info } from '../data/index.ts';
import { plakette } from '../deko/index';

// Nur beim Build vorhandene Bilder anfordern. Bei späteren Ladefehlern
// bleibt der farbige Platzhalter unter dem Bild sichtbar.
const bilder = new Set(Object.keys(import.meta.glob('/public/bilder/rezepte/*-klein.webp')));
const symbole = { plaetzchen:'🍪', 'kuchen-stollen':'🍰', suesses:'🍎', festessen:'🍲', getraenke:'☕' };
const zahl = new Intl.NumberFormat('de-DE',{maximumFractionDigits:1});
export function element<K extends keyof HTMLElementTagNameMap>(tag:K, klasse:string, text = '') {
  const el = document.createElement(tag);
  el.className = klasse;
  el.textContent = text;
  return el;
}
function bild(r:Rezept) {
  const rahmen = element('span','suchbild',symbole[r.kategorie]);
  rahmen.setAttribute('aria-hidden','true');
  const pfad = `bilder/rezepte/${r.id}-klein.webp`;
  if (bilder.has(`/public/${pfad}`)) {
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = () => img.remove();
    img.src = `./${pfad}`;
    rahmen.append(img);
  }
  return rahmen;
}
export function karte(r:Rezept, diabetes:boolean) {
  const a = info(r);
  const knopf = element('button','suchkarte');
  knopf.dataset.rezept = r.id;
  knopf.onclick = () => gehe({seite:'rezept',id:r.id,teil:'zutaten'});
  const titel = element('strong','',r.titel);
  const details = element('span','suchdetails');
  const stufe = ['','Leicht','Mittel','Anspruchsvoll'][r.schwierigkeit];
  details.append(titel,element('span','',r.untertitel),
    element('span','suchzeit',`${a.gesamtMinuten} Min. · ${stufe}`));
  // Einheitliche, gezeichnete Symbole (fx 016); Name steht als Text in der Plakette (sichtbar bzw. per CSS kompakt).
  const liste = element('span','suchallergene');
  if (a.vegan) liste.append(plakette('vegan','Vegan'));
  for (const x of a.allergene) liste.append(plakette(x, ALLERGEN_NAMEN[x]));
  if (a.allergene.size) liste.title = `Enthält: ${[...a.allergene].map(x => ALLERGEN_NAMEN[x]).join(', ')}`;
  if (liste.childElementCount) details.append(liste);
  knopf.append(bild(r),details);
  if (diabetes) {
    const {kh,be,ke} = a.jeStueck;
    const einheit = r.ergibt.einheit === 'portionen' ? 'Portion' : 'Stück';
    knopf.append(element('span','suchwerte',`Je ${einheit}: ${zahl.format(kh)} g KH · ${zahl.format(be)} BE · ${zahl.format(ke)} KE`));
  }
  return knopf;
}
