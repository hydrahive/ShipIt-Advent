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

### 026 · 2026-12-07 15:57 CET · gpt-5-Bildeinzelprüfung der 16 GPU-Screenshots
- **Agent/Rolle:** schneekugel-engine / Engine
- **Modell/Tool:** analyze_image openai/gpt-5
- **Prompt/Auftrag:** Was zeigt dieses Bild? Gibt es Darstellungsfehler?
- **Ergebnis:** 16 Einzelantworten unten wörtlich. Modellbefunde sind keine bestätigten Fehler.
- **Belege:** PNG-Dateien unter media/ (RTX 5060 Ti, ANGLE/Vulkan).

#### 01-titel.png

- Das Bild zeigt den Startbildschirm einer weihnachtlichen 3D‑Szene/Spieles: ein Wohnzimmer mit Tannenbaum, Geschenken, schlafender Katze, Kaminfeuer und Schnee vor dem Fenster. In der Mitte steht ein UI‑Panel mit „Nikolausabend – Fünf Päckchen vom Nikolaus – Tippen zum Starten“.

- Offensichtliche Darstellungsfehler sehe ich nicht. Allenfalls Kleinigkeiten:
  - leichte Treppchenbildung an einigen Kanten/Ästen,
  - sehr starker Lichtschein des Kamins auf dem Boden,
  - Lichterkette am Fenster ohne sichtbares Kabel.
Diese wirken eher stilistisch als fehlerhaft.

#### 02-stube.png

- Szene: Ein gemütliches Weihnachtszimmer. Links ein geschmückter Tannenbaum mit Kerzen und Kugeln auf einem Teppich, darunter Geschenke. Daneben schläft eine rot getigerte Katze. Rechts brennt ein Kamin. Am Fenster sieht man eine verschneite Landschaft mit Mond; um den Rahmen liegt eine Lichterkette, auf der Fensterbank stehen zwei Nikolaus‑Strümpfe. Auf einem kleinen Tisch steht eine braune Kiste/Plattenspieler.

Mögliche Darstellungsfehler/Unstimmigkeiten:
- Unten rechts sind UI‑Overlays (Play-/Lautstärke‑Icons) im Screenshot zu sehen.
- Einige Baumkerzen wirken, als ob sie ohne Halter schweben bzw. nicht auf Ästen sitzen; ihre Flammen beleuchten die Umgebung kaum.
- Das starke Kaminlicht spiegelt sich nur auf dem Boden; Baum/Katze/Geschenke zeigen dafür relativ wenig warmes Licht/Schatten von rechts.
- Kein erkennbarer Baumständer – der Stamm verschwindet zwischen Teppich/Geschenken.
- Die Lichterkette am Fenster leuchtet selbst, erzeugt aber kaum sichtbares Licht auf Rahmen/Wand.
- Die Nikolausstrümpfe „stehen“ auf der Fensterbank statt zu hängen (physikalisch etwas unplausibel).
- Leichte Textur-/Tiling‑Wiederholungen am Kamin und ein minimal „schwebender“ Teppichrand.

#### 03-puzzle.png

Das Bild zeigt ein modales Fenster eines „Nikolaus‑Schiebepuzzles“ (Weihnachts‑Sliding‑Puzzle) über einer festlichen Hintergrundszene. Im Fenster sieht man ein 3×3‑Puzzle mit einem winterlichen Nikolaus‑Motiv, oben Züge/Zeit/Bestzeit und unten den Button „Vorlage ansehen“.

Ja, es gibt einen Darstellungsfehler: Auf dem Spielfeld sind zwei leere Felder (schwarze Kacheln) zu sehen, obwohl ein Sliding‑Puzzle nur eine Lücke haben sollte – das widerspricht auch dem Hinweistext („… neben der Lücke …“). Vermutlich wird eine weitere Kachel nicht gerendert (klassisch: Index 0 wird fälschlich als „leer“ behandelt). Ansonsten wirkt die Darstellung korrekt.

#### 04-memory.png

