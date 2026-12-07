import { MathUtils, Vector3 } from 'three';
import type { Ctx, GameApi, GameDef, GameInstance, PresentHandle, World } from '../core/types';
import { createPostFx } from '../fx/post';
import { createUnpackLight } from './unpack-light';
import '../ui/panel.css';

const TOTAL = 1220;
const CAMERA = 850;
const ease = (t: number) => t * t * (3 - 2 * t);
const back = (t: number) => 1 + 2.35 * (t - 1) ** 3 + 1.35 * (t - 1) ** 2;
const phase = (time: number, start: number, end: number) => MathUtils.clamp((time - start) / (end - start), 0, 1);

function createPanel(def: GameDef, close: () => void) {
  const wrap = document.createElement('div'); wrap.className = 'r2-wrap';
  const veil = document.createElement('div'); veil.className = 'r2-veil';
  const card = document.createElement('section'); card.className = 'r2-panel r2-in-flight';
  card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'r2-panel-title'); card.setAttribute('aria-describedby', 'r2-panel-hint');
  const head = document.createElement('header'); head.className = 'r2-panel-head';
  const title = document.createElement('h2'); title.id = 'r2-panel-title'; title.className = 'r2-panel-title'; title.textContent = def.title;
  const button = document.createElement('button'); button.className = 'r2-panel-close'; button.type = 'button';
  button.textContent = '✕'; button.ariaLabel = 'Schließen'; button.onclick = close;
  const hint = document.createElement('p'); hint.id = 'r2-panel-hint'; hint.className = 'r2-panel-hint'; hint.textContent = def.hint;
  const host = document.createElement('div'); host.className = 'r2-game-host';
  head.append(title, button); card.append(head, hint, host); wrap.append(veil, card);
  wrap.onclick = event => { if (event.target === wrap) close(); };

  let swipe: { id: number; x: number; y: number } | undefined;
  card.addEventListener('pointerdown', event => {
    // Interaktive Spielzonen (z. B. ein Canvas zum Ziehen) behalten ihre eigenen Gesten.
    if (!event.isPrimary || (event.pointerType !== 'touch' && event.pointerType !== 'pen') ||
      (event.target instanceof Element && event.target.closest('button, input, select, textarea, a, canvas, [role="button"], [data-game-gesture]'))) return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  wrap.addEventListener('pointerup', event => {
    if (swipe?.id !== event.pointerId) return;
    const dx = Math.abs(event.clientX - swipe.x), dy = event.clientY - swipe.y;
    swipe = undefined;
    if (dy > 54 && dy > dx * 1.35) close();
  });
  wrap.addEventListener('pointercancel', event => { if (swipe?.id === event.pointerId) swipe = undefined; });
  card.addEventListener('keydown', event => {
    if (event.code !== 'Tab') return; // Esc behandelt der Lead bereits in core/app.ts.
    const items = [...card.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex]')]
      .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length > 0);
    if (items.length && document.activeElement === (event.shiftKey ? items[0] : items.at(-1))) {
      event.preventDefault(); (event.shiftKey ? items.at(-1) : items[0])?.focus();
    }
  });
  card.inert = true;
  document.body.append(wrap);
  return { wrap, veil, card, host, button };
}

