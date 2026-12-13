// Einstieg (Lead). Reihenfolge: Stil → Seiten anmelden → Kochbuch → Router.
import './styles/basis.css';
import { registriere, platzhalter } from './core/seiten';
import { startRouter } from './core/router';

for (const [s, t] of [
  ['einband', 'Die Weihnachtsbäckerei'], ['inhalt', 'Inhalt'], ['suche', 'Rezepte suchen'], ['rezept', 'Rezept'],
  ['backkorb', 'Backkorb'], ['einkauf', 'Einkaufsliste'], ['backplan', 'Backplan'], ['timer', 'Timer'], ['impressum', 'Impressum'],
] as const) registriere(s, platzhalter(t));

import { REZEPTE } from './data/index.ts';
import { setzeRezeptFolge } from './core/seiten';
import { init as deko } from './deko/index';
import { init as egg } from './egg/index';

// Module (init) – eingehängt vom Lead beim Merge. Noch offen: book, suche, rezept, planer, timer, audio.
setzeRezeptFolge(REZEPTE.map(r => r.id));
deko();
egg();

const app = document.getElementById('app')!;
app.textContent = '';
startRouter();
