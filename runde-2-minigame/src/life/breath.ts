import * as THREE from 'three';
import { WINDOW } from '../config/layout';
import type { Ctx, World } from '../core/types';

const SIZE = 256;
const REGROW = 12;
const RADIUS = 13;
const TAP_DISTANCE = 12; // Muss zum Picker passen; kurze Gesten bleiben Fenster-Taps.

export function createBreath(ctx: Ctx, world: World): void {
  const mask = document.createElement('canvas');
  mask.width = mask.height = SIZE;
  const paint = mask.getContext('2d', { willReadFrequently: true });
  if (!paint) return;
  const image = paint.createImageData(SIZE, SIZE);
  const fog = new Uint8Array(SIZE * SIZE);
  const erasedAt = new Float32Array(fog.length).fill(-REGROW);
  const rimAt = new Float32Array(fog.length).fill(-REGROW);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const u = x / (SIZE - 1), v = y / (SIZE - 1), i = y * SIZE + x;
      const side = Math.abs(u - .5) * 2;
      const wisps = Math.sin(17 * u + 8 * v) * Math.sin(19 * v - 4 * u) * .17
        + Math.sin(41 * v + 31 * u) * .045;
      const rim = .19 + .81 * Math.pow(v, 1.28) + .19 * side ** 3;
      const grain = .93 + .07 * Math.sin(313 * u + 151 * v) * Math.sin(73 * u - 227 * v);
      fog[i] = Math.round(255 * rim * (.76 + wisps * .75) * grain);
      image.data.set([255, 255, 255, fog[i]], 4 * i);
    }
  }
  paint.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(mask);
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  const material = new THREE.MeshBasicMaterial({ map: texture, color: 0xd7e3eb, transparent: true,
    depthWrite: false, toneMapped: false, opacity: .83 });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(WINDOW.width - .13, WINDOW.height - .13), material);
  const [x, y, z] = WINDOW.center;
  pane.position.set(x, y, z - .04); // Vor Landschaft/Schlitten, hinter den opaken Sprossen.
  pane.name = 'fensterhauch';
  pane.renderOrder = 2;
  ctx.scene.add(pane);
  pane.updateMatrixWorld();

  const canvas = ctx.canvas;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const room = () => ctx.state.current === 'room' && ctx.picker.enabled;
  function point(e: PointerEvent, checkPresent = false) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(ndc, ctx.camera);
    const hit = ray.intersectObject(pane)[0];
    if (!hit?.uv || (checkPresent && world.presents.some(p => ray.intersectObject(p.root, true).length))) return null;
    return new THREE.Vector2(hit.uv.x * (SIZE - 1), (1 - hit.uv.y) * (SIZE - 1));
  }

  let touch = matchMedia('(pointer: coarse)').matches;
  let lastInput = performance.now(), lastPaint = -Infinity, nextUpload = 0, dirty = false;
  let stroke: { id: number; x: number; y: number; previous: THREE.Vector2 | null; drawing: boolean } | null = null;
  function dab(p: THREE.Vector2, now: number) {
    const reach = RADIUS * 1.35;
    for (let y = Math.max(0, Math.ceil(p.y - reach)); y <= Math.min(SIZE - 1, p.y + reach); y++) {
      for (let x = Math.max(0, Math.ceil(p.x - reach)); x <= Math.min(SIZE - 1, p.x + reach); x++) {
        const dist = Math.hypot(x - p.x, y - p.y);
        const strength = 1 - THREE.MathUtils.smoothstep(dist, RADIUS * .59, RADIUS);
        const rim = 1 - THREE.MathUtils.smoothstep(dist, RADIUS * .75, reach);
        const i = y * SIZE + x;
        erasedAt[i] = Math.max(erasedAt[i], now - REGROW * (1 - strength));
        if (rim > 0) rimAt[i] = Math.max(rimAt[i], now - REGROW * (1 - rim));
      }
    }
    lastPaint = now;
    dirty = true;
  }
  canvas.addEventListener('pointerdown', e => {
    lastInput = performance.now();
    touch = e.pointerType === 'touch';
    if (stroke || !e.isPrimary || e.button !== 0 || !room()) return;
    const p = point(e, true);
    if (p) stroke = { id: e.pointerId, x: e.clientX, y: e.clientY, previous: p, drawing: false };
  });
  canvas.addEventListener('pointermove', e => {
    lastInput = performance.now();
    if (!stroke || stroke.id !== e.pointerId || !room()) return;
    if (!stroke.drawing && Math.hypot(e.clientX - stroke.x, e.clientY - stroke.y) <= TAP_DISTANCE) return;
    const p = point(e);
    if (!p) { stroke.previous = null; return; }
    if (!stroke.drawing) {
      stroke.drawing = true;
      ctx.events.emit('room:tap', { id: 'breath' });
    }
    const now = lastInput * .001;
    if (stroke.previous) {
      const prev = stroke.previous;
      const steps = Math.max(1, Math.ceil(prev.distanceTo(p) / (RADIUS * .3)));
      const between = new THREE.Vector2();
      for (let i = 0; i <= steps; i++) dab(between.lerpVectors(prev, p, i / steps), now);
    } else dab(p, now);
    stroke.previous = p;
  });
  canvas.addEventListener('pointerup', e => {
    if (stroke?.id !== e.pointerId) return;
    // Ein geschlossener Strich endet ggf. am Startpunkt. Nur in diesem Fall würde
    // der Picker ihn als Tap werten. Der nächste Pointerdown setzt seinen Start neu.
    if (stroke.drawing && Math.hypot(e.clientX - stroke.x, e.clientY - stroke.y) <= TAP_DISTANCE)
      e.stopImmediatePropagation();
    stroke = null;
  }, { capture: true });
  const cancel = (e: PointerEvent) => { if (stroke?.id === e.pointerId) stroke = null; };
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('pointerleave', cancel);
  ctx.events.on('state:change', () => { stroke = null; lastInput = performance.now(); });
  window.addEventListener('pointerdown', () => { lastInput = performance.now(); }, { capture: true });
  window.addEventListener('keydown', () => { lastInput = performance.now(); });

  ctx.onFrame(() => {
    const ms = performance.now(), now = ms * .001;
    const hint = (ms - lastInput) * .001 - 8;
    material.opacity = .83 + (room() && touch && !stroke && hint > 0 && hint < 1.2
      ? .17 * Math.sin(Math.PI * hint / 1.2) ** 2 : 0);
    if (!dirty || now < nextUpload) return;
    nextUpload = now + .04;
    for (let i = 0; i < fog.length; i++) {
      const clear = 1 - THREE.MathUtils.smoothstep(now - erasedAt[i], 0, REGROW);
      // Verdichtete Kondensspur knapp neben der Wischkante. Im klaren Kern
      // wird sie unterdrückt; beide Masken verschwinden mit demselben Zeitlimit.
      const rim = 1 - THREE.MathUtils.smoothstep(now - rimAt[i], 0, REGROW);
      image.data[4 * i + 3] = Math.round((fog[i] + (255 - fog[i]) * rim * .86) * (1 - clear) ** 2);
    }
    paint.putImageData(image, 0, 0);
    texture.needsUpdate = true;
    dirty = now < lastPaint + REGROW;
  });
}
