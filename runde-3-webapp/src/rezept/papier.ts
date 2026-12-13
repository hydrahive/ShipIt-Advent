import type { Rezept } from '../core/types';

export function element<K extends keyof HTMLElementTagNameMap>(tag: K, klasse = '', text = '') {
  const el = document.createElement(tag);
  el.className = klasse;
  el.textContent = text;
  return el;
}

export function taste(text: string, label: string, aktion: () => void) {
  const b = element('button', 'knopf', text);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.onclick = aktion;
  return b;
}

export function foto(r: Rezept) {
  const rahmen = element('figure', 'rz-foto');
  const bild = element('img');
  bild.loading = 'lazy';
  bild.alt = r.titel;
  bild.width = 1024;
  bild.height = 768;
  bild.src = `./bilder/rezepte/${r.id}.webp`;
  rahmen.append(bild);
  return rahmen;
}
