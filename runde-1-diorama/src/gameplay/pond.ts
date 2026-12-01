import type { Ctx } from '../core/types';

export function onIce(ctx: Ctx, x: number, z: number) {
  const { x: px, z: pz, radius } = ctx.layout.POND;
  return ctx.features.pond && (x - px) ** 2 + (z - pz) ** 2 < radius ** 2;
}
