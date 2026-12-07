# KI-Log: World-Builder (3D) (Runde 2)

Format und Regeln: `ai-log/README.md`. Noch keine Einträge.

### 001 · 2026-12-07 11:51 CET · PBR-Oberflächen und Quellenprüfung
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Python/Pillow
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** Eiche, Kalkputz, Ziegel und Wollteppich. Vor Eigenbau CC0 geprüft: Grab3D Cozy Christmas & Winter Kit (https://grab3d.com/kits/cozy-christmas-winter; https://grab3d.com/license/), Treffer für Geschenk, Kamin und Strumpf; Suche nach Kenney, Quaternius und Poly Pizza ohne passenden verifizierten Treffer. Kein lokaler Import, keine Downloads; wegen Pivot-/Material-/Zeichenbudget lokale Geometrie.
- **Belege:** src/world/art/make-surfaces.py; assets.jsonl + CREDITS.md (7 WebP)

### 002 · 2026-12-07 11:53 CET · Stube und Kamin
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Three.js
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** Texturierte Stube mit Teppich, Wandtäfelung, Fensteröffnung, warmem Licht und Backsteinkamin in der rechten hinteren Ecke statt außerhalb des Kamerabilds an der Seitenwand; ein Schattenlicht, ein unbeschattetes flackerndes Kaminlicht.
- **Belege:** src/world/index.ts; src/world/fireplace.ts; Belege nach Fertigstellung

### 003 · 2026-12-07 11:55 CET · Winterfenster und Nikolausstiefel
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Three.js
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** Echte Wandöffnung mit Holzlaibung und Bank; prozeduraler Mondhimmel, getrennte Tannen-/Schneehügel-Ebenen, animierte Flocken in drei Qualitätsstufen, zwei rote Nikolausstiefel mit gerolltem Fellrand.
- **Belege:** src/world/window.ts; externe Modelle nicht verwendet

### 004 · 2026-12-07 11:56 CET · Fünf Nikolauspäckchen
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Three.js / Canvas 2D
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** Fünf bedruckte Schachteln in gestaffelter Position (±0,15 m), getrennte Deckel mit hinterem Pivot und daran befestigter Satinschleife und Anhänger; Hover-/Touch-Glühen, ausblendbarer goldener Fünfzack. Der Lead-Picker und Feature-Flags bleiben unverändert.
- **Belege:** src/world/presents.ts; Canvas-Quelle src/world/art/gift-print.ts mit sha256 registriert

### 005 · 2026-12-07 12:02 CET · GPU-Korrekturen am Startbild
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Three.js
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** Mond vom verdeckten oberen Wandbereich in den Durchblick verlegt; Päckchen entzerrt und Papiermuster in Schatten angehoben; Kaminflamme weniger grell, Rahmen und Täfelung je Material gebündelt.
- **Belege:** Vorlauf: GPU-Entwurf unter _work/qa/r2-world-stube/entwurf; Desktop 138 und Handy 57 Calls; neue Messung folgt

### 006 · 2026-12-07 12:07 CET · Vulkan-Kaltstart: Leinwandtexturen erhalten
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Canvas 2D
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** GPU-Probe zeigte nach WebGL-Kontextwiederherstellung transparente Pixel in allen Papier-Canvas-Quellen; CPU-Canvas per willReadFrequently, Flammenbewegung für Kleinbildvergleich etwas beruhigt.
- **Belege:** GPU-Vorlauf world-probe.log: fünf RGBA [0,0,0,0] auf Desktop, fünf gesättigte Farben auf Handy.

### 007 · 2026-12-07 12:09 CET · Build, GPU-Rundgang und offene Integrationspunkte
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Playwright / Vulkan
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** Branch-Build grün; Touch-E2E 537 ms, 46 Calls, Stern gesetzt, keine Fehler. Kaltstart RTX 5060 Ti: 119 Desktop / 46 Handy, 32er-Kachelmaximum 19,0 / 0,2. Zusatzprobe ohne Merge (main b92f5d4 plus World-Dateien): 117 / 45 Stube ohne Baum, 147 / 65 mit Baum direkt gerendert vor Post-FX; emissive Farben und alle fünf Anhänger nach Recovery vorhanden, Puzzle-Hover und Touch-Down aktiv. Integration mit Bloom im Kaltstart: letzte Pass-Zahl 1 ist nicht Szenenbudget; Desktop-Abweichung am bewegten Feuer 22,0 statt 20, Handy 1,2. Nur Puzzle aktiv (Register beim Lead); Hochkant sind Simon und Memory außerhalb des Ausschnitts, Boots teilweise abgeschnitten. Lead: responsiver Kameraausschnitt und restliche Spielregistrierung.
- **Belege:** _work/qa/r2-world-stube/{branch,integration-final}/{desktop-start,handy-start}.png in shipitgithub; e2e.log, kaltstart.log, integration.log und world-probe.log dort

### 008 · 2026-12-07 13:07 CET · Kamin und Nikolausstiefel beleben
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Three.js
- **Prompt/Auftrag:** prompts/014-world-leben.md
- **Ergebnis:** Funken und Rauch in einem Points-Batch, wiederverwendbares Scheit, zwei federnde Stiefel mit prozeduraler Mandarine; Hover und Touch-Puls. Vor Eigenbau CC0-Kataloge per Websuche geprüft; keine geeignete Mandarine belegt, keine Fremdassets geladen.
- **Belege:** src/world/{fireplace,window,index}.ts; Tests folgen
