import { patina } from './patina';
import { on } from '../core/events';
import { REZEPTE } from '../data';
import { kategorien, passtProfil } from '../suche/profil';
import { scrollHinweis } from './scroll';
import { registriere, renderer, seitenfolge, doppelseiten } from '../core/seiten';
import { zuHash } from '../core/router';
import { kapitelbild } from './kapitel';
import type { Route } from '../core/types';

const namen = { einband: 'Einband', inhalt: 'Inhalt', suche: 'Suche', backkorb: 'Backkorb',
  einkauf: 'Einkaufsliste', backplan: 'Backplan', timer: 'Timer', impressum: 'Impressum' };
export const titel = (r: Route) => r.seite === 'rezept' ? r.teil[0].toUpperCase() + r.teil.slice(1) : namen[r.seite];
export const breit = matchMedia('(min-width:900px), (min-width:700px) and (orientation:landscape)');
// Der Einband zählt nicht mit. Inhaltsverzeichnis und Papier benutzen dieselbe Folge.
export function aktuell(r: Route): Route {
  if (r.seite !== 'rezept') return r;
  if (r.teil === 'geschichte') return { ...r, teil:'zutaten' };
  if (r.teil === 'timer') return { ...r, teil:'zubereitung' };
  return r;
}
const imBuch = (r: Route) => aktuell(r) === r;
function nummern() {
  return new Map(seitenfolge().filter(imBuch).map((s, i) => [zuHash(s), i]));
}

export function folge(r: Route): Route[][] {
  const liste = breit.matches ? doppelseiten().filter(([l]) => imBuch(l)).map(([l, rechts]) => rechts ? [l, rechts] : [l])
    : seitenfolge().filter(imBuch).map(s => [s]);
  // Direktlinks außerhalb der aktuellen Filterfolge bleiben lesbar.
  if (r.seite === 'rezept' && !nummern().has(zuHash(r))) {
    const teile = (['zutaten','zubereitung'] as const).map(teil => ({ ...r, teil }));
    liste.splice(breit.matches ? 2 : 3, 0, ...(breit.matches ? [teile] : teile.map(s => [s])));
  }
  return liste;
}

function verweise(nav: HTMLElement) {
  const seiten = nummern();
  function link(r: Route, label = titel(r)) {
    const a = document.createElement('a');
    a.href = zuHash(r);
    a.textContent = label;
    {
      const nr = document.createElement('span');
      nr.textContent = String(seiten.get(zuHash(r)) ?? '–');
      a.append(nr);
    }
    nav.append(a);
    return a;
  }
  link({ seite: 'suche' }, 'Rezepte suchen');
  for (const [kategorie, label] of Object.entries(kategorien)) {
    const rezepte = REZEPTE.filter(r => r.kategorie === kategorie);
    if (!rezepte.length) continue;
    const kopf = document.createElement('h3');
    const bild = document.createElement('img');
    bild.alt = '';
    bild.loading = 'lazy';
    bild.width = bild.height = 72;
    bild.src = kapitelbild(rezepte[0].kategorie);
    kopf.append(bild, label);
    nav.append(kopf);
    for (const r of rezepte) {
      const a = link({ seite: 'rezept', id: r.id, teil: 'zutaten' }, r.titel);
      if (!passtProfil(r.id)) {
        a.classList.add('buch-konflikt');
        a.prepend('⚠ ');
        a.setAttribute('aria-label', `${r.titel} – passt nicht zum Profil`);
        a.title = 'Passt nicht zum Profil';
      }
      const mini = document.createElement('img');
      mini.loading = 'lazy';
      mini.alt = '';
      mini.width = mini.height = 34;
      mini.src = `./bilder/rezepte/${r.id}-klein.webp`;
      a.prepend(mini);
    }
  }
  link({ seite: 'backkorb' });
  link({ seite: 'einkauf' });
  link({ seite: 'backplan' });
  link({ seite: 'timer' });
  link({ seite: 'impressum' });
}

export function eigeneSeiten() {
  registriere('einband', (_, el) => {
    el.innerHTML = `<div class="buch-praegung">
      <div class="buch-medaille" aria-hidden="true"><img src="./bilder/deko/kapitel-plaetzchen.webp" alt="" width="152" height="152"></div>
      <h1>Die Weihnachts&shy;bäckerei</h1>
      <p>Rezepte aus der Elfenwerkstatt</p>
      <a class="buch-knopf" href="#/inhalt">Aufschlagen ›</a>
    </div>`;
  });
  registriere('inhalt', (_, el) => {
    el.innerHTML = '<h2 class="seite-titel">Inhalt</h2><nav class="buch-inhalt" aria-label="Inhaltsverzeichnis"></nav>';
    const nav = el.querySelector('nav')!;
    function zeichne() {
      nav.replaceChildren();
      verweise(nav);
    }
    zeichne();
    return on('filter', zeichne);
  });
  registriere('impressum', (_, el) => {
    el.innerHTML = `<h2 class="seite-titel">Impressum</h2><p>Gebaut von KI-Agenten in HydraHive2</p>
      <a href="https://github.com/hydrahive/ShipIt-Advent/tree/main/runde-3-webapp">Quellcode und KI-Nachweis</a>
      <aside id="raetselzettel"></aside>`;
  });
}

export function ausgabe(r: Route) {
  const liste = folge(r);
  const index = liste.findIndex(paar => paar.some(s => zuHash(s) === zuHash(r)));
  const el = document.createElement('div');
  el.className = 'buch-bogen';
  const aufraeumen: (() => void)[] = [];
  for (const s of liste[index]) {
    const blatt = document.createElement('section');
    blatt.dataset.hash = zuHash(s);
    blatt.setAttribute('aria-label', titel(s));
    const papier = document.createElement('div');
    papier.className = 'buch-text';
    if (s.seite === 'einband') blatt.className = 'buch-einband';
    else {
      blatt.className = 'buch-papier';
      const kopf = document.createElement('a');
      kopf.href = zuHash(s);
      kopf.textContent = `✦　${titel(s)}　✦`;
      kopf.title = 'Direktlink zu dieser Seite';
      const fuss = document.createElement('small');
      function nummerieren() {
        const n = nummern().get(zuHash(s));
        fuss.textContent = n ? `—　${n}　—` : 'Außerhalb der Auswahl';
      }
      nummerieren();
      aufraeumen.push(on('filter', nummerieren));
      blatt.append(kopf, fuss);
      patina(blatt, nummern().get(zuHash(s)) ?? 1);
    }
    blatt.insertBefore(papier, blatt.querySelector(":scope > small"));
    for (const rand of ["links", "rechts"]) {
      const griff = document.createElement("span");
      griff.className = `buch-griff ${rand}`;
      griff.setAttribute("aria-hidden", "true");
      griff.onclick = () => {}; // Touch-Ziel statt benachbartem Reiter
      blatt.append(griff);
    }
    el.append(blatt);
    const ende = renderer(s.seite)?.(s, papier);
    if (ende) aufraeumen.push(ende);
    if (s.seite !== 'einband') aufraeumen.push(scrollHinweis(papier, blatt));
  }
  return { el, index, r, entfernen() { aufraeumen.forEach(fn => fn()); el.remove(); } };
}
export type Ausgabe = ReturnType<typeof ausgabe>;
