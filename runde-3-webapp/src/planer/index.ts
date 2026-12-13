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
  const w = window as Window & { __R3__?: Record<string, unknown> };
  (w.__R3__ ??= {}).planer = { ...api };
}
