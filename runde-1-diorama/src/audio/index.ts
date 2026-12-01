// Öffentliche Schnittstelle Audio (ARCHITEKTUR §4/§5). Signatur createAudio(): Audio = Vertrag (Lead).
// M0-Stand: stummer Platzhalter, damit die Engine schon dagegen bauen kann. Der Audio-Spezialist ersetzt die Implementierung.
import type { Audio } from '../core/types';

export function createAudio(): Audio {
  let muted = false;
  return {
    async unlock() { /* AudioContext erst nach Nutzerklick */ },
    sfx() {},
    music() {},
    ambience() {},
    setWind() {},
    setLowpass() {},
    setMuted(m: boolean) { muted = m; },
    get muted() { return muted; },
  };
}
