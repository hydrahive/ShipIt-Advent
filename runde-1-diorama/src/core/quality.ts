import type { WebGLRenderer } from 'three';
import type { Ctx, Events, Quality } from './types';

export function createQuality(renderer: WebGLRenderer, events: Events): Ctx['quality'] {
  const profiles = { low: { ratio: 1, transmission: 0.3 }, medium: { ratio: 1.5, transmission: 0.6 }, high: { ratio: 2, transmission: 1 } };
  let level: Quality = 'medium';
  const quality = {
    get level() { return level; },
    set(next: Quality) {
      level = next;
      renderer.setPixelRatio(Math.min(devicePixelRatio, profiles[level].ratio));
      renderer.transmissionResolutionScale = profiles[level].transmission;
      renderer.shadowMap.enabled = level !== 'low';
      events.emit('quality:change', { level });
    },
  };
  quality.set(level);
  return quality;
}