- Das Bild zeigt ein weihnachtliches „Nikolaus‑Memory“ in einem zentralen Modal: 4×4 Karten (Rückseite mit „N“), oben Züge/ Zeit/ Bestwert, unten „0 von 8 Paaren“, Schließen‑Button rechts oben, Sound‑Button rechts unten. Hintergrund: unscharfe Geschenke/Weihnachtsbaum.

- Darstellungsfehler: Keine erkennbar. Layout ist zentriert, Abstände der Karten sind gleichmäßig, Texte (inkl. Umlaute) sind scharf und nicht abgeschnitten, Buttons sind sichtbar. Die starke Hintergrund‑Unschärfe wirkt wie ein beabsichtigter Tiefenschärfe‑Effekt, kein Bug.

#### 05-simon.png

- Inhalt: Ein weihnachtliches Mini‑Spiel „Kerzen‑Melodie“. Man soll sich die Reihenfolge aufleuchtender Kerzen merken und sie antippen. Vier Kerzen: Rot (C), Gold (E), Grün (G), Weiß (C′). Anzeige oben: „Geschafft 1“, „Bestwert –“. Unten: „Jetzt du!“. Hintergrund: verschwommener Weihnachtsbaum/Geschenke.

- Darstellungsfehler: Keine offensichtlichen UI‑Fehler (nichts abgeschnitten, gute Lesbarkeit, Kontraste ok). Mögliche Kleinigkeiten:
  - Bei „C’“ wird ein typografisches Apostroph verwendet; für eine Tonhöhen‑Oktavmarkierung wäre das Prime-Zeichen „C′“ korrekter.
  - Die kleinen Notenbuchstaben neben den Farbnamen wirken etwas zu tief/als „Subscript“ ausgerichtet; eine saubere vertikale Ausrichtung würde ruhiger wirken.
  - Starke Hintergrund‑Unschärfe ist wahrscheinlich beabsichtigt; falls nicht, DOF-Effekt reduzieren.

#### 06-catch.png

- Das Bild zeigt einen Screenshot eines kleinen Weihnachts‑Minispiels. Ein modales Fenster mit dem Titel „Geschenke fangen“ erklärt die Regeln (mit Herzen/Leben, Punkteanzeige und „Bestwert“). Im Spiel sitzt ein gezeichneter Nikolaus auf einem Dach und lässt ein Geschenk fallen; unten steht ein Topf/Sack zum Auffangen. Im Hintergrund ist ein unscharfer, gemütlicher Weihnachtsraum mit Kerze und Tannenbaum.

- Darstellungsfehler: Keine erkennbar. Layout, Icons und Text sind sauber ausgerichtet; die starke Unschärfe im Hintergrund wirkt beabsichtigt. Allenfalls Kleinigkeiten in der Beschriftung (z. B. „Punkte: 0“ wäre üblicher) – aber das sind keine Rendering‑Fehler.

#### 07-stiefel.png

- Es zeigt ein weihnachtliches Minispiel in deutscher Sprache: „Stiefel füllen“. Eine Mandarine/Leckerei schwingt an einer Schnur über einem roten Nikolausstiefel; man soll tippen/„Loslassen“, wenn sie darüber ist. Oben stehen „Treffer 1/10“, „Übrig 9“ und „Bestwert“.
- Keine offensichtlichen Darstellungsfehler: Overlay und Texte sind scharf, nichts ist abgeschnitten oder überlappt; der stark unscharfe Hintergrund wirkt wie ein beabsichtigter Tiefenschärfe‑Effekt.
- Kleine UI‑Nits (nicht Rendering): Auf dem Etikett im Stiefel ist „Von: Nikola…“ abgeschnitten; bei „Übrig 9“ fehlt evtl. ein Doppelpunkt.

#### 08-finale.png

- Zu sehen ist eine gemütliche, stilisierte 3D‑Weihnachtsszene in einem Wohnzimmer: Tannenbaum mit Kerzen und Stern, Geschenke, schlafende Katze auf dem Teppich, Kaminfeuer, Fenster mit verschneiter Landschaft und Vollmond, Lichterkette am Fenster, zwei Nikolaus‑Stiefel und ein kleines Holzradio auf einem Hocker. Oben rechts ist eine Spiele‑Einblendung (“Frohen Nikolausabend!”).

