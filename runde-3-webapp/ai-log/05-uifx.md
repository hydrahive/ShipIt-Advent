# KI-Log: UI/FX (Runde 3)

Format und Regeln: `ai-log/README.md`. In Runde 3: Stil, Deko und Elf (fx, 003/010/016).

### 001 · 2026-12-14 00:10 CET · feat(r3): Elfenwerkstatt mit Typografie und Komponenten festlegen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-fx-stil.md
- **Ergebnis:** Gemeinsame Klassen und Kontrastpaare für alle Seiten bereitstellen.
- **Belege:** docs/STIL.md, src/styles/basis.css

### 002 · 2026-12-14 00:12 CET · feat(r3): Schnee, Licht und Elfentipps an Ereignisse anbinden
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-fx-stil.md
- **Ergebnis:** Schmuck separat steuern und Bewegungswünsche respektieren. Paketlizenz des Titelfonts korrigiert.
- **Belege:** src/deko/index.ts, src/styles/deko.css, docs/STIL.md

### 003 · 2026-12-14 00:14 CET · feat(r3): Drei freigestellte Elfenposen für Backtipps einsetzen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-fx-stil.md
- **Ergebnis:** Ein gemeinsamer Figurenbogen hält die drei Posen konsistent.
- **Belege:** analyze_image: sauber freigestellt, anschließend 6 px Rand ergänzt. Prüfsummen in ai-log/assets.jsonl.

### 004 · 2026-12-14 00:17 CET · test(r3): Musterseite und Deko auf Touch und Desktop prüfen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-fx-stil.md
- **Ergebnis:** GPU-Test belegt Bewegung, Bedienung und Schriftladen; Elf als Tab-Icon verhindert fehlenden Favicon-Abruf.
- **Belege:** Lokaler main.ts-Einhang; npm run build und SHIPIT_PORT=18263 mit-sperre.sh node tests/deko.mjs grün, RTX 5060 Ti, 0 Fehler; _work/qa/r3-fx-stil/{handy,desktop}.png.

### 005 · 2026-12-14 00:39 CET · fix(r3): Elfentipps nach Ort wählen und kurz anzeigen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/010-fx-elf-feinschliff.md
- **Ergebnis:** Der Elf wartet nach Routenwechseln acht Sekunden, außer bei direktem Tipp. Schließen per Kreuz, daneben oder Escape.
- **Belege:** src/deko/index.ts; GPU-Prüfung nach Layoutschritt.

### 006 · 2026-12-14 00:39 CET · fix(r3): Sprechblase und beleuchtete Figur am Buchrand halten
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/010-fx-elf-feinschliff.md
- **Ergebnis:** Auf schmalen Flächen erhält der Tipp Platz unter dem Buch. Lichter lassen die Menüseite frei.
- **Belege:** src/styles/deko.css; Rechteckprüfung folgt.

### 007 · 2026-12-14 00:40 CET · test(r3): Elf und Buch auf drei GPU-Formaten vermessen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/010-fx-elf-feinschliff.md
- **Ergebnis:** Rechtecke von Papier, Nummern, Fußleiste und Reitern gegen Blase, Figur und Zahnrad prüfen.
- **Belege:** tests/deko.mjs, drei Routen einschließlich Einband ohne sichtbare Fußleiste.

### 008 · 2026-12-14 00:42 CET · fix(r3): Platz an Zeilenzahl anpassen und Buchklick erhalten
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/010-fx-elf-feinschliff.md
- **Ergebnis:** Der freie Streifen folgt der gemessenen Blase. Erst der Klick schließt sie, damit das Buch unter dem Finger nicht vorzeitig verrutscht.
- **Belege:** src/deko/index.ts, src/styles/deko.css; erste GPU-Matrix auf 80abca3 grün.

### 009 · 2026-12-14 00:42 CET · test(r3): Kontrast, Tippdauer und reduzierte Bewegung nachweisen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/010-fx-elf-feinschliff.md
- **Ergebnis:** Auf echte Buchseiten warten, AA messen und beim Weiterblättern ohne Bewegung auf Faltstreifen prüfen.
- **Belege:** tests/deko.mjs; anschließender GPU-Lauf mit Port 18263.

