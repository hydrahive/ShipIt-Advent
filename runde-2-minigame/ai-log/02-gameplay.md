# KI-Log: Gameplay (Runde 2)

Format und Regeln: `ai-log/README.md`. Noch keine Einträge.

### 001 · 2026-12-07 11:51 CET · Spielkern und Bestwerte
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/005-gameplay-puzzle.md
- **Ergebnis:** Legal gemischtes Brett mit Paritätsprüfung, getrennte Rekorde für Züge/Zeit/Punkte.
- **Belege:** src/games/puzzle/board.ts; src/games/common/progress.ts

### 002 · 2026-12-07 11:54 CET · Spielpanel und Nikolaus-Jubel
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/005-gameplay-puzzle.md
- **Ergebnis:** DOM/CSS-Panel, Tap/Wisch, Timer, Bestwerte, Vorschau, Rotation, Canvas-Fallback, winkender Nikolaus. CC0-Suche (Grab3D, Kenney, Quaternius, Poly Pizza) ohne passenden 2D-Treffer; keine Fremd-Assets.
- **Belege:** src/games/puzzle/{index.ts,pictures.ts,celebration.ts,puzzle.css}

### 003 · 2026-12-07 11:56 CET · Puzzle-QA im Browser
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/005-gameplay-puzzle.md
- **Ergebnis:** Test für 200 Mischungen, Touch-Züge/Wisch, Layout, Bildrotation, Rekorde und optional echte GPU-Belege.
- **Belege:** tests/puzzle.mjs

### 004 · 2026-12-07 11:59 CET · Touch-Knöpfe nach Wisch
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/005-gameplay-puzzle.md
- **Ergebnis:** Chromium unterdrückte nach dem Wisch einen synthetischen Klick. Vorschau/Nochmal nutzen für Touch jetzt direkt pointerup ohne Doppelauslösung.
- **Belege:** src/games/puzzle/index.ts; tests/puzzle.mjs

### 005 · 2026-12-07 12:02 CET · Lesbarkeit und Eingaberobustheit
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/005-gameplay-puzzle.md
- **Ergebnis:** Nach GPU-Sichtung: „Rekord: … Züge“ statt enger Abkürzung, kürzere Anleitung; Doppelklick-Schutz auch bei klassischen Touch-MouseEvents; Unicode-Namen im Bildmanifest erlaubt.
- **Belege:** src/games/puzzle/{index.ts,puzzle.css,pictures.ts}
