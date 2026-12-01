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

### 012 · 2026-12-01 02:03 CET · Sichtprüfung: lesbarer Backofen und Figuren
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, analyze_image
- **Prompt/Auftrag:** 017 · Sichtprüfung der vier Räume, des Gespanns und der NPC-Reihe
- **Ergebnis:** Erste Sichtprüfung: Bäckerin von Theke verdeckt, Backkammer wirkte wie Kamin, Sessel und Grammophon außerhalb des Bilds. Bäckerin an freie Thekenseite verschoben, Backkammer mit Gussrahmen und Broten versehen, Zimtsterne geformt; Weitwinkel der Wohnstube erweitert. Nachsichtprüfung bestätigt Lesbarkeit; keine neue Lichtquelle.
- **Belege:** src/world/interiors.ts; _work/world/017/{Baeckerei,Wohnstube,Werkstatt,Kapelle,Schlitten-nah,Figurenreihe}.png

### 013 · 2026-12-01 02:03 CET · Abschluss: Renderbudget und Integrationsprobe
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Vite, tsc, Playwright/Chromium
- **Prompt/Auftrag:** 017 · T5 W3 W4 W5; Etappen 3b49e2e, 6ebc7a5, db0f1a4, a262d59, 7ee2e8d; Sichtkorrektur in diesem Commit
- **Ergebnis:** Branch-Build grün; 45 World-Ansichten bei drei Qualitätsstufen, maximal 270 Draw Calls (Low 130), max. vier Punktlichter in der Szene bzw. eins je Raum. Nur für die Integrationsprobe Main 3e71a45 in ignorierten Arbeitsordner exportiert und World-Dateien darüber kopiert: unveränderter E2E und Variante mit Werkstatt, Kapelle und Strg erfolgreich. Gameplay-Snapshot verwendet bei Aktivitäten weiterhin Graybox-Props und platziert drei sprechende Figuren draußen. setFire/setTreeLights/setActiveRoom, Prop-Wechsel und Innen-NPC-Hooks bleiben zur Übergabe. Die Lead-Testseite 18104 wurde nicht verändert; eigene Vorschau auf 18207. Keine fremden Assets.
- **Belege:** npm run typecheck && npm run build; _work/world/017/{renderer-info.json,capture.log,integration-build.log,integration-e2e.log,integration-extra.log}; http://127.0.0.1:18207/_work/world/ansichten.html

### 014 · 2026-12-01 02:15 CET · Realismus: Auftragsbeginn und Geometrievertrag
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 026: Fotorealistische Schneekugel, R1/R2/R5/R9
- **Ergebnis:** Stil-Bibel und Architektur geprüft. Expliziter Auftrag main @ e2daf6f hat Vorrang vor c11e9d9 im älteren Briefing. Keine Installation; vorhandene node_modules nur verlinkt. Recherche-Dossier beim Start noch nicht vorhanden.
- **Belege:** Worktree _wt/r1-realismus-kugel; git worktree list.

### 015 · 2026-12-01 02:16 CET · Realismus: Tragendes Kugelsegment
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 026 / R1 · geschlossene Kugelkappe bis an die Schneeverwehungen
- **Ergebnis:** Terrain-Rand aus Kugelradius und Drift-Höhe berechnet und als gemeinsame Kante mit dem geschlossenen Kugelsegment verbunden. Ein Mesh mit dreidimensionalen Schnee-, Erd- und Felsbändern ersetzt die dünne Zylinderkante. Spiel- und Layout-Koordinaten unverändert.
- **Belege:** src/world/foundation.ts; src/world/village.ts:29–63; npm run typecheck.

### 016 · 2026-12-01 02:17 CET · Realismus: Gedrechselter Kragen und graviertes Messing
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol, google/gemini-3-pro-image-preview, Pillow, Three.js
- **Prompt/Auftrag:** 026 / R1 R2 · Nussholz-PBR, sphärischer Sitz, gravierte Titelplakette
- **Ergebnis:** LatheGeometry mit gerundetem Lackprofil und negativer Kugelmulde, Messingkante und gebogener Plakette mit Canvas-Albedo/Bump. KI-Albedo gedreht, Normal/Roughness aus lokaler Luminanz abgeleitet; drei WebP-Maps registriert.
- **Belege:** src/world/{desk,walnut}.ts; public/textures/realismus/walnut-*.webp; ai-log/assets.jsonl; Rohbild _work/assets/realismus/walnut.jpeg.

### 017 · 2026-12-01 02:18 CET · Realismus: Flüssigkeitsglas und HDR-Reflexionen
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js PMREM
- **Prompt/Auftrag:** 026 / R2 R5 · klare Flüssigkeit, Fresnel, Reflexe, AgX
- **Ergebnis:** Ein transmissives Material mit Glas-Fresnel (IOR 1,5), effektiver kurzer Brechungsstrecke und schwacher blaugrüner Absorption statt zwei verschachtelter transmissiver Meshes (Three.js sähe die innere Schicht im Transmission-Target nicht). HDR-Studie mit Fensterscheiben, Lampe, Kerze und weichem Bounce; keine Fremdaufnahme. Low und Innenkamera fahren ohne Transmissionspass.
- **Belege:** src/world/{globe,studyEnvironment}.ts; src/core/app.ts Renderer/Umgebung; npm run typecheck.

