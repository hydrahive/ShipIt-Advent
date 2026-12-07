import type { Ctx, Quality } from '../core/types';
import './quality-control.css';

const labels: Record<Quality, string> = { low: 'Niedrig', medium: 'Mittel', high: 'Hoch' };
const storageName = 'r2:quality';
const valid = (value: string | null): value is Quality => value === 'low' || value === 'medium' || value === 'high';

export function mountQualityControl(ctx: Ctx, room: HTMLElement, params: URLSearchParams): void {
  // Die URL hat Vorrang vor gespeicherter Wahl; ohne beide gilt Core-Auto.
  if (!params.has('q')) {
    try {
      const saved = localStorage.getItem(storageName);
      if (valid(saved) && saved !== ctx.quality.level) ctx.quality.set(saved);
    } catch { /* Ohne Speicher gilt die automatische Wahl. */ }
  }
  const control = document.createElement('div');
  control.className = 'r2-quality';
  const toggle = document.createElement('button');
  toggle.id = 'r2-quality-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-controls', 'r2-quality-options');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
    <path d="M4 19h16M6 15v-3m6 3V8m6 7V4" />
  </svg>`;
  const options = document.createElement('div');
  options.id = 'r2-quality-options';
  options.setAttribute('role', 'group');
  options.setAttribute('aria-label', 'Grafikqualität wählen');
  options.hidden = true;
  const buttons = new Map<Quality, HTMLButtonElement>();
  for (const [level, label] of Object.entries(labels) as [Quality, string][]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      if (level !== ctx.quality.level) ctx.quality.set(level);
      try { localStorage.setItem(storageName, level); } catch { /* Nur pro Sitzung. */ }
      close(true);
    });
    options.append(button);
    buttons.set(level, button);
  }
  function update(level: Quality) {
    const name = `Grafikqualität: ${labels[level]}`;
    toggle.title = name;
    toggle.setAttribute('aria-label', name);
    for (const [item, button] of buttons) button.setAttribute('aria-pressed', String(item === level));
  }
  function close(restoreFocus = false) {
    options.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus) toggle.focus();
  }
  toggle.addEventListener('click', () => {
    if (!options.hidden) { close(); return; }
    options.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    buttons.get(ctx.quality.level)?.focus();
  });
  control.addEventListener('keydown', event => {
    if (event.code === 'Escape' && !options.hidden) { event.preventDefault(); close(true); }
  });
  control.addEventListener('focusout', event => {
    if (event.relatedTarget instanceof Node && !control.contains(event.relatedTarget)) close();
  });
  document.addEventListener('pointerdown', event => {
    if (!options.hidden && event.target instanceof Node && !control.contains(event.target)) close();
  });
  ctx.events.on('quality:change', ({ level }) => update(level));
  ctx.events.on('state:change', ({ to }) => {
    control.hidden = to !== 'room';
    if (control.hidden) close();
  });
  control.hidden = ctx.state.current !== 'room';
  update(ctx.quality.level);
  control.append(toggle, options);
  room.append(control);
}
