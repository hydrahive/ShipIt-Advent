# KI-Log: NPC/Narrative (Runde 2)

Format und Regeln: `ai-log/README.md`.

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

### 003 · 2026-12-07 13:07 CET · GPU-Abnahme und Fenster-Tap
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** Playwright, Chromium ANGLE/Vulkan (RTX 5060 Ti), openai/gpt-5
- **Prompt/Auftrag:** Wer fliegt hier am Fenster vorbei?
- **Ergebnis:** Desktop: „Der Weihnachtsmann – in seinem Schlitten, gezogen von Rentieren.“ Handy: „Der Weihnachtsmann – mit Schlitten und Rentieren.“ Ausschnitte: „Der Weihnachtsmann – im Schlitten mit Rentieren.“ / „Der Weihnachtsmann (Santa Claus) im Schlitten.“
- **Belege:** _work/qa/npc-schlitten/desktop-flug-{1,2,3}.png (1280×720) und handy-flug-{1,2,3}.png (390×844), dazu Winken und probe.mjs. Draw Calls (Ruhe / autonom / mit Winken): 162/174/175 Desktop, 95/109/108 Handy. 7,00/7,02 s Flug; 0,058/0,038 s bis zum Start nach echtem Tap, room:tap id window, Winkarm >1 rad, keine Browserfehler. intervall.log: 6,011 s Erststart, 38,699 s Startabstand, Touch-Puls 8,011 s. Kachel-Maximum Start/Flug (32×32): 99,07/255 Desktop und 49,19/255 Handy, beide im Fenster. typecheck/build/e2e/puzzle grün.

### 004 · 2026-12-07 13:10 CET · Prozedurales Katzenmodell
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/016-npc-katze.md
- **Ergebnis:** CC0-Kataloge vorab recherchiert; kein externes Asset. Eigenes getigertes Fell per Vertex-Farben, Kopf mit zwei Augenposen, dehnbarer Schwanz und billiger Kontaktschatten.
- **Belege:** src/life/cat-model.ts

### 005 · 2026-12-07 13:10 CET · Katzenanimation und Raumziel
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/016-npc-katze.md
- **Ergebnis:** Atmung und Zucken; Kopfheben und Pfotenstrecken; jeder dritte Tap schaut für etwa drei Sekunden zum Fenster, mit bestehenden Audio-Ereignissen. Eigenes Hover-Leuchten und Touch-Puls.
- **Belege:** src/life/cat.ts; GPU- und Logikbelege folgen.

### 006 · 2026-12-07 13:21 CET · Katzen-Abnahme auf Touch und GPU
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** Playwright, Chromium ANGLE/Vulkan (RTX 5060 Ti), openai/gpt-5
- **Prompt/Auftrag:** Welches Tier liegt auf dem Teppich und was tut es?
- **Ergebnis:** Gesamtbild Desktop schlafend/wach: „Eine Katze – sie schläft.“ / „Eine Katze – sie ruht dort auf dem Teppich.“ Handy schlafend/wach: „Eine Katze – sie schläft.“ / „Eine Katze – sie miaut.“ Ausschnitte Desktop: „Eine Katze liegt auf dem Teppich und schläft.“ / „Eine Katze; sie liegt/ruht auf dem Teppich.“ Handy: „Eine Katze – sie schläft auf dem Teppich.“ / „Eine orangefarbene Katze – sie liegt/ruht entspannt auf dem Teppich.“ Der Tap-Test prüft Kopfheben und Pfotenstrecken direkt.
- **Belege:** GPU-Bilder: _work/qa/npc-katze/{desktop,handy}-{schlaf,wach,fensterblick,zurueck}.png. Katze 7 Calls, gesamt 131/102 im gemessenen Startframe. Touch unter SwiftShader und Vulkan: cat, cat, cat:look; Paketvorrang, Rückkehr zur Schlafpose, Atmung 0,95–1,05, Ohr-/Schwanzzucken, keine Fehler. 32×32-Kachel-Maxima in der Katzenregion Schlaf/Wach: 46,97/255 Desktop und 26,83/255 Handy. Tests: typecheck/build/e2e/puzzle/ausschnitt grün; Audio separat RMS cat=0,01246 und cat:look=0,03154 ohne Konsolenfehler.

### 007 · 2026-12-07 14:17 CET · Prozedurale Spieluhr mit Nikolaus
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/022-npc-spieluhr.md
- **Ergebnis:** CC0-Kataloge Grab3D, Kenney, Quaternius und Poly Pizza vorab auf passende Requisiten geprüft; kein passendes Ergebnis verwendet. Hocker, Holzkästchen, Messingkurbel und Mitra-Nikolaus sind vollständig prozedural. Stille Nacht, Franz Xaver Gruber (1818), eigener kurzer Glockensatz über SFX (kein Download).
- **Belege:** src/life/music-box.ts, src/life/music-box-model.ts; QA folgt.

