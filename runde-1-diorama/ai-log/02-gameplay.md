# KI-Log: Gameplay

Format und Regeln: `ai-log/README.md`. Noch keine Einträge.

### 001 · 2026-12-01 01:37 CET · Auftrag 014 begonnen
- **Agent/Rolle:** ChatGPT / Gameplay
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** Engine- und Gameplay-Durchstich gemäß Briefing 014 ab b2289d9.
- **Ergebnis:** Vertrag und Platzhalter gelesen; eigener Worktree; vorhandene Abhängigkeiten lokal verlinkt, keine Installation.
- **Belege:** git worktree list; Briefing 014; ARCHITEKTUR §1–8

### 002 · 2026-12-01 01:40 CET · Core, Schreibtisch und Einflug
- **Agent/Rolle:** ChatGPT / Gameplay
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** Erstes Teilstück: Engine, UI, Einflug und Fußsteuerung.
- **Ergebnis:** Eine gemeinsame Szene, skaliertes deskRoot, Feder am Kugel-Pivot, logarithmischer Einflug, Pointer-Lock und Debug-Look. Favicon-404 aus dem ersten Chromium-Smoke behoben.
- **Belege:** npm run build und npm run typecheck grün; Chromium erreicht village, V=first, W bewegt z=12→10,75, 31 Draw Calls.

### 003 · 2026-12-01 01:42 CET · Begehbare Häuser und Raumaktionen
- **Agent/Rolle:** ChatGPT / Gameplay
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** Zweites Teilstück: Haus rein/raus per E.
- **Ergebnis:** 0,35-s-Fade, separate Sichtbarkeit, Wandkollision und ankergestützte Aktionen. Werkstatt/Kapelle über extraHouses; benutzbare Graybox-Objekte, bis die Weltoptik integriert ist.
- **Belege:** npm run build grün; Chromium-Smoke: bakery und livingroom jeweils Aktion, Außenwelt aus, Rückkehr, 0 Konsolenfehler.

### 004 · 2026-12-01 01:45 CET · Schlittenflug, Umlenkung und Landung
- **Agent/Rolle:** ChatGPT / Gameplay
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** Drittes Teilstück: E am Schlitten, Ego-Flug und Ausstieg nach Landung.
- **Ergebnis:** Setzt Sitz-Anker, Tempo, Mauslenkung, Kurvenneigung und Kuppelgrenze um. Erster Testkurs bei Höhe 8 m stieß erwartungsgemäß an den 14 m hohen Dorfbaum; korrigierter Kurs steigt über 16 m und lenkt vorwärts ab.
- **Belege:** npm run build grün; Chromium-Smoke: Kuppelumlenkung bei ungefähr [-9,20; 17,21; -40,76], C+S-Landung, Ausstieg, 0 Konsolenfehler.

### 005 · 2026-12-01 01:45 CET · Geschenke und drei NPC-Dialoge
- **Agent/Rolle:** ChatGPT / Gameplay
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** Viertes Teilstück: Elf-Quest, fünf Abgaben und drei Dialoge.
- **Ergebnis:** Seitliche Geschenkmarker neben den Türen vermeiden E-Konflikte. Bäckerin, Schneemann und Elf benutzen das World-Figuren-API; der Abschluss bleibt spielbar und sendet finale:start.
- **Belege:** npm run build grün; Chromium-Smoke: 3 Dialoge, 5/5 Geschenke, Abschlusstoast, genau ein finale:start, 0 Konsolenfehler.

### 006 · 2026-12-01 01:50 CET · Spielpfad mit Playwright reproduziert
- **Agent/Rolle:** ChatGPT / Gameplay
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** Letztes Teilstück: tests/e2e.mjs mit Screenshot- und Draw-Call-Protokoll.
- **Ergebnis:** Normaler Debug-Durchlauf unabhängig von Pointer Lock; Zusatzprüfung auf diesem Chromium kann echten Lock und vertrauenswürdige Mausbewegung ohne Debug bestätigen. Zwei Hausaktionen, drei Dialoge, Kuppelumlenkung, Landung, fünf getrennte Lieferungen und zurück zum Schreibtisch geprüft.
- **Belege:** SHIPIT_POINTER_LOCK=1 node tests/e2e.mjs → E2E OK, 0 Konsolen-/Seiten-/HTTP-Fehler, erster Frame 480 ms, Einflug 3533 ms, 4–71 Draw Calls. Belege: shipitgithub/_work/gameplay/{e2e.log,01-*.png … 14-*.png}.

### 007 · 2026-12-01 01:50 CET · Übergabe des Graybox-Durchstichs
- **Agent/Rolle:** ChatGPT / Gameplay
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** Branch mit Einzelcommits und Abnahmebelegen übergeben; nicht mergen oder pushen.
- **Ergebnis:** Code: 67c509b, e9286bf, c705470, 1cbd2d3; Test: c461d81. T1, T3, S3, U1, W2, W3, W4, W6, W7 im Graybox-Stand geprüft; U2 visuell grün, akustisch noch offen (stummer Audio-Platzhalter). Keine Fremdassets, keine Vertragsdatei geändert.
- **Belege:** npm run typecheck und npm run build grün; dist 578103 Byte inklusive Verzeichniseinträge. Audio-Aufruf: src/gameplay/desk.ts:50–51; Stubs: src/audio/index.ts:10–13.