### 010 · 2026-12-14 00:43 CET · docs(r3): GPU-Nachweis für Elf und Sprechblase festhalten
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/010-fx-elf-feinschliff.md
- **Ergebnis:** Neun Ansichten auf drei Formaten ohne Rechteckkonflikt; Kontrast 17,73:1. Touch auf Handy und Tablet, Maus auf Desktop.
- **Belege:** npm run typecheck, npm run build, SHIPIT_PORT=18263 mit-sperre.sh node tests/deko.mjs: Exit 0, fehler:[], Vulkan RTX 5060 Ti. Lokal _work/qa/r3-fx-elf/{handy,tablet,desktop}-{einband,inhalt,suche}.png und test.log.

### 011 · 2026-12-14 01:08 CET · feat(r3): Zahnrad auf ein genähtes Werkstattschild setzen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/016-fx-gestaltung-elf.md
- **Ergebnis:** Zehn Pixel Abstand trennen die Figur vom rot-goldenen Einstellknopf.
- **Belege:** Vorher auf fba0186: _work/qa/r3-fx-gestalt/vorher-{handy,desktop}-*.png; src/styles/deko.css.

### 012 · 2026-12-14 01:08 CET · feat(r3): Elfen und sechs Kritzeleien am Papierrand platzieren
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/016-fx-gestaltung-elf.md
- **Ergebnis:** Drei Posen begleiten die Seiten; zufällige Motive bleiben in den freien Kopfecken.
- **Belege:** src/deko/rand.ts und src/styles/deko.css; vorhandene registrierte Elfengrafiken.

### 013 · 2026-12-14 01:09 CET · feat(r3): 21 gezeichnete Ernährungszeichen und Plaketten liefern
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/016-fx-gestaltung-elf.md
- **Ergebnis:** Eindeutige Schlüssel und Klartext ersetzen die gemischten Präfixe ohne Änderungen an der Datenquelle.
- **Belege:** src/deko/symbole.ts; SVG-Pfade als Quellcode, keine Fremdassets.

### 014 · 2026-12-14 01:09 CET · feat(r3): Papierfelder mit Federstrich und Caveat gestalten
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/016-fx-gestaltung-elf.md
- **Ergebnis:** Die Felder behalten die lesbare Eingabeschrift und den zweifarbigen Fokus.
- **Belege:** src/styles/basis.css, nur Formularfelder innerhalb des Buchpapiers.

### 015 · 2026-12-14 01:10 CET · fix(r3): Lichterkette und Bedienleiste getrennt anordnen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/016-fx-gestaltung-elf.md
- **Ergebnis:** Eine eigene Zeile hält die Lichter frei; das Timerband lässt links Platz für die Lesezeichen.
- **Belege:** src/timer/timer.css nur oberer Versatz und linker Abstand, src/styles/deko.css.

### 016 · 2026-12-14 01:10 CET · feat(r3): Eine Filzwerkbank unter das Kochbuch legen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/016-fx-gestaltung-elf.md
- **Ergebnis:** Gewebter Filz, Ausstecher, Beerenzweige und Zuckerstange rahmen den Desktop von hinten ein.
- **Belege:** src/deko/werkbank.ts und src/styles/deko.css; Inline-SVG mit CSS-Farben.

### 017 · 2026-12-14 01:11 CET · docs(r3): Werkstattfarben, Randfiguren und Symbol-API erklären
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/016-fx-gestaltung-elf.md
- **Ergebnis:** Beispiele zur Übernahme der Helfer durch Suche und Rezept.
- **Belege:** docs/STIL.md, Abschnitt Elfenwerkstatt.

### 018 · 2026-12-14 01:11 CET · test(r3): Kopfleiste, Randabstände und 21 Plaketten prüfen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/016-fx-gestaltung-elf.md
- **Ergebnis:** Auch mit laufendem Timer und vollem Korb müssen die Bedienelemente getrennt bleiben.
- **Belege:** tests/deko.mjs; drei Geräte unter Vulkan.

