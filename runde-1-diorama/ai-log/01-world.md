# KI-Log: World-Builder (3D)

Format und Regeln: `ai-log/README.md`. Noch keine Einträge.

### 001 · 2026-12-01 01:36 CET · Auftragsbeginn 015
- **Agent/Rolle:** SHIP-IT World-Builder / 3D
- **Modell/Tool:** ChatGPT (OpenAI), Shell
- **Prompt/Auftrag:** ai-log/prompts/015-world-schreibtisch-dorf.md; Basis b2289d9
- **Ergebnis:** Eigener Worktree; Vertrag gelesen; verwende ausschließlich vorhandene Abhängigkeiten und lokale prozedurale Geometrie.
- **Belege:** Branch r1/world/optik; ARCHITEKTUR §1–2 und §5–6; src/config/layout.ts; src/world/index.ts

### 002 · 2026-12-01 01:39 CET · Dorf in geschnittenen Pappschichten
- **Agent/Rolle:** SHIP-IT World-Builder / 3D
- **Modell/Tool:** ChatGPT (OpenAI), Three.js, tsc
- **Prompt/Auftrag:** 015 · W1/T5: Außenwelt aus Layout, Pflicht-Anker und Graybox-Stallvertrag
- **Ergebnis:** Sechs Häuser in je zwei Batches; Terrain und Höhenfunktion teilen dieselbe Formel; Wald, Zäune, Laternen, Schneefall instanziert. Mond mit einer Map. Nebelparameter exportiert, globale Aktivierung bleibt beim Zustandswechsel der Engine. Kein neuer Schlitten (bestehende Graybox separat).
- **Belege:** src/world/{village,houses,craft}.ts; npm run typecheck erfolgreich

### 003 · 2026-12-01 01:44 CET · Schreibtisch und Kugel aus Holz, Stoff und Glas
- **Agent/Rolle:** SHIP-IT World-Builder / 3D
- **Modell/Tool:** ChatGPT (OpenAI), Three.js, Canvas, Playwright, analyze_image
- **Prompt/Auftrag:** 015 · S1/S2: Tisch in Metern und Glas in Dorfmetern, exakter Anker
- **Ergebnis:** Kerze, Lampe, Plätzchen, Tannenzweig, Wunschzettel und Kakao mit eigenem Dampf; bewegter Fensterschnee und Canvas-Holztitel. Physikalisches Glas mit Lichtsaum, Low ohne Transmission. Keine externe Datei.
- **Belege:** src/world/{desk,globe}.ts; npm run typecheck und npm run build grün; Sichtprüfung Schreibtisch-Totale.png und Kugel-nah.png; Anker lokal (0,0.995,0), nach ×400 und Translation exakt (0,-15,0).

### 004 · 2026-12-01 01:47 CET · Nikolaus aus beweglichen Filzteilen
- **Agent/Rolle:** SHIP-IT World-Builder / 3D
- **Modell/Tool:** ChatGPT (OpenAI), Three.js, Playwright, analyze_image
- **Prompt/Auftrag:** 015 · Nikolaus 1,8 m, Füße bei y=0, Gesicht +z, animate-Vertrag
- **Ergebnis:** Jacke mit Saumnähten, Wattebart, Mütze und Jutesack; eigene Schulter- und Hüftgelenke, Winken und sichtbares Geschenk bei der Übergabe. Schlitten, Innenräume und NPCs unverändert.
- **Belege:** src/world/santa.ts; Playwright prüft Höhe und Füße, Geh-, Wink-, Übergabe- und Sprungpose; Sichtprüfung _work/world/Nikolaus.png.

### 005 · 2026-12-01 01:47 CET · Abschluss: Renderbudget und Integrationsgrenze
- **Agent/Rolle:** SHIP-IT World-Builder / 3D
- **Modell/Tool:** ChatGPT (OpenAI), tsc, Vite, Playwright/Chromium, analyze_image
- **Prompt/Auftrag:** 015 · Abnahme T5, S1, S2, W1; Dorf 77a8b87, Tisch/Kugel 7064cf8, Nikolaus in diesem Commit
- **Ergebnis:** T5/S1/S2 in der gebauten Szene geprüft. W1 visuell geprüft, weiche Spielgrenze im M0-Branch nicht integriert; vorhandener Schlitten nur als Graybox ergänzt. World-Nebel in der Dorfvorschau angewandt; Engine kann villageFog für den zustandsabhängigen Nebel nutzen und groundHeight an die Kollision geben. Startseite unverändert M0; Dargestelltes über separate Vorschau geprüft. Keine Asset-Dateien, kein Download, keine Installation.
- **Belege:** npm run typecheck und npm run build erfolgreich. node _work/world/capture.mjs: 18 Browserfälle ohne Fehler, maximal 125 Calls, 210824 Dreiecke, 2 Punktlichter, 1 Shadow-Map. Erste Messung hatte einen 404 fürs Favicon der Testseite, behoben per Data-URL. Screenshots, capture.log und renderer-info.json in shipitgithub/_work/world/.

