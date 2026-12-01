import type { Action } from '../config/controls';
import type { GameState } from '../core/types';

type VirtualInput = { virtual(action: Action, down: boolean): void; look(dx: number, dy: number): void };
const directions = ['forward', 'back', 'left', 'right', 'run'] as const;

export function createTouch(parent: HTMLElement, input: VirtualInput, snowballs: boolean) {
  const root = document.createElement('section');
  root.id = 'touch-controls'; root.hidden = true;
  root.setAttribute('aria-label', 'Touch-Steuerung');
  parent.append(root);
  const pad = document.createElement('div'); pad.id = 'touch-look'; root.append(pad);
  const stick = document.createElement('div'); stick.id = 'touch-stick';
  stick.setAttribute('aria-label', 'Bewegungsstick'); root.append(stick);
  const knob = document.createElement('span'); stick.append(knob);
  const actions = document.createElement('div'); actions.id = 'touch-actions'; root.append(actions);
  const bindings: { cancel(): void }[] = [];
  function bind(el: HTMLElement, handlers: { move?(e: PointerEvent): void; start(e: PointerEvent): void; stop(): void }) {
    let id: number | null = null;
    function cancel() {
      if (id === null) return;
      const pointer = id; id = null;
      handlers.stop();
      if (el.hasPointerCapture(pointer)) el.releasePointerCapture(pointer);
    }
    bindings.push({ cancel });
    el.addEventListener('pointerdown', e => {
      if (id !== null || e.button !== 0) return;
      e.preventDefault(); id = e.pointerId; el.setPointerCapture(id); handlers.start(e);
    });
    el.addEventListener('pointermove', e => { if (id === e.pointerId) handlers.move?.(e); });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      el.addEventListener(event, e => { if (id === e.pointerId) cancel(); });
    }
  }
  function steer(e: PointerEvent) {
    const r = stick.getBoundingClientRect(), radius = r.width * .38;
    const x = (e.clientX - r.left - r.width / 2) / radius, y = (e.clientY - r.top - r.height / 2) / radius;
    const length = Math.hypot(x, y), scale = radius / Math.max(1, length);
    knob.style.translate = `${x * scale}px ${y * scale}px`;
    const threshold = Math.max(.19, length * .35);
    const down = [y < -threshold, y > threshold, x < -threshold, x > threshold, length > .85];
    directions.forEach((action, i) => input.virtual(action, down[i]));
  }
  bind(stick, { start: steer, move: steer, stop() { knob.style.translate = ''; directions.forEach(a => input.virtual(a, false)); } });
  let x = 0, y = 0;
  bind(pad, { start(e) { x = e.clientX; y = e.clientY; }, move(e) {
    input.look(e.clientX - x, e.clientY - y); x = e.clientX; y = e.clientY;
  }, stop() {} });
  function button(action: Action, label: string) {
    const el = document.createElement('button'); el.type = 'button'; el.id = `touch-${action}`;
    el.textContent = label; actions.append(el);
    bind(el, { start() { input.virtual(action, true); }, stop() { input.virtual(action, false); } });
    // Keyboard/assistive activation has no pointer; a real pointer was handled above.
    el.addEventListener('click', e => { if (e.detail === 0) { input.virtual(action, true); input.virtual(action, false); } });
    return el;
  }
  const interact = button('interact', 'Interagieren'), jump = button('jump', 'Springen');
  const descend = button('descend', 'Sinken'), snow = button('snowball', 'Schneeball');
  button('pause', 'Pause');
  const clear = () => bindings.forEach(b => b.cancel());
  addEventListener('blur', clear);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  let previous: GameState | undefined;
  return {
    update(mode: GameState, label: string | null) {
      if (mode !== previous) {
        previous = mode; clear();
        root.hidden = !['village', 'interior', 'sleigh', 'finale'].includes(mode);
        descend.hidden = mode !== 'sleigh';
        snow.hidden = mode !== 'village' || !snowballs;
        jump.textContent = mode === 'sleigh' ? 'Steigen' : 'Springen';
      }
      const text = label ?? 'Interagieren';
      if (interact.textContent !== text) interact.textContent = text;
    },
  };
}

/** Legacy Orbit: map a finger position to the same parallax as mouse hover. */
export function bindDeskTouch(canvas: HTMLCanvasElement, isDesk: () => boolean, pointer: { x: number; y: number }) {
  const move = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' || !e.isPrimary || !isDesk()) return;
    const r = canvas.getBoundingClientRect();
    pointer.x = Math.min(1, Math.max(-1, 2 * (e.clientX - r.left) / r.width - 1));
    pointer.y = Math.min(1, Math.max(-1, 1 - 2 * (e.clientY - r.top) / r.height));
  };
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || !e.isPrimary || !isDesk()) return;
    canvas.setPointerCapture(e.pointerId); move(e);
  });
  canvas.addEventListener('pointermove', move);
}