### 019 · 2026-12-14 01:15 CET · test(r3): Backplanfelder mit gefülltem Korb ablichten
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/016-fx-gestaltung-elf.md
- **Ergebnis:** Erst mit Rezept im Korb erscheinen die Eingabefelder für Start und Ofenwahl.
- **Belege:** tests/deko.mjs:144–149; Bildreihe *-felder.png.

### 020 · 2026-12-14 01:16 CET · docs(r3): GPU-Matrix und verblindete Werkstattvergleiche belegen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/016-fx-gestaltung-elf.md
- **Ergebnis:** Suche, Zutaten und Einband je 3:0 für die Werkstatt. Timer 2:1, beide Seitenreihenfolgen für die Werkstatt. Suchplaketten per GPU-Vorschau, Einbau durch Lead.
- **Belege:** Vulkan RTX 5060 Ti, npm run typecheck, npm run build, SHIPIT_PORT=18263 mit-sperre.sh node tests/deko.mjs: Exit 0, fehler:[], 17,73:1. _work/qa/r3-fx-gestalt/test.log; ab-paar.py + analyze_image openai/gpt-5: Suche ABB, Zutaten ABB, Timer ABB, Einband ABB.

### 021 · 2026-12-14 02:06 CET · feat(r3): Pendelnde Glaslichter mit Messing und Lichtschein
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/024-fx-licht-schnee-elf.md
- **Ergebnis:** Glühdraht, Reflexe, Lichthöfe und ein durchhängender Draht ersetzen die flachen Punkte. Bei vorhandener Hütte entfällt der Filz.
- **Belege:** Vorher auf 83f07cb, Vulkan _work/qa/r3-fx-licht/vor-*.png; src/deko/licht.ts.

### 022 · 2026-12-14 02:07 CET · feat(r3): Schnee in Böen über Buch und Kabel verwehen lassen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/024-fx-licht-schnee-elf.md
- **Ergebnis:** Tiefensprites und Höhenprofile simulieren Ablagerung, Windabtrag und ankerabhängiges Tauen; reduzierte Partikelzahl für Handy.
- **Belege:** src/deko/schnee.ts; Anker-API oder cover-Umrechnung der lokalen JSON-Datei.

### 023 · 2026-12-14 02:08 CET · asset(r3): Sechs Ebenen aus den registrierten Elfen freistellen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/024-fx-licht-schnee-elf.md
- **Ergebnis:** Die Originalfigur bleibt durch transparente Polygonzuschnitte in gemeinsamer Bildgröße erhalten.
- **Belege:** scripts/ailog.sh asset ×6, scripts/credits.py; Originale elf-winkt und elf-backt.

### 024 · 2026-12-14 02:08 CET · feat(r3): Elfen mit Blickkontakt und gefederter Mütze beleben
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/024-fx-licht-schnee-elf.md
- **Ergebnis:** Gelenke, Lidbewegung, Atem, Teigrolle, Winken und Ereignissprünge reagieren auf Eingabe und Bewegungseinstellungen.
- **Belege:** src/deko/elf.ts, src/styles/deko.css; ankerabhängiges Randlicht und Tischschatten.

### 025 · 2026-12-14 02:08 CET · test(r3): Schneeprofile, Ereignissprung und Bewegungspause prüfen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/024-fx-licht-schnee-elf.md
- **Ergebnis:** Die 32-Pixel-Kette braucht etwas mehr Abstand zum Menü. Eine Sequenz zeigt die Böe und das Winken.
- **Belege:** tests/deko.mjs mit 60 s Schneefall und 90 s Tauphase; echter Renderpfad separat gemessen.

### 026 · 2026-12-14 02:12 CET · fix(r3): Glasreflex betonen und Winkprobe vom Spruchtest trennen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/024-fx-licht-schnee-elf.md
- **Ergebnis:** Die Winkprobe verbrauchte den ersten Spruch. Ein frischer Seitenstart trennt die Prüfungen; zusätzlich Anker auf dem echten Hüttenbild messen.
- **Belege:** tests/deko.mjs und src/styles/deko.css. Vorlauf: Spruchtest Desktop nach Winkprobe rot.

