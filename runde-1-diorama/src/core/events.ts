import type { EventMap, EventName, Events } from './types';

export function createEvents(): Events {
  const target = new EventTarget();
  return {
    on<K extends EventName>(name: K, fn: (payload: EventMap[K]) => void) {
      const listener = (ev: Event) => fn((ev as CustomEvent<EventMap[K]>).detail);
      target.addEventListener(name, listener);
      return () => target.removeEventListener(name, listener);
    },
    emit(name, payload) { target.dispatchEvent(new CustomEvent(name, { detail: payload })); },
  };
}
