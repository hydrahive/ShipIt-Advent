import type { Ctx, QuestView } from '../core/types';

/** Ein HUD-Schreiber für Geschenk- und Nebenquests; Fortschritt kommt über den Eventbus. */
export function bindQuestList(ctx: Ctx, titles: Record<string, string>) {
  const views = new Map<string, QuestView>();
  ctx.events.on('quest:update', ({ questId, progress, goal, done }) => {
    const title = titles[questId];
    if (!title) return;
    views.set(questId, { id: questId, title, progress: `${progress}/${goal}`, done });
    ctx.hud.setQuests([...views.values()]);
  });
  ctx.events.on('state:change', ({ to }) => {
    if (to !== 'desk') return;
    views.clear();
    ctx.hud.setQuests([]);
  });
}
