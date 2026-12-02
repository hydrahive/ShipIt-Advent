import { MathUtils, Raycaster, Vector2, Vector3 } from 'three';
import type { CabinApi, CabinTarget, Ctx } from '../core/types';
import type { createCabinCamera } from './cabin-camera';

type Target = CabinTarget | 'wish';
type Hint = (message: string | null, point?: Vector2) => void;
export function createCabinInteraction(ctx: Ctx, cabin: CabinApi, seat: ReturnType<typeof createCabinCamera>, actions: {
  start(): void; shake(): void; unlockAudio(): void; wish(): void; hint: Hint;
}) {
  const { camera, state, renderer, audio, events } = ctx;
  const canvas = renderer.domElement;
  const ray = new Raycaster(), ndc = new Vector2(), pointer = new Vector2();
  const glint = new Vector2(), view = new Vector3(), position = new Vector3();
  const rest = new Vector3(), outside = new Vector3(), approach = new Vector3(), outward = new Vector3();
  let hover: Vector2 | null = null, target: Target | null = null, hasShaken = false;
  let lamp = true, candle = true, fire = cabin.controls.fireLevel() > .5;
  let lean = false, progress = 0;
  const wish = cabin.root.getObjectByName('desk-wish-letter');
  const interactables = wish ? [...cabin.interactables, wish] : cabin.interactables;
  const labels = () => ({ wish: 'Wunschzettel lesen', fire: fire ? 'Kamin löschen' : 'Kamin anzünden', window: 'Aus dem Fenster schauen',
    candle: candle ? 'Kerze auspusten' : 'Kerze anzünden', lamp: lamp ? 'Lampe ausschalten' : 'Lampe einschalten',
    cocoa: cabin.controls.marshmallow?.status().sinking ? 'Marshmallow sinkt …'
      : cabin.controls.marshmallow?.status().floating ? 'Marshmallow anstupsen' : 'Alle Marshmallows versunken · erneut auftauchen lassen',
    globe: hasShaken ? 'Erneut klicken: Hineinfliegen' : 'Klicken: Kugel schütteln · erneut klicken: Hineinfliegen' });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') hover = pointer.set(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointerleave', () => { hover = null; });
  function pick(point: Vector2 | null) {
    const rect = canvas.getBoundingClientRect();
    if (point) ndc.set((point.x - rect.left) / rect.width * 2 - 1, 1 - (point.y - rect.top) / rect.height * 2);
    else ndc.set(0, 0);
    if (Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1) return null;
    camera.updateMatrixWorld();
    for (const object of interactables) object.updateWorldMatrix(true, true);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(interactables, true);
    for (const { object } of hits) {
      for (let node: typeof object | null = object; node; node = node.parent) {
        if (node === wish) return 'wish';
        const id = node.userData.interact as CabinTarget;
        if (Object.hasOwn(anchorKeys, id)) return id;
      }
    }
    return null;
  }
  const tap = new Vector2();
  seat.onTap((x, y) => {
    if (lean || progress > 0) { lean = false; return; }
    const id = pick(tap.set(x, y));
    if (!id) return;
    actions.unlockAudio();
    if (id === 'wish') actions.wish();
    if (id === 'window') lean = true;
    if (id === 'fire') {
      fire = !fire; cabin.controls.setFire(fire);
      if (fire) audio.sfx('fire');
      audio.ambience(fire ? 'fire' : 'none', fire ? .55 : 0);
    }
    if (id === 'lamp') { lamp = !lamp; cabin.controls.setLamp(lamp); audio.sfx('click'); }
    if (id === 'candle') { candle = !candle; cabin.controls.setCandle(candle); audio.sfx(candle ? 'fire' : 'whoosh'); }
    if (id === 'cocoa' && cabin.controls.marshmallow?.tap()) audio.sfx('pop', { volume: .21, pitch: 1.12 });
    if (id === 'globe') {
      if (hasShaken || !ctx.features.shake) actions.start();
      else actions.shake();
    }
  });
  addEventListener('keydown', e => {
    if (e.code === 'Escape' && state.current === 'desk' && (lean || progress > 0)) { lean = false; e.preventDefault(); }
  });
  events.on('shake', () => { if (state.current === 'desk') hasShaken = true; });
  events.on('state:change', ({ to }) => {
    lean = false; progress = 0; hasShaken = false; hover = null; target = null; actions.hint(null);
    if (to === 'desk' && fire) audio.ambience('fire', .55);
  });
  const anchorKeys = { fire: 'fireplace', window: 'window', candle: 'candle', lamp: 'lamp', globe: 'globe', cocoa: 'cocoa' } as const;
  return {
    aim(id: Target) {
      if (id === 'wish') {
        if (state.current === 'desk' && wish) seat.aimAt(wish.getWorldPosition(position));
        return;
      }
      if (state.current !== 'desk' || !Object.hasOwn(anchorKeys, id)) return;
      const anchor = cabin.anchors[anchorKeys[id]];
      if (anchor) seat.aimAt(cabin.root.localToWorld(anchor.clone()));
    },
    snapshot: () => ({ marshmallow: cabin.controls.marshmallow?.status(), yaw: seat.yaw, target, lean, progress, fire, fireLevel: cabin.controls.fireLevel(), lamp, candle, hasShaken,
      anchors: Object.fromEntries(Object.entries(anchorKeys).flatMap(([id, key]) => {
        const anchor = cabin.anchors[key];
        return anchor ? [[id, cabin.root.localToWorld(anchor.clone()).toArray()]] : [];
      })) }),
    update(dt: number) {
      if (state.current !== 'desk') return;
      progress = MathUtils.clamp(progress + (lean ? 1 : -1) * dt / 1.2, 0, 1);
      if (lean || progress > 0) {
        const k = MathUtils.smoothstep(progress, 0, 1);
        seat.pose(rest, outside);
        cabin.root.localToWorld(outside.copy(cabin.anchors.window));
        outward.subVectors(outside, rest).setY(0).normalize();
        approach.copy(outside).addScaledVector(outward, -.29 * ctx.layout.DESK_SCALE);
        approach.y -= .065 * ctx.layout.DESK_SCALE;
        camera.getWorldDirection(view).multiplyScalar(ctx.layout.DESK_SCALE).add(camera.position);
        // Durch die Fenstermitte nach draußen statt entlang der schrägen
        // Anflugachse; die Sitzkamera übernimmt wieder beim Zurücklehnen.
        outside.addScaledVector(outward.set(0, .13, -1).transformDirection(cabin.root.matrixWorld), ctx.layout.DESK_SCALE);
        camera.position.lerp(approach, k); camera.lookAt(view.lerp(outside, k));
        actions.hint('Klicken oder Esc: Zurück zum Schreibtisch'); target = null; return;
      }
      target = seat.dragging ? null : pick(hover);
      if (!target) { actions.hint(null); return; }
      if (target === 'wish') wish!.getWorldPosition(position);
      else {
        const anchor = cabin.anchors[anchorKeys[target]];
        if (!anchor) return;
        cabin.root.localToWorld(position.copy(anchor));
      }
      position.project(camera);
      glint.set(position.x, position.y); actions.hint(labels()[target], glint);
    },
  };
}
