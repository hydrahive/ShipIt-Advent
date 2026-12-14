import type { Rezept } from '../core/types';

// Der Rezept-Renderer liefert Nummern, Ofenangaben und die Einzeluhr samt Toast.
// Die Beschreibung ist hier reiner Lesetext; nur der Ablauf markiert den Fortschritt.
export function schritteVorbereiten(seite: HTMLElement, rezept: Rezept) {
  seite.querySelector('.rz-untertitel')?.remove();
  return Array.from(seite.querySelectorAll<HTMLElement>('.rz-schritte > li'), (zeile, i) => {
    const bisher = zeile.querySelector<HTMLButtonElement>('button.rz-schritt');
    if (bisher) {
      const text = document.createElement('div');
      text.className = 'rz-schritt';
      text.append(...bisher.childNodes);
      bisher.replaceWith(text);
    }
    const uhr = zeile.querySelector<HTMLButtonElement>('.rz-start');
    const s = rezept.schritte[i];
    if (uhr && s?.minuten) {
      const zeit = document.createElement('div');
      zeit.className = 'ablauf-zeit';
      zeit.innerHTML = `<span>⏲ ${s.art === 'arbeit' ? 'ca. ' : ''}${s.minuten} min</span>
        <details class="ablauf-menue"><summary>…</summary></details>`;
      const menue = zeit.querySelector('details')!;
      const oeffner = menue.querySelector('summary')!;
      oeffner.setAttribute('aria-label', `Weitere Optionen für Schritt ${i+1}`);
      uhr.replaceWith(zeit);
      uhr.className = 'ablauf-einzeluhr';
      uhr.textContent = 'Nur diese Uhr stellen';
      uhr.setAttribute('aria-label', `Nur diese Uhr stellen: ${s.timerName ?? `Schritt ${i+1}`}, ${s.minuten} Minuten`);
      menue.append(uhr);
      uhr.addEventListener('click', () => {
        menue.open = false;
        oeffner.focus({preventScroll:true});
      });
    }
    return zeile;
  });
}
