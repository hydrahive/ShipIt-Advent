import { Vector3 } from 'three';
import type { Ctx } from '../core/types';
import { createMoteBatch } from './motes';

export function createAmbientFx(ctx: Ctx, deskAnchors: Record<string, Vector3>, anchors: Record<string, Vector3>) {
  const { deskRoot, villageRoot, interiorsRoot, state, events, player, layout } = ctx;
  const steam = createMoteBatch(ctx, deskRoot, 'fx-cocoa-steam', 28);
  const scent = createMoteBatch(ctx, interiorsRoot, 'fx-bakery-scent', 36);
  const sparks = createMoteBatch(ctx, villageRoot, 'fx-sleigh-sparks', 192, true);
  const bursts = createMoteBatch(ctx, villageRoot, 'fx-interaction-particles', 160);
  const all = [steam, scent, sparks, bursts];
  const pos = new Vector3(), last = new Vector3();
  const cocoa = deskAnchors.cocoa ?? new Vector3(.283, .875, .154);
  const oven = anchors['oven:bakery'] ?? new Vector3(layout.INTERIORS.bakery.x, layout.INTERIOR_Y, layout.INTERIORS.bakery.z - 3);
  let bakery = false, cupClock = 0, ovenClock = 0, trailClock = 0, flightAge = 0;
  const rand = (span: number) => (Math.random() - .5) * span;
  const off = [
    events.on('location:change', ({ location }) => { bakery = location === 'bakery'; if (!bakery) scent.clear(); }),
    events.on('state:change', ({ to, from }) => {
      if (to === 'desk') all.forEach(batch => batch.clear());
      if (to === 'sleigh' && from !== 'pause') { last.copy(player.position); flightAge = trailClock = 0; }
    }),
    events.on('interact', ({ id }) => {
      if (id !== 'pet:reindeer') return;
      const source = ctx.interact.nearest()?.position;
      pos.copy(anchors[id] ?? (typeof source === 'function' ? source() : source) ?? player.position).y += 1.6;
      for (let i = 0; i < 13; i++) bursts.spawn(pos, rand(2.0), 1 + Math.random() * 1.6, rand(1.6), 1.45 + rand(.6), .29 + Math.random() * .22, .95, 2);
    }),
    events.on('snowball:hit', ({ position }) => {
      if (!ctx.features.snowballs || !villageRoot.visible) return;
      pos.copy(position); villageRoot.worldToLocal(pos);
      for (let i = 0; i < 32; i++) bursts.spawn(pos, rand(7), 1.2 + Math.random() * 4, rand(7), .65 + Math.random() * .35, .15, .95, 0, 8);
    }),
  ];
  return {
    update(dt: number) {
      if (state.current === 'pause') return;
      if (state.current === 'desk' && (cupClock += dt) >= .16) {
        cupClock -= .16;
        pos.set(cocoa.x + rand(.026), cocoa.y + .012, cocoa.z + rand(.023));
        steam.spawn(pos, .013 + rand(.018), .045 + rand(.02), rand(.014), 2, .029, .28, 0);
      }
      if (bakery && state.current === 'interior' && (ovenClock += dt) >= .12) {
        ovenClock -= .12;
        pos.set(oven.x + rand(1.15), oven.y + 1.15, oven.z + rand(.55));
        scent.spawn(pos, rand(.55), .66 + rand(.27), .45 + rand(.38), 2.4, .26, .47, 3);
      }
      if (state.current === 'sleigh') {
        flightAge += dt; trailClock += dt;
        const speed = player.position.distanceTo(last) / Math.max(dt, .001);
        last.copy(player.position);
        if (trailClock >= .04 && flightAge > .1 && (speed > .7 || player.position.y > 1.2)) {
          trailClock %= .04;
          const count = { low: 2, medium: 4, high: 6 }[ctx.quality.level];
          const sleigh = villageRoot.getObjectByName('sleigh');
          for (let i = 0; i < count; i++) {
            // Live-Anker als Objektknoten; wenn World nur hinter den Kulissen Vector3 liefert,
            // emittieren zwei vordere Quellen im Blickfeld sowie zwei hinter den Kufen.
            const anchor = sleigh?.getObjectByName(`trail:${i % 4}`);
            if (anchor) villageRoot.worldToLocal(anchor.getWorldPosition(pos));
            else {
              const side = (i % 2 ? 1 : -1) * (1.15 + rand(.50));
              const ahead = i % 4 < 2 ? 4.15 : -1.9;
              pos.set(player.position.x + side * Math.cos(player.yaw) - ahead * Math.sin(player.yaw),
                player.position.y + (ahead > 0 ? 1.15 : .45) + rand(.45),
                player.position.z - side * Math.sin(player.yaw) - ahead * Math.cos(player.yaw));
            }
            sparks.spawn(pos, rand(2), rand(.9), rand(2), .75 + Math.random() * .4, .31 + Math.random() * .20, .92, 1, .7);
          }
        }
      }
      all.forEach(batch => batch.update(dt));
    },
    dispose() { off.forEach(fn => fn()); all.forEach(batch => batch.dispose()); },
  };
}
