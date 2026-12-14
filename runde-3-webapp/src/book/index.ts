import { zettel } from './reiter';
import '../styles/buch.css';
import { REZEPTE } from '../data';
import { on } from '../core/events';
import { ausHash, gehe, route, zuHash } from '../core/router';
import type { Route } from '../core/types';
import { aktuell as buchroute, ausgabe, breit, eigeneSeiten, folge, titel, type Ausgabe } from './seiten';
import { bewegung } from './blatt';

export function init(): void {
  eigeneSeiten();
  if (!document.querySelector("link[rel=icon]")) {
    const icon = document.createElement("link");
    icon.rel = "icon";
    icon.href = "data:,";
    document.head.append(icon);
  }
  const app = document.getElementById('app')!;
  app.innerHTML = `<div class="buch">
    <div class="buch-tisch" aria-hidden="true">
      <img src="./bilder/deko/kapitel-getraenke.webp" alt="" width="320" height="320">
      <img src="./bilder/deko/kapitel-kuchen.webp" alt="" width="320" height="320">
    </div>
    <div class="buch-buehne"></div>
    <button class="buch-menue" aria-label="Zettelstapel" aria-controls="buch-reiter" aria-expanded="false">☰ Zettelstapel</button>
    <nav id="buch-reiter" aria-label="Lesezeichen"></nav>
    <div class="buch-fuss">
      <button aria-label="Zurück">‹ Zurück</button>
      <button aria-label="Seitenlink kopieren">Teilen</button>
      <button aria-label="Weiter">Weiter ›</button>
    </div>
    <button class="buch-nah" aria-label="Buch näher ansehen" aria-pressed="false">Näher</button>
    <span role="status" class="buch-status"></span>
  </div>`;
  const buch = app.querySelector<HTMLElement>('.buch')!;
  const feld = buch.querySelector<HTMLElement>('.buch-buehne')!;
  const reiter = buch.querySelector<HTMLElement>('nav')!;
  const [menue, zurueck, teilen, weiter, nah] = buch.querySelectorAll('button');
  const meldung = buch.querySelector('[role=status]')!;
  zettel(reiter);
  // Nur im Build vorhandene Texturen anfordern; vor der Bildlieferung keine 404.
  const bilder = Object.keys(import.meta.glob('/public/bilder/buch/*.webp', { query: '?url' }));
  for (const name of ['einband', 'papier']) {
    const pfad = `./bilder/buch/${name}.webp`;
    if (bilder.includes(`/public${pfad.slice(1)}`)) buch.style.setProperty(`--buch-${name}`, `url("${new URL(pfad, document.baseURI).href}")`);
  }
  let aktuell: Ausgabe;
  let animation: ReturnType<typeof bewegung> | undefined;
  let frame = 0;
  let anteil = 0;
  let ziel: Ausgabe;
  let zug: { x: number; y: number; id: number; richtung: number; breite: number } | undefined;

  function klappe(offen = false) {
    menue.setAttribute('aria-expanded', String(offen));
    reiter.classList.toggle('offen', offen);
  }
  function lesen(an: boolean) {
    if (animation) return;
    klappe();
    buch.classList.toggle('nah', an);
    nah.setAttribute('aria-pressed', String(an));
    nah.setAttribute('aria-label', an ? 'Zurück zur Hütte' : 'Buch näher ansehen');
    nah.textContent = an ? 'Hütte' : 'Näher';
  }
  nah.onclick = () => lesen(!buch.classList.contains('nah'));
  function aktualisieren() {
    const r = aktuell.r;
    buch.classList.toggle('geschlossen', r.seite === 'einband');
    if (r.seite === 'einband') lesen(false);
    zurueck.disabled = aktuell.index === 0;
    weiter.disabled = aktuell.index === folge(r).length - 1;
    const kapitel = r.seite === 'rezept' ? REZEPTE.find(x => x.id === r.id)?.kategorie : undefined;
    // Die explizite Route gewinnt, niemals die zufällig mitgedruckte Nachbarseite.
    const links = Array.from(reiter.querySelectorAll('a'));
    const aktiv = links.find(a => a.hash === zuHash(r))
      ?? (kapitel && links.find(a => a.dataset.kapitel === kapitel));
    for (const a of links) {
      if (a === aktiv) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    for (const blatt of aktuell.el.children) {
      blatt.classList.toggle('buch-aktuell', blatt.getAttribute('data-hash') === zuHash(r));
    }
    teilen.textContent = 'Teilen';
    meldung.textContent = titel(r);
    klappe();
  }
  function schluss(wechsel: boolean, adresse: boolean) {
    if (!animation) return;
    cancelAnimationFrame(frame);
    animation.ende();
    animation = undefined;
    zug = undefined;
    if (wechsel) {
      aktuell.entfernen();
      aktuell = ziel;
      aktualisieren();
      if (adresse) gehe(aktuell.r);
    } else ziel.entfernen();
  }
  function laufen(wechsel = true, adresse = true) {
    const von = anteil, bis = wechsel ? 1 : 0;
    const start = performance.now();
    const dauer = Math.max(1, Math.abs(bis - von) * animation!.dauer);
    function schritt(zeit: number) {
      const p = Math.min(1, Math.max(0, (zeit - start) / dauer));
      anteil = von + (bis - von) * p*p*(3 - 2*p);
      animation!.zeige(anteil);
      if (p < 1) frame = requestAnimationFrame(schritt);
      else schluss(wechsel, adresse);
    }
    frame = requestAnimationFrame(schritt);
  }
  function zeigen(r: Route, extern = false, ziehen = false) {
    if (animation) {
      if (!extern) return;
      schluss(false, false);
    }
    zug = ziehen ? zug : undefined;
    klappe();
    if (aktuell && zuHash(aktuell.r) === zuHash(r)) return;
    if (aktuell && Array.from(aktuell.el.children).some(el => el.getAttribute('data-hash') === zuHash(r))) {
      // Seitenwechsel innerhalb eines Bogens: Suchfelder und Laufzeiten erhalten.
      aktuell.r = r;
      aktualisieren();
      if (!extern) gehe(r);
      return;
    }
    ziel = ausgabe(r);
    feld.append(ziel.el);
    if (!aktuell) {
      aktuell = ziel;
      aktualisieren();
      if (!extern) gehe(r);
      return;
    }
    animation = bewegung(aktuell, ziel, ziel.index >= aktuell.index);
    anteil = 0;
    animation.zeige(0);
    if (!ziehen) laufen(true, !extern);
  }
  function blaettern(richtung: number, ziehen = false) {
    if (!aktuell || animation) return;
    const liste = folge(aktuell.r);
    const i = liste.findIndex(paar => paar.some(s => zuHash(s) === zuHash(aktuell.r)));
    const r = liste[i + richtung]?.[0];
    if (r) zeigen(r, false, ziehen);
  }
  on('route', ({ nach }) => {
    const alt = ausHash(nach);
    const neu = buchroute(alt);
    if (neu !== alt) history.replaceState(history.state, '', zuHash(neu));
    zeigen(neu, true);
  });
  breit.addEventListener('change', () => {
    schluss(false, false);
    aktuell.entfernen();
    aktuell = ausgabe(buchroute(route()));
    feld.append(aktuell.el);
    aktualisieren();
  });
  menue.onclick = () => klappe(!reiter.classList.contains('offen'));
  zurueck.onclick = () => blaettern(-1);
  weiter.onclick = () => blaettern(1);
  teilen.onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      meldung.textContent = teilen.textContent = 'Kopiert!';
      setTimeout(() => teilen.textContent = 'Teilen', 1800);
    } catch { window.prompt('Seitenlink kopieren', location.href); }
  };
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey ||
      (e.target as Element).closest?.('input,select,textarea,[contenteditable],[role=slider],#egg,dialog')) return;
    if (e.key === 'Escape') klappe();
    if (['ArrowLeft','ArrowRight','PageUp','PageDown'].includes(e.key)) {
      e.preventDefault();
      blaettern(['ArrowRight','PageDown'].includes(e.key) ? 1 : -1);
    }
  });
  buch.addEventListener('click', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#/"]');
    if (a) { e.preventDefault(); zeigen(buchroute(ausHash(a.hash))); }
  });
  feld.onpointerdown = e => {
    klappe();
    if (animation || !e.isPrimary || e.button !== 0 || (e.target as Element).closest('button,a,input,select,textarea,[contenteditable],[role=slider]')) return;
    // Am oberen Rand ist der projizierte Bogen schmaler als unten.
    const rect = feld.getBoundingClientRect();
    const t = (e.clientY - rect.top) / rect.height;
    const breite = feld.clientWidth + (rect.width - feld.clientWidth) * (2*t - 1);
    zug = { x: e.clientX, y: e.clientY, id: e.pointerId, richtung: 0, breite };
    feld.setPointerCapture(e.pointerId);
  };
  feld.onpointermove = e => {
    if (!zug || zug.id !== e.pointerId) return;
    const dx = zug.x - e.clientX;
    if (!zug.richtung) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(zug.y - e.clientY)) return;
      zug.richtung = Math.sign(dx);
      blaettern(zug.richtung, true);
    }
    anteil = Math.min(1, Math.max(0, dx * zug.richtung / zug.breite));
    animation?.zeige(anteil);
  };
  feld.onpointerup = e => {
    if (!zug || zug.id !== e.pointerId) return;
    if (animation && zug.richtung) laufen(anteil > .5);
    else if (!zug.richtung && Math.abs(zug.y - e.clientY) < 8) {
      const rect = feld.getBoundingClientRect();
      if (e.clientY > rect.bottom - 64 || e.clientY < rect.top + 64) {
        if (e.clientX > rect.right - 64) blaettern(1);
        if (e.clientX < rect.left + 64) blaettern(-1);
      }
    }
    zug = undefined;
  };
  feld.onpointercancel = () => { if (zug?.richtung && animation) laufen(false); zug = undefined; };
  // 039: Das Pult (huette/stube/pult.ts) legt seine Fußlinie 34 px unter die Buchunterkante. Der Seitenblock des Buchs
  // wird bis kurz vor die Leiste verlängert, damit das Buch auf ihr steht. Nur ein CSS-Maß, die Buchlage bleibt
  // unverändert (sonst folgte das Pult dem Buch in einer Endlosschleife).
  let blockMass = '';
  function blockMessen() {
    const unten = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pult-unten'));
    const kante = feld.getBoundingClientRect().bottom;
    const portrait = innerWidth < 960 && innerHeight > innerWidth;
    const px = Number.isFinite(unten) && portrait && !buch.classList.contains('nah') && !buch.classList.contains('geschlossen')
      ? Math.round(Math.min(48, Math.max(0, unten - 15 - kante))) : 0;
    const wert = `${px}px`;
    if (wert !== blockMass) { blockMass = wert; buch.style.setProperty('--buch-block', wert); }
  }
  setInterval(blockMessen, 400);
  addEventListener('resize', blockMessen);
  const w = window as Window & { __R3__?: Record<string, unknown> };
  (w.__R3__ ??= {}).buch = { blaettern, zustand: () => ({ route: aktuell.r, doppelt: breit.matches, aktiv: !!animation, anteil }),
    anhalten(p: number) { if (animation) { cancelAnimationFrame(frame); animation.zeige(anteil = p); } },
    fortsetzen() { if (animation) laufen(); } };
}
