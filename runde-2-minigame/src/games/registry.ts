// Spielregister (Lead). Jedes Spiel exportiert sein GameDef aus src/games/<id>/index.ts.
import type { GameDef, GameId } from '../core/types';
import { catchGame } from './catch';
import { memory } from './memory';
import { puzzle } from './puzzle';
import { simon } from './simon';
import { comingSoon } from './soon';

export const games: Record<GameId, GameDef> = {
  puzzle,
  memory,
  simon,
  catch: catchGame,
  boots: comingSoon('boots', 'Stiefel füllen', 'Füll den Stiefel bis zum Rand.'),
};
