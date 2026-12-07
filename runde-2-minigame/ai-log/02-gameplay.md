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
### 007 · 2026-12-07 12:55 CET · Kerzen-Melodie mit Baumkerzen-Synchronisierung
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/012-gameplay-simon.md
- **Ergebnis:** Vier CSS/SVG-Melodiekerzen, pro Folge ein neuer Ton, echtes Baumlicht, Bestwert und Neustart. Startknopf schützt vor verpasstem Vorspiel beim Übergang. CC0-Suche (Grab3D, Kenney, Quaternius, Poly Pizza) ohne passendes lizenziertes 2D-Motiv; inline SVG, keine Fremd-Assets.
- **Belege:** src/games/simon/{index.ts,simon.css}

### 008 · 2026-12-07 12:57 CET · Simon-Prüfsuite für Touch und Vulkan
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/012-gameplay-simon.md
- **Ergebnis:** Echte Taps durch den Picker, drei Folgen und Fehler, Flash-Spy mit echten Kerzenaufrufen, persistenter Bestwert, Neustart und Debug-Aufräumen; optional je ein Hardware-GPU-Bild auf Desktop und Handy.
- **Belege:** tests/simon.mjs

### 009 · 2026-12-07 13:03 CET · Kerzen auf C–E–G–C gestimmt und GPU-Impuls eingefangen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/012-gameplay-simon.md
- **Ergebnis:** Chime-Grundimpuls auf C6, E6, G6 und C7 gestimmt; GPU-Aufnahme wartet über MutationObserver auf den 450-ms-Impuls und nutzt sofort CDP.
- **Belege:** src/games/simon/index.ts; tests/simon.mjs

### 010 · 2026-12-07 13:06 CET · Simon im Worktree abgenommen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API; openai/gpt-5 (Einzelbewertung)
- **Prompt/Auftrag:** prompts/012-gameplay-simon.md
- **Ergebnis:** Typecheck und Build grün. SwiftShader Touch: Ergebnis und persistenter Bestwert 3, 10 synchrone 450-ms-Blitze an Baumkerzen 0–3, ein Sieg, Stern, Nochmal, kein Scrollen und keine Konsolenfehler. E2E 1521 ms und Puzzle 200/200 grün. GPU RTX 5060 Ti/Vulkan, Kachel-Maxima 26,1/31,6 und 1,2/20,0 (Messung/Grenze). Desktop-Einzelbewertung 9/10 und 9/10: „klar und übersichtlich, kaum Ablenkung“; Handy 9/10 und 10/10: „klar, gut lesbar“ und „vollständig, eindeutiger Fokus“. Die grüne Kerze ist je Bild eindeutig hervorgehoben.
- **Belege:** _work/qa/r2-gameplay-simon/{build.log,simon.log,e2e.log,puzzle.log,gpu.log,kaltstart.log,desktop-kerze-leuchtet.png,handy-kerze-leuchtet.png}
### 007 · 2026-12-07 13:11 CET · Fangspiel: Nikolaus auf dem Dach und Abnahme
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt); openai/gpt-5 (Einzelbewertung)
- **Prompt/Auftrag:** prompts/015-gameplay-fangen.md (main 32db3c3)
- **Ergebnis:** Canvas-Illustration und Spielphysik ohne Fremd-Assets; CC0-Recherche ergab keinen passenden 2D-Treffer. Echter Finger-Drag: Sack 220→374, 1 Geschenk, 3 Leben; Maus 88→352, Debug-Ende: Bestwert 6 nach Neuladen, 1 Fortschrittseintrag, Nochmal und Cleanup, 0 Konsolenfehler. Bei 360×640 und 1280×720 kein Überlauf. RTX 5060 Ti/Vulkan, zwei Einzelbewertungen 10/10: Nikolaus, fallendes Päckchen und Sack klar zu sehen, nichts abgeschnitten. Kaltstart/Rückkehr: Kachel-Maxima Desktop 25,8/31,1, Handy 1,6/20. Build, E2E und Puzzle grün.
- **Belege:** src/games/catch/{index.ts,art.ts,style.css}; tests/fangen.mjs; _work/qa/r2-gameplay-fangen/{logic.log,abnahme.log,desktop-fangen.png,handy-fangen.png,kaltstart.log}

