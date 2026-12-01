import type { Ctx, System } from '../core/types';
import { createSnow } from './snow';
import { createAmbientFx } from './ambient';
import { createFootprints } from './footprints';
import { createFinale } from './finale';
import type { Vector3 } from 'three';
import { createPost } from './post';

export function createFx(ctx: Ctx, deskAnchors: Record<string, Vector3>, anchors: Record<string, Vector3>): System & { render(dt: number): void } {
  const snow = createSnow(ctx), post = createPost(ctx);
  const ambient = createAmbientFx(ctx, deskAnchors, anchors), footprints = createFootprints(ctx);
  const finale = createFinale(ctx, anchors);
  return { update(dt) { snow.update(dt); ambient.update(dt); footprints.update(); finale.update(dt); }, render: post.render, dispose() { snow.dispose(); post.dispose(); ambient.dispose(); footprints.dispose(); finale.dispose(); } };
}