### 008 · 2026-12-01 02:07 CET · Spielmechaniken M2 begonnen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 022 vollständig gelesen und Bereichsskill neu geladen.
- **Ergebnis:** Basis d762e3b laut Folgeauftrag, statt 591e8c1 aus Prompt. Vorhandene node_modules im eigenen Worktree verlinkt; nichts installiert.
- **Belege:** Branch r1/gameplay/m2, Worktree _wt/r1-gameplay-m2.

### 009 · 2026-12-01 02:08 CET · Echte Innenräume statt Graybox
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 022: Gameplay M2
- **Ergebnis:** Kamin und Baumkerzen verwenden World-Controls; bei Türen wird der aktive Raum gesetzt. Strumpf, Päckchen und Grammophon haben eigene Aktionen. Ofen und Werkbank nutzen World-Anker; Altarkerzen schalten den vorhandenen Flammen-Cutout (kein öffentliches Control).
- **Belege:** npm run typecheck grün; Browserprüfung folgt mit M2-Test.

### 010 · 2026-12-01 02:09 CET · Schneebälle und Treffervertrag
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 022: Gameplay M2
- **Ergebnis:** Ball- und Spritzerpools sind instanziert. Bewegte NPC-Ziele können sich mit registerSnowballTarget(ctx, id, getPos, radius) anmelden; bis dahin dienen geteilte Außen-NPC-Anker als Fallback, da Interact keine Enumeration anbietet.
- **Belege:** npm run typecheck grün. Reaktionen liegen beim parallelen NPC-Zweig.

### 011 · 2026-12-01 02:09 CET · Rutschen auf dem zugefrorenen Teich
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 022: Gameplay M2
- **Ergebnis:** Auf POND bleibt die horizontale Geschwindigkeit nach Loslassen erhalten und klingt in rund zwei Sekunden ab. Figur schert leicht aus, Klang ist höher; die Eishöhe entspricht der World-Oberfläche. Land bleibt direkt steuerbar.
- **Belege:** npm run typecheck grün.

### 012 · 2026-12-01 02:10 CET · Dorfplatz und Beben von innen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 022: Gameplay M2
- **Ergebnis:** Die Glocke schwingt im bestehenden World-Mesh. Jede Laternenposition schaltet bewusst alle acht gemeinsam (geteiltes World-Material). Q sendet das vereinbarte Shake-Event, wackelt nach der Kameraführung und hat drei Sekunden Sperrzeit.
- **Belege:** npm run typecheck grün; app.ts: eine verdrahtende Zeile.

### 013 · 2026-12-01 02:11 CET · Fußspuren im Schnee
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 022: Gameplay M2
- **Ergebnis:** Schrittpaare folgen dem Geländeverlauf; auf Eis, dem gepflasterten Platz und in Innenräumen keine Abdrücke. Der Ringpuffer ersetzt die ältesten Abdrücke.
- **Belege:** npm run typecheck grün.

### 014 · 2026-12-01 02:11 CET · Zwölf Goldsterne versteckt
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 022: Gameplay M2
- **Ergebnis:** Acht Sterne draußen und je einer in vier Innenräumen. Der Dachstern wird nur im Schlitten durch Berührung gesammelt; andere reagieren auf E oder Berührung. Deaktivierte Häuser und Schlitten erhalten erreichbare Ersatzplätze. stars=true ist die genehmigte Konfigurationsausnahme.
- **Belege:** npm run typecheck grün.

### 015 · 2026-12-01 02:19 CET · M2-Abnahme und NPC-Schnittprobe
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 022: Gameplay M2
- **Ergebnis:** Playwright prüft Wurfbogen, acht Spritzer, Boden und Elf, E-Aktionen in vier Räumen, Teich, Glocke, Laternen, Q, Fußspuren und alle zwölf Sterne. Dachstern wird tatsächlich angeflogen. Der erste E2E-Lauf erwartete noch Sterne 0/0; die Assertion berücksichtigt jetzt das Stars-Flag. Im Test wurde außerdem die Gruppierung der Glocke unter plaza und die Sichtbarkeit pausierter Innenraumsterne präzisiert. NPC 3cc2c95 wurde nur in eine Kopie unter _work übernommen; der erste Süd-Anflug auf den versetzten Elf traf den Hauscollider, der korrigierte Wurf vom Platz löst die sichtbare Elf-Reaktion aus. Kein Merge oder Push.
- **Belege:** npm run typecheck und npm run build grün; Gameplay M2 OK (9–179 Draw Calls, Eis 1,70 m vs. Land 0,00 m, 12/12); E2E OK inkl. Pointer Lock (10–209 Draw Calls); NPC-Schnittprobe OK (9–243 Draw Calls). Jeweils 0 Konsolen-/Seiten-/HTTP-Fehler. Logs/Screenshots: shipitgithub/_work/gameplay/m2/. Implementierungscommits: fc835d3, c625d77, 677398f, 0b19653, a53bfc7, 168aee9.

### 016 · 2026-12-01 03:18 CET · Schlitten-Feedback N8 aufgenommen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 034 vollständig gelesen, Bereichsskill geladen.
- **Ergebnis:** Basis 1bed768 gemäß Folgeauftrag statt 2cf6bee im Briefing. Keine Installation; vorhandene Abhängigkeiten verlinkt.
- **Belege:** Branch r1/gameplay/schlitten-maus.

