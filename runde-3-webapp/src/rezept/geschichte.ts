import type { Rezept } from '../core/types';
import { info } from '../data';
import { kapitelbild } from '../book/kapitel';
import { element } from './papier';

export function geschichte(r: Rezept, el: HTMLElement) {
  const seite = element('aside', 'rz-geschichte rz-notiz zettel');
  const sterne = element('span', 'rz-sterne', '★'.repeat(r.schwierigkeit) + '☆'.repeat(3 - r.schwierigkeit));
  sterne.setAttribute('role', 'img');
  sterne.setAttribute('aria-label', `Schwierigkeit ${r.schwierigkeit} von 3`);
  const daten = element('p', 'rz-daten');
  const bild = element('img', 'rz-vignette');
  bild.loading = 'lazy';
  bild.alt = '';
  bild.width = bild.height = 140;
  bild.src = kapitelbild(r.kategorie);
  const kuehlen = r.schritte.some(s => s.art === 'kuehlen') ? ' inkl. Kühlen' : '';
  daten.append('Schwierigkeit ', sterne, element('br'), `Gesamtzeit${kuehlen}: ${info(r).gesamtMinuten} min`);
  seite.append(element('h3', '', 'Aus der Backstube'), bild, daten);
  if (r.geschichte) seite.append(element('p', '', r.geschichte));
  if (r.elfentipp) seite.append(element('p', 'rz-tipp', `Elfentipp: ${r.elfentipp}`));
  seite.append(element('span', 'stempel', 'Elfen-geprüft'));
  el.append(seite);
}