export function createTransition(ctx: Ctx, _world: World) {
  const post = createPostFx(ctx);
  const light = createUnpackLight(ctx);
  const projected = new Vector3();
  let active: {
    present: PresentHandle;
    game: GameInstance;
    ui: ReturnType<typeof createPanel>;
    origin: Vector3;
    lidX: number;
    bowZ: number;
    bowScale: Vector3;
    restoreFocus: HTMLElement | null;
    resize: ResizeObserver;
  } | undefined;

  function pose(a: NonNullable<typeof active>, time: number) {
    const bow = back(phase(time, 265, 530));
    a.present.bow.rotation.z = a.bowZ - 0.86 * bow;
    a.present.bow.scale.copy(a.bowScale).multiplyScalar(1 - 0.48 * bow);
    a.present.lid.rotation.x = a.lidX - 1.26 * back(phase(time, 355, 770));
    const shine = ease(phase(time, 440, 660)) * (1 - 0.82 * ease(phase(time, 845, TOTAL)));
    light(a.origin, a.present.size.x, shine, time / 1000);

    const reveal = ease(phase(time, 615, TOTAL));
    const blur = ease(phase(time, 665, 1110));
    post.setBlur(blur);
    a.ui.veil.style.opacity = String(blur * (ctx.quality.level === 'low' ? 0.55 : 0.26));
    a.ui.card.style.opacity = String(ease(phase(time, 615, 878)));
    // Das Raster layoutet die Karte in Endgröße. Der Compositor animiert nur
    // Translation und Skalierung; der Startpunkt folgt der Kamera in jedem Frame.
    ctx.camera.updateMatrixWorld();
    projected.copy(a.origin).project(ctx.camera);
    const x = projected.x * innerWidth / 2 * (1 - reveal);
    const y = -projected.y * innerHeight / 2 * (1 - reveal);
    a.ui.card.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${0.10 + 0.90 * reveal})`;
  }

  ctx.events.on('quality:change', () => {
    if (active && ctx.state.current === 'game') {
      active.ui.veil.style.opacity = ctx.quality.level === 'low' ? '0.55' : '0.26';
      light(active.origin, active.present.size.x, 0.18, TOTAL / 1000);
    }
  });

  function animate(a: NonNullable<typeof active>, opening: boolean) {
    let elapsed = 0;
    let returning: Promise<void> | undefined;
    // Release beginnt im Rücklauf dort, wo Focus im Hinlauf endete.
    return new Promise<void>(resolve => {
      const stop = ctx.onFrame(dt => {
        elapsed = Math.min(TOTAL, elapsed + dt * 1000);
        if (!opening && !returning && elapsed >= TOTAL - CAMERA) {
          returning = ctx.rig.release(Math.max(1, TOTAL - elapsed));
        }
        pose(a, opening ? elapsed : TOTAL - elapsed);
        if (elapsed === TOTAL) { stop(); void (returning ?? Promise.resolve()).then(resolve); }
      });
    });
  }

  return {
    async open(present: PresentHandle, def: GameDef, api: GameApi) {
      if (ctx.state.current !== 'room') return;
      ctx.state.go('opening');
      const restoreFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const origin = present.topCenter().clone();
      const ui = createPanel(def, api.close);
      const game = def.mount(ui.host, api);
      const resize = new ResizeObserver(entries => {
        const { width, height } = entries[0].contentRect;
        game.resize?.(width, height);
      });
      resize.observe(ui.host);
      const a = active = { present, game, ui, resize, origin, restoreFocus, lidX: present.lid.rotation.x,
        bowZ: present.bow.rotation.z, bowScale: present.bow.scale.clone() };
      present.setGlow(0);
      pose(a, 0);
      const focus = ctx.rig.focus({ position: origin.clone().add(new Vector3(0.07, 0.49, 0.83)), target: origin }, CAMERA);
      await Promise.all([focus, animate(a, true)]);
      ui.card.classList.remove('r2-in-flight');
      ui.card.style.transform = '';
      ui.card.inert = false;
      ui.button.focus({ preventScroll: true });
      ctx.state.go('game');
      ctx.events.emit('present:opened', { id: present.id });
    },
    async close() {
      if (ctx.state.current !== 'game' || !active) return;
      const a = active;
      ctx.state.go('closing');
      ctx.events.emit('present:close', { id: a.present.id });
      a.ui.card.inert = true;
      a.ui.card.classList.add('r2-in-flight');
      await animate(a, false);
      a.resize.disconnect();
      a.game.destroy();
      a.ui.wrap.remove();
      active = undefined;
      a.restoreFocus?.focus({ preventScroll: true });
      ctx.state.go('room');
      ctx.events.emit('present:closed', { id: a.present.id });
    },
  };
}
