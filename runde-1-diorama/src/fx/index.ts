import type { WindowPool } from '../world/houses';
import type { Ctx, System } from '../core/types';
import { createSnow } from './snow';
import { createAmbientFx } from './ambient';
// Fußspuren: zuständig ist gameplay/footprints.ts (Lead-Merge #028, Doppelung entfernt). fx/footprints.ts bleibt als Referenz ungenutzt.
import { createFinale } from './finale';
import { createLanternGlow } from './lanternGlow';
import { Color, InstancedMesh, Points, Vector3 } from 'three';
import { createPost } from './post';

export function createFx(ctx: Ctx, deskAnchors: Record<string, Vector3>, anchors: Record<string, Vector3>): System & { render(dt: number): void; info(): unknown; addGlow?: ReturnType<typeof createLanternGlow>['addGlow'] } {
  const snow = createSnow(ctx), post = createPost(ctx);
  const ambient = createAmbientFx(ctx, deskAnchors, anchors);
  const finale = createFinale(ctx, anchors);
  const glow = ctx.features.dorfLook ? createLanternGlow(ctx) : undefined;
  if (glow) for (const [id, at] of Object.entries(anchors)) {
    if (id.startsWith('lantern:')) glow.addGlow(at.clone().add(new Vector3(0, 2.71, 0)), new Color(0xffbd72).multiplyScalar(1.38), 4.65);
  }
  if (glow) {
    const point = new Vector3(), outwardWorld = new Vector3();
    ctx.villageRoot.updateWorldMatrix(true, true);
    ctx.villageRoot.traverse(object => {
      const windows = object.userData.windowPools as WindowPool[] | undefined;
      if (!windows) return;
      for (const { position, tint, radius, outward } of windows) {
        object.localToWorld(point.copy(position));
        ctx.villageRoot.worldToLocal(point);
        object.localToWorld(outwardWorld.copy(position).add(outward));
        ctx.villageRoot.worldToLocal(outwardWorld);
        glow.addGlow(point, tint.clone().multiplyScalar(1.48), radius * 1.24, 'window', outwardWorld.sub(point));
      }
    });
  }
  return {
    addGlow: glow?.addGlow,
    update(dt, t) { snow.update(t); ambient.update(dt); finale.update(dt); glow?.update(); post.update(dt, t); },
    render: post.render,
    info() {
      const count = (name: string) => {
        const object = ctx.scene.getObjectByName(`fx-${name}`);
        if (!object?.visible) return 0;
        return object instanceof Points ? object.geometry.drawRange.count : object instanceof InstancedMesh ? object.count : 0;
      };
      return { post: post.info(), swirl: snow.info().awake, liquidSnow: snow.info(), steam: count('cocoa-steam'), scent: count('bakery-scent'),
        sparks: count('sleigh-sparks'), trailSources: ambient.trailSources(), footprints: (ctx.scene.getObjectByName('footprints') as InstancedMesh | undefined)?.count ?? 0, fireworks: count('fireworks'),
        finale: ctx.scene.getObjectByName('fx-finale')?.visible ?? false,
        deskTilt: ctx.villageRoot.parent?.rotation.z ?? 0 };
    },
    dispose() { snow.dispose(); post.dispose(); ambient.dispose(); finale.dispose(); glow?.dispose(); },
  };
}
