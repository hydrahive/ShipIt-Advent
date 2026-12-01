import type { Vector3 } from 'three';
import type { Events, Interact, Interactable } from './types';

export function createInteract(position: Vector3, events: Events, enabled: () => boolean): Interact {
  const points = new Set<Interactable>();
  return {
    register(point) { points.add(point); return () => { points.delete(point); }; },
    nearest() {
      if (!enabled()) return null;
      let closest: Interactable | null = null, distance = Infinity;
      for (const point of points) {
        if (point.enabled && !point.enabled()) continue;
        const p = typeof point.position === 'function' ? point.position() : point.position;
        const d = p.distanceToSquared(position);
        if (d <= point.radius ** 2 && d < distance) { closest = point; distance = d; }
      }
      return closest;
    },
    trigger() {
      const point = this.nearest();
      if (!point) return false;
      events.emit('interact', { id: point.id });
      point.onInteract();
      return true;
    },
  };
}
