import { breit, type Ausgabe } from './seiten';

const reduziert = matchMedia('(prefers-reduced-motion: reduce)');

// Immer vom früheren zum späteren Bogen rechnen, beim Zurückblättern läuft die Uhr rückwärts.
export function bewegung(alt: Ausgabe, neu: Ausgabe, vor: boolean) {
  const [a, b] = vor ? [alt, neu] : [neu, alt];
  const doppel = breit.matches;
  const deckel = a.index === 0;
  const fade = reduziert.matches || document.documentElement.hasAttribute('data-ruhe');
  const vorne = a.el.lastElementChild as HTMLElement;
  const hinten = b.el.firstElementChild as HTMLElement;
  const buehne = alt.el.parentElement!;
  const lage = document.createElement('div');
  lage.className = 'buch-lage';
  lage.inert = true;
  buehne.append(lage);
  alt.el.inert = neu.el.inert = true;
  a.el.style.zIndex = '2';
  const breite = vorne.offsetWidth; // Streifen liegen im lokalen, nicht im projizierten Raum.
  const anzahl = doppel ? 14 : 10;
  const streifen: HTMLElement[] = [];
  const sprung = Math.abs(a.index - b.index) > 1;
  const zwischen: HTMLElement[] = [];

  function seite(vorlage: HTMLElement, i: number, ruecken: boolean) {
    const fenster = document.createElement('div');
    fenster.className = 'buch-fenster';
    if (ruecken) fenster.style.transform = 'rotateY(180deg)';
    if (!ruecken || doppel) {
      const kopie = vorlage.cloneNode(true) as HTMLElement;
      kopie.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
      kopie.style.width = `${breite}px`;
      kopie.style.marginLeft = `${-breite * (ruecken ? anzahl - i - 1 : i) / anzahl}px`;
      fenster.append(kopie);
    }
    return fenster;
  }

  if (!fade && !deckel) {
    if (sprung) for (let i = 0; i < 3; i++) {
      const zwischenblatt = document.createElement('div');
      zwischenblatt.className = 'buch-zwischen';
      lage.append(zwischenblatt);
      zwischen.push(zwischenblatt);
    }
    for (let i = 0; i < anzahl; i++) {
      const stueck = document.createElement('div');
      stueck.className = 'buch-streifen';
      stueck.style.width = `${breite / anzahl + .65}px`;
      const front = seite(vorne, i, false);
      const ruecken = seite(hinten, i, true);
      stueck.append(front, ruecken);
      lage.append(stueck);
      streifen.push(stueck);
    }
    // Erst am DOM haben die Kopien eine Scrollhöhe.
    for (const stueck of streifen) {
      const texte = stueck.querySelectorAll('.buch-text');
      texte[0].scrollTop = vorne.querySelector('.buch-text')!.scrollTop;
      if (texte[1]) texte[1].scrollTop = hinten.querySelector('.buch-text')!.scrollTop;
    }
    vorne.style.visibility = 'hidden';
    if (doppel) hinten.style.visibility = 'hidden';
  }

  function zeige(fortschritt: number) {
    const p = vor ? fortschritt : 1 - fortschritt;
    if (fade) { a.el.style.opacity = String(1 - p); return; }
    if (deckel) {
      vorne.style.transform = `translateX(${doppel ? p*50 : 0}%) rotateY(${-172*p}deg)`;
      b.el.style.opacity = String(Math.min(1, p*4));
      return;
    }
    const welle = Math.sin(Math.PI * p);
    lage.style.setProperty('--falz', String(welle * .56));
    let x = 0, z = 0;
    // Tangenten eines elastischen Bogens integrieren. Gemeinsame Kanten bleiben verbunden.
    streifen.forEach((stueck, i) => {
      const t = (i + .5) / anzahl;
      const winkel = Math.PI * p + welle * (t - .36) * 1.65;
      const dx = Math.cos(winkel), dz = Math.sin(winkel);
      stueck.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${-winkel}rad)`;
      for (const flaeche of stueck.children) (flaeche as HTMLElement).style.filter = `brightness(${1 - welle * (.11 + .19 * dx)})`;
      x += dx * breite / anzahl;
      z += dz * breite / anzahl;
    });
    lage.style.transform = `rotateX(${welle*5}deg) rotateZ(${-welle*2}deg)`;
    zwischen.forEach((blatt, i) => {
      const q = Math.max(0, Math.min(1, p * 1.6 - i*.18));
      blatt.style.transform = `rotateY(${-180*q}deg)`;
      blatt.hidden = q === 0 || q === 1;
    });
  }
  return { zeige, dauer: fade ? 110 : deckel ? 780 : sprung ? 720 : 650,
    ende() {
      lage.remove();
      a.el.style.zIndex = a.el.style.opacity = b.el.style.opacity = '';
      vorne.style.visibility = hinten.style.visibility = vorne.style.transform = '';
      alt.el.inert = neu.el.inert = false;
    } };
}
