import type { Rezept } from '../core/types';
import { element } from './papier';

// Nur die Länder aus docs/REZEPTLISTE.md, nicht das vollständige Flaggenpaket.
const flaggen = import.meta.glob<string>('/node_modules/flag-icons/flags/4x3/{at,au,bg,br,ch,cl,cz,de,dk,ee,es,fr,gb,gr,hu,in,it,jm,jp,ma,mx,ng,nl,no,pe,pl,pr,pt,ru,se,si,tr,ua,us,za}.svg',
  { query:'?url', import:'default', eager:true });
const namen = new Intl.DisplayNames('de', { type:'region' });
export function herkunft(r: Rezept, titel: HTMLElement) {
  if (!r.herkunft) return;
  const { land, region } = r.herkunft;
  const zeile = element('p', 'rz-land');
  const pfad = flaggen[`/node_modules/flag-icons/flags/4x3/${land}.svg`];
  if (pfad) {
    const flagge = element('img');
    flagge.width = 28;
    flagge.height = 21;
    flagge.alt = '';
    flagge.src = pfad;
    zeile.append(flagge);
  }
  zeile.append([region, namen.of(land.toUpperCase())].filter(Boolean).join(', '));
  titel.append(zeile);
}
