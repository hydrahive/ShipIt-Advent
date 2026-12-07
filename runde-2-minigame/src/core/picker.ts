import * as THREE from 'three';
import type { Events, Pickable, Picker } from './types';

/** Raycast-Klickziele für Maus und Touch (T7). Höhere priority gewinnt (L5). */
export function createPicker(canvas: HTMLCanvasElement, camera: THREE.Camera, events: Events): Picker {
  const items = new Set<Pickable>();
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hovered: Pickable | null = null;
  let down: { x: number; y: number; t: number } | null = null;
  const picker: Picker = { enabled: true, register(p) { items.add(p); return () => { items.delete(p); }; } };

  function pick(ev: PointerEvent): { item: Pickable; point: THREE.Vector3 } | null {
    const r = canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    // Simulation und Eingabe laufen auch dann, wenn der Renderer einen Frame auslässt.
    camera.updateWorldMatrix(true, false);
    ray.setFromCamera(ndc, camera);
    let best: { item: Pickable; point: THREE.Vector3; d: number } | null = null;
    for (const item of items) {
      if (item.enabled && !item.enabled()) continue;
      item.object.updateWorldMatrix(true, true);
      const hit = ray.intersectObject(item.object, true)[0];
      if (!hit) continue;
      if (!best || item.priority > best.item.priority || (item.priority === best.item.priority && hit.distance < best.d))
        best = { item, point: hit.point, d: hit.distance };
    }
    return best;
  }
  function setHover(next: Pickable | null) {
    if (next === hovered) return;
    hovered?.hover?.(false); hovered = next; hovered?.hover?.(true);
    canvas.style.cursor = next ? 'pointer' : '';
    if (!next || next.priority >= 10) events.emit('present:hover', { id: (next?.id ?? null) as never });
  }
  canvas.addEventListener('pointermove', ev => { if (picker.enabled && ev.pointerType === 'mouse') setHover(pick(ev)?.item ?? null); });
  canvas.addEventListener('pointerdown', ev => {
    if (!picker.enabled) return;
    down = { x: ev.clientX, y: ev.clientY, t: performance.now() };
    if (ev.pointerType !== 'mouse') setHover(pick(ev)?.item ?? null);   // Touch-Ersatz für Hover
  });
  canvas.addEventListener('pointerup', ev => {
    const d = down; down = null;
    if (!picker.enabled || !d) return;
    if (Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 12) return;     // Wischen ist kein Tap
    const hit = pick(ev);
    if (ev.pointerType !== 'mouse') setTimeout(() => setHover(null), 250);
    if (hit) hit.item.tap(hit.point);
  });
  canvas.addEventListener('pointerleave', () => setHover(null));
  return picker;
}
