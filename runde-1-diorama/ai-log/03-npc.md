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

### 003 · 2026-12-01 02:02 CET · Frostberts Karottennase
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 020: Kinder, Schneemann und spielbare Karottenquest
- **Ergebnis:** Mina und Fiete patrouillieren bei Frostbert. Die Karotte liegt am dorfnahen Teichufer; Frostbert bekommt die Nase bei der Abgabe. Welt-Nasensteuerung ist optional, lokale Karotte als Fallback.
- **Belege:** npm run typecheck grün; src/npc/{index,errands,props,dialogs}.ts

### 004 · 2026-12-01 02:03 CET · Zimtstern aus der Bäckerei
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 020: Bäckerin und Zimt in der Werkstatt
- **Ergebnis:** Erstes Gespräch drinnen liefert Plätzchen und Zimtauftrag. Die Außenversion bleibt als Begrüßung und für den unveränderten E2E-Pfad. Zwei Besorgungen teilen einen Trage-Slot; die Geschenk-Quest bleibt davon unabhängig.
- **Belege:** npm run typecheck grün; src/npc/{index,errands,props,dialogs}.ts

### 005 · 2026-12-01 02:04 CET · Chor, Streicheln und Schneeball-Reaktionen
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 020: Chor und zwei Stallrentiere; Schneeball-Event
- **Ergebnis:** Chor nutzt den vorhandenen Musikpfad per location:change; Herzen sind ein interact-Signal. Treffer lösen Flucht/Lachen oder Frostberts Kommentar aus; ein gezielter Debug-Hook sendet das echte Event.
- **Belege:** npm run typecheck und npm run build grün; src/npc/{index,behavior,dialogs}.ts; src/core/app.ts
