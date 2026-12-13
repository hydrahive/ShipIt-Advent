// Einstieg (Lead). Reihenfolge: Stil → Seiten anmelden → Kochbuch → Router.
import './styles/basis.css';
import { registriere, platzhalter } from './core/seiten';
import { startRouter } from './core/router';

for (const [s, t] of [
  ['einband', 'Die Weihnachtsbäckerei'], ['inhalt', 'Inhalt'], ['suche', 'Rezepte suchen'], ['rezept', 'Rezept'],
  ['backkorb', 'Backkorb'], ['einkauf', 'Einkaufsliste'], ['backplan', 'Backplan'], ['timer', 'Timer'], ['impressum', 'Impressum'],
] as const) registriere(s, platzhalter(t));

// Module melden sich selbst an (Import-Seiteneffekt), Reihenfolge egal. Eingehängt vom Lead beim Merge:
// import './book/kochbuch'; import './suche/seite'; import './rezept/seiten'; import './planer/seiten';
// import './timer/seite'; import './egg/konami'; import './deko/schnickschnack'; import './audio/ton';

const app = document.getElementById('app')!;
app.textContent = '';
startRouter();