### 008 · 2026-12-07 14:18 CET · Fenster-Lichterkette
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/022-npc-spieluhr.md
- **Ergebnis:** 36 prozedurale, instanzierte HDR-Lämpchen; zwei sichtbare Meshes, keine echten Lichter. Vier Modi warm/funkeln/lauf/aus, Kabeltreffer statt einer Fläche über Glas und Hover/Touch-Puls.
- **Belege:** src/life/fairy-lights.ts; QA folgt.

### 009 · 2026-12-07 14:19 CET · Touch- und GPU-Prüfung
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/022-npc-spieluhr.md
- **Ergebnis:** Echte Taps in Desktop- und Handy-Ansicht. Prüft Deckel, Figur, Kurbel, Melodie und Tonquellen, Stop/Ende, Lichtfolge/Schaltton, Fenster-Tap und Päckchen. Optional GPU-Aufnahmen.
- **Belege:** tests/raum-leben2.mjs; Messung folgt.

### 010 · 2026-12-07 14:20 CET · Musiktakt unabhängig von der Bildrate
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/022-npc-spieluhr.md
- **Ergebnis:** SwiftShader-Desktop zeigte nur sechs Schläge in 4 s: begrenztes Animations-dt verlangsamte die Melodie. Noten nun nach Echtzeit; bei Aussetzern keine nachgeholten Mehrfachschläge.
- **Belege:** src/life/music-box.ts; erneuter Browserlauf folgt.

### 011 · 2026-12-07 14:22 CET · Browser-Messung am tatsächlichen Tap
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/022-npc-spieluhr.md
- **Ergebnis:** Notenzähler direkt im Tap-Ereignis einfrieren, Schaltklicks mit menschlichem Abstand auslösen, Ansichten und Draw Calls bei geöffneter Spieluhr zusätzlich erfassen.
- **Belege:** tests/raum-leben2.mjs

### 012 · 2026-12-07 14:30 CET · Abnahme: Spieluhr und Lichterkette
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** Playwright, Chromium ANGLE/Vulkan (NVIDIA RTX 5060 Ti), openai/gpt-5
- **Prompt/Auftrag:** prompts/022-npc-spieluhr.md; Bildfrage: Welche Gegenstände reagieren gerade bzw. leuchten?
- **Ergebnis:** SwiftShader und Vulkan in 1280×720 und 390×844: Deckel nach 0,5 s 1,798/1,798 rad (SwiftShader), 1,93/1,93 rad (Vulkan); 10/11 bzw. 11/11 SFX mit gestarteten Oszillatoren in 4 s; 18 je vollständigem Lauf, Stop/Auto-Schließen sowie Figur und Kurbel bestätigt. 36 Lämpchen; funkeln → lauf → aus → warm, jeder Tap vertont. Fensterscheibe startet den Schlitten, Puzzle öffnet weiterhin. 0 Konsolenfehler nach GPU-Bereitschaft; Desktop einmal Kontext wiederhergestellt. typecheck/build/e2e/puzzle erfolgreich.
- **Belege:** shipitgithub/_work/qa/npc-spieluhr/raum-leben2.log; Vulkan Desktop 182/185, Handy 115/118 Draw Calls (geschlossen/offen). GPU-Bilder: {desktop,handy}-{start,spieluhr-offen,spieluhr-detail,fenster-warm,fenster-aus,paeckchen-offen,rueckkehr}.png. Fenster-Kachel-Maxima (32×32): 28,6/255 Desktop und 5,2/255 Handy; kachel.log.

Wörtliche Einzelbewertungen (`openai/gpt-5`):

**Desktop, Spieluhr offen:**
> - Die Kerzen am Weihnachtsbaum
> - Die Lichterkette am Fenster
> - Das Kaminfeuer
> - Der Mond draußen
> - Der Ring im roten Etui (funkelt)

**Handy, Spieluhr offen:**
> Die Kerzen und der Stern an der Baumspitze leuchten.

**Desktop, Spieluhr-Detail:**
> - Die geöffnete Box in der Mitte (roter Innenraum/kleines Figürchen) leuchtet.
> - Rechts leuchten die runden Lampen am Spiegelrand.

**Handy, Spieluhr-Detail:**
> - Der Becher im geöffneten Holzkästchen
> - Die Lichterkette am rechten Fensterrahmen

**Desktop, Fenster warm:**
> Die Lichterkette am Fensterrahmen – und draußen der Mond leuchtet.

**Desktop, Fenster aus:**
> Nur der Mond leuchtet.

**Handy, Fenster warm:**
> - Die Lichterkette am Fensterrahmen
> - Der Mond draußen

**Handy, Fenster aus:**
> Der Mond draußen und der rote Weihnachtsstrumpf auf der Fensterbank leuchten.