### 027 · 2026-12-14 02:19 CET · docs(r3): GPU-Zeiten und verblindete Gegenproben festhalten
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/024-fx-licht-schnee-elf.md
- **Ergebnis:** Lichter und Elf je 3:0, Schnee 2:1 für Nachher. Die inkonsistente Schnee-Gegenprobe wird durch gemessenen Aufbau und Abtrag ergänzt.
- **Belege:** tests/deko.mjs unter Sperre, Port 18263, Exit 0, RTX 5060 Ti: Handy 0,280, Tablet 0,522, Desktop 0,513 ms pro Schneeframe (je 60), Maximum Haube 10 px, danach 7,12/7,12/5,79 px. Bildpaare gegen 83f07cb, ab-paar.py + openai/gpt-5: ABA/BBB/ABB. _work/qa/r3-fx-licht/test.log, folge-0 bis -9.

### 028 · 2026-12-14 04:28 CET · fix(r3): Schneeböen auf die äußeren Fensterscheiben begrenzen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/035-fx-schnee-draussen.md
- **Ergebnis:** Nur der aktive Hüttenanker bestimmt das Raster hinter dem Buch. Ohne Anker bleibt es unsichtbar, auch auf dem Einband. World liefert bereits Mehlstaub.
- **Belege:** src/deko/schnee.ts, index.ts und src/styles/deko.css; src/huette/stube/tisch.ts:65–72 unverändert.

### 029 · 2026-12-14 04:28 CET · test(r3): Schneegrenzen in 3D und Bildrückfall pixelgenau prüfen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/035-fx-schnee-draussen.md
- **Ergebnis:** Nur innerhalb der Fensterprojektion sind gezeichnete Schneepixel zulässig. Tests erhalten Zeit für den asynchronen Szenenstart.
- **Belege:** tests/deko.mjs: Einband, Inhalt nach fünf Sekunden, Resize, Fensterbank und 1-ms-Budget.

### 030 · 2026-12-14 04:36 CET · fix(r3): Randmotive in der Kopfzeile des 3D-Buchs halten
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/035-fx-schnee-draussen.md
- **Ergebnis:** Der Gesamtlauf 20 meldet einen Konflikt der Kritzelei mit dem Textfeld. Kleinere Motive schaffen Abstand, der Rechtecktest bleibt streng.
- **Belege:** Hauptcheckout _work/qa/r3-gesamt-20/deko.log, src/styles/deko.css:106.

### 031 · 2026-12-14 04:37 CET · fix(r3): Flocken direkt auf die kleine Fensterfläche zeichnen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/035-fx-schnee-draussen.md
- **Ergebnis:** Der GPU-Kaltstart lieferte leere Hilfsbilder. Direkt gezeichnete Kreise und weiche Verläufe brauchen keine separaten Sprite-Kontexte.
- **Belege:** Pixeltest Handy: vor der Änderung 0 Innenpixel bei 56 × 78 px; erneuter GPU-Lauf folgt.

### 032 · 2026-12-14 04:39 CET · test(r3): Abgeschnittenes Fenster im Bildrückfall prüfen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/035-fx-schnee-draussen.md
- **Ergebnis:** Beim Tablet liegt das Fenster des Hochformatfotos oberhalb des sichtbaren Ausschnitts. Dort darf kein Ersatzschnee erscheinen.
- **Belege:** tests/deko.mjs; bei sichtbarem Fenster unverändert Pixelprüfung, sonst unsichtbarer Canvas.

### 033 · 2026-12-14 04:43 CET · docs(r3): GPU-Nachweis für Schnee hinter dem Fenster festhalten
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/035-fx-schnee-draussen.md
- **Ergebnis:** Auf allen drei Formaten null Deko-Schneepixel außerhalb der Scheibe. Die Hüttenszene besitzt eigene Fensterpartikel, deren Abschaltung world integrieren muss.
- **Belege:** npm run typecheck, npm run build, SHIPIT_PORT=18263 mit-sperre.sh node tests/deko.mjs: Exit 0, fehler:[], Ø 0,090/0,110/0,130 ms. _work/qa/r3-fx-draussen/{handy,desktop}-inhalt-5s.png; openai/gpt-5 jeweils: Schneit es im Raum? NEIN. Ist Schneetreiben im Fenster sichtbar? JA.
