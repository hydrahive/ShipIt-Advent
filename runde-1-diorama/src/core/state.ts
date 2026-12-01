import type { Events, GameState, StateMachine } from './types';

const transitions: Record<GameState, readonly GameState[]> = {
  boot: ['desk'], desk: ['flyin'], flyin: ['village'],
  village: ['interior', 'sleigh', 'pause', 'finale'], interior: ['village', 'pause'],
  sleigh: ['village', 'pause'], pause: ['flyout'], flyout: ['desk'],
  finale: ['pause', 'flyout'],
};

export function createState(events: Events): StateMachine {
  let current: GameState = 'boot';
  let previous: GameState = 'boot';
  return {
    get current() { return current; },
    get previous() { return previous; },
    dialog: null,
    data: { presents: 0, presentsTotal: 0, stars: 0, starsTotal: 0, carrying: null, flags: {}, view: 'third', currentHouse: null },
    go(next) {
      if (!transitions[current].includes(next) && !(current === 'pause' && next === previous)) return false;
      previous = current;
      current = next;
      events.emit('state:change', { from: previous, to: current });
      return true;
    },
  };
}
