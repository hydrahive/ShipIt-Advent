import type { Rezept } from '../core/types';
import { starte } from '../timer';
import { element, taste } from './papier';

const erledigt = new Set<string>();

export function zubereitung(r: Rezept, el: HTMLElement) {
  const seite = element('article', 'rz rz-zubereitung');
  const liste = element('ol', 'rz-schritte');
  const toast = element('div', 'rz-toast');
  toast.setAttribute('role', 'status');
  let timeout = 0;
  r.schritte.forEach(({text, ofen, minuten, timerName}, index) => {
    const nr = index + 1;
    const id = `${r.id}:${nr}`;
    const zeile = element('li');
    const schritt = taste(text, `Schritt ${nr} abhaken: ${text}`, () => {
      if (erledigt.has(id)) erledigt.delete(id);
      else erledigt.add(id);
      schritt.setAttribute('aria-pressed', String(erledigt.has(id)));
    });
    schritt.className = 'rz-schritt';
    schritt.setAttribute('aria-pressed', String(erledigt.has(id)));
    const kreis = element('span', 'rz-nummer', String(nr));
    kreis.setAttribute('aria-hidden', 'true');
    schritt.prepend(kreis);
    zeile.append(schritt);
    if (ofen) {
      const modus = ofen.modus === 'ober-unter' ? 'Ober-/Unterhitze' : 'Umluft';
      zeile.append(element('span', 'rz-ofen', `🔥 ${ofen.grad} °C ${modus}`));
    }
    if (minuten) {
      const name = timerName ?? `Schritt ${nr}`;
      const uhr = taste(`${minuten} min`, `Eieruhr starten: ${name}, ${minuten} Minuten`, () => {
        if (!starte(name, minuten, r.id)) return;
        clearTimeout(timeout);
        toast.textContent = `⏲ ${name} · ${minuten} min läuft`;
        timeout = window.setTimeout(() => { toast.textContent = ''; }, 2500);
      });
      const symbol = element('span', 'rz-uhr');
      symbol.setAttribute('aria-hidden', 'true');
      uhr.prepend(symbol);
      uhr.classList.add('rz-start');
      zeile.append(uhr);
    }
    liste.append(zeile);
  });
  const ablauf = element('section', 'rz-ablauf');
  ablauf.dataset.rezept = r.id;
  seite.append(element('h2', 'seite-titel zuckerguss', r.titel), ablauf,
    element('p', 'rz-untertitel', 'Zum Abhaken auf den Schritt tippen.'), liste, toast);
  el.append(seite);
  return () => clearTimeout(timeout);
}
