import { CONTROLS, type Action } from '../config/controls';
import type { Input } from './types';

export function createInput(canvas: HTMLCanvasElement, onLockLost: () => void, allowLock = true) {
  const held = new Set<string>();
  const fresh = new Set<string>();
  const virtualHeld = new Set<Action>();
  const virtualFresh = new Set<Action>();
  function virtual(action: Action, down: boolean) {
    if (!down) { virtualHeld.delete(action); return; }
    if (!virtualHeld.has(action)) virtualFresh.add(action);
    virtualHeld.add(action);
  }
  const mapped = new Set<string>(Object.values(CONTROLS).flat());
  const pointer = { x: 0, y: 0 };
  let x = 0, y = 0, wasLocked = false, intentional = false;
  function clear() { held.clear(); fresh.clear(); virtualHeld.clear(); virtualFresh.clear(); x = y = 0; }
  function look(dx: number, dy: number) { x += dx; y += dy; }
  addEventListener('keydown', (ev) => {
    if (!mapped.has(ev.code) || (ev.target instanceof HTMLButtonElement && ev.code === 'Space')) return;
    if (ev.code !== 'Escape' && !ev.metaKey && !ev.altKey && !ev.ctrlKey) ev.preventDefault();
    if (!ev.repeat) fresh.add(ev.code);
    held.add(ev.code);
  });
  addEventListener('keyup', (ev) => held.delete(ev.code));
  addEventListener('blur', clear);
  document.addEventListener('pointerlockchange', () => {
    const locked = document.pointerLockElement === canvas;
    if (allowLock && !locked && wasLocked && !intentional) { clear(); onLockLost(); }
    intentional = false;
    wasLocked = locked;
  });
  addEventListener('mousemove', (ev) => {
    if (document.pointerLockElement === canvas) look(ev.movementX, ev.movementY);
    else { pointer.x = 2 * ev.clientX / innerWidth - 1; pointer.y = 1 - 2 * ev.clientY / innerHeight; }
  });
  const input: Input = {
    pointer,
    down: (action: Action) => virtualHeld.has(action) || CONTROLS[action].some((code) => held.has(code)),
    pressed: (action: Action) => virtualFresh.has(action) || CONTROLS[action].some((code) => fresh.has(code)),
    mouseDelta: () => ({ x, y }),
    lock() {
      if (!allowLock || this.locked) return;
      try { void canvas.requestPointerLock()?.catch(() => { /* z. B. Headless */ }); }
      catch { /* Browser ohne Pointer Lock */ }
    },
    unlock() { if (this.locked) { intentional = true; document.exitPointerLock(); } },
    get locked() { return document.pointerLockElement === canvas; },
    endFrame() { fresh.clear(); virtualFresh.clear(); x = y = 0; },
  };
  return { input, look, clear, virtual };
}
