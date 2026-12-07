// Leben im Raum (Besitz: r2/npc). createLife(ctx, world) startet die Teile; jede Datei registriert ihre Klickziele selbst
// (ctx.picker, priority 0), emittiert 'room:tap' (IDs: docs/ARCHITEKTUR.md „Raum-IDs“) und läuft per ctx.onFrame.
// Kerzen/Kugeln: world/tree-*.ts (Realismus) · Kamin/Stiefel: world/fireplace.ts, world/window.ts (World).
import type { Ctx, World } from '../core/types';
import { createCat } from './cat';
import { createSleigh } from './sleigh';

export function createLife(ctx: Ctx, world: World): void {
  createSleigh(ctx, world);
  createCat(ctx, world);
}
