// Spielregister (Lead). Gameplay ersetzt die Platzhalter mit einer Zeile je Spiel.
import type { GameDef, GameId } from '../core/types';
import { puzzle } from './puzzle';
import { comingSoon } from './soon';

export const games: Record<GameId, GameDef> = {
  puzzle,
  memory: comingSoon('memory', 'Nikolaus-Memory', 'Finde die Paare aus dem Nikolaussack.'),
  simon: comingSoon('simon', 'Kerzen-Melodie', 'Merk dir, welche Kerzen aufleuchten.'),
  catch: comingSoon('catch', 'Geschenke fangen', 'Fang, was der Nikolaus vom Dach wirft.'),
  boots: comingSoon('boots', 'Stiefel füllen', 'Füll den Stiefel bis zum Rand.'),
};
