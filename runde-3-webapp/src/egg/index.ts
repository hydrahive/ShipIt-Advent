import { emit, on } from '../core/events';
import { lausche } from './konami';
import { auftritt } from './nikolaus';
import { spiel } from './klicker';
import './egg.css';

export function init(): void {
  const dialog = document.createElement('dialog');
  dialog.id = 'egg';
  dialog.setAttribute('aria-label', 'Plätzchen-Klicker');
  document.body.append(dialog);
  lausche();
  // Der Buch-Renderer stellt auf der Impressumsseite den leeren Zettel bereit.
  function raetsel() {
    for (const zettel of document.querySelectorAll('#raetselzettel:empty')) {
      zettel.classList.add('zettel');
      zettel.textContent = 'Elfenspur: Zweimal zum Nordstern, zweimal zurück. Links, rechts, links, rechts. Wisch oder nimm die Pfeile! Dann grüße die Sterne B und A. Trödel nicht länger als vier Sekunden.';
    }
  }
  on('route', () => queueMicrotask(raetsel));
  matchMedia('(min-width: 900px), (orientation: landscape) and (min-width: 700px)').addEventListener('change', () => requestAnimationFrame(raetsel));
  raetsel();
  let gold: (() => void) | undefined;
  on('egg:konami', () => {
    if (dialog.open) return;
    dialog.innerHTML = '<button class="egg-zu" aria-label="Zurück zum Kochbuch">✕ Zurück zum Kochbuch</button><div class="egg-inhalt"></div>';
    dialog.querySelector('button')!.onclick = () => dialog.close();
    dialog.showModal();
    const root = dialog.querySelector<HTMLElement>('.egg-inhalt')!;
    const stop = auftritt(root, () => {
      const runde = spiel(root);
      gold = runde.gold;
      dialog.onclose = () => { gold = undefined; runde.stop(); dialog.replaceChildren(); };
    });
    dialog.onclose = () => { stop(); dialog.replaceChildren(); };
  });
  const w = window as Window & { __R3__?: Record<string, unknown> };
  (w.__R3__ ??= {}).egg = { ausloesen: () => emit('egg:konami'), gold: () => gold?.() };
}