Mögliche Darstellungsfehler/Unstimmigkeiten:
- Partikel/Funkeln “schweben” im ganzen Raum und scheinen durch Objekte zu gehen (wirken wie Schnee im Innenraum).
- Licht und Schatten sind uneinheitlich: Der Baum wirft einen harten Schatten nach rechts, andere Objekte (Katze, Stiefel) kaum oder gar keinen. Kerzen/Lichterkette beleuchten die Umgebung nur wenig; der Stern und der Kamin sind überstrahlt.
- Leichtes Clipping/Platzierung: Einige Kerzen/Anhänger schneiden in Zweige; Geschenkanhänger wirken doppelt/identisch.
- Mondhelligkeit draußen passt nicht ganz zur warmen Innenbeleuchtung (kein erkennbarer Fensterrahmen‑Schatten im Raum).

Insgesamt wirkt es wie eine hübsche, aber klar gerenderte/spielhafte Szene mit kleineren Beleuchtungs‑ und Partikeleffekten, keine groben Artefakte.

#### h1-titel.png

Das Bild zeigt den Start‑/Titelbildschirm einer App bzw. eines Minispiels zum Thema Nikolaus. In der Mitte ist eine Karte mit einer Illustration des Nikolaus (Mitra, Bischofsstab, Geschenk). Darunter stehen:
- Titel: „Nikolausabend“
- Untertitel: „Fünf Päckchen vom Nikolaus“
- Call‑to‑Action‑Button: „Tippen zum Starten“
Unten rechts sind zwei runde Icons (vermutlich Einstellungen/Leistung und Ton).

Darstellungsfehler: Ich sehe keine. Nichts ist abgeschnitten oder überlappt, Texte sind vollständig lesbar und zentriert, die Icons sind vollständig sichtbar.

Kleine UX‑Hinweise (optional):
- Die Bedeutung des linken runden Icons ist nicht selbsterklärend; ein Label/Tooltip wäre hilfreich.
- Kontrast Gold auf Dunkelbraun wirkt gut, aber sollte gegen WCAG geprüft werden.

#### h2-stube.png

Es zeigt eine gemütliche Weihnachtsszene in einem Wohnzimmer:
- Geschmückter Tannenbaum mit Kerzen und Stern
- Mehrere Geschenke auf einem Teppich
- Ein schlafender orangefarbener Kater daneben
- Holzfußboden, Fenster mit winterlicher Mondnacht und Lichterkette, rote Nikolaus‑Socke
- Kleiner Tisch mit Kästchen/Schrankchen

Darstellungsfehler:
- Keine groben Fehler sichtbar.
- Kleine Unstimmigkeiten: einzelne Kerzen/Anhänger scheinen minimal in Zweige zu schneiden bzw. leicht zu schweben; die Kerzenflammen beleuchten die Umgebung kaum (unrealistisch schwaches/fehlendes Kerzenlicht); etwas Aliasing an Kanten der Lichterkette. Insgesamt aber stimmig.

#### h3-puzzle.png

- Es ist eine App-/Spielansicht eines „Nikolaus‑Schiebepuzzles“ (Sliding Puzzle) in deutscher Sprache.
- Das Puzzlebild zeigt einen winterlichen Dorfszene: der Nikolaus mit Sack vor Fachwerkhäusern, Schnee, Laternen und Kirchturm. Unten stehen Move‑, Zeit‑ und Bestzeit‑Anzeige sowie der Button „Vorlage ansehen“. Titel: „Der Nikolaus kommt ins Dorf“, Bild 1 von 4.

Darstellungsfehler:
- Mir fällt kein grafischer Fehler auf; Layout, Rahmen und Texte wirken stimmig. Allenfalls eine Kleinigkeit: „…oder wische hinein“ klingt stilistisch runder als „…oder wische es hinein“, ist aber kein Darstellungsfehler.

#### h4-memory.png

