// Hash-Router (Lead-Vertrag). Adresse ⇄ Route. Das Kochbuch (src/book) hört auf 'route' und blättert.
import type { Route } from './types';
import { emit } from './events';

const TEILE = ['zutaten', 'zubereitung', 'timer', 'geschichte'] as const;

export function zuHash(r: Route): string {
  return r.seite === 'rezept' ? `#/rezept/${r.id}/${r.teil}` : r.seite === 'einband' ? '#/' : `#/${r.seite}`;
}

export function ausHash(h: string): Route {
  const t = h.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (t[0] === 'rezept' && t[1]) {
    const teil = (TEILE as readonly string[]).includes(t[2]) ? (t[2] as typeof TEILE[number]) : 'zutaten';
    return { seite: 'rezept', id: decodeURIComponent(t[1]), teil };
  }
  const einfach = ['inhalt', 'suche', 'backkorb', 'einkauf', 'backplan', 'timer', 'impressum'] as const;
  return (einfach as readonly string[]).includes(t[0]) ? ({ seite: t[0] } as Route) : { seite: 'einband' };
}

let aktuell = '';
export function gehe(r: Route): void {
  const h = zuHash(r);
  if (location.hash !== h) location.hash = h; else melde();
}
export function route(): Route { return ausHash(location.hash); }

function melde(): void {
  const nach = location.hash || '#/';
  emit('route', { von: aktuell, nach });
  aktuell = nach;
}
export function startRouter(): void {
  addEventListener('hashchange', melde);
  melde();
}
