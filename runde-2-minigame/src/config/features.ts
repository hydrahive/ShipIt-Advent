import type { GameId } from '../core/types';
// Feature-Flags (Freeze: Instabiles hier abschalten, nicht löschen).
export const FEATURES: Record<GameId, boolean> & Record<string, boolean> = {
  puzzle: true, memory: true, simon: true, catch: true, boots: false,
  postfx: true, parallax: true,
};
