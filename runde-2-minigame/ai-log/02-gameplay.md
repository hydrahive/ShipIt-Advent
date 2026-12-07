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

### 006 · 2026-12-07 12:04 CET · Abnahme im Worktree
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API; openai/gpt-5 (Einzelbewertung)
- **Prompt/Auftrag:** prompts/005-gameplay-puzzle.md
- **Ergebnis:** Build und Logic-Tests grün (208 ms e2e, 0 Konsolenfehler; 200/200 lösbar). RTX 5060 Ti/Vulkan, 360×640 und 1280×720. GPU-Sichtung: Desktop offen 8/10 (Lücke könnte deutlicher sein), Desktop Lösung 9/10 (Winken klar), Handy offen 10/10 (vollständig und lesbar), Handy Lösung 10/10 (Figur und Zugrekord klar). Echte WebP-Motive samt Manifest stehen aus.
- **Belege:** _work/qa/r2-gameplay-puzzle/{build.log,final.log,desktop-offen.png,desktop-loesung.png,handy-offen.png,handy-loesung.png}

### 007 · 2026-12-07 13:11 CET · Fangspiel: Nikolaus auf dem Dach und Abnahme
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt); openai/gpt-5 (Einzelbewertung)
- **Prompt/Auftrag:** prompts/015-gameplay-fangen.md (main 32db3c3)
- **Ergebnis:** Canvas-Illustration und Spielphysik ohne Fremd-Assets; CC0-Recherche ergab keinen passenden 2D-Treffer. Echter Finger-Drag: Sack 220→374, 1 Geschenk, 3 Leben; Maus 88→352, Debug-Ende: Bestwert 6 nach Neuladen, 1 Fortschrittseintrag, Nochmal und Cleanup, 0 Konsolenfehler. Bei 360×640 und 1280×720 kein Überlauf. RTX 5060 Ti/Vulkan, zwei Einzelbewertungen 10/10: Nikolaus, fallendes Päckchen und Sack klar zu sehen, nichts abgeschnitten. Kaltstart/Rückkehr: Kachel-Maxima Desktop 25,8/31,1, Handy 1,6/20. Build, E2E und Puzzle grün.
- **Belege:** src/games/catch/{index.ts,art.ts,style.css}; tests/fangen.mjs; _work/qa/r2-gameplay-fangen/{logic.log,abnahme.log,desktop-fangen.png,handy-fangen.png,kaltstart.log}
