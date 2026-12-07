import type { WebGLRenderer } from 'three';
import type { Events, Quality } from './types';

/** T4: Pixelratio + Schatten hier; Partikel/Post-FX lesen `quality:change`. */
export const qualityProfiles = { low: { ratio: 1, shadows: false }, medium: { ratio: 1.5, shadows: true }, high: { ratio: 2, shadows: true } } as const;

export function defaultQuality(): Quality {
  const q = new URLSearchParams(location.search).get('q');
  if (q === 'low' || q === 'medium' || q === 'high') return q;
  const touch = matchMedia('(pointer: coarse)').matches;
  return touch || Math.min(innerWidth, innerHeight) < 600 ? 'low' : 'high';
}

export function createQuality(renderer: WebGLRenderer, events: Events) {
  let level: Quality = defaultQuality();
  const quality = {
    get level() { return level; },
    set(next: Quality) {
      level = next;
      renderer.setPixelRatio(Math.min(devicePixelRatio, qualityProfiles[level].ratio));
      renderer.shadowMap.enabled = qualityProfiles[level].shadows;
      events.emit('quality:change', { level });
    },
  };
  quality.set(level);
  return quality;
}
