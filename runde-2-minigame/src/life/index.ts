// Leben im Raum (Besitz: r2/npc). createLife(ctx, world) startet die Teile; jede Datei registriert ihre Klickziele selbst
// (ctx.picker, priority 0), emittiert 'room:tap' (IDs: docs/ARCHITEKTUR.md „Raum-IDs“) und läuft per ctx.onFrame.
// Kerzen/Kugeln: world/tree-*.ts (Realismus) · Kamin/Stiefel: world/fireplace.ts, world/window.ts (World).
// Polishing (Lead-Stubs): music-box + fairy-lights (NPC, 022), breath (Realismus, 023).
import type { Ctx, World } from '../core/types';
import { createBreath } from './breath';
import { createCat } from './cat';
import { createFairyLights } from './fairy-lights';
import { createMusicBox } from './music-box';
import { createSleigh } from './sleigh';

export function createLife(ctx: Ctx, world: World): void {
  createSleigh(ctx, world);
  createCat(ctx, world);
  createMusicBox(ctx, world);
  createFairyLights(ctx, world);
  createBreath(ctx, world);
}
