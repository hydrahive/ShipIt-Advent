import type { Ctx } from '../core/types';

const STORAGE_KEY = 'r2:sound-muted';

export function mountSoundToggle({ audio, canvas, events }: Ctx): void {
  const room = canvas.parentElement ?? document.body;
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'r2-sound-toggle';
  button.setAttribute('aria-label', 'Ton stummschalten');

  const style = document.createElement('style');
  style.textContent = `
    #r2-sound-toggle {
      position: fixed; z-index: 20;
      right: calc(12px + env(safe-area-inset-right, 0px));
      bottom: calc(12px + env(safe-area-inset-bottom, 0px));
      width: 44px; height: 44px; padding: 9px;
      display: grid; place-items: center;
      color: #fff3da; background: #422817; border: 1px solid #d6ae6e;
      box-shadow: 0 2px 9px #1f0e0c80; border-radius: 50%; cursor: pointer;
    }
    #r2-sound-toggle:hover { background: #603e25; }
    #r2-sound-toggle:focus-visible { outline: 2px solid #fff3da; outline-offset: 3px; }
    #r2-sound-toggle svg { width: 100%; height: 100%; }
    #r2-sound-toggle[aria-pressed="false"] .off,
    #r2-sound-toggle[aria-pressed="true"] .on { display: none; }
  `;
  document.head.append(style);
  button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3 9h4l5-4v14l-5-4H3z"/>
    <path class="on" d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>
    <path class="off" d="m16 10 5 5m0-5-5 5"/>
  </svg>`;

  function update(muted: boolean) {
    button.setAttribute('aria-pressed', String(muted));
    button.title = muted ? 'Ton einschalten' : 'Ton stummschalten';
  }
  let muted = false;
  try { muted = localStorage.getItem(STORAGE_KEY) === '1'; } catch { /* Ohne Speicher nur pro Sitzung. */ }
  update(muted);
  events.on('music:toggle', ({ muted }) => {
    update(muted);
    try { localStorage.setItem(STORAGE_KEY, muted ? '1' : '0'); } catch { /* optional */ }
  });
  if (muted) events.emit('music:toggle', { muted });
  // Auch eine lange Berührung des Schalters darf vor dem Stummschalten keinen Ton starten.
  button.addEventListener('pointerdown', event => event.stopPropagation());
  button.addEventListener('click', event => {
    events.emit('music:toggle', { muted: !audio.muted });
    // Tastatur-Klicks und die Schaltfläche im Dialog erreichen app.ts:pointerdown nicht.
    if (event.isTrusted && !audio.muted) void audio.unlock().catch(() => { /* nächste Geste kann erneut entsperren */ });
  });

  // Im Dialog in dessen Tab-Reihenfolge bleiben (aria-modal und Focus-Trap).
  events.on('present:opened', () => document.querySelector('.r2-panel')?.append(button));
  events.on('present:close', () => room.append(button));
  room.append(button);
}
