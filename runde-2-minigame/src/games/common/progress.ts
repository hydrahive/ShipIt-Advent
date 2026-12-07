// Fortschritt in localStorage (G6). Besitz: r2/gameplay (Lead-Startversion).
import type { GameId, GameResult } from '../../core/types';

const KEY = 'nikolausabend.v1';
type Store = Partial<Record<GameId, { best: GameResult; plays: number }>>;

export function createProgress() {
  let store: Store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Store; } catch { store = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* privat/voll */ } };
  const better = (a: GameResult, b?: GameResult) => !b
    || (a.score ?? -Infinity) > (b.score ?? -Infinity)
    || ((a.moves ?? Infinity) < (b.moves ?? Infinity)) || ((a.ms ?? Infinity) < (b.ms ?? Infinity));
  return {
    done: (id: GameId) => Boolean(store[id]),
    best: (id: GameId) => store[id]?.best ?? null,
    record(id: GameId, r: GameResult) {
      const e = store[id];
      store[id] = { best: better(r, e?.best) ? r : e!.best, plays: (e?.plays ?? 0) + 1 };
      save();
    },
    reset() { store = {}; save(); },
  };
}
