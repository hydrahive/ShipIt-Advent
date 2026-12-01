# KI-Log: NPC/Narrative

Format und Regeln: `ai-log/README.md`.

### 001 · 2026-12-01 02:01 CET · Auftrag und Arbeitsstand
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/020-npc-dialoge-quests.md; Kernauftrag mit aktualisierter Basis
- **Ergebnis:** Worktree auf 3e71a45 statt der älteren Briefing-Basis 45f5519; vorhandene lokale Abhängigkeiten verlinkt, nichts installiert.
- **Belege:** r1/npc/figuren; bestehendes Chromium und node_modules

### 002 · 2026-12-01 02:01 CET · Dialoge und Geschenk-Quest entkoppelt
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 020: cast aus presents.ts verschieben
- **Ergebnis:** Dialoge, Blickkontakt und Wegpunkt-Verhalten liegen in src/npc. Elf startet die Quest per dialog:open; quest:update speist die gemeinsame Liste. Geschenke benötigen keinen Gegenstands-Slot.
- **Belege:** npm run typecheck grün; src/npc/index.ts, behavior.ts, dialogs.ts, quest-list.ts; src/gameplay/presents.ts
