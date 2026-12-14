import { backplan } from './backplan';
import { plan } from './plan';
import { einkauf } from './einkauf';
import { registriere } from '../core/seiten';
import { backkorb } from './backkorb';
import { on } from '../core/events';
import * as api from './korb';
import '../styles/planer.css';

function zaehler() {
  const leiste = document.getElementById('leiste') ?? document.body.appendChild(document.createElement('div'));
  leiste.id = 'leiste';
  const link = document.createElement('a');
  link.id = 'leiste-korb';
  link.href = '#/backkorb';
  link.className = 'chip';
  leiste.append(link);
  function aktualisieren() {
    const n = api.korb().length;
    link.hidden = !n;
    link.setAttribute('aria-label', `Backkorb: ${n} Rezepte`);
    link.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 10h20l-3 10H5zM6 10l5-7m7 7-5-7M9 13v4m6-4v4"/></svg>${n}`;
  }
  aktualisieren();
  on('backkorb', aktualisieren);
}
export function init(): void {
  zaehler();
  seite('backplan', 'Backplan', backplan);
  seite('einkauf', 'Einkaufsliste', einkauf);
  seite('backkorb', 'Mein Backkorb', backkorb);
  const w = window as Window & { __R3__?: Record<string, unknown> };
  // Rezeptseite (009) verwendet bis zur Integration planer.korb.inKorb().
  const korb = Object.assign(api.korb, { inKorb:api.inKorb, ausKorb:api.ausKorb, setzeFaktor:api.setzeFaktor });
  (w.__R3__ ??= {}).planer = { korb, plan, inKorb:api.inKorb, ausKorb:api.ausKorb, setzeFaktor:api.setzeFaktor };
}

function seite(name: 'backkorb'|'einkauf'|'backplan', titel: string, render: (el: HTMLElement) => void | (() => void)) {
  registriere(name, (_, el) => {
    const box = document.createElement('section');
    box.className = `pl pl-${name}`;
    el.replaceChildren(box);
    // Native Label- und Aufklappgesten nicht als Buchwischen behandeln.
    box.onpointerdown = e => { if ((e.target as Element).closest("label,summary")) e.stopPropagation(); };
    let aufraeumen: void | (() => void);
    function zeichne() {
      aufraeumen?.();
      aufraeumen = undefined;
      const fokus = box.contains(document.activeElement) && document.activeElement?.getAttribute('aria-label');
      box.innerHTML = `<h2 class="seite-titel">${titel}</h2>`;
      if (api.korb().length) aufraeumen = render(box);
      else box.insertAdjacentHTML('beforeend', `<p class="zettel">Huch, nur Krümel im Korb! Such dir etwas Feines aus.</p>
        <a class="knopf gruen" href="#/suche">Rezepte suchen</a>`);
      if (fokus) box.querySelector<HTMLElement>(`[aria-label="${CSS.escape(fokus)}"]`)?.focus({preventScroll:true});
    }
    zeichne();
    const abmelden = on('backkorb', zeichne);
    return () => { abmelden(); aufraeumen?.(); };
  });
}
