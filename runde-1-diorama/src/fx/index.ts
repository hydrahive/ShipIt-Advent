import type { Ctx, System } from '../core/types';
import { createSnow } from './snow';
import { createPost } from './post';

export function createFx(ctx: Ctx): System & { render(dt: number): void } {
  const snow = createSnow(ctx), post = createPost(ctx);
  return { update: snow.update, render: post.render, dispose() { snow.dispose(); post.dispose(); } };
}
