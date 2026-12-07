import type { GameId, MusicTrack } from '../core/types';

export type LocationTrack = Exclude<MusicTrack, 'gramophone'>;

// Interne Aliase: bestehende Partituren bleiben der Fallback, der Lead-Vertrag bleibt unverändert.
export const gameTracks = {
  puzzle: 'bakery', memory: 'workshop', simon: 'chapel', catch: 'sleigh', boots: 'village',
} as const satisfies Record<GameId, LocationTrack>;

const musicFiles = {
  livingroom: 'stube.mp3', desk: 'stube.mp3',
  [gameTracks.puzzle]: 'puzzle.mp3', [gameTracks.memory]: 'memory.mp3',
  [gameTracks.simon]: 'simon.mp3', [gameTracks.catch]: 'fangen.mp3',
  [gameTracks.boots]: 'stiefel.mp3', finale: 'finale.mp3',
} satisfies Record<LocationTrack, string>;

export function createMusicFiles(context: AudioContext) {
  const buffers = new Map<string, AudioBuffer>();
  const failed = new Set<string>();
  async function load(file: string) {
    const url = `${import.meta.env.BASE_URL}audio/music/${file}`;
    await fetch(url)
      .then(response => {
        if (!response.ok) throw new Error(`Musik: HTTP ${response.status}`);
        return response.arrayBuffer();
      })
      .then(bytes => context.decodeAudioData(bytes))
      .then(buffer => { buffers.set(file, buffer); })
      .catch(() => { failed.add(file); }); // Netz-/Decoderfehler: Partitur für diese Sitzung behalten.
  }
  return {
    get(track: LocationTrack) {
      return buffers.get(musicFiles[track]);
    },
    status: () => ({ loaded: [...buffers.keys()], failed: [...failed] }),
    async preload() {
      // Stube zuerst; Titel und Stube teilen sich den Puffer und eine einzige Anfrage.
      for (const file of new Set(Object.values(musicFiles))) await load(file);
    },
  };
}
