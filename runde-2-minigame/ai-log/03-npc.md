# KI-Log: NPC/Narrative (Runde 2)

Format und Regeln: `ai-log/README.md`. Noch keine Einträge.

### 001 · 2026-12-07 12:55 CET · Prozedurales Nikolaus-Gespann
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/009-npc-schlitten.md (inkl. M2)
- **Ergebnis:** CC0-Kataloge recherchiert (Grab3D, Kenney, Quaternius, Poly Pizza); ohne Import oder Download aus eigener Three.js-Geometrie: Nikolaus, Sack, goldene Kufen und zwei animierbare Rentiere. Farb- und Lichtabstufung in Vertex-Farben; je beweglichem Teil ein Batch.
- **Belege:** src/life/sleigh-model.ts; kein externes Asset.

### 002 · 2026-12-07 12:56 CET · Fensterinteraktion und Flugbahn
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/009-npc-schlitten.md (inkl. M2)
- **Ergebnis:** Zeitgesteuerter 7-s-Flug, Fenster-Raycast mit Hover und Touch-Puls, sofortiger Start und Winkbewegung beim Tap, Glitzerschweif.
- **Belege:** src/life/sleigh.ts; GPU- und Logikbelege folgen.