### 017 · 2026-12-01 03:18 CET · Maus-Pitch und vertikale Flugbewegung
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 034: Schlitten-Maussteuerung
- **Ergebnis:** Gedämpfter Pitch ±35° steuert zusammen mit Tempo und leichtem Auftrieb die Höhe. Maus nach oben hebt die Nase wie beim Blick zu Fuß; INVERT_MOUSE_Y ermöglicht die Umkehr. Space und Strg/C bleiben Zusatzsteuerung. Bank folgt gedämpft der Gierrate; Kamera übernimmt nur einen Teil.
- **Belege:** src/gameplay/sleigh.ts; Browserbelege folgen.

### 018 · 2026-12-01 03:19 CET · Flare, Ausgleiten und W-Start
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 034: Schlitten-Maussteuerung
- **Ergebnis:** Unter 2,5 m und 7 m/s stellt der Schlitten ohne Steigbefehl den Pitch waagerecht. Die auf Bodenabstand begrenzte Sinkrate fängt auch steile Anflüge ab. Am Boden gleiten die Kufen aus; E bleibt bis Tempo ≤2,5 gesperrt. W startet mit mindestens 14° Steigwinkel.
- **Belege:** src/gameplay/sleigh.ts; Browserbelege folgen.

### 019 · 2026-12-01 03:19 CET · Steuerungshinweise für Schlittenfahrt
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 034: Schlitten-Maussteuerung
- **Ergebnis:** Kurzer Einstiegstoast und situationsabhängiger Ausstiegs-Prompt erklären die Maussteuerung. CONTROLS_HELP ergänzt den Schlitten-Eintrag wie ausdrücklich erlaubt; Tastenbelegung unverändert.
- **Belege:** src/gameplay/sleigh.ts und src/config/controls.ts.

### 020 · 2026-12-01 03:31 CET · W4-Flugtest, Landung und Regressionen geprüft
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 034: Schlitten-Maussteuerung
- **Ergebnis:** Der neue Playwright-Test prüft vier Rentiere, Maus-X/Y, W-Start, Abfangen und Landen ohne Vertikaltasten, Space/Strg und E. E2E und M2 fliegen mit Maus-Pitch und bremsen per S; der Dachstern-Anflug führt Kurs und Höhe pro Frame nach. Zwei anfängliche Stern-Anflüge verfehlten den Stern wegen Drehbegrenzung bzw. Aufschwingen; die Nachführung korrigiert beides. Maus-Pitch im Stand wird bis zum Start gespeichert (Reset nur beim Aufsetzen). Zwei Läufe wegen Last ≥12 nicht gestartet; erfolgreiche Läufe nacheinander. Keine Änderungen an World oder parallelen Modulen.
- **Belege:** Implementierung a51e4a5, 496ca68, 08e77b3. Build inkl. tsc grün. Schlitten OK (Last 11,17; 32–72 Draw Calls; 6,23 m Steigflug, 1,19 m Höhenverlust, 0,000 m Bodenabstand). E2E OK inkl. Pointer Lock (Last 11,25; 4–127 Draw Calls; Umlenkung 52,57 m). Gameplay M2 OK inkl. Dachstern und HUD 12/12 (Last 11,93; 3–90 Draw Calls). Alle drei ohne Konsolen-, Seiten- oder HTTP-Fehler. Logs/Screenshots: shipitgithub/_work/gameplay/schlitten-maus/.

### 021 · 2026-12-01 06:16 CET · GPU-Linkfehler auf RTX untersuchen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Briefing 044 gelesen; maximal sechs GPU-Läufe zur Eingrenzung.
- **Ergebnis:** Objekt- und Programmzuordnung statt globaler Abschaltung der Schatten.
- **Belege:** Basis ad728ea; vorhandene Abhängigkeiten lokal verlinkt; kein Download.

### 022 · 2026-12-01 06:34 CET · Betroffene Fichtenschatten auf NVIDIA zugeordnet
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 044: sechs Eingrenzungsläufe auf RTX 5060 Ti.
- **Ergebnis:** Draw-Trace ordnet die Programme der Dorfbaumkrone und den Waldinstanzen zu. FrontSide, RGBA-Packing, nativer Three-Fehlerhook, deaktivierter Post-FX und Startframe ohne Schatten beseitigen den Fehler nicht. Bei separatem Depth-Packing treten zusätzliche Links an den Stämmen auf; Chromium meldet außerdem GPU state invalid nach WaitForGetOffsetInRange. Die tiefere Ursache ist damit nicht bewiesen.
- **Belege:** src/world/spruce.ts:25; src/world/village.ts:140 und :214–219. _work/qa/fps-gpu/044/{vorher,frontside,rgba,native,ohne-postfx,warmup}.log.

### 023 · 2026-12-01 06:34 CET · GPU-Fixkandidat verworfen, sechs Suiten geprüft
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 044: Verifikation und Übergabe.
- **Ergebnis:** Einmaliges Synchronisieren der GPU nach dem Upload der beiden Kronen-Geometrien vor dem ersten Schatten-Draw beseitigt die Linkfehler nicht. Experiment zurückgenommen. Keine Änderung der Weltoptik oder der Schattenparameter im Branch. Eigene Preview-Prozesse beendet; kein Merge/Push.
- **Belege:** RTX: erster Frame 3313 ms, 2 LINKFAIL + 2 Three-Konsolenfehler. Fixkandidat: ebenso 2 LINKFAIL, Mittel 175,7/173,5/166,4 FPS. Auf dem Diagnose-Branch Build und e2e, npc, gameplay-m2, fx, audio-ingame und sleigh grün; Logs und Screenshots unter _work/qa/fps-gpu/044/. T3 im NVIDIA-Pfad nicht erfüllt.

