// Seiten-Register (Lead-Vertrag). Jedes Modul meldet seine Seiten hier an; das Kochbuch (src/book) fragt nur hier nach.
// Eine Route kann mehrere Kochbuch-Seiten haben? Nein: eine Route = eine Seite. Handy zeigt eine Seite,
// Desktop/Tablet quer zeigen links die vorige und rechts die aktuelle (Reihenfolge aus reihenfolge()).
import type { Route } from './types';

export type Renderer = (route: Route, el: HTMLElement) => void | (() => void);
const reg = new Map<Route['seite'], Renderer>();

export function registriere(seite: Route['seite'], r: Renderer): void { reg.set(seite, r); }
export function renderer(seite: Route['seite']): Renderer | undefined { return reg.get(seite); }

/** Platzhalter, solange ein Modul fehlt (M1). */
export const platzhalter = (titel: string): Renderer => (_r, el) => {
  el.innerHTML = `<h2 class="seite-titel">${titel}</h2><p class="hinweis">Diese Seite backt der Elf noch …</p>`;
};

// ── Reihenfolge der Seiten (Weiter/Zurück, Wischen, Doppelseiten) ─────────────────────────────
// Die Suche setzt die aktuelle Rezeptfolge (gefiltert/sortiert); ohne Suche gilt die Reihenfolge der Daten.
let rezeptFolge: string[] = [];
export function setzeRezeptFolge(ids: string[]): void { rezeptFolge = ids.slice(); }
export function holeRezeptFolge(): string[] { return rezeptFolge; }

const TEILE = ['zutaten', 'zubereitung', 'timer', 'geschichte'] as const;

/** Doppelseiten (Desktop/Tablet quer): links, rechts. Handy blättert dieselbe Folge einseitig (flach). */
export function doppelseiten(): [Route, Route | null][] {
  const d: [Route, Route | null][] = [[{ seite: 'einband' }, null], [{ seite: 'inhalt' }, { seite: 'suche' }]];
  for (const id of rezeptFolge) {
    d.push([{ seite: 'rezept', id, teil: TEILE[0] }, { seite: 'rezept', id, teil: TEILE[1] }]);
    d.push([{ seite: 'rezept', id, teil: TEILE[2] }, { seite: 'rezept', id, teil: TEILE[3] }]);
  }
  d.push([{ seite: 'backkorb' }, { seite: 'einkauf' }], [{ seite: 'backplan' }, { seite: 'timer' }], [{ seite: 'impressum' }, null]);
  return d;
}
/** Einseitige Folge (Handy): alle Seiten der Doppelseiten hintereinander. */
export function seitenfolge(): Route[] {
  return doppelseiten().flatMap(([l, r]) => (r ? [l, r] : [l]));
}
export function gleich(a: Route, b: Route): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