### 015 · 2026-12-07 13:24 CET · Stiefelspiel: zehn Würfe und GPU-Abnahme
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt); openai/gpt-5 (Einzelbewertung)
- **Prompt/Auftrag:** prompts/017-gameplay-stiefel.md (main 567c346)
- **Ergebnis:** Inline-SVG ohne Fremd-Assets; CC0-Recherche ohne passenden 2D-Treffer. Echter Päckchen-Tap, 10 Würfe mit 8 Treffern und 2 Fehlwürfen; 8 sichtbar gestapelt. Stern nach Schließen und Neuladen sichtbar, Bestwert 8 bleibt nach Debug-Runde mit 7 erhalten. Maus und Leertaste geprüft, 0 Konsolenfehler und ohne Scrollen. Typecheck, Build, E2E, Puzzle und Memory bestanden. GPU RTX 5060 Ti/Vulkan, Spielbilder je 9/10 (Pendel/Stiefel/Anleitung klar, Anhänger klein), Ergebnisbilder je 10/10 (gefüllter Stiefel, Sterne und Ergebnis klar). Standard-Kaltstart traf den Schlittenflug, Vergleich ohne aktiven Flug bestanden: Kachel-Maxima Desktop 21,7/40,0, Handy 1,0/20,0 (Messung/Grenze).
- **Belege:** src/games/boots/{index.ts,art.ts,style.css}; tests/stiefel.mjs; _work/qa/r2-gameplay-stiefel/{stiefel.log,abnahme.log,desktop-stiefel.png,handy-stiefel.png,desktop-stiefel-voll.png,handy-stiefel-voll.png,kaltstart.log,kaltstart-ruhig.log}

### 016 · 2026-12-07 14:16 CET · Bildfolge und Nikolaus-Jubel im Schiebepuzzle
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/024-gameplay-polish.md
- **Ergebnis:** Vier vorhandene Bildmotive mit Titel, Zähler und Motivpunkten; nach dem Sieg Überblendung zum nächsten Raster. Eckteil, Lichtstreif, winkender Nikolaus und Ergebnis; reduzierte Bewegung berücksichtigt. Keine neuen Assets.
- **Belege:** src/games/puzzle/{index.ts,celebration.ts,puzzle.css}; GPU-Belege folgen.

### 017 · 2026-12-07 14:17 CET · Goldsterne über dem Deckel lesbarer machen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/024-gameplay-polish.md
- **Ergebnis:** Sternradius ×1,9, mehr Abstand zur Schleife, goldene Emission und dezentes Pendeln bei einem Mesh pro Stern. Kein neues Licht.
- **Belege:** src/world/presents.ts; GPU-Belege folgen.

### 018 · 2026-12-07 14:17 CET · Fangspiel-Hinweis und Memory-Zugeinheit korrigiert
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/024-gameplay-polish.md
- **Ergebnis:** Fangspiel: „weiche“; Memory: gemeinsames Format für Bestwert und Ergebnis, 1 Zug/N Züge. Übrige Hinweise und Ergebnistexte quergelesen.
- **Belege:** src/games/{catch,memory}/index.ts

### 019 · 2026-12-07 14:19 CET · Puzzle-Abnahme um echtes Päckchen und GPU-Folge erweitert
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/024-gameplay-polish.md
- **Ergebnis:** Echte Bilder, Bildzähler und Titel, Touch-Weg durchs Päckchen, Stern auch nach Reload und Fehlerprotokoll. GPU-Folge mit Zeitstempeln und drei Sternen aus localStorage.
- **Belege:** tests/puzzle.mjs

### 020 · 2026-12-07 14:28 CET · Sterne näher an die sichtbare Päckchenkante gerückt
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API; openai/gpt-5
- **Prompt/Auftrag:** prompts/024-gameplay-polish.md
- **Ergebnis:** Versuch 1: GPU, Bildmodell zählt Desktop 2/3 und Handy 3/3; in Ausschnitten je 3/3. Versuch 2 setzt die Sterne von der Baumseite zur vorderen Deckelkante, um Überlagerungen zu reduzieren. GPU-Suite protokolliert jetzt die projizierten Sternmittelpunkte.
- **Belege:** _work/qa/r2-gameplay-polish/versuch-1/; src/world/presents.ts; tests/puzzle.mjs

