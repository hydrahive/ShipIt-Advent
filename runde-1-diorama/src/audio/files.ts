import type { MusicTrack } from '../core/types';

export type LocationTrack = Exclude<MusicTrack, 'gramophone'>;

// Nur mitgelieferte Dateien anfragen. Orte ohne Asset behalten ihre Partitur.
export const musicFiles: Partial<Record<LocationTrack, string>> = {
  desk: 'desk.mp3',
  village: 'village.mp3',
  sleigh: 'sleigh.mp3',
  bakery: 'bakery.mp3',
  livingroom: 'livingroom.mp3',
  chapel: 'desk.mp3', // Zulässiges Alternativwerk Stille Nacht; Orgel-Generierung zweimal gescheitert.
  workshop: 'workshop.mp3',
  finale: 'finale.mp3',
};

export function createMusicFiles(context: AudioContext) {
  const buffers = new Map<string, AudioBuffer>();
  const pending = new Map<string, Promise<void>>();
  function load(track: LocationTrack): Promise<void> {
    const file = musicFiles[track];
    if (!file) return Promise.resolve();
    const prior = pending.get(file);
    if (prior) return prior;
    const url = `${import.meta.env.BASE_URL}audio/music/${file}`;
    const task = fetch(url)
      .then(response => {
        if (!response.ok) throw new Error(`Musik: HTTP ${response.status}`);
        return response.arrayBuffer();
      })
      .then(bytes => context.decodeAudioData(bytes))
      .then(buffer => { buffers.set(file, buffer); })
      .catch(() => { /* Netz-/Decoderfehler: Partitur für diese Sitzung behalten. */ });
    pending.set(file, task);
    return task;
  }
  return {
    get(track: LocationTrack) {
      const file = musicFiles[track];
      return file ? buffers.get(file) : undefined;
    },
    load,
    async preload() {
      await load('desk');
      // Nacheinander decodieren, um Einflug und Hauptthread nicht zu belasten.
      for (const track of Object.keys(musicFiles) as LocationTrack[]) await load(track);
    },
  };
}
