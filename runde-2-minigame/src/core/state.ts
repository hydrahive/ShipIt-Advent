import type { AppState, Events } from './types';

const allowed: Record<AppState, AppState[]> = {
  intro: ['room'], room: ['opening'], opening: ['game', 'closing'], game: ['closing'], closing: ['room'],
};
export function createState(events: Events) {
  let current: AppState = 'intro';
  return {
    get current() { return current; },
    go(next: AppState) {
      if (!allowed[current].includes(next)) { console.warn(`Zustand ${current} → ${next} nicht erlaubt`); return; }
      const from = current; current = next; events.emit('state:change', { from, to: next });
    },
  };
}