### 024 · 2026-12-01 06:42 CET · 044b: vollständige GPU-Shader gesichert
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Briefing 044b gelesen; GLSL und Positionsarrays am ursprünglichen Fehler sichern.
- **Ergebnis:** Hook speichert Shader-Typ und Quelle bereits bei WebGL-Einreichung. Der Treiber liefert nach dem Fehlschlag keinen gültigen Typ. Beide Quellenpaare vollständig; Positionsarrays beider Kronen exportiert.
- **Belege:** 044b/vorher.log: 45/46 LINKFAIL, 3287 ms, 166,5/165,6/166,4 FPS Mittel. fail-{45,46}-{v,f}.glsl und crowns.json in _work/qa/fps-gpu/044b/.

### 025 · 2026-12-01 06:44 CET · 044b: Minimal-Repro trennt Shadertext vom Spielzustand
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Reines Three.js mit PCF und separatem Kontext je Variante, dazu direkter Replay der gesicherten GLSL-Quellen.
- **Ergebnis:** Alle neun Varianten linken auf beiden Backends fehlerfrei. Isolierter Shadertext, DoubleSide und Positionsgeometrie mit Instancing genügen nicht zur Reproduktion.
- **Belege:** GPU_CAPTURE_DIR=… node tests/tools/gpu-repro.mjs; 044b/repro.log: 0 Fehler auf echter RTX 5060 Ti/Vulkan und SwiftShader.

### 026 · 2026-12-01 13:12 CET · Weltgerüst N10 begonnen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Briefing 045a und Maßvorgaben.
- **Ergebnis:** Dorfkern bleibt unskaliert. Vorher-Bilder mit unverändertem Build.
- **Belege:** Basis 85cb3a1, _work/weltgeruest/vorher/.

### 027 · 2026-12-01 13:12 CET · Freigegebene Weltmaße und Kamerarahmen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 045a: Weltgerüst
- **Ergebnis:** R=120, Mitte y=36, Grundfläche mit Nennradius 114 und unveränderten Kernkoordinaten. Räume auf -116: Böden 24 m über Tisch und höchste Decke unter -107, also unter der Glaskugel. Außenkamera behält den aus Sicht des Schreibtischs alten relativen Rahmen.
- **Belege:** y_min=-84, (0+84)/240=35 %, π·114²=40828 m².

### 028 · 2026-12-01 13:13 CET · Weltverbraucher und optischen Maßstab angepasst
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 045a: Weltgerüst
- **Ergebnis:** Terrain mit 94 Ringen und 144 Segmenten; Verwehungen wandern zum neuen Rand. Kameraclips und Schreibtischpose folgen dem neuen Maß. Kuppel-Capture sowie Glas-Dicke, Absorption und Kerzenglanz skalieren; Schnee bleibt im Schnittkreis. Richtungslicht, spielernahe Schattenbox und Winkelgrößen der Sterne bleiben absolut bzw. winkelbasiert. Foundation, Finish und Fluggrenzen beziehen Maße schon aus dem Layout.
- **Belege:** npm run typecheck grün.

### 029 · 2026-12-01 13:19 CET · Kameraaufnahmen und Regressionspfade migriert
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 045a: Weltgerüst
- **Ergebnis:** R9 und Medienaufnahmen transformieren Posen in den neuen Präsentationsrahmen. R9 belegt Einflug und H5; E2E misst den Kuppelabstand am Layout. Leeres Vorland erhält gröbere Terrain-Ringe bei gleichbleibendem Detailabstand im Dorfkern. Zwei GPU-Läufe bleiben fehlerfrei, der zweite liefert Mittel 103,3/104,1/101,3 FPS; die Ringzahl allein erklärt das verfehlte 150-FPS-Ziel nicht.
- **Belege:** npm run build und r9-shots.mjs grün; GPU-Protokoll _work/weltgeruest/fps-gpu.log.

### 030 · 2026-12-01 15:38 CET · Hütten-Kamera Phase 1 begonnen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Briefing 052 und Schnittstelle von 051 gelesen.
- **Ergebnis:** Zweig von 058cfb0; cabin bleibt standardmäßig aus. Test gegen Stub, keine Änderung an der parallelen Hütte.
- **Belege:** Worktree _wt/r1-engine-huette-kamera.

### 031 · 2026-12-01 15:38 CET · Sitzkamera und CabinApi
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 052: Hütten-Kamera
- **Ergebnis:** Gedämpftes Pointer-Drag für Maus und Touch mit 360° Yaw, Pitch −55°/+35°, Atembewegung und Klickschwelle. Die Sitzpose ist 1,15 m über Boden und 0,55 m vor der Kugel; Rückflug endet dort. Alter Orbit bleibt der Standard.
- **Belege:** npm run typecheck grün.

### 032 · 2026-12-01 15:39 CET · Blick-und-Klick mit Stub und Hinweis verdrahtet
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 052: Hütten-Kamera
- **Ergebnis:** Ein Raycast auf CabinApi-Ziele zeigt den Hinweis und einen projizierten Lichtpunkt. Kamin blendet im Teststub einen warmen Lichtschein und Knistern ein; Fensterfahrt dauert 1,2 s. Kerze und Lampenlicht schalten über Controls. Erster Kugel-Klick schüttelt, der nächste startet den Einflug. Start und Schütteln behalten ihre Buttons.
- **Belege:** npm run typecheck grün; Debug-Snapshot und Test-Zielführung nur unter ?debug.