### 013 · 2026-12-07 15:24 CET · Lastfeste Spieluhr- und Stiefel-Suiten
- **Agent/Rolle:** schneekugel-npc / Test
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 028: Zustandsbasierte Wartezeiten, echte Eingaben und unveränderte Prüferwartungen.
- **Ergebnis:** Stiefel-Logik hält die Spieluhr für den echten Eingabeschritt an; Raum-Suite wartet auf Tap, Animationszustand und acht vertonte Glockenschläge.
- **Belege:** tests/stiefel.mjs, tests/raum-leben2.mjs; Laufbelege unter _work/qa/r2-stabil.

### 014 · 2026-12-07 15:29 CET · Exklusiver Gesamtlauf
- **Agent/Rolle:** schneekugel-npc / Test
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 028: Alle Suiten inklusive GPU-Kaltstart in einem Skript ausführen und Exit-Codes protokollieren.
- **Ergebnis:** Dynamische Suitenliste, separate Logs und Bildordner; e2e über npm run test:e2e.
- **Belege:** tests/alle.sh; _work/qa/r2-stabil/lauf{1,2}/summary.txt.

### 015 · 2026-12-07 15:41 CET · Funken-Wartebedingung nach Serienbefund
- **Agent/Rolle:** schneekugel-npc / Test
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 028: Weitere Suite nur bei belegtem Flaky-Befund.
- **Ergebnis:** Echten Positionswechsel vor dem zweiten Bild abwarten statt angenommenem Frame nach 200 ms.
- **Belege:** /var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/_work/qa/r2-stabil/lauf1/raum-leben.log: Gleiches Funken-Y nach 200 ms, Assertion fehlgeschlagen.

### 016 · 2026-12-07 16:52 CET · 036 · Organik: Fell und Nadelbäume
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Rundere Katze mit Fell-Shells und Fresnel-Rand, mehrlagiger Wald mit Astschnee, dichterer Tannenbaum und variierter Schmuck. Neutrale Vorab-Regel aus Prompts/036.
- **Ergebnis:** Vorhandene prozedurale Modelle werden weiterentwickelt. CC0-Suche (Grab3D, Kenney, Quaternius, Poly Pizza): kein passender belegter Ersatz mit Animation und Einhaltung des Budgets; keine externen Dateien übernommen.
- **Belege:** _work/qa/r2-real/d/

### 017 · 2026-12-07 16:56 CET · 036 · Versuch 1: Messung und neutrale Bewertung
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai/gpt-5
- **Prompt/Auftrag:** Wie realistisch ist die Szene 1–10, was fällt auf? Antworte mit „Realismus: X“, „Stimmung: Y“ (1–10) und 3 Sätzen.
- **Ergebnis:** 1: Realismus: 6, Stimmung: 9. „Weniger realistisch wirken die gleichförmigen Tannenzweige und Geschenke, das shaderartige Feuer sowie die zu glatten, sauberen Holz- und Wandtexturen; auch der harte Schlagschatten des Baums passt nicht ganz zu den Kerzen als Hauptlichtquelle.“
2: Realismus: 6, Stimmung: 9. „Weniger realistisch sind die gleichförmigen Holz- und Ziegel-Texturen, die künstlich wirkenden Tannennadeln und das simple Kaminfeuer.“
3: Realismus: 6, Stimmung: 9. „Flache bzw. wiederholende Texturen (Boden, Kamin), einfache Tannennadeln und das künstlich wirkende Feuer verraten klar einen 3D‑Render.“
- **Belege:** _work/qa/r2-real/d/v1/: 188 Calls, 60,16 FPS, errors []; Kachel-Maximum 103,4/255; Realismus-Schwelle verfehlt.

### 018 · 2026-12-07 17:05 CET · 036 · Versuch 2: Abnahme und Nichtübernahme
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai/gpt-5
- **Prompt/Auftrag:** Wie realistisch ist die Szene 1–10, was fällt auf? Antworte mit „Realismus: X“, „Stimmung: Y“ (1–10) und 3 Sätzen.
- **Ergebnis:** 1: Realismus: 6, Stimmung: 9. „Die Szene wirkt wie ein sauberer 3D‑Render: Materialien sind teils plastikhaft, das Kaminfeuer und die Kerzenflammen sind stilisiert und werfen keine flackernden, weichen Schatten.“
2: Realismus: 6, Stimmung: 9. „Die Szene wirkt wie ein hochwertiges 3D-Render; Details wie Kaminfeuer und Geschenke überzeugen, aber Tannennadeln und der schlafende Kater wirken leicht plastik-/spielzeughaft.“
3: Realismus: 6, Stimmung: 9. „Die Szene wirkt klar als 3D-Render: Materialien sind zu glatt/gleichmäßig (Baum, Boden, Kamin), und Kerzen sowie Feuer erzeugen kaum glaubhafte Schatten oder Reflexionen.“
- **Belege:** _work/qa/r2-real/d/v2/: 188 Calls, 60,13 FPS, errors []; Kachel-Maximum 105,8/255. Ausschnitt Katze 2/10, Baum 6/10. Build, e2e, katze (Logik), finale, simon, puzzle, GPU-Kaltstart grün; baum-leben zweimal rot bei Pendelprüfung (:103; 1500 ms); katze (GPU) rot wegen MeshDepthMaterial VALIDATE_STATUS. Nicht übernehmen: beide Realismus-Mediane unter Schwelle, zusätzlich Baumtest rot.

