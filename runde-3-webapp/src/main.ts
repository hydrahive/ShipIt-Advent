// Einstieg (Lead). Reihenfolge: Stil → Platzhalter → Module (init registriert Seiten) → Router.
import './styles/basis.css';
import { registriere, platzhalter, setzeRezeptFolge } from './core/seiten';
import { startRouter } from './core/router';
import { REZEPTE } from './data/index.ts';
import { init as deko } from './deko/index';
import { init as egg } from './egg/index';
import { init as buch } from './book/index';
import { init as timer } from './timer/index';
import { init as rezept } from './rezept/index';
import { init as pwa } from './pwa/index';
import { init as ton } from './audio/index';
import { init as suche } from './suche/index';
import { init as planer } from './planer/index';

for (const [s, t] of [
  ['einband', 'Die Weihnachtsbäckerei'], ['inhalt', 'Inhalt'], ['suche', 'Rezepte suchen'], ['rezept', 'Rezept'],
  ['backkorb', 'Backkorb'], ['einkauf', 'Einkaufsliste'], ['backplan', 'Backplan'], ['timer', 'Timer'], ['impressum', 'Impressum'],
] as const) registriere(s, platzhalter(t));

setzeRezeptFolge(REZEPTE.map(r => r.id));
deko();
ton();
timer();
suche();
planer();
rezept();
pwa();
egg();
buch();     // zuletzt: übernimmt #app und rendert die aktuelle Route
startRouter();