### 033 · 2026-12-01 15:42 CET · Sitzsteuerung und Blickaktionen per Browser geprüft
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 052: Hütten-Kamera
- **Ergebnis:** Playwright prüft über 360° gedämpften Maus-Drag, Touch, Pitch-Grenzen, Atmung und getrennte Klicks. Alle fünf Ziele, beide Fenster-Rückwege, Kugel-Einflug, Sitzpose nach Rückflug und die bisherigen UI-Buttons sind getestet. Der Hinweis folgt beim Hover ausschließlich dem Mausstrahl; ohne Mausposition gilt die Bildmitte.
- **Belege:** tests/cabin.mjs grün, 0 Konsolen-/Seiten-/HTTP-Fehler. _work/huette-kamera/{cabin.log,01-hinweis.png,02-fenster-lehnen.png}.

### 034 · 2026-12-01 15:56 CET · Hütten-Kamera und Regressionen abgeschlossen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 052: Abnahme gegen CabinApi-Stub und Kompatibilität ohne Flag.
- **Ergebnis:** K2/K3 im Stub geprüft. Der eigentliche Hüttenbauer 051 bleibt separat; im Stub gibt es keine Kamin-Geometrie und keine eigenen Kaminschatten. Testserver beendet, bestehende Projektseite unverändert.
- **Belege:** 64df5bf, 5974512, e3c0f3d; Build, cabin sowie e2e, npc, gameplay-m2, fx, audio-ingame und sleigh grün. Logs und Bildschirmfotos in _work/huette-kamera/.

### 035 · 2026-12-01 17:12 CET · GPU-Depthfehler auf Schattendomänen eingegrenzt
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 054: Hütten-Technik
- **Ergebnis:** GPU-Trace: Ordinal 103 cabin-timber und 104 forest-instances. Mond-Priming, PMREM beim ShadowMap-Render lösen und PMREM später backen helfen nicht. Hüttenlicht-Shadowkameras lassen nun nur die vorgesehenen Raumblocker zu; der Farbdurchlauf und der Dorfmond bleiben unverändert.
- **Belege:** gpu-layer.log: RTX/Vulkan, 0 LINKFAIL, Mittel 114,7/116,3/115,0 FPS.

### 036 · 2026-12-01 17:14 CET · Draw-Call-Budget im festen K1-Bild abgesichert
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 054: Hütten-Technik
- **Ergebnis:** Ziel bereits durch die Schattendomänen erreicht, kein zusätzliches Geometrie-Batching nötig. Kamerawerkzeug bricht bei mehr als 240 Draw Calls in k1-totale ab.
- **Belege:** Mittel vorher/nachher: Totale 262/231, Kamin 158/127, Fenster 75/44, Kamin aus 118/118.

### 037 · 2026-12-01 17:18 CET · GPU-Budget an echten Szenen verifiziert
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 054: Hütten-Technik
- **Ergebnis:** Altes Werkzeug versuchte verbotene Zustandswechsel und hielt Stationen fälschlich für Dorf/Finale. Nun kontrollierter Einflug und Rückflug, Zustandsassertion und Finale-FX-Nachweis. FPS_MIN_MEDIUM aktiviert das projektspezifische Budget; Schattenflackern bleibt unverändert.
- **Belege:** RTX/Vulkan Mittel mit Hütte 119,1/128,9/128,8 FPS, keine Fehler; ohne Flag siehe nach-gpu-aus.log.

### 038 · 2026-12-01 17:20 CET · Startzeit ohne Hütten-Flag gemessen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 054: Hütten-Technik
- **Ergebnis:** E2E meldet 5721 ms bis zum ersten Frame ohne Flag bei Startlast 1,35. Die Hütte und ihr PMREM werden ohne Flag nicht erzeugt; kein Eingriff in den Standardstart nötig. SHIPIT_FIRST_FRAME_MS ermöglicht strengere Abnahme ohne Änderung des bisherigen Standards.
- **Belege:** e2e.log: erster Frame 5721 ms. Paarvergleich (zwei Modelle, Gegenprobe) 4× Gleich, vollständiger Wortlaut unter _work/huette-technik/bewertung.md.

### 039 · 2026-12-01 18:57 CET · R3-Start: Hüttenreflexion kleiner backen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Hütten-Technik: Startzeit R3
- **Ergebnis:** Start backt synchron einmal die gesamte Hütten-Kopie in sechs Richtungen, inklusive PMREM-Filterung bei bisher 256 je Seite. 128 reduziert die Texelzahl auf ein Viertel. Szene, Lichter und Belichtung der Reflexion bleiben gleich.
- **Belege:** src/world/cabin/environment.ts; Lead-Basis 1481 ms für PMREM mit Hütte, 52 ms ohne.

### 040 · 2026-12-01 18:57 CET · R3-Start: Schatten ohne doppelten Filmrender vorbereiten
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Hütten-Technik: Startzeit R3
- **Ergebnis:** Der erste Kaltstart erzeugte Schatten und einen kompletten Farb-/Transmissions-/Post-FX-Pass ohne PMREM und danach erneut mit PMREM. Hütten-Warmup rendert für die Schatten in ein temporäres 1×1-Ziel mit einfacher Materialüberschreibung nur für den Farbdurchlauf. Tiefenmaterialien, Schattenauflösung, Beleuchtungswechsel und normaler Startpfad bleiben erhalten.
- **Belege:** Typecheck und Build grün. GPU- und Browserabnahme separat unter Sperre.
### 039 · 2026-12-01 17:57 CET · D1: Mattes Gelände und niedriger Dunst
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 062: Dorf D1 und D3
- **Ergebnis:** Dunkle blaue Spuren und raue Texturproben ersetzten bei Flag an die alten spiegelnden Rillen: hochrauer Schnee, zwei nicht periodische Rauschskalen, unregelmäßig auslaufende Spuren, seltene Glitzerpunkte. Bodendunst setzt in der Tiefe und unter drei Metern zu. Pflaster und Flag-aus-Pfad bleiben erhalten.
- **Belege:** Build inkl. Typprüfung; A/B und Suiten separat.