Das Bild zeigt den Startbildschirm eines „Nikolaus‑Memory“-Spiels:
- Titel und Anleitung („Decke zwei Karten auf und finde alle acht Paare.“)
- 4x4‑Raster mit 16 verdeckten Karten (Rückseite mit „N“)
- Anzeigen für Züge, Zeit und Bestwert
- Fortschritt „0 von 8 Paaren“, Schließen‑ und Sound‑Button

Ich sehe keine Darstellungsfehler: Texte sind vollständig, nichts überlappt, Raster ist gleichmäßig und alle Elemente wirken korrekt ausgerichtet.

#### h5-simon.png

- Das Bild zeigt einen Spiel-/Rätselbildschirm „Kerzen‑Melodie“. Man soll sich merken, welche der vier Kerzen (Rot, Gold, Grün, Weiß) aufleuchten, und sie in derselben Reihenfolge antippen. Den Kerzen sind Töne zugeordnet: Rot=C, Gold=E, Grün=G, Weiß=C’ (hohes C). Oben stehen „Geschafft: 1“ und „Bestwert: —“, unten „Jetzt du!“ sowie ein Lautsprecher‑Button.

Darstellungsfehler:
- Kleiner Typo/Typografie: Beim weißen Button steht „C´“ mit akutem Akzent. Korrekt wäre ein Apostroph/Prime für die Oktave: C’ bzw. C′ (oder konzeptionell c’).
- Ansonsten sind keine offensichtlichen Layout‑ oder Darstellungsprobleme (Überlappungen, abgeschnittener Text, Kontrast) zu sehen.

#### h6-catch.png

Das Bild zeigt ein Anleitungs-/Startfenster für das Minispiel „Geschenke fangen“. Oben stehen Titel und Spielanweisung, darunter eine Leiste mit 3 Herzen, „Punkte: 0“ und „Bestwert –“. Im Spielfeld sitzt der Nikolaus auf dem Dach und lässt ein Geschenk fallen; unten steht der Fang‑Sack. Rechts oben ist ein Schließen‑Button, rechts unten ein Sound‑Button.

Darstellungsfehler: Keine erkennbar – alles ist lesbar und korrekt ausgerichtet.
Kleiner Hinweis (kein Fehler): Sprachlich wäre „mit der Maus oder dem Finger“ etwas runder; der „Sack“ wirkt optisch eher wie ein Topf.

#### h7-stiefel.png

Das Bild zeigt einen Bildschirm eines kleinen Weihnachts‑Minispiels „Stiefel füllen“. Man soll eine pendelnde Leckerei über einem Nikolausstiefel loslassen. Zu sehen sind:
- Titel „Stiefel füllen“ und eine kurze Anleitung
- Zähler „Treffer 1/10“, „Übrig 9“ und „Bestwert –“
- Spielszene mit Mond/Nacht, rotem Stiefel und einer pendelnden Süßigkeit
- Schaltfläche „Loslassen“, Schließen‑Icon oben rechts und Lautsprecher‑Icon unten rechts

Darstellungsfehler: Keine erkennbar. Texte sind lesbar, nichts ist abgeschnitten oder verrutscht. Allenfalls stilistisch könnte man bei „Treffer“/„Übrig“ einen Doppelpunkt setzen („Treffer: …“, „Übrig: …“).

#### h8-finale.png

- Zu sehen ist eine winterlich-weihnachtliche 3D‑Szene in einem Zimmer: ein geschmückter Tannenbaum mit Kerzen, fünf Geschenke darunter (jeweils mit einem goldenen Stern), eine schlafende Katze auf dem Teppich, ein Fenster mit Schneelandschaft und Nikolaus‑Stiefel. Oben links ein Overlay „Frohen Nikolausabend! – Dein Nikolaus / Alle fünf Päckchen geschafft“. Unten rechts Buttons (Statistik, Lautsprecher). Schneeflocken bzw. Glitzerpartikel liegen über der ganzen Szene.

- Darstellungsfehler: Keine gravierenden. Allenfalls Kleinigkeiten wie die Partikel, die auch „im Zimmer“ schweben (stilistischer Effekt) und der Stern auf der Baumspitze wirkt etwas überstrahlt/pixelig. Ansonsten wirkt die Darstellung stimmig.