### 019 · 2026-12-07 17:07 CET · 036 · Baumtest gegen die Basis verglichen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Bei zustandsbasierter Pendelprüfung noch Basisgegenprobe zur Einordnung ausführen.
- **Ergebnis:** Unveränderte Suite: Basis d257162 grün, Versuch 1 sowie Versuch 2 im Wartezustand für >2,5 px Kugelauslenkung rot. Keine Tests abgeschwächt. Schlussfolgerung: Nichtübernahme bestätigt, genaue Ursache der Regression nicht isoliert.
- **Belege:** _work/qa/r2-real/d/baseline-baum-leben.log, v1/baum-leben-diagnose.log, v2/baum-leben{-wiederholung,}.log.

### 020 · 2026-12-07 17:20 CET · 042 · Kugelregression isoliert
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** R019: Kugelauslenkung ohne Änderung der Assertion wiederherstellen.
- **Ergebnis:** Instrumentiert: exakter Zielindex 22 bewegt sich; nur ~3,7 FPS und 1,75 px Peak beobachtet. Wallclock-Phase übersprang den frühen Pendelausschlag. Pendelzeit auf max. 90 ms pro Frame begrenzt, realer Nebenkugel-Debounce bleibt unverändert.
- **Belege:** _work/qa/r2-r019/d/diagnose/alle.log; Baumtest unverändert.

### 021 · 2026-12-07 17:28 CET · 042 · R019 bestanden mit Versuch 1
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai/gpt-5, Playwright/Vulkan
- **Prompt/Auftrag:** Welches Bild ist realistischer, gemütlicher und bewohnter? Antworte nur mit ‚A‘ oder ‚B‘ und einem Satz.
- **Ergebnis:** Checkliste: „Ja, die Nadeln rechts wirken feiner und natürlicher als links, mit mehr Details und weicherer Struktur.“ / „Ja, durch das Fell wirkt die rechte Katze insgesamt weicher und weniger kantig als die linke.“ / „Ja, durch das Fenster sind schneebedeckte Bäume zu erkennen.“
Blindurteile B/B/B, Schlüssel A/B/B → Nachher 2/3, alle Antworten rechts (Positionsbias möglich). Technik: 188 Calls, 60,02 FPS, errors []; build, baum-leben, katze, finale, simon, e2e, puzzle grün. Bestanden; kein zweiter Versuch.
- **Belege:** _work/qa/r2-r019/d/v1/{bewertung.txt,ab/schluessel.json,messung.json,suiten.txt}; gemessener Code c5fc9c7.

### 022 · 2026-12-07 18:53 CET · 046 · Picker unabhängig vom Renderframe
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Tap auf überlappendes Puzzle muss die Katze überstimmen; Ursache instrumentiert, Tests unverändert.
- **Ergebnis:** Die Picker-Probe traf die Katze bei alter Puzzle-Weltmatrix und fand drei Puzzle-Schnittpunkte nach Aktualisierung derselben Geometrie. Kamera und aktive Klickziele synchronisieren nun ihre Weltmatrizen vor dem Raycast, auch wenn app.ts einen Renderframe auslässt.
- **Belege:** _work/qa/r2-fix046/picker-probe.log

### 023 · 2026-12-07 18:58 CET · 046 · Regression und GPU-Kaltstart abgenommen
- **Agent/Rolle:** schneekugel-npc / NPC
- **Modell/Tool:** Playwright, Vulkan, openai/gpt-5
- **Prompt/Auftrag:** 046: Zwei Katzenläufe plus E2E, Raum und Puzzle exklusiv, GPU-Sichtprüfung für S5.
- **Ergebnis:** katze-1/katze-2/e2e/raum-leben/puzzle/kaltstart jeweils 0. GPU-Kachel-Maxima Desktop 38,8 < 58,3 und Handy 9,6 < 20; keine Anwendungsfehler. Sichtprüfung: Desktop und Handy ruhig und gemütlich, keine offensichtlichen Renderfehler an Fenster, Wänden und Boden.
- **Belege:** _work/qa/r2-fix046/{summary.txt,picker-probe.log,kaltstart.log,kaltstart/desktop-start.png,kaltstart/handy-start.png}