### 018 · 2026-12-01 02:22 CET · Realismus: Kontaktschatten, Schreibtisch und Luftperspektive
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js, google/gemini-3-pro-image-preview, ffmpeg
- **Prompt/Auftrag:** 026 / R2 R5 · Materialdetails und atmosphärische Staffelung
- **Ergebnis:** Analytische Kontakt-AO im opaken Material unter Sockel und Requisiten; PBR-Holzdielen, Stoffrelief und glasierte Keramik. Lichter mit quadratischem Falloff in skalierten Dorfeinheiten. Generierter Dämmerungsblick statt Papierfenster. Höhenabhängiger Dunst nur auf dem Dorf. Die erste Sichtprüfung zeigte zu wenig Glasreflexion und einen scheinbaren Spalt; stärkerer Fresnel-Reflex und kürzerer Brechungsweg am Sockel. Typfehler der Texturfarbraum-Signatur aus der Vorstufe korrigiert.
- **Belege:** src/world/{desk,walnut,globe,foundation,villageAtmosphere}.ts; public/textures/realismus/window-winter.webp; CREDITS.md.

### 019 · 2026-12-01 02:27 CET · Realismus: Abnahme am Produktionsbuild und Bildvergleich
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright/Chromium, tsc, Vite, analyze_image (Gemini 2.5 Flash)
- **Prompt/Auftrag:** 026 / R1 R2 R5 R9 · vor/nach, Schreibtisch/Kugel/Einflug/Dorf, Renderbudget und E2E
- **Ergebnis:** Geometrieprobe: gemeinsame Terrain-/Kappenkante ohne Abweichung, Sockeleinlass 13 % des Durchmessers. E2E im relativen Produktiv-Unterpfad grün, auch Hoch-Variante; max. 198 Draw Calls, 2.065.357 B. Vision: Kugel frontal 3→6/10, unten 5/10, Tisch 5→5/10, Dorf 2 (Lead)→3/10, Nikolaus 2/10 ohne Baseline; R9 nicht erreicht. Dossier A @ 96c70c0 nach Veröffentlichung geprüft: 1/3/4/5/6/9 umgesetzt oder angepasst, 2 verworfen zugunsten 3, 7/10 zurückgestellt, 8 parallel FX. Keine fremden Dateien installiert.
- **Belege:** _work/realismus/kugel/{abnahme.md,capture.log,e2e.log,e2e-high.log,*.png}; Vorschau 18227/kugel/ (18104 bereits belegt).

### 020 · 2026-12-01 03:08 CET · Realismus: Start Etappe 1b
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 029 und Dossier A: Glas, Hauptlicht, Flocken, Hufspur und Abnahme.
- **Ergebnis:** Worktree d5ce740 eingerichtet, ursprüngliche Frontalansicht im Debug reproduziert.
- **Belege:** _work/realismus/kugel-1b/base-frontal.png (126 Draw Calls; Hoch)

### 021 · 2026-12-01 03:09 CET · Realismus: HDR-Emitter und Tischlicht
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Knackige PMREM-Reflexe und gerichteter Schatten ohne zusätzlichen Shadow-Pass.
- **Ergebnis:** Fenstersprossen, Vorhänge, Lampenschirm und Flamme als lineare HDR-Geometrie; Glas geglättet, Strahl verlängert, weicher analytischer Schlagschatten gegen die Fensterseite.
- **Belege:** _work/realismus/kugel-1b/optik-frontal.png; 126 Calls bei Hoch.

### 022 · 2026-12-01 03:10 CET · Realismus: Sinkende Flocken statt Points-Wirbel
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** R6: Instanzplättchen mit Sinkrate, Auslaufen des Flüssigkeitswirbels und Ablagerung.
- **Ergebnis:** Ein Flüssigkeitssystem aus Mattschnee und Folie ersetzt FX-Points und blendet die alte Dorf-Schneefallinstanz aus. Stokes-Näherung, Kugelgrenze, Bodenabfrage und fortlaufender feiner Innen-Schnee.
- **Belege:** src/fx/snow.ts; tests/fx.mjs misst Instanzen, Hüllgrenze und Absetzen.

### 023 · 2026-12-01 03:11 CET · Realismus: Goldfunken aus animierten Hufankern
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** trail:0–3 an das existierende Schlitten-Rig binden, ohne an parallelen World-/Gameplay-Dateien zu arbeiten.
- **Ergebnis:** Öffentlicher World-Builder merkt Live-Anker per WeakMap; FX konvertiert Rig lokal → Welt → Village lokal, ohne Positions-Fallbacks. Auch auf Niedrig werden alle Hufe reihum bedient.
- **Belege:** src/world/index.ts, src/fx/ambient.ts; FX-Test prüft die vier Quellen.
