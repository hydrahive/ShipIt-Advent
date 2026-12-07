// Spielregister (Lead). Jedes Spiel exportiert sein GameDef aus src/games/<id>/index.ts.
import type { GameDef, GameId } from '../core/types';
import { boots } from './boots';
import { catchGame } from './catch';
import { memory } from './memory';
import { puzzle } from './puzzle';
import { simon } from './simon';

export const games: Record<GameId, GameDef> = {
  puzzle,
  memory,
  simon,
  catch: catchGame,
  boots,
};
