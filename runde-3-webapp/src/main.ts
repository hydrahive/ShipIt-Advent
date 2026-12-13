// Einstieg (Lead). Reihenfolge: Stil → Platzhalter → Module (init registriert Seiten) → Router.
import './styles/basis.css';
import { registriere, platzhalter, setzeRezeptFolge } from './core/seiten';
import { startRouter } from './core/router';
import { REZEPTE } from './data/index.ts';
import { init as deko } from './deko/index';
import { init as egg } from './egg/index';
import { init as buch } from './book/index';
import { init as timer, rezeptTimerSeite } from './timer/index';
import { init as ton } from './audio/index';
import { init as suche } from './suche/index';
import { init as planer } from './planer/index';

for (const [s, t] of [
  ['einband', 'Die Weihnachtsbäckerei'], ['inhalt', 'Inhalt'], ['suche', 'Rezepte suchen'], ['rezept', 'Rezept'],
  ['backkorb', 'Backkorb'], ['einkauf', 'Einkaufsliste'], ['backplan', 'Backplan'], ['timer', 'Timer'], ['impressum', 'Impressum'],
] as const) registriere(s, platzhalter(t));

// Rezeptseiten (zutaten/zubereitung/geschichte) folgen in Auftrag 009; bis dahin Platzhalter, Timer-Teil schon echt.
registriere('rezept', (r, el) => {
  if (r.seite !== 'rezept') return;
  const rezept = REZEPTE.find(x => x.id === r.id);
  if (!rezept) { el.innerHTML = '<h2 class="seite-titel">Rezept nicht gefunden</h2>'; return; }
  if (r.teil === 'timer') return rezeptTimerSeite(rezept, el);
  el.innerHTML = `<h2 class="seite-titel zuckerguss"></h2><p class="hinweis">Diese Seite backt der Elf noch …</p>`;
  el.querySelector('h2')!.textContent = `${rezept.titel} · ${r.teil}`;
});

setzeRezeptFolge(REZEPTE.map(r => r.id));
deko();
ton();
timer();
suche();
planer();
egg();
buch();     // zuletzt: übernimmt #app und rendert die aktuelle Route
startRouter();