### 040 · 2026-12-01 17:59 CET · D3: Instanzierte warme Laternenhöfe
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 062: Dorf D1 und D3
- **Ergebnis:** Zwei additive Instanzbatches ohne Punktlichter, Geländegefälle wird pro Fleck berücksichtigt. Der Laternen-Schalter und der Spielzustand steuern Sichtbarkeit. addGlow nimmt Dorfposition, Farbe und Radius für D4 an.
- **Belege:** npm run build grün; Bilder und GPU-Regression folgen.

### 041 · 2026-12-01 18:00 CET · A/B-Aufnahmen und Laternenschalter-Prüfung
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 062: Dorf D1 und D3
- **Ergebnis:** Aufnahmewerkzeuge akzeptieren SHIPIT_FLAGS, R9 optional einen separaten Build für D1. Gameplay M2 prüft mit gesetztem Flag zusätzlich die Sichtbarkeit beider Glow-Batches über ihre Gruppe.
- **Belege:** D1- und D3-Build grün; Logs unter _work/dorf/.

### 042 · 2026-12-01 18:22 CET · D1/D3: Abnahmegrenzen dokumentiert
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 062: Schnee, Dunst und Laternen vergleichen.
- **Ergebnis:** D1 trifft materialtechnische Ziele, aber beide Bildmodelle bevorzugen den Ausgangsschnee; D3 gewinnt mit Gegenprobe. D1/D3 bleiben standardmäßig aus. Flag-aus rendert unveränderte Shader und keine Glow-Daten; Pixelidentität animierter Aufnahmen nicht behauptet.
- **Belege:** 4435472, cfc149d, ed118b6. RTX ohne Link-/Konsolenfehler; Lastsprünge verhindern belastbare p95-Abnahme. Dorf 151/151/153, Hütten-Totale 231. Fog p2 16/16. Gameplay M2 und NPC grün, E2E 10693 ms, FX unvollständig, Sleigh wegen Last nicht gestartet. _work/dorf/.

### 043 · 2026-12-01 18:26 CET · D1 Nacharbeit: Pulverstruktur und Helligkeit
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 062: Dorf D1 und D3
- **Ergebnis:** Originales Windrelief und Normaltextur bleiben erhalten. Helle, leicht kühle Albedo und rotierter, nichtperiodisch gewichteter Detailmaßstab brechen Wiederholung. Rauheit bleibt 0,96, D3 unverändert.
- **Belege:** npm run build grün; Abnahme über die gemeinsame Testsperre.

### 044 · 2026-12-01 18:44 CET · GLSL-Compileprobe korrigiert
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 062: Dorf D1 und D3
- **Ergebnis:** Aufnahme mit Flag an meldete GLSL-Syntaxfehler: patch ist reserviert. Variable umbenannt; erste Bilder mit fehlerhaftem Shader sind keine Abnahme.
- **Belege:** build-korrigiert.log; neuer Sammellauf über dieselbe Testsperre.

### 041 · 2026-12-01 19:06 CET · Trailerparameter und Ausgabegrenzen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Trailer R2-LOOK
- **Ergebnis:** CLI validiert Dauer und Flags; unbekannte Flags werden ignoriert. Screenshots können separat ausgegeben werden, Rohframes erhalten je Lauf ein eigenes Verzeichnis. Renderpfad und Medienprüfung folgen in den nächsten Teilstücken.
- **Belege:** node --check tests/tools/media-capture.mjs.

### 042 · 2026-12-01 19:07 CET · Deterministischer R2-Trailerschnitt
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Trailer R2-LOOK
- **Ergebnis:** Tabelle mit acht Einstellungen und Ereignissen; Einflug behält 4,5 s mit Linse bzw. 3,5 s ohne. Drei HUD-freie PNGs zeigen Totale, Glasübertritt und Dorfplatz. Die Hüttenkameras haben einen Schreibtisch-Fallback für das ausgeschaltete Flag.
- **Belege:** node --check grün, Browserprobe separat.

### 043 · 2026-12-01 19:08 CET · Schnittabhängige Musik und Finale-Siegel
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Trailer R2-LOOK
- **Ergebnis:** Vier vorhandene Lyria-Tracks am Wechsel Dorf/Schlitten/Finale mit 0,65 s Überblendung, Schlussfade und Audio auf Framezahl getrimmt. Schlussbild nutzt das vorhandene Wettbewerbssiegel; kein neues Asset.
- **Belege:** node --check grün; vollständigen Trailer rendert der Lead.

### 044 · 2026-12-01 19:09 CET · Medienprüfung auf R2-LOOK umgestellt
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Trailer R2-LOOK
- **Ergebnis:** Verifier prüft 20–30 s, H.264 in 1080p, AAC, Synchronität und Größenbudget. Standbildprüfung kann ohne Video laufen. Die Anleitung dokumentiert Schnitt, Sperre und Ausgabepfade.
- **Belege:** node --check grün.