### 021 · 2026-12-07 14:37 CET · GPU-Abnahme für Puzzle und Goldsterne
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** OpenAI API; openai/gpt-5; Chromium/Vulkan RTX 5060 Ti
- **Prompt/Auftrag:** prompts/024-gameplay-polish.md
- **Ergebnis:** G1 geprüft: vier vorhandene generierte Motive rotieren, 200/200 lösbare Mischungen, echter 360×640-Touchpfad und Stern nach Reload, null Konsolenfehler. Build und E2E grün (1636 ms). GPU 390×844: Lösung bei ca. 7/807/2007 ms, Ergebnis bei 2472 ms; 360×640 und 1280×720 ohne Scrollen. GPT-5 bewertet die Niedlichkeit mit 9/10. Sternversuch 2: Desktop gesamt 3/3, Handy gesamt 2/3 (Versuch 1: 2/3 beziehungsweise 3/3); beide Ausschnitte 3/3. Robuste 3/3 in beiden Gesamtansichten nicht belegt. Desktop 171 bzw. 174 Draw Calls (0 bzw. 3 Sterne), Kaltstart/Rückkehr 32,6/34,5 Desktop und 6,7/20,0 Handy.
- **Belege:** shipitgithub/_work/qa/r2-gameplay-polish/{build.log,puzzle.log,e2e.log,gpu-versuch-2.log,kaltstart.log,kachel-sterne.log,handy-loesung-*.png,desktop-sterne*.png,handy-sterne*.png}; Motivprompts in ai-log/assets.jsonl:9–14

### 022 · 2026-12-07 15:24 CET · GPU-Medienaufnahme für Runde 2
- **Agent/Rolle:** schneekugel-engine / Engine
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** ai-log/prompts/031-engine-media.md (main 3c9443a)
- **Ergebnis:** Screenshot-Ablauf mit fünf aktiv bespielten Päckchen je Format; R1-Vorlagen media-capture/media-verify aus Quell-Commit bdcfbaa016ad575e2cdeceda0369dcb2207cddbe.
- **Belege:** tests/tools/media-capture.mjs, R2-Spielstand 467e867.

### 023 · 2026-12-07 15:32 CET · Trailer- und Prüfroutine
- **Agent/Rolle:** schneekugel-engine / Engine
- **Modell/Tool:** OpenAI GPT-5, Playwright, Web Audio, FFmpeg
- **Prompt/Auftrag:** ai-log/prompts/031-engine-media.md
- **Ergebnis:** Exklusive GPU-Echtzeitaufnahme mit festem Szenenablauf; originale Spielsynthese offline; technische Prüfung für Medien.
- **Belege:** tests/tools/media-{capture,verify}.mjs, media/README.md; Browserlauf wartet auf Sperre.

### 024 · 2026-12-07 15:34 CET · GPU-Screenshots der Abgabe
- **Agent/Rolle:** schneekugel-engine / Engine
- **Modell/Tool:** Playwright Chromium, NVIDIA/Vulkan
- **Prompt/Auftrag:** ai-log/prompts/031-engine-media.md
- **Ergebnis:** Je acht PNGs für Desktop und Handy erzeugt. Fünf Spiele im Spielzustand und Finale nach Abschluss aller Spiele.
- **Belege:** screenshots.log und screenshots-verify.log in _work/qa/r2-media; 183 Desktop- und 139 Handy-Draw-Calls, keine Fehler im Capture.

### 025 · 2026-12-07 15:55 CET · GPU-Trailer nach bestandener technischer Prüfung
- **Agent/Rolle:** schneekugel-engine / Engine
- **Modell/Tool:** Playwright, Chromium OfflineAudioContext, FFmpeg
- **Prompt/Auftrag:** ai-log/prompts/031-engine-media.md
- **Ergebnis:** Trailer mit Stille Nacht aus der Spielsynthese. Vite erhält einen temporären Datei-Einstieg statt des nicht auflösbaren virtuellen Lib-Entry.
- **Belege:** media/trailer.mp4; media-verify.mjs: 40.000000 s, H.264 yuv420p 1920×1080 25 fps (1000 Frames), AAC 48 kHz Stereo, −15,7 LUFS, faststart, 14.123.189 Byte.
