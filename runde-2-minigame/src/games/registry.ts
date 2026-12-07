// Spielregister (Lead). Gameplay meldet neue Spiele hier mit einer Zeile an.
import type { GameDef, GameId } from '../core/types';
import { puzzle } from './puzzle';

export const games: Partial<Record<GameId, GameDef>> = { puzzle };