### 045 · 2026-12-01 19:20 CET · Waldring-Flug als echte Spielsequenz
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Trailer R2-LOOK
- **Ergebnis:** Ein deterministischer, unsichtbarer Vorspann gewinnt Höhe und richtet den Schlitten auf den Wald aus. Die Verfolgerkamera liest den Zustand direkt beim Rendern und benötigt keinen zusätzlichen Simulationsschritt.
- **Belege:** node --check und git diff --check grün.

### 052 · 2026-12-01 21:22 CET · Virtuelle Eingaben für Touch
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 070: Touch-Steuerung
- **Ergebnis:** virtual(action, down) setzt eigene gehaltene und einmalige Aktionen; look(dx, dy) speist dieselben Blickdeltas wie die Maus. Loslassen einer Quelle löscht die andere nicht.
- **Belege:** Input-API in src/core/input.ts.

### 053 · 2026-12-01 21:22 CET · Touch-Oberfläche und automatische Erkennung
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 070: Touch-Steuerung
- **Ergebnis:** Pointer-Capture trennt Stick, Wischen und Tasten beim Mehrfingerbetrieb. Stickrichtung wird auf bestehende Aktionen abgebildet; ab 85 Prozent sprintet die Figur. Interaktion zeigt das aktuelle Ziel, Steigen/Sinken passen zum Schlitten. Bedienung ist DOM-basiert, ohne zusätzliche Draw Calls.
- **Belege:** npm run typecheck.

### 054 · 2026-12-01 21:23 CET · Pointer Lock auf Touch übersprungen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 070: Touch-Steuerung
- **Ergebnis:** Zentrale Sperre in createInput verhindert Lock-Aufrufe und Lock-Verlust-Pause auf Touch; Desktop-Aufrufe bleiben unverändert.
- **Belege:** src/core/input.ts und app.ts.

### 055 · 2026-12-01 21:23 CET · Schreibtisch-Gesten und bestehende Hüttenbedienung
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 070: Touch-Steuerung
- **Ergebnis:** Wenn die Hütte aus ist, bedient Ziehen die bestehende Parallaxe; Start/Schütteln bleiben native Buttons. Die Hütte nutzt unverändert ihre eigenen Pointer-Gesten. Nur der Spielcanvas sperrt native Gesten, kein globales Zoomverbot.
- **Belege:** npm run build grün; Browserprüfung folgt.

### 056 · 2026-12-01 21:24 CET · Playwright-Geräteprobe ohne Tastatur
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 070: Touch-Steuerung
- **Ergebnis:** Drei Gerätekontexte, echte Touch-Events, Mehrfingerbetrieb, Abbruch, Schreibtisch/Hütte und beide Spielmodi. Screenshots ohne Änderung an der Produktionsszene.
- **Belege:** node --check grün; Browserlauf unter gemeinsamer Sperre.

### 057 · 2026-12-01 21:35 CET · Touch- und Desktop-Abnahme abgeschlossen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 070: Touch-Steuerung
- **Ergebnis:** Der erste emulierte Mehrfingerlauf verfehlte den Blicknachweis. Ein Einzelwisch und mehrere getaktete Schritte auf der Blickfläche belegen beide Pfade ohne Änderung des Builds. Drei Geräteprofile grün, Desktop mit echtem Pointer Lock ebenfalls grün.
- **Belege:** touch OK bei Last 13,50; E2E 10,23, Gameplay M2 13,48, Sleigh 14,80 jeweils grün. Logs und Screenshots unter _work/touch/. Physische iOS-Geräte nicht geprüft.

### 058 · 2026-12-02 00:25 CET · Hütten-PMREM auf geladene Texturen warten lassen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 071: Starttexturen
- **Ergebnis:** Vorher wurden in der GPU-Kaltstartprobe 14 von 22 Hüttenmaps als fehlend gezählt. PMREM klonte synchron dieselben noch unvollständigen Materialien. Jetzt sind die Maps der Hütte vor PMREM und erstem Spielbild dekodiert und hochgeladen; kein Warten auf Dorf-GLBs.
- **Belege:** GPU-Zwischenprobe: 22/22 Maps, erster Frame 5647 ms, keine Konsolenfehler. Vorprobe verlor den WebGL-Kontext; kein gültiger visueller Vorhervergleich.

### 059 · 2026-12-02 00:25 CET · Rückwärtige Blockbohlenecken geschlossen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 071: Starttexturen
- **Ergebnis:** Hinter den gerundeten, quer aufeinanderstoßenden Blockbohlen sitzen zwei gewebefarbene Fugenstücke im bestehenden Chinking-Batch. Kein zusätzlicher Draw Call, kein Eingriff in die Fensteröffnung.
- **Belege:** Quelle: room.ts; Build grün. Bildanalyse sah Stamm, aber einen blauen Rand an der Bodenecke.

### 060 · 2026-12-02 00:25 CET · GPU-Kaltstart als Regression abgesichert
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 071: Starttexturen
- **Ergebnis:** Playwright verzögert lokale Hüttenmaps und prüft beim ersten Frame tatsächliche Bereitschaft, GPU-Backend, Startzeit und Draw Calls. PIL vergleicht dieselben drei Perspektiven gegen den Stand nach einem Rundflug.
- **Belege:** Erster Fixstand: 5647 ms, 0 fehlende Maps und Pixeldifferenzen 1,95 / 6,00 / 2,93. cabin und e2e grün; finale Eck-Geometrie separat prüfen.

