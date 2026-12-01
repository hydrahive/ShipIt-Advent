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

### 006 · 2026-12-01 02:07 CET · Browserprüfung und Testkorrektur
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright
- **Prompt/Auftrag:** 020: jeden NPC, beide Besorgungen, Treffer und E2E prüfen
- **Ergebnis:** Der erste Probelauf las beim zweiten E noch die alte Chor-Sprechblase. Der Test wartet jetzt auf den neuen Text statt nur auf Sichtbarkeit; erneuter Lauf grün.
- **Belege:** node tests/npc.mjs: NPC OK, 0 Konsolen-, Seiten- und HTTP-Fehler; _work/npc/{npc.log,01-karottennase.png,02-zimt.png,03-chor.png,04-rentiere.png,05-schneeball.png}

### 007 · 2026-12-01 02:07 CET · Abschluss W5 und H1
- **Agent/Rolle:** schneekugel-npc / NPC-Narrative
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright
- **Prompt/Auftrag:** 020: W5/H1 nachweisen und Branch ohne Merge/Push übergeben
- **Ergebnis:** W5: 10 verschiedene Figuren mit deutschsprachigen Sprechblasen. H1: vier betretene Häuser samt Inneninteraktion, beide Nebenquests 2/2, Chor und beide Stallrentiere geprüft. Unverändertes E2E komplett grün; World-Figuren und FX-Herzen bleiben getrennte Integrationen.
- **Belege:** 8c0d891, b4a054a, 5c93c08, 3cc2c95 sowie der Testcommit mit diesem Eintrag; _work/npc/{npc.log,e2e.log}; npm run typecheck && npm run build

### 008 · 2026-12-01 19:13 CET · fix(r1): Flammenzungen und Glut im Kamin trennen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Hütte R3: Flammen und Sitzsicht
- **Ergebnis:** Drei fast deckende, gekreuzte Karten mit HDR-Weiß bis 12 verwischen im Bloom; der flache Glow liegt unter den Flammen, nicht als Deckel davor. Eine Karte zeichnet vier schmale, separat flackernde Flammenzungen. Kleine, getrennte Glutstücke liegen vor den Scheiten; der restliche Glow liegt tiefer und weiter hinten.
- **Belege:** Basis fire.ts:20–33,55; post.ts:20–26; _work/huette-feuer/debug-r3-kamin-ausschnitt.png (Ausschnitt aus Kritikbild); npm run typecheck

### 009 · 2026-12-01 19:13 CET · fix(r1): Sitzblick am Tisch vorbei zum Kamin führen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Hütte R3: Flammen und Sitzsicht
- **Ergebnis:** Die alte Sitzachse zum Glutbett schneidet die Tischplatte. Das Sitzauge wandert an die rechte Tischkante, der Sessel weiter nach rechts/hinten, die Strümpfe seitlich und höher. Blick, Rückflug und Raycast nutzen unverändert den gemeinsamen Sitz- bzw. Feueranker.
- **Belege:** desk.ts:126–135; cabin-camera.ts:13–20; cabin/room.ts:59–77; npm run typecheck und npm run build

### 010 · 2026-12-01 19:36 CET · fix(r1): Lampenklick vom neuen Sitzplatz freihalten
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Hütte R3: Flammen und Sitzsicht
- **Ergebnis:** Der gesperrte Cabin-Lauf fand einen echten Rückschritt: die Kugel fing den Lampenklick ab. Nur in der Hütte rückt die Lampe auf die dem Sitz zugewandte Seite; ihr Trefferanker kommt jetzt direkt aus den Requisiten. Der Offline-Strahltest bestätigt freie Lampen- und Feuerachsen. Die eine Bildsperre kam vor dem Werkzeug-Timeout nicht zustande; der eine Cabin-Lauf wurde nicht wiederholt.
- **Belege:** _work/huette-feuer/{cabin.log,sitzstrahlen.log,build.log,bilder.log}; npm run typecheck; npm run build
