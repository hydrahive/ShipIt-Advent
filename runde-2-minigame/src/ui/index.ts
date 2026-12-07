import type { Ctx } from '../core/types';
import { mountCards } from './cards';
import './cards.css';

export function mountUi(ctx: Ctx): void {
  const room = ctx.canvas.parentElement;
  if (!room) return;
  const params = new URLSearchParams(location.search);
  mountCards(ctx, room, params);
}
