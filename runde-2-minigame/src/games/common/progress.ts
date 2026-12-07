// Fortschritt in localStorage (G6). Besitz: r2/gameplay (Lead-Startversion).
import type { GameId, GameResult } from '../../core/types';

const KEY = 'nikolausabend.v1';
type Store = Partial<Record<GameId, { best: GameResult; plays: number }>>;

export function createProgress() {
  let store: Store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Store; } catch { store = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* privat/voll */ } };
  return {
    done: (id: GameId) => Boolean(store[id]),
    best: (id: GameId) => store[id]?.best ?? null,
    record(id: GameId, r: GameResult) {
      const e = store[id];
      const best = { ...e?.best };
      if (r.score !== undefined && r.score > (best.score ?? -Infinity)) best.score = r.score;
      if (r.moves !== undefined && r.moves < (best.moves ?? Infinity)) best.moves = r.moves;
      if (r.ms !== undefined && r.ms < (best.ms ?? Infinity)) best.ms = r.ms;
      store[id] = { best, plays: (e?.plays ?? 0) + 1 };
      save();
    },
    reset() { store = {}; save(); },
  };
}
