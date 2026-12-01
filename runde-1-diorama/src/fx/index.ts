import type { Ctx, System } from '../core/types';
import { createSnow } from './snow';

export function createFx(ctx: Ctx): System {
  return createSnow(ctx);
}
