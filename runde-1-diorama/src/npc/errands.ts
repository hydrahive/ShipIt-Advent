import type { Object3D, Vector3 } from 'three';
import type { Ctx } from '../core/types';

export function createErrand(ctx: Ctx, anchors: Record<string, Vector3>, options: {
  id: string; key: string; spot: Vector3; item: Object3D; available: () => boolean;
  pickup: string; pickupToast: string; doneToast: string; handsFull: string;
}) {
  const { id, key, spot, item } = options;
  const { state, interact, hud, audio, events } = ctx;
  const data = state.data;
  let phase: 'offer' | 'waiting' | 'returning' | 'done' = 'offer';
  if (ctx.features.npcs && ctx.features.extraNpcs) anchors[key] = spot;
  function sync() {
    item.visible = phase === 'waiting';
    if (phase === 'offer') { delete data.flags[id]; return; }
    const progress = phase === 'done' ? 2 : phase === 'returning' ? 1 : 0;
    data.flags[id] = phase;
    events.emit('quest:update', { questId: id, goal: 2, progress, done: phase === 'done' });
  }
  item.position.copy(spot);
  item.visible = false;
  interact.register({ id: key, position: spot, radius: 2, label: options.pickup,
    enabled: () => phase === 'waiting' && options.available(), onInteract() {
      if (data.carrying) { hud.toast(options.handsFull); return; }
      data.carrying = id; phase = 'returning'; sync();
      hud.toast(options.pickupToast); audio.sfx('chime', { at: spot });
    } });
  events.on('state:change', ({ to }) => {
    if (to !== 'desk') return;
    if (data.carrying === id) data.carrying = null;
    phase = 'offer'; sync();
  });
  return {
    get phase() { return phase; },
    start() { if (phase === 'offer') { phase = 'waiting'; sync(); } },
    deliver(at: Vector3) {
      if (phase !== 'returning' || data.carrying !== id) return false;
      data.carrying = null; phase = 'done'; sync();
      hud.toast(options.doneToast); audio.sfx('present', { at });
      return true;
    },
  };
}
