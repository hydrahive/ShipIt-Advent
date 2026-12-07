import type { Ctx } from '../core/types';
import portrait from './nikolaus.svg';

export function mountCards(ctx: Ctx, room: HTMLElement, params: URLSearchParams): void {
  const titleFlag = params.get('titel');
  if (titleFlag !== '0' && (!navigator.webdriver || titleFlag === '1')) {
    const title = document.createElement('dialog');
    title.className = 'r2-title';
    title.setAttribute('aria-label', 'Nikolausabend');
    title.innerHTML = `
      <div class="r2-title-card">
        <img src="${portrait}" alt="" decoding="async" />
        <div class="r2-title-copy">
          <h1>Nikolausabend</h1>
          <p>Fünf Päckchen vom Nikolaus</p>
        </div>
        <button type="button" autofocus><span>✦</span> Tippen zum Starten</button>
      </div>`;
    room.append(title);
    title.showModal();
    const keys = new AbortController();
    const dismiss = () => {
      if (title.classList.contains('r2-title-leaving')) return;
      title.classList.add('r2-title-leaving');
      window.setTimeout(() => { keys.abort(); title.close(); title.remove(); }, 420);
    };
    // Pointerdown zum App-Container durchlassen. Tastatur und assistive Klicks haben kein Pointerdown.
    const start = () => { void ctx.audio.unlock().catch(() => { /* nächste Geste kann entsperren */ }); dismiss(); };
    title.addEventListener('click', event => { if (event.detail === 0) start(); else dismiss(); });
    title.addEventListener('cancel', event => event.preventDefault());
    // Tasteneingabe kann nach Verlust der Dokumentfokussierung das Dialog-Element verfehlen.
    window.addEventListener('keydown', event => { event.preventDefault(); start(); }, { signal: keys.signal });
  }

  const finale = document.createElement('aside');
  finale.className = 'r2-finale';
  finale.hidden = true;
  finale.innerHTML = `
    <button type="button" aria-label="Grußkarte schließen">
      <img src="${portrait}" alt="" decoding="async" />
      <span class="r2-finale-copy">
        <strong>Frohen Nikolausabend!</strong>
        <span class="r2-finale-signature">– Dein Nikolaus</span>
        <span>Alle fünf Päckchen geschafft</span>
      </span>
    </button>`;
  room.append(finale);
  let showTimer: number | undefined;
  let hideTimer: number | undefined;
  function hideFinale() {
    window.clearTimeout(showTimer);
    window.clearTimeout(hideTimer);
    finale.hidden = true;
  }
  finale.querySelector('button')!.addEventListener('click', hideFinale);
  ctx.events.on('state:change', ({ to }) => { if (to !== 'room') hideFinale(); });
  ctx.events.on('finale:start', () => {
    hideFinale();
    showTimer = window.setTimeout(() => {
      if (ctx.state.current !== 'room') return;
      finale.hidden = false;
      hideTimer = window.setTimeout(hideFinale, 8000);
    }, 1500);
  });
}
