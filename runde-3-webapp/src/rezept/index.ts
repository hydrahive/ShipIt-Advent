import { geschichte } from './geschichte';
import { zubereitung } from './zubereitung';
import { registriere } from '../core/seiten';
import { REZEPTE } from '../data';
import { rezeptTimerSeite } from '../timer';
import { zutaten } from './zutaten';
import '../styles/rezept.css';

export function init(): void {
  registriere('rezept', (route, el) => {
    if (route.seite !== 'rezept') return;
    const r = REZEPTE.find(x => x.id === route.id);
    if (!r) {
      el.innerHTML = '<h2 class="seite-titel">Rezept nicht gefunden</h2><a href="#/suche">Zur Rezeptsuche</a>';
      return;
    }
    switch (route.teil) {
      case 'zutaten': return zutaten(r, el);
      case 'zubereitung': return zubereitung(r, el);
      case 'timer': return rezeptTimerSeite(r, el);
      case 'geschichte': return geschichte(r, el);
    }
  });
}
