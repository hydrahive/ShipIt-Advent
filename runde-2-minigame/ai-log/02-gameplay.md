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

### 007 · 2026-12-07 12:55 CET · Spielbares Nikolaus-Memory
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/011-gameplay-memory.md
- **Ergebnis:** 4×4-Deck mit eigenen Inline-SVGs, Kartenflip, Zählern und Spiel-Neustart. CC0-Websuche (Grab3D, Kenney, Quaternius, Poly Pizza) ohne passendes einheitliches Kartenset; keine externen Assets verwendet.
- **Belege:** src/games/memory/{index.ts,memory.css,motifs.ts}; Browserbelege folgen.

### 008 · 2026-12-07 12:56 CET · Memory-Tests für Touch und GPU
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/011-gameplay-memory.md
- **Ergebnis:** Tests für echte Paare und Fehlversuche, Zugzählung, Debug und echten Sieg, Neustart, gespeicherten Bestwert und Panelgrenzen. GPU-Modus unterstützt offene und gelöste Bilder.
- **Belege:** tests/memory.mjs; Laufbelege folgen.

### 009 · 2026-12-07 13:02 CET · Memory im Worktree abgenommen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API; openai/gpt-5 (Einzelbewertung von GPU-Bildern)
- **Prompt/Auftrag:** prompts/011-gameplay-memory.md
- **Ergebnis:** Build, Memory, E2E, Puzzle und Kaltstart grün. Touch 390×844 inkl. echtem Päckchen-Tap, Fehlpaar, 8-Züge-Sieg und Stern nach Neuladen. Kein Scrollen bei 360×640 oder 1280×720. RTX 5060 Ti/Vulkan, Kachel-Maxima Desktop 26,1/255 (Grenze 31,6), Handy 1,4/255 (Grenze 20). Bildprüfung: Rücken mit deutlich erkennbarem N, Muster leicht unruhig; Lösungsmotive und Nochmal sichtbar, kein Clipping. Handy-Lösung Gesamt/Feld je 9/10; Desktop-Lösung Motive 9/10 im Gesamtbild, 10/10 im Feld.
- **Belege:** Workspace: _work/qa/r2-memory/{build.log,tests.log,touch-final.log,desktop-offen.png,desktop-loesung.png,handy-offen.png,handy-loesung.png}