### 061 · 2026-12-02 00:40 CET · 071b: Eckfugen an World zurückgegeben
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 071: Starttexturen
- **Ergebnis:** Revert von 7ba2106; die Wand-Boden-Fuge bleibt bei Auftrag 072b.
- **Belege:** Bläulicher Saum: _work/start-texturen/final/start-texturen/start-baum.png.

### 062 · 2026-12-02 00:40 CET · 071b: Hütten- und Dorfbaum-Materialien getrennt
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 071: Starttexturen
- **Ergebnis:** Die Dorfatmosphäre schrieb ihren Shader in die gemeinsamen Fichtenmaterialien. Der Dunstwert begann bei 1 und blieb nach dem Dorfbesuch bei 0,34 bzw. nach dem Rückflug bei 0. Die Hütte erhält pro Fichtenmaterial eine eigene Kopie vor dem Dorfbau. Ein Fehler im Textur-Warmup lässt den Start weiterlaufen.
- **Belege:** Build und Typprüfung grün. GPU-Vergleich folgt.

### 063 · 2026-12-02 00:48 CET · 071b: Fensterkacheln und Grünanteil geprüft
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 071: Starttexturen
- **Ergebnis:** 32×32-Kacheln im Fensterbereich statt eines alleinigen Vollbildmittels. Grünwert misst den Grünüberschuss gegenüber Rot und dem Rot-Blau-Mittel, damit blaues Mondlicht nicht als fehlendes Grün zählt. Derselbe Test verwirft den 071-Altstand und besteht mit der Materialtrennung.
- **Belege:** Alt 114,76/255 und 0,01→2,58 % Grün; neu 4,65/255 und 2,57→2,58 %. GPU 5763 ms, 22/22 Maps, cabin und e2e grün. GPT-5: Yes. The trees in the top and bottom images have the same color and texture.

### 064 · 2026-12-02 02:11 CET · 077: Roh-WebGL und Spiel getrennt messen
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 077: Vulkan-Kaltstart
- **Ergebnis:** Frische Browserprofile, SystemInfo und rohe WebGL2-Gegenprobe. Das Aufnahmemodul beobachtet Kontextverlust und wartet auf einen stabilen Frame; Diagnosefehler bleiben sichtbar.
- **Belege:** node --check grün; GPU-Matrix folgt.

### 065 · 2026-12-02 02:33 CET · 077: Roh-WebGL reproduziert den NVIDIA-Kontextverlust
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 077: Vulkan-Kaltstart
- **Ergebnis:** SystemInfo erst nach dem Kaltstart abfragen: Die früh instrumentierte Serie blieb fehlerfrei, die spätere Gegenprobe reproduziert den Verlust 3/3 ohne Three.js und 3/3 im Spiel. Ohne Surface-Schalter, ohne Hütte, ohne PMREM sowie ohne Vorab-Uploads tritt der Verlust weiterhin auf. Der Aufnahmehelfer wartet auf Restaurierung und zwei Sekunden Ruhezeit; ein absichtlich ausgelöster Verlust in SwiftShader bestätigt den Pfad. Kein spekulativer Eingriff in src.
- **Belege:** varianten.jsonl, browser-varianten.log und nachkontrolle/matrix.jsonl unter _work/kaltstart. Im Spiel invalid GPU state nach WaitForTokenInRange, kein belegter Prozessabsturz. GL/EGL fiel auf SwiftShader zurück; sichtbarer Browser nicht prüfbar.

### 066 · 2026-12-02 02:34 CET · 078: GPU-Aufnahme wartet auf stabilen Kontext
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 078: Wettbewerbsmedien
- **Ergebnis:** watchGpuPage vor jeder Navigation und waitForGpuPage mit manueller Uhr vor den Shots. Standbilder nutzen bei MEDIA_GPU=vulkan ebenfalls die NVIDIA-GPU.
- **Belege:** node --check grün.

### 067 · 2026-12-02 02:36 CET · 078: Abgabenamen und technische Prüfung abgesichert
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 078: Wettbewerbsmedien
- **Ergebnis:** Erster Lauf restaurierte den Kontext, wurde aber wegen Kaltstartfehlern vor Encoding abgebrochen. GPU-Prozess wird nun vor Navigation über SystemInfo initialisiert. Strikte Fehlerprüfung bleibt. PNG-Namen und Motive bleiben zur bestehenden Abgabe kompatibel.
- **Belege:** Syntaxprüfungen grün; lauf.log dokumentiert die verworfene Probe.

### 068 · 2026-12-02 02:40 CET · 078: Finalen GPU-Mediensatz registriert
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 078: Wettbewerbsmedien
- **Ergebnis:** Vier alte Dateien unter ihren bisherigen Namen ersetzt. Keine neuen Fremdassets, keine Flag-Overrides. Medienregister ausschließlich ergänzt und Credits im Worktree neu erzeugt.
- **Belege:** Vulkan-Render mit 25,000 s, AAC, 750 Frames, 0 schwarze Frames; Gesamtbudget 23.451.598 Byte. Eine GPT-5-Teilnote 6/10 beim Fenster bleibt unter dem Ziel.

### 069 · 2026-12-02 02:41 CET · 078: Medienabgabe und Bedienung dokumentiert
- **Agent/Rolle:** schneekugel-engine / Gameplay
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 078: Wettbewerbsmedien
- **Ergebnis:** Dokumentation nennt die unveränderten Dateinamen, neue Aufnahmemotive und Standardflags. Der Discord-Entwurf nennt Hütte, Wunschzettel, Glasflug und Touch.
- **Belege:** media-verify auf den eingecheckten Medien grün, siehe _work/medien-078/verify.log.