### 006 · 2026-12-01 01:51 CET · Auftragsbeginn 017
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Shell
- **Prompt/Auftrag:** Briefing 017, Bastel-Optik für W3/W4/W5 und T5
- **Ergebnis:** Basis 626fe6d laut Folgeauftrag, vor dem älteren Hash im Briefing. Vorhandene lokale Abhängigkeiten verlinkt; kein Download und keine Installation. Gameplay-Worktree nur gelesen.
- **Belege:** r1/world/figuren, ARCHITEKTUR §1–2 und §5–6, src/world/index.ts

### 007 · 2026-12-01 01:51 CET · Schlitten und Vierergespann
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js, tsc
- **Prompt/Auftrag:** 017 · W4/T5: geschnitzte Kufen, Geschirr, vier Rentiere und Spurpunkte
- **Ergebnis:** Verleimtes Holz, Jute, Filz und Pappgeweih aus gebündelten Werkstücken. Je Rentier ein bewegter Spurpunkt am äußeren Hinterhuf; Zügel folgen dem Kopf. seat unverändert.
- **Belege:** src/world/{sleigh,reindeer}.ts; npm run typecheck grün

### 008 · 2026-12-01 01:54 CET · Bäckerei und Wohnstube
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js, tsc
- **Prompt/Auftrag:** 017 · W3/T5: MUST-Innenräume im 1:1-Maßstab
- **Ergebnis:** Brot- und Plätzchenregal, Theke, Backofen, Strumpf, Weihnachtsbaum, Sessel, Grammophon. Pro Raum eine Leuchte, Wände und Möbel mit Kollidern. Pflichtanker inklusive Koordinaten unverändert; Feuer und Baumkerzen starten aus und sind separat schaltbar. NPC-Anker ohne doppelte Figuren; Gameplay platziert Figuren.
- **Belege:** src/world/interiors.ts; anfänglich zu enger Materialtyp im Geometriebatch per Überladung behoben; npm run typecheck grün.

### 009 · 2026-12-01 01:56 CET · Sieben NPC-Figuren aus Filz
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js, tsc
- **Prompt/Auftrag:** 017 · W5/T5: unterscheidbare Silhouetten und sechs Animationsmodi
- **Ergebnis:** Kind, Bäckerin, Elf, Schneemann, Sänger, Rentier und Dorfbewohner. Genähte Kanten, rollengerechte Kleidung, klappbare Gliedmaßen und sichtbare Sprech-/Singbewegung; Karottennase getrennt schaltbar. Kein Dialogtext oder Platzierungslogik in World.
- **Belege:** src/world/character.ts; npm run typecheck grün.

### 010 · 2026-12-01 01:57 CET · Werkstatt und Kapelle
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js, tsc
- **Prompt/Auftrag:** 017 · W3/W5/T5: SHOULD-Räume und Übergabe an Gameplay/NPC
- **Ergebnis:** Werkbänke, Spielzeug, Zimtbündel, Bankreihen, geometrisch geschnittene Buntglasfenster und Altar. bench:workshop und candle:chapel als präzise Positionen für die vorhandenen Gameplay-Aktivitäten ergänzt; keine Flag-Datei geändert.
- **Belege:** src/world/interiors.ts; npm run typecheck grün.

### 011 · 2026-12-01 01:57 CET · Dorf und Zimmerfenster poliert
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js, Canvas, Vite
- **Prompt/Auftrag:** 017 · Lead-Sichtprüfung: wärmere Häuser, Watte-Schnee, Mond/Sterne im Zimmerfenster
- **Ergebnis:** Fenster strahlen über ihr Material statt neue Lichtquellen. Nahtloses prozedurales Bodenrelief ohne geänderte Kollisionshöhe oder zusätzlichen Draw Call. Fenstermond als warme Sichel und sichtbare gestanzte Sternkreuze.
- **Belege:** src/world/{houses,village,desk}.ts; npm run typecheck und npm run build grün.
