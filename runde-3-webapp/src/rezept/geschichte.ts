import type { Rezept } from '../core/types';
import { info } from '../data';
import { element, foto } from './papier';

export function geschichte(r: Rezept, el: HTMLElement) {
  const seite = element('article', 'rz rz-geschichte');
  const sterne = element('span', 'rz-sterne', '★'.repeat(r.schwierigkeit) + '☆'.repeat(3 - r.schwierigkeit));
  sterne.setAttribute('role', 'img');
  sterne.setAttribute('aria-label', `Schwierigkeit ${r.schwierigkeit} von 3`);
  const daten = element('p', 'rz-daten');
  daten.append(sterne, ` · ${info(r).gesamtMinuten} min insgesamt`);
  seite.append(element('h2', 'seite-titel zuckerguss', r.titel), foto(r), daten);
  if (r.geschichte) seite.append(element('p', '', r.geschichte));
  if (r.elfentipp) seite.append(element('aside', 'zettel', `Elfentipp: ${r.elfentipp}`));
  seite.append(element('span', 'stempel', 'Elfen-geprüft'));
  el.append(seite);
}
