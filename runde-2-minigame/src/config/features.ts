import type { GameId } from '../core/types';
// Feature-Flags (Freeze: Instabiles hier abschalten, nicht löschen).
export const FEATURES: Record<GameId, boolean> & Record<string, boolean> = {
  puzzle: true, memory: true, simon: true, catch: true, boots: true, // boots = G5 COULD: fällt es weg, zeigt das Päckchen das Finale (G7)
  postfx: true, parallax: true,
};
