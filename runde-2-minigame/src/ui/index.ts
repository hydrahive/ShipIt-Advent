import type { Ctx } from '../core/types';
import { mountCards } from './cards';
import { mountQualityControl } from './quality-control';
import './cards.css';

export function mountUi(ctx: Ctx): void {
  const room = ctx.canvas.parentElement;
  if (!room) return;
  const params = new URLSearchParams(location.search);
  mountQualityControl(ctx, room, params);
  mountCards(ctx, room, params);
}
