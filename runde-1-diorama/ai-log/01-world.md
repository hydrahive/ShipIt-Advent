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
### 014 · 2026-12-01 02:24 CET · Realismus: Auftragsstart 027
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, google/gemini-3-pro-image-preview, image_to_3d
- **Prompt/Auftrag:** Briefing 027, STIL.md; Basis 4cc3c87 gemäß Folgeauftrag statt des älteren Hashes im Briefing
- **Ergebnis:** Acht Studioreferenzen erzeugt; erster Fünferblock im 3D-Backend in Warteschlange, Rest wegen Queue-Limit nachgelagert. Vorhandene lokale Abhängigkeiten verlinkt; kein Download/keine Installation.
- **Belege:** Referenz-SHA256: 4a41cf73d0632fd82159de606ec66337be95c08a8a1b1346986dec5da2a073f9  baker.jpeg;bef9785aa48074ed9e7f198b2047d8854e9b4f5aaa68a7e70aecad977b60f0a0  child-b.jpeg;b4b6649f21f4d4131689630f803fcba0d2723d3f9bcc19b993173c9dbcb5fc63  child.jpeg;d941aa10d4feb0471b9cdeffb54b53371abbdcf66daf3d1aa680031e3ee82fb3  elf.jpeg;e1c30536ead650e89922de4ee2a7e6e068c5d20c2faf976ce0bd93227682a359  reindeer.jpeg;3935b6f41c94d24c77a9bdb55f93d34c452addabcbbd0b5703bab02c62d3fb2e  singer.jpeg;5b850a9414718640cbc45e7136995bfd314d13c6d7f7059c307786ca3aaa497c  snowman.jpeg;024bf3224aba94d3277f8b5675ec2622b6c27027ca8584c591f22ce71f4096cd  villager.jpeg;; Probe-SHA256: 82b2329045f35e951379586a910d144113ec9ebb576f946fb3458d35a53bcd22

### 015 · 2026-12-01 02:25 CET · Realismus: Meshopt-Lader und Nikolaus-Probe
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js; ComfyUI (good)
- **Prompt/Auftrag:** 027 · synchroner Vertrag ohne Engine-Eingriff
- **Ergebnis:** Objekt und animierbarer Legacy-Ersatz sofort, Meshopt-GLB nach Ladeabschluss im selben Root. Cache pro Datei, optionaler Parallelpreload; ?models=legacy schaltet für den Freeze um. Kanonische Meter und y=0 über Baking. Probe aus Lead-Log #025 unverändert registriert.
- **Belege:** public/models/santa.glb, 19985 Dreiecke, 189764 Byte, src/world/{models,santa}.ts; tsc grün

### 016 · 2026-12-01 02:27 CET · Realismus: Vierfach-Gespann mit Lederzeug
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, google/gemini-3-pro-image-preview, ComfyUI (good), glb-probe.mjs, analyze_image
- **Prompt/Auftrag:** 027 · Rentier in Profilansicht, 12000 Ziel-Dreiecke, 2,46 m
- **Ergebnis:** Profil zeigt vier Beine und Schnauze rechts. -90° Ausrichtung bringt Blick auf +z. Zwei isolierte Bodenfragmente durch Komponentenauswahl entfernt. Vier Instanzen teilen Geometrie/Textur; Holz, dunkle Lederriemen und Metallbeschläge am Schlitten. Sitz und Spur-Anker bleiben.
- **Belege:** public/models/reindeer.glb, roh 11941 Dreiecke, 168812 Byte; _work/realismus/figuren/reindeer-probe-*.png; tsc grün

### 017 · 2026-12-01 02:33 CET · Realismus: Bewohner-Fabrik und erste taugliche Modelle
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, google/gemini-3-pro-image-preview, ComfyUI (good), glb-probe, analyze_image
- **Prompt/Auftrag:** 027 · Bewohner sieben Typen, zwei Kinder-Referenzen
- **Ergebnis:** Werkstattgehilfe und Kind B vollständig rekonstruiert und eingebunden. Erstläufe von Bäckerin, Kind A, Schneemann ergeben unvollständige Netze (962, 436, 901 Dreiecke); Probe-Render bestätigt kaputte Silhouetten. Erneute Referenzen in ¾-Ansicht und stärkerer Trennung zum Hintergrund. Nur geprüfte Assets ausgeliefert; unbrauchbare bleiben in _work.
- **Belege:** src/world/character.ts, ai-log/prompts/027-figuren-referenzen.txt; _work/realismus/figuren/*-probe-0.png; tsc grün

### 018 · 2026-12-01 02:35 CET · Realismus: Vertex-Bewegung und synchronisierte Hufspuren
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js GLSL, Playwright
- **Prompt/Auftrag:** 027 · Deformation ohne Skelett, alle vorhandenen Modusnamen
- **Ergebnis:** Getrennte Profile für Menschen, Nikolaus, Rentier und Schnee; geteilte Geometrie, individuelle Uniforms, deformierte Normalen und Shadow-Map. Originalen Probe-Sack vom Boden getrennt und am Rücken befestigt. Vier Spurpunkte laufen per gleicher Funktion am realen Hinterhuf; Karottennase als separates PBR-Mesh vorbereitet. Dossier B noch nicht vorhanden.
- **Belege:** src/world/figure-motion.ts, preview-motion.log; tsc und WebGL-Render grün

### 019 · 2026-12-01 02:44 CET · Realismus: Fehlversuche verwerfen statt defekte Bewohner ausliefern
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, google/gemini-3-pro-image-preview, ComfyUI (good), glb-probe, analyze_image, Pillow
- **Prompt/Auftrag:** 027 · Nachversuche mit ¾-Referenz und lokal freigestellten RGBA-Zuschnitten
- **Ergebnis:** Bäckerin, Kind A, Schneemann, Sängerin und Dorfbewohner trotz Wiederholungen nicht verwendbar. Beispiel Bäckerin ohne Kopf, Ärmel und Rumpf zerfallen; Sängerin mit aufgerissener Oberfläche; Dorfbewohner fragmentiert. Kein beschädigtes GLB nach public übernommen. Alle Spieltypen bleiben synchron und spielbar. Dossier B bei Sichtung nur Grundgerüst; Profile und synchronisierte Hufpunkte bereits umgesetzt.
- **Belege:** Geometrie: modell-messwerte.json, *_work/assets/figuren/*.json; Probe-Render in _work/realismus/figuren. SHA256 der Nachversuchsreferenzen: be26f94ca9181eb4e21f2bb5427e72f7e290b81f96aa8b1487862deeed004edc  baker-retry.jpeg;6d713c9b26331f8876ccf6f1fcd32f5cb4c6035809ac21bc64399220a8c64ec2  child-retry.jpeg;186dd16c0b6676b334f5c498dc8cb1905d06f34820be5e9780c84803b54652da  snowman-retry.jpeg;5872ecc30191a422b53ef09d1f5ec9aa493706a136bd3d45470f098671c95619  baker-cutout.png;f34d668d1445f4bffb92c80a068901a88bcd3820317805445c43ec4920f09a6d  child-cutout.png;c61c05b8e020fcf00a92364ca8b87ef70cb3280e97d819fbf34950ef17da841f  singer-cutout.png;7f3b59b3cf2632e6cdb29002f55708b2a2fe5a801eb1173807f5a2892ce672f6  snowman-cutout.png;4c5b10004e8b924fd0ebfb81cd15522858a33dbc68d5ec1eb59f2582e6b41420  villager-cutout.png;

### 020 · 2026-12-01 02:44 CET · Realismus: Abnahme von Ladepfad, Budget und Spielablauf
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Vite, tsc, Playwright, analyze_image (Gemini 2.5 Pro/Flash)
- **Prompt/Auftrag:** 027 · R4 und R9; Vorstufen 7b308df, 8efdeff, 2a5bcb6, 4b5f737
- **Ergebnis:** 4 GLB-Dateien: Nikolaus, Rentier (viermal im Gespann plus NPC), Werkstattgehilfe und Kind B. R4 nicht vollständig; vier Bewohner-Typen bleiben absichtlich im Fallback. R9 verfehlt: Nikolaus im Spiel 4/10, eigenem World-Render 5/10; Schreibtisch/Kugel/Dorf jeweils 3/10 auf der Auftragsbasis. Positiv: 1.306.275 Byte dist, Unterpfad-Deploy und E2E ok, maximal 153 Calls im finalen E2E (154 beim ersten Lauf). Verträge einschließlich Fehlerfallback und ?models=legacy geprüft. Keine Engine-Datei geändert. CREDITS für den kombinierten Stand aus dem Asset-Register aktualisieren.
- **Belege:** npm run typecheck && npm run build; _work/realismus/figuren/{vertragsprobe.log,e2e-final.log,unterpfad.log,capture.log,modell-messwerte.json}; E2E OK · 0 Konsolen-, Seiten- und HTTP-Fehler. Vorschau 18231, Lead-Port 18104 nicht übernommen.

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
### 027 · 2026-12-01 03:19 CET · Realismus/N8: Auftragsstart
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Meshopt
- **Prompt/Auftrag:** 033, Basis 1bed768 gemäß Folgeauftrag; F5, F1, F4
- **Ergebnis:** Nikolaus-v2-Mesh vermessen, 1,80 m, Arme bis ±0,58 m. Dossier B gelesen; zunächst nur Grundgerüst. Lokale Abhängigkeiten verlinkt, kein Download.
- **Belege:** src/world/figure-motion.ts, public/models/santa.glb

### 028 · 2026-12-01 03:19 CET · Realismus/N8: F5 Schulterrotation für Nikolaus v2
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js GLSL
- **Prompt/Auftrag:** Arme absenken und Gehen, Winken und Übergeben aus gleicher Schulter ableiten
- **Ergebnis:** Gemessene Schulterzone für v2, weiche Maske; A-Pose vor dem sagittalen Armschwung korrigiert. Gegenphase zu den Beinen. Geschenk bei beidarmiger Übergabe mittig. Analog für Kind und Gehilfen.
- **Belege:** src/world/figure-motion.ts, src/world/santa.ts

### 029 · 2026-12-01 03:20 CET · Realismus/N8: F1 Fell auf die Gegenseite projiziert
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js GLSL
- **Prompt/Auftrag:** Referenzseite im kanonischen Modell −x; Gegenseite soll dieselbe Fellzeichnung erhalten
- **Ergebnis:** UV-Spiegelprojektion mit Tiefenauswahl statt Mesh-Halbierung: vier rekonstruierte Beine und Geweih bleiben intakt, Übergang an der Körpermitte wird weich überblendet. Keine neue Texturdatei und kein zusätzlicher Draw Call.
- **Belege:** src/world/reindeer-uv.ts, src/world/models.ts, src/world/figure-motion.ts

### 030 · 2026-12-01 03:21 CET · Realismus/N8: F4 Gelenkketten statt Scherbewegung
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js GLSL
- **Prompt/Auftrag:** Trab mit diagonalen Paaren und Gang mit Kniebeugung, Hufanker unverändert
- **Ergebnis:** Schulter/Hüfte und Knie drehen in anatomischen Zonen, Rumpf und Kopf bleiben weitgehend stabil; Tempo steuert die kontinuierliche Trabfrequenz. Hufanker nutzen dieselbe Gelenkkette auf der CPU. Auch Ersatzrentiere und menschliche Ersatzfiguren besitzen Kniegelenke.
- **Belege:** src/world/{figure-motion,sleigh,character,reindeer}.ts

### 031 · 2026-12-01 03:32 CET · Realismus/N8: Vergleichsbilder und Spieltests
- **Agent/Rolle:** schneekugel-world / World-Builder
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, Gemini 2.5 Flash (analyze_image)
- **Prompt/Auftrag:** 033 · F1/F4/F5, R4/W4/W5; 0c81d13, f744d67, a086ab6
- **Ergebnis:** F1: auf beiden Flanken konsistente Fellzeichnung, keine großen Schmierstellen oder nackte Flächen. F4: Beugung in beiden Gespann- und NPC-Phasen sichtbar, keine auffälligen Defekte. F5: Arme hängen neben den Hüften, wechselnder Armschwung, klar sichtbares Winken. Build/Typcheck grün; E2E, NPC, FX nacheinander bei Startlast 11,76 / 11,17 / 11,45 grün; zusätzlicher E2E mit Strg (Startlast 11,55) grün. 134 Draw Calls maximal im Spiel, 20 in den Figurenproben; alle vier Hufanker verändern sich. R4 bleibt für die vier unveränderten Ersatztypen unvollständig.
- **Belege:** _work/realismus/figuren-n8/{F1-Profil,F4-Zyklus,F5-Arme}.png, {capture,e2e,e2e-strg,npc,fx}.log; dist 6.248.888 Byte; Vorschau 18248, 18104 belegt und unverändert.

### 031 · 2026-12-01 03:43 CET · Realismus: Start Etappe 1c
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Auftrag 035: Kuppelblick und Produktfoto-Nachweis ohne DOF.
- **Ergebnis:** Desk bleibt im Dorf sichtbar; Kamera-Ferne 1800. Kein Sternenhimmel-Mesh. FrontSide-Fallback wird innen verworfen; oberhalb des Fensters endet das Zimmer offen. Tisch und Kerze liegen unter der Geländeebene und brauchen eine optische Approximation.
- **Belege:** src/core/app.ts:126–127; src/gameplay/desk.ts:47; src/world/globe.ts:25–37; src/world/desk.ts:19–30.

### 032 · 2026-12-01 03:47 CET · Realismus: Innenfläche zeigt den Raum statt Hintergrundfarbe
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + Gemini 2.5 Flash
- **Prompt/Auftrag:** H5: Zimmer von innen sichtbar machen, ohne Schärfentiefe und ohne zweiten Geometriepass pro Frame.
- **Ergebnis:** BackSide auf vorhandener Kugel, einmalige Cubemap des echten Zimmers aus angehobener Perspektive. Versuch 1: durch starke Mip-Unschärfe nur Farbbänder; Versuch 2: weniger Blur, niedrigerer scheinbarer Horizont und Blickwinkel machen Tisch, Kerze und Fenster erkennbar. Außenglas unverändert.
- **Belege:** src/world/globeInterior.ts; _work/realismus/kugel-1c/Versuch-1-Ego.png und Dorf-Kuppel-{Ego,3rd}.png.

### 033 · 2026-12-01 03:50 CET · Realismus: H5-Abnahme und Produktfoto-Nachweis
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + Gemini 2.5 Flash
- **Prompt/Auftrag:** Auftrag 035 prüfen: Kamera-Blick von innen, Produktfoto, Draw Calls und Regressionssuiten.
- **Ergebnis:** H5 anhand Ego- und Verfolgeraufnahme belegt. Frontal 7/10, Schreibtisch 6/10, Dorf/Nikolaus je 2/10; vollständiges R9 offen. E2E und FX sequentiell unter Last 12 gestartet, Exit 0; Dorf 68/103/102, Spitze 133, Build 6.670.864 Bytes. Preview-PID beendet, Port frei.
- **Belege:** Feature 4b71317; _work/realismus/kugel-1c/{bildanalyse.md,e2e.log,fx.log,server-cleanup.log}.

### 039 · 2026-12-01 03:53 CET · Realismus: Dorfkarten übernehmen und ableiten
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + PIL
- **Prompt/Auftrag:** 032a Schritte 1–4; Schritt 1:, fünf lokale Lead-Albedos registrieren und periodische Sobel-/Roughness-Karten ableiten.
- **Ergebnis:** 15 WebP-Dateien inklusive der noch nicht eingebundenen Rinde aus 032b; keine Downloads oder neuen Pakete.
- **Belege:** scripts/dorf-pbr.py; public/textures/dorf/; ai-log/assets.jsonl; CREDITS.md.

### 040 · 2026-12-01 03:55 CET · Realismus: Fachwerk, Schindeln, Steinsockel und Holz im Spiel
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 032a Schritt 2: vier Haus-Batches und Texturen im metrischen Maßstab.
- **Ergebnis:** Drei PBR-Batches plus Fenster; Steinsockel wechselt die drei Karten im Wandmaterial. Ein WebGL-Fehler durch falsch angenommenen Vertex-Color-Typ behoben, Mischung befindet sich jetzt direkt beim Texturlesen.
- **Belege:** _work/realismus/dorf/Schritt-2-*.png; schritt-2.log: je 4 Meshes, keine Fehler.

### 041 · 2026-12-01 03:57 CET · Realismus: Fenster, Türen und Schneetraufen modellieren
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + Gemini 2.5 Flash
- **Prompt/Auftrag:** 032a Schritt 3: Sprossen, Läden, warmes Glas und Schneekanten bei vier Batches.
- **Ergebnis:** Schritt 2 erhielt 2/10; Texturgewinn allein genügt im weiten Bild nicht. Jetzt Fensterrahmen und Sprossen, Glasgradient, geschichtete Läden, Holzbretter, Schneewülste und Eiszapfen in den bestehenden Materialbatches.
- **Belege:** _work/realismus/dorf/Schritt-3-Haus.png; schritt-3.log: vier Meshes je Haus, Browser ohne Fehler.

### 042 · 2026-12-01 03:58 CET · Realismus: Schnee, Kristalle und Kopfstein auf dem Dorfplatz
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** 032a Schritt 4: Gelände mit Schnee-PBR, Glitzer, Verwehungen und unregelmäßigem Kopfstein-Übergang.
- **Ergebnis:** Alle drei Karten mit einer gemeinsamen Maske gemischt. Der Platz nutzt keine separaten Quader mehr. Optische Schneewehen ohne Änderungen an der Kollision oder der Rim-Geometrie. Reservierten GLSL-Bezeichner vor Commit korrigiert.
- **Belege:** _work/realismus/dorf/Nachher-*.png; capture.log; src/world/village.ts.

### 043 · 2026-12-01 04:02 CET · Realismus: Dorf Etappe A geprüft
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + Gemini 2.5 Flash
- **Prompt/Auftrag:** 032a Abnahme von Häusern, Schneeboden, Kopfstein und Draw Calls.
- **Ergebnis:** Dorf auf Augenhöhe 3/10 statt 2/10, Ziel 6 verfehlt. Haus und Platz bestätigen erkennbare Materialien. Dorf 81/128/127, Finale 108/155/155, FX-Spitze 167. Build 15.886.047 Bytes; e2e, gameplay-m2, npc und fx nacheinander Exit 0. Eigene Preview per PID beendet, Port frei. R3 für Häuser/Boden belegt; vollständiges R3 und R5 offen, Bäume/Licht wie vereinbart nicht geändert.
- **Belege:** 2c1ba3f, 11f4551, ab56616, 1ad1fe9; _work/realismus/dorf/{bildanalyse.md,capture.log,e2e.log,gameplay-m2.log,npc.log,fx.log,texturen.txt,server-cleanup.log}.
### 036 · 2026-12-01 03:46 CET · Realismus: Start Auftrag 036
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, google/gemini-3-pro-image-preview, image_to_3d
- **Prompt/Auftrag:** 036 · Vier fehlende Bewohner aus freigestellten Frontbildern rekonstruieren
- **Ergebnis:** Basis e9315f4. Vier RGBA-Referenzen und Jobs mit 18000 Zieldreiecken. Alte eigene Ports 18248/18249 per PID beendet. Tatsächlicher NPC-Cast enthält noch keinen Dorfbewohner; soll sichtbar eingebunden werden.
- **Belege:** e774913ef55476fd9c35990479b442ec8b3bb00fcd768ef8a86645d48741b6cf  baker.png;2e1bc0c87c4eeb4f26cd93c2524d23966a359bf5258dbae0eaaf01b073e740cf  singer.png;668d443a9487c34c3148ec71072ccc36b1a07d65f49ac109bab73c6640802187  snowman.png;0b8059c14f1fd5884cbfe4ac35f1727dee7de649be4beadaadc29295cdde747d  villager.png;

### 037 · 2026-12-01 03:56 CET · Realismus: Fortsetzung 036b und Chor-GLB
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, ComfyUI, analyze_image
- **Prompt/Auftrag:** 036b · WIP sichern, Originalmodelle sichten und brauchbare einbinden
- **Ergebnis:** Sängerin ALT im Probe-Render vollständig; Standardoutput (858 Dreiecke) fragmentiert. Bäckerin und Dorfbewohner sichtbar fragmentiert; je ein erlaubter Alt-Neuversuch auf neutralem Grund. Schneemann ALT weiterhin fraglich, trotz intakter Silhouette. Kein zusätzlicher Chor-Job.
- **Belege:** _work/realismus/bewohner/*probe*.png; singer.glb 163808 Byte / 19908 Dreiecke

### 038 · 2026-12-01 03:58 CET · Realismus: Vier Bewohner-GLBs und abnehmbare Nase
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, ComfyUI (good), Three.js, analyze_image
- **Prompt/Auftrag:** 036b · Vollständige Rekonstruktionen statt beschädigter Erstmodelle ausliefern
- **Ergebnis:** Bäckerin, Dorfbewohner und Sängerin in den neutral hinterlegten Varianten; Schneemann ALT zeigt erkennbaren Körper und im Dorf keine fliegenden Fragmente, Nahansicht mit unruhiger Oberfläche. Dorfbewohner ist Joris visuelle Variante im bestehenden Chor; keine zusätzliche Figur, kein Eingriff in Dialogverhalten. Karotte folgt separatem starren Pivot und bleibt abschaltbar. Credits neu erzeugt.
- **Belege:** public/models/{baker,snowman,singer,villager}.glb; _work/realismus/bewohner/

### 039 · 2026-12-01 04:04 CET · Realismus: Bewohnerabnahme 036b
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, analyze_image
- **Prompt/Auftrag:** 036b · Vier GLBs im Dorf, Bildanalyse und Regression; 8fb8131, 4a0213b, 04dea09
- **Ergebnis:** Alle vier Modelle im echten Dorf sichtbar; Chor zweimal Sängerin und Jori als Dorfbewohner. Bildanalyse (Figur allein): Bäckerin 6/10, Sängerin 6/10, Schneemann 7/10, Dorfbewohner 7/10. Gesicht/Oberfläche des Schneemanns in sehr nahen Proben unruhig, im Spiel ohne fliegende Fragmente; menschliche Figuren etwas glatter als der Nikolaus. Nase vor Quest unsichtbar und Karottenquest erfolgreich. e2e/npc/fx Exit 0, Startlast 10,94/5,90/8,09; Dorf 40/80/79 Calls; Build 7300489 Byte. Eigener Vite per PID beendet, Port 18254 frei; Lead-Port 18104 unverändert.
- **Belege:** _work/realismus/bewohner/{Baeckerin,Saengerin,Schneemann,Dorfbewohner}.png und {screenshots,e2e,npc,fx}-final.log; npm run typecheck && npm run build

### 044 · 2026-12-01 04:06 CET · Realismus: Mond, gerichtete Schatten und Kontakt-AO
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 032b
- **Ergebnis:** Unsichtbaren globalen Gegenfüller im Dorf ausgeblendet; enger, texelgerasterter 2048er Mondschatten und dezente Kontakt-AO. Licht-Aufnahme 2/10; gerichtete blaugraue Schatten und kein flächiger Schleier, aber Modelle und Hintergrund weiterhin stilisiert.
- **Belege:** _work/realismus/dorf-b/Licht-Augenhoehe.png; Schritt 1 nach Bildanalyse abgeschlossen.

### 045 · 2026-12-01 04:06 CET · Realismus: Texturbudget und Herkunft
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 032b
- **Ergebnis:** Normalkarten WebP q85, Roughness 512² q89; Hashes und Credits aktualisiert. Rindenkarten bleiben für den folgenden Baum-Commit.
- **Belege:** _work/realismus/dorf-b/build.log; scripts/dorf-pbr.py.

### 046 · 2026-12-01 04:08 CET · Realismus: Fichtenzweige, Rinde und Weihnachtsbaum
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 032b
- **Ergebnis:** Wald und Weihnachtsbaum nutzen gedrehte, gezackte Zweig-Etagen; Schneeauflage, Stamm-PBR, Kugeln und Spitze. Wald bleibt instanziert. Augenhöhe 2/10; Schichtstruktur wird erkannt, Nadeldetail bleibt vereinfacht.
- **Belege:** _work/realismus/dorf-b/Tannen-{Augenhoehe,Wald}.png; keine Browserfehler.

### 047 · 2026-12-01 04:10 CET · Realismus: Nachthimmel ohne Verlust des Kuppelfensters
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 032b
- **Ergebnis:** Sternenband am Horizont mit Mond und Halo in Richtung des Hauptlichts; steilere Sicht bleibt der Zimmer-Cubemap vorbehalten. Kein zusätzlicher Draw Call.
- **Belege:** _work/realismus/dorf-b/Final-{Mond,Kuppel,Augenhoehe}.png.

### 048 · 2026-12-01 04:23 CET · Realismus: Endabnahme Dorf Etappe B
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 032b
- **Ergebnis:** Vergleichsfrage 3/10 vor und nach 032b, alternative Bewertung 2/10. Mond, Sterne, gerichtete Schatten, Zweige und Fenster im Kuppelblick sichtbar; Schreibtisch/Kerze im finalen Winkel nicht eindeutig belegt. Dunst-A/B p2–p98 10–218 / 9–219 bei .34/0. Build 8.757.222 Bytes; FX-Spitze 178, Dorf 84/132/132. e2e, gameplay-m2, npc und FX Exit 0; im ersten FX-Lauf Echtzeit-Timeout am Feuerwerksauslauf, im zweiten mit 60 s unveränderter Auslauf-Assertion grün. Starterfassung jeweils Last unter 12. Preview per PID beendet; Port frei.
- **Belege:** _work/realismus/dorf-b/{bildanalyse.md,e2e.log,gameplay-m2.log,npc.log,fx.log,fx-erster-lauf.log,fog.log,server-cleanup.log}.

### 053 · 2026-12-01 04:28 CET · Realismus: Schnee-Makrostruktur gemessen
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 032c
- **Ergebnis:** Großskalige Farbvariation, Sastrugi-Normalen, zwei gedrehte Normal-Skalen und optische Mulden-AO, unveränderte Geometrie. Slope-Verstärkung brachte 31,00 statt 31,01, daher Ansatz gewechselt. Schritt 1: σL 31,15, Gemini 2/10, GPT-4o 4/10; keine Verbesserung der unabhängigen Bildnote.
- **Belege:** _work/realismus/dorf-c/{Schritt1-Augenhoehe.png,streuung.txt}.

### 054 · 2026-12-01 04:29 CET · Realismus: Glitzer in gefilterten Weltzellen
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 032c
- **Ergebnis:** Kristalle in etwa 6 cm großen Weltzellen mit Abstands-/Pixel-LOD, Mond-Halbvektor und Begrenzung auf beleuchteten Schnee; keine zusätzlichen Draw Calls.
- **Belege:** _work/realismus/dorf-c/Glitzer-{Augenhoehe,Platz}.png; glitzer.log.

### 055 · 2026-12-01 04:30 CET · Realismus: Gebrauchsspuren im Schneematerial
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 032c
- **Ergebnis:** Wege aus vorhandenen Türpositionen abgeleitet, parallele Kufenspuren zum Stall, rauere lockere Ränder und glatterer, optisch verdichteter Schnee; keine zusätzliche Geometrie.
- **Belege:** _work/realismus/dorf-c/Final-{Augenhoehe,Platz,Haus}.png.

### 056 · 2026-12-01 04:40 CET · Realismus: Endabnahme Dorf Etappe C
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 032c
- **Ergebnis:** Vordergrund-σL 28,64 (Referenz mit gleicher PIL-Methode), 31,15 nach Schritt 1, 34,15 final gegenüber Ziel 35. Lead-Referenz 19,3 mit eigenem Crop nicht reproduziert. Gemini final 2/10, GPT-4o 6/10; optionaler Schritt 4 offen. Build 9.388.968 Bytes, FX-Spitze 178, Dorf 48/100/100. gameplay-m2, npc und fx Exit 0; E2E erster Lauf Landungs-Timeout, unveränderte sequentielle Wiederholung grün. Nebel-A/B und Serverbereinigung protokolliert.
- **Belege:** _work/realismus/dorf-c/{bildanalyse.md,streuung.txt,e2e-repeat.log,fx.log,fog-kontrast.txt,server-cleanup.log}.
### 048 · 2026-12-01 04:09 CET · Realismus: Start 038 und vergleichbare Nahaufnahme
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, analyze_image
- **Prompt/Auftrag:** 038 · Dossier B Nr. 2–4 auf c2c790a
- **Ergebnis:** Standardkamera in der Wohnstube statt Totale im Dorf (64°/5 m), keine Änderung an Kamera oder Licht. Basis 4/10, geschätzt 60–65 % Bildhöhe.
- **Belege:** _work/realismus/figuren-look/Vorher-Nikolaus-nah.png

### 049 · 2026-12-01 04:09 CET · Realismus: Figurenfilter und PBR-Reflexion
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** Dossier B Nr. 2+3
- **Ergebnis:** Farbrohtexturen sRGB, trilineare Mipmaps, 8× (Hardware-Clamp); Datenmaps unangetastet. Roughness 0,59–0,69, Env-Intensität 0,65–0,80 pro Material; vorhandene Szene-Umgebung, kein neues Licht.
- **Belege:** src/world/models.ts

### 050 · 2026-12-01 04:11 CET · Realismus: Ein gemeinsamer Kontaktschatten-Batch
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** Dossier B Nr. 4
- **Ergebnis:** Instanzierte radiale Decals mit depthWrite=false. Folgen sichtbaren GLB-Figuren und allen Rentieren, aus der Luft ausgeblendet. Keine Änderung an Engine oder Dorflicht. Material-Nahaufnahme 4/10, nächster Hebel Stoffrelief.
- **Belege:** src/world/figure-contact.ts; _work/realismus/figuren-look/{Material,Schatten}-Nikolaus-nah.png

### 051 · 2026-12-01 04:13 CET · Realismus: Wollrelief für den Nikolausmantel
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, GLSL, analyze_image
- **Prompt/Auftrag:** 038 · Erster Detailversuch bei unverändertem Modell
- **Ergebnis:** Prozedurales Relief in Ruhekoordinaten, auf rote Stoffzonen begrenzt und mit Tiefpass gegen Flimmern. Im Spiel von 4/10 auf 6/10; Haut weiterhin glatt. Zweiter Ansatz: gerichteter, schwacher Faserreflex.
- **Belege:** src/world/figure-motion.ts; _work/realismus/figuren-look/Nachher-Nikolaus-nah.png

### 052 · 2026-12-01 04:19 CET · Realismus: Sheen-A/B nicht übernommen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js, analyze_image
- **Prompt/Auftrag:** 038 · Zweiter Detailversuch: schwacher Sheen-Reflex für Wolle und Besatz
- **Ergebnis:** Sheen erzielte 4/10 statt 6/10 mit reinem Wollrelief. Versuch verworfen; Wollrelief bleibt. Keine dritte Materialvariante und kein neues Modell.
- **Belege:** _work/realismus/figuren-look/{Sheen,Wollrelief}-Nikolaus-nah.png

### 053 · 2026-12-01 04:34 CET · Realismus: Figuren-Look geprüft, Zielnote bleibt offen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, analyze_image
- **Prompt/Auftrag:** 038 · Nachweis für R9 (Teil Nikolaus), 901d62f, f5dc4de, 6d49a53, ffe3b4f
- **Ergebnis:** Nahaufnahme in unveränderter Third-Person-Wohnstube: Basis 4/10, Filter/PBR 4/10, Wollrelief mit Kontaktschatten 6/10, zusätzlicher Sheen 4/10 (verworfen). Keine dritte Variante. Dossier B Nr. 2–4 umgesetzt, Nr. 8 offen. Typcheck/Build grün; NPC Exit 0; E2E Timeout beim Landen, FX Timeout beim Abklingen des Feuerwerks, mehrere Teststarts wegen Last ≥ 12 ausgelassen. FX-Messmatrix Mittel: 162/165/98/23/116/125 Calls; dist 16.517.172 Byte. Eigener Preview-Prozess per PID beendet.
- **Belege:** _work/realismus/figuren-look/{Vorher,Material,Wollrelief,Sheen,Nachher}-Nikolaus-nah.png; {npc-letzter,e2e-erster-lauf,fx-final,nachher}.log

### 063 · 2026-12-01 04:53 CET · Realismus: Start 040 und Nahaufnahme als Basis
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, GPT-4o, Gemini
- **Prompt/Auftrag:** 040 · 3877f47, gleiche Third-Person-Kamera in der Wohnstube
- **Ergebnis:** GPT-4o Echtzeitmaßstab 4/10, Gemini Fotomaßstab 6/10; keine neue Geometrie oder Fremdtextur.
- **Belege:** _work/realismus/nikolaus-fein/Vorher-Nikolaus-nah.png

### 064 · 2026-12-01 04:53 CET · Realismus: Hautporen und Bartsträhnen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js GLSL
- **Prompt/Auftrag:** 040 Schritt 1
- **Ergebnis:** Hautton- und Bartmasken aus Modellraum und Albedo; gekacheltes Mikrorelief, materialabhängige Roughness, subtiler warmer Hautsaum und fasergerichteter Bartreflex. Keine weiteren Draw Calls.
- **Belege:** src/world/figure-motion.ts, Haut-Nikolaus-nah.png

### 065 · 2026-12-01 04:54 CET · Realismus: Ortsabhängiger Figurensaum
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js GLSL
- **Prompt/Auftrag:** 040 Schritt 2
- **Ergebnis:** Schwacher Fresnel-Saum, kühl im Dorf und warm innen. Vorhandenes state:change aus dem Spieler-System speist das Uniform; keine weiteren Lampen oder Draw Calls.
- **Belege:** src/world/{figure-motion,models}.ts, src/gameplay/player.ts

### 066 · 2026-12-01 04:55 CET · Realismus: NPC-Kopf folgt dem Spieler
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js GLSL
- **Prompt/Auftrag:** 040 Schritt 3, Dossier B Nr. 8
- **Ergebnis:** Gedämpftes Kopf-Look-At in Modellkoordinaten, 6 m Ausblendbereich, Clamp ±50°/±20°, Körper bleibt bei stehenden Figuren ausgerichtet. Schneemann-Kopf dreht samt separat schaltbarer Nase. Laufweg und Dialoglogik bleiben erhalten.
- **Belege:** src/npc/behavior.ts, src/world/{character,figure-motion}.ts

### 067 · 2026-12-01 05:04 CET · Realismus: Nahaufnahme und Kopfbewegung geprüft
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, GPT-4o, Gemini
- **Prompt/Auftrag:** 040 · 250d1d5, a7d1086, e757a7c
- **Ergebnis:** GPT-4o Echtzeitmaßstab 4→4, Gemini Fotomaßstab 6→7; R9-Ziel nach GPT-4o offen. Bäckerin am echten Renderpfad Kopf-Yaw 0,223 rad bei Körper-Yaw 0; außerhalb 6 m gegen null gedämpft. Nach grünem e2e/npc/fx-Lauf nur Fallback-Guard ergänzt, erneut Build, Typprüfung und Blickprobe grün. Mittel 174/178/101/23/121/123 Calls, dist 9397562 Byte. Preview per PID beendet, Port 18257 frei, Lead-Port 18104 unverändert.
- **Belege:** _work/realismus/nikolaus-fein/{Vorher-Nikolaus-nah,Final-Nikolaus-nah,Baeckerin-Look-At}.png, bildanalyse.txt, {look,e2e,npc,fx}.log
### 063 · 2026-12-01 04:53 CET · Realismus: Reproduzierbares R9-Protokoll und Vorherlauf
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 039
- **Ergebnis:** Vier Aufnahmen auf 251b6a3 ohne Spieländerung, mit gleicher Qualität und festen Kameras, je zwei Bewertungsskalen. Vorher Schreibtisch 6/6, Kugel 6/6, Dorf 3/4, Nikolaus 6/3. Preview per PID in finally beendet.
- **Belege:** _work/r9/2026-12-01_04-52-16-vorher/{bewertung.md,messung.json}.

### 064 · 2026-12-01 04:54 CET · Realismus: Animierte Tisch-Kaustik
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 039
- **Ergebnis:** Kaustik als gerichtete gebrochene Lichtbögen auf Holz/Leinen; keine Zusatzgeometrie. Schrittaufnahme 174 Calls, Gemini 6, GPT-4o 6.
- **Belege:** _work/r9/039-schritt1-kaustik/; Dossier A Nr. 7.

### 065 · 2026-12-01 04:56 CET · Realismus: Materialstruktur auf vorhandenen Flächen
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 039
- **Ergebnis:** Walnuss-Normalen und gefilterte Poren, glattere Vorhangfalten und prozeduraler Lampenschirm. Reservierten GLSL-Bezeichner im Browser gefunden und korrigiert. 174 Calls, Gemini 5, GPT-4o 6.
- **Belege:** _work/r9/039-schritt2-material/.

### 066 · 2026-12-01 04:57 CET · Realismus: Flackerndes Glaslicht und Partikel
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 039
- **Ergebnis:** Glasreflex nimmt Position und Flackern der vorhandenen Kerzenleuchte auf; feine Staubpunkte teilen die Dampf-Geometrie. Schrittaufnahme 174 Calls, Gemini 6, GPT-4o 6.
- **Belege:** _work/r9/039-schritt3-kerze/.

### 067 · 2026-12-01 05:04 CET · Realismus: Finale R9-Bildprüfung
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 039
- **Ergebnis:** Final Gemini/GPT-4o: Schreibtisch 7/6 (vorher 6/6), Kugel 5/6, Dorf 3/5, Nikolaus 4/4. Ziel mindestens GPT-4o 7 verfehlt. Vier Kameras 174/178/104/19 Calls, FX-Spitze auf Mittel 178, Build 9.396.723 Bytes. E2E Exit 0; FX zunächst Timeout beim Feuerwerksauslauf, dann unverändert Exit 0. Eigene PIDs beendet, beide Ports frei.
- **Belege:** _work/r9/039-final/{bewertung.md,messung.json,dist.txt,e2e-1.log,fx-1.log,fx-2.log,server-cleanup.log}.

### 068 · 2026-12-01 05:16 CET · Realismus: Vier Innenraum-PBR-Sätze
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Gemini 3 Pro Image Preview, Pillow
- **Prompt/Auftrag:** 041, Basis 0287d35; Eichendielen, Kalkputz, Naturstein, dunkles Paneel
- **Ergebnis:** Paneel-Erstversuch ohne Bild-URL, zweiter erfolgreich. Seamless und zentrale Differenzen, WebP q85. Quellen und Prompts registriert.
- **Belege:** ai-log/prompts/041-innen-texturen.txt; public/textures/innen/

### 069 · 2026-12-01 05:19 CET · Realismus: Wohnstube mit PBR und Winterblick
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js, GPT-4o, Gemini
- **Prompt/Auftrag:** 041 Schritt 2
- **Ergebnis:** Meter-UVs auf Eichendielen, Kalkputz, Paneel und bogenförmigem Natursteinkamin. Fenster mit Nachtlandschaft und Mond; Zweig-Etagen ohne Außenschnee. Verträge und Kollider unverändert. Zwischenvergleich ohne Feuer: GPT-4o 4/10, Gemini 3/10, wie Basis.
- **Belege:** _work/realismus/innen/{Vorher,Material}-Nikolaus-nah.png; src/world/{interiors,interiorPbr,interiorNight,spruce}.ts

### 070 · 2026-12-01 05:20 CET · Realismus: Flackerndes Kaminlicht und Kanten-AO
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js, GPT-4o, Gemini
- **Prompt/Auftrag:** 041 Schritt 3
- **Ergebnis:** Kamin-Punktlicht mit Schatten nur auf Hoch; auf Mittel/Niedrig flackernder Lichtfleck, über Qualitäts-Event umschaltbar. Vertex-AO an Wand- und Bodenkanten. Naturstein, Nacht, Zweige und Kaminlicht in der Sichtprüfung erkennbar, mehrere Gegenstände bleiben stilisiert. Licht-Nahaufnahme GPT-4o 4/10, Gemini 3/10; keine bessere Note belegt.
- **Belege:** _work/realismus/innen/{Licht-Nikolaus-nah,Licht-Wohnstube}.png; src/world/interiorPbr.ts und interiors.ts

### 071 · 2026-12-01 05:21 CET · Realismus: PBR-Raumschale für drei weitere Räume
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 041 Schritt 4
- **Ergebnis:** Bäckerei, Werkstatt und Kapelle nutzen dieselben Holz-, Putz- und Paneel-Sätze mit eigenen Tönungen. Möbel und Interaktionsgeometrie unverändert.
- **Belege:** src/world/interiors.ts

### 072 · 2026-12-01 05:30 CET · Realismus: Innenraumabnahme und Bildvergleich
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, GPT-4o, Gemini 2.5 Flash
- **Prompt/Auftrag:** 041 · 52f4f31, 6ef2dbe, 2e86216, 82d6c8e
- **Ergebnis:** R3 Innenräume vollständig im Spiel nachgewiesen. GPT-4o im Bildvergleich 4→4, Gemini 3→4; GPT-4o-Ziel offen. Typcheck/Build grün, e2e/npc/fx und später gameplay-m2 unter Lastgrenze mit Exit 0. Wohnstube 16/31/37, Bäckerei Mittel 26, dist 10511021 Byte. Kamin und Baum über das Gameplay aktiviert, Lichtpfade durch Qualitätswechsel geprüft. Server 18258 per PID beendet; Port frei, Lead-Port 18104 unberührt.
- **Belege:** _work/realismus/innen/{raum,e2e,npc,fx,gameplay-m2-final}.log, bildanalyse.txt, {Vorher,Endstand}-Nikolaus-nah.png, Endstand-Wohnstube.png

### 078 · 2026-12-01 13:13 CET · Realismus: Referenzen für die größere Welt
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Google Gemini 3 Pro Image Preview
- **Prompt/Auftrag:** 047 · sechs freistehende Motive, keine Platzierung
- **Ergebnis:** Vorlagen als Rohdateien abgelegt; zwei gleichzeitige Rekonstruktionen maximal. Bestehende Weltdateien und Gameplay bleiben unangetastet.
- **Belege:** 6c413f463ee46c29623425efe4338fd19b628e114a4e250aa7fcfb9ca6550975  child-sled.jpeg;94b51e2d8db339b73c0823793a46d1df18ce253b9f2909f941906181dda3f1e4  deer-doe.jpeg;5d6985a5c9958b696d22668d58aec13993f512924af75aa92ae60cec4f0d8871  horse.jpeg;4c2f45469f7d984ea0fba853846a16224b161aa359794466c212ff55f4d26865  horse-sleigh.jpeg;2d555f95d4b0b1a60e033a11ad93d7f4ebf713041986d37f9579c67b929ed8cc  villager-b.jpeg;bb8e86176785d2f04ac1eae383cac43339f00c4cbdf32e06c0214dd12134ac20  villager-c.jpeg;

### 079 · 2026-12-01 13:18 CET · Realismus: Pferdeschlitten geprüft
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, ComfyUI, GPT-4o
- **Prompt/Auftrag:** 047 · Erstes Paar
- **Ergebnis:** Pferdeschlitten vollständig, GPT-4o 5/10. Pferd mit 779 Dreiecken stark verzerrt; anderer Profilbildansatz für den einzigen Neuversuch vorgemerkt. Nur brauchbare GLBs registriert.
- **Belege:** _work/assets-welt/{horse,horse-sleigh}-0.png

### 080 · 2026-12-01 13:21 CET · Realismus: Reh und proportionale Trabzonen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js, GPT-4o
- **Prompt/Auftrag:** 047 · Reh im Modellregister, kein Einbau
- **Ergebnis:** Probe 6/10, Körper und Kopf erkennbar, leichte Artefakte an Beinen. Profil quadruped skaliert Hüft-/Kniezonen und Trab mit Rumpflänge. Profilseite auf die Gegenflanke projiziert, wie beim Rentier.
- **Belege:** _work/assets-welt/deer-doe-{0,1,2}.png

### 081 · 2026-12-01 13:25 CET · Realismus: Rodelkind aus besserer Profilreferenz
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Google Gemini 3 Pro Image Preview, ComfyUI, GPT-4o
- **Prompt/Auftrag:** 047 · Prüfungen und höchstens ein Neuversuch je beschädigtem Modell
- **Ergebnis:** Rodelkind zuerst fragmentiert, neuer Profil-Scan vollständig (9/10). Pferd auch nach dem einzigen Neuversuch verzerrt (4/10), bleibt zurück. Bewohner erst fehlerhaft, laufende Einzel-Neuversuche; max. zwei parallele Aufträge und keine Statusabfrage-Schleife.
- **Belege:** _work/assets-welt/{child-sled-alt,horse-alt}-0.png; 966e67d1facf4000f1a138fe97fdec2a20e40d159f9ad93063228bcfef823caf  child-sled-alt.jpeg;b68049c4d460d4d841a09fba2098cfa932fda77001c5778a18877e729408eba0  horse-alt.jpeg;a74ca48e165a35e992c18f320529f9cb25832171b859c71dd90ea46b9d30e881  villager-b-alt.jpeg;1319303e6d922747727cb284655a914cbe86d5579b3a916cffc4920a908015fa  villager-c-alt.jpeg;

### 082 · 2026-12-01 13:27 CET · Realismus: Weltmodelle im Browser geprüft
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, GPT-4o
- **Prompt/Auftrag:** 047 · Abschluss; c577126, d80ebd7, 96f5bb4, 42c7a8d
- **Ergebnis:** Drei GLBs ausgeliefert (Schlitten 5/10, Reh 6/10, Rodelkind 9/10). Pferd (4/10), Korbfrau (3/10) und Holzsammler (4/10) auch nach einzigem Neuversuch sichtbar fragmentiert; keine Roh-Rekonstruktion veröffentlicht. Maximal zwei gleichzeitige Jobs, keine Statusabfragen. Loaderprobe für alle ausgelieferten GLBs: Boden y=0, je ein Draw Call; Reh mit Fell-UV und aktivem Trabprofil. Typcheck/Build grün, dist 11.064.102 Byte. Kein Einbau; G3 nicht abgenommen. Eigener Vite per PID und Probe-Server sauber beendet.
- **Belege:** _work/assets-welt/{runtime.log,horse-sleigh-0.png,deer-doe-0.png,child-sled-alt-0.png,horse-alt-0.png,villager-b-alt-0.png,villager-c-alt-0.png}; modelLife-Übergabe in models.ts (worldLifeModels)

### 083 · 2026-12-01 14:21 CET · Realismus: Hügel, Terrassen und Aussicht
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 045b
- **Ergebnis:** Gelände steigt außerhalb des Kerns in Stufen zu Aussicht, Nordschulter und Osthang an, fällt vor der Glaswand ab; Grundhöhe und Kollisionsmodell bleiben gekoppelt.
- **Belege:** src/world/outerTerrain.ts; Schritt 1 Typecheck.

### 084 · 2026-12-01 14:23 CET · Realismus: Weiler, Höfe und Mühle
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 045b
- **Ergebnis:** Acht nicht begehbare Außenhäuser in zwei Materialgruppen-Sektoren (je vier Batches), Schornstein- und Türanker plus Collider; bestehende Quest-Ziele unverändert.
- **Belege:** src/world/outerHouses.ts; Schritt 2 Typecheck.

### 085 · 2026-12-01 14:25 CET · Realismus: Bach, Eis und Brückenkollision
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 045b
- **Ergebnis:** Gewundener Westbach mit bewegter Normale und Eisrändern. Brückenplanken in einem Holzbatch, separate Kollisionshöhe und Geländer; Rendering und Bodengeometrie bleiben getrennt.
- **Belege:** _work/landschaft/Schritt3-Bach.png; Build und Browsercheck.

### 086 · 2026-12-01 14:26 CET · Realismus: Vier Haine, Zäune, Fels und Holzstapel
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 045b
- **Ergebnis:** Vier zusätzliche Waldregionen mit vereinfachter gemeinsamer Instanzgeometrie, zusätzliche Zauninstanzen und ein Naturdetailbatch; Collider an Stämmen, Zäunen, Holz und Fels.
- **Belege:** src/world/village.ts und spruce.ts; Schritt 4 Typecheck.

### 087 · 2026-12-01 14:26 CET · Realismus: Wege, Verzweigungen und Aussichtspfad
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 045b
- **Ergebnis:** Wege zum Westweiler über Brücke, zur Mühle, zum Aussichtspunkt und zu Ost- und Talhäusern; Schnee-Shader statt separater Meshes.
- **Belege:** src/world/outerPaths.ts und snowTracks.ts.

### 088 · 2026-12-01 14:27 CET · Realismus: Laternen ohne neue Licht- oder Draw-Pässe
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 045b
- **Ergebnis:** Elf Außenlaternen teilen die vorhandenen Instanzbatches für Pfosten und emissive Leuchtkörper. Keine neuen Schattenlichter.
- **Belege:** _work/landschaft/Nachher-{Uebersicht,Bach,Weiler}.png; nachher/g1-frontal.png.

### 089 · 2026-12-01 14:45 CET · Realismus: Abnahme der Landschaft und Gegenprobe
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 045b
- **Ergebnis:** 14 Häuser, ca. 36.644 m² nominaler Laufradius, echte Brückenquerung bis x=-80; Dorf 112 auf Mittel (+11 zum Briefing), GPU auf Mittel 127,9/139,7/132,6 FPS ohne Fehler. Fünf Suiten grün, FX scheitert zunächst am Feuerwerks-Timeout und beim Retry an der 25-Prozent-Flockengrenze (225/900). Übersicht bevorzugt Nachher in beiden Richtungen, Frontal inkonsistent; MiniMax nicht freigeschaltet. Alle eigenen Ports frei.
- **Belege:** _work/landschaft/{paarvergleich.md,bridge.log,tests.log,fx.log,fx-repeat.log,gpu.log,server-cleanup.log}.
### 083 · 2026-12-01 14:22 CET · Realismus: Dorf erhält dekorative Laufwege
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 048 auf 0a00ce3; unterwegs ohne neue GLBs
- **Ergebnis:** 8 Spaziergänger, 3 Rehe, 2 Zugrentiere und 3 Rodelkinder plus Wagen; keine Interaktables oder Questanker. Dekorative Wege im Kern und Waldrand.
- **Belege:** src/npc/villageLife.ts; src/config/layout.ts

### 084 · 2026-12-01 14:22 CET · Realismus: Rauch aus registrierten Schornsteinen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 048 Schritt 2, ein Points-Batch für alle chimney:-Anker
- **Ergebnis:** Sanft driftender graublauer Rauch, bereits am Schreibtisch aktiv. Erweiterungsring braucht nur weitere chimney:-Anker, keine separate Emitter-Logik.
- **Belege:** src/fx/{ambient,motes}.ts

### 085 · 2026-12-01 14:23 CET · Realismus: Animierte Schreibtisch-Fernstufe
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js GLSL
- **Prompt/Auftrag:** 048 Schritt 3
- **Ergebnis:** Acht laufende Bewohner als farbige Instanzen mit Beinschwung, Wechsel auf Detailmodelle unter 2,5 Kugelradien. Spieler-, NPC- und Questlogik bleiben unberührt.
- **Belege:** src/npc/lifeMiniature.ts und src/core/app.ts

### 086 · 2026-12-01 14:47 CET · Realismus: Dorfleben und Fernstufe im Spiel gemessen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, NVIDIA ANGLE/Vulkan, GPT-4o
- **Prompt/Auftrag:** 048 · 0c562cf, 4e05e43, 3e047be
- **Ergebnis:** Debug über 3 s: 17 bewegte Entitäten, davon 16 Personen/Tiere; in der Hierarchie sichtbar. 6 chimney:-Anker, ein Rauchbatch mit 72 Partikeln in der Probe, Fenster in der Bildanalyse bestätigt. Schreibtisch 8 bewegte Proxy-Instanzen, 171–179 Calls; GPT-4o erkennt die Figuren im Zoom nicht, G4 bleibt offen. GPU Mittel 126,3/135,7/146 FPS, keine Link-/Konsolenfehler. E2E, NPC, Gameplay-M2, Schlitten und Audio grün; FX zweimal Timeout beim Abklingen des Feuerwerks nach vollständiger Messmatrix. Build und Typcheck grün, dist 11.149.996 Byte; keine neuen GLBs. Preview 18260 per PID beendet; Prüfports frei.
- **Belege:** _work/leben/{proof,detail,gpu,fx-erster,fx-letzter,e2e,npc,gameplay-m2,sleigh-letzter,audio-final}.log; bildanalyse.txt, Dorf.png, Pferdeschlitten-nah.png, Schreibtisch-Kugel-Vergleich.png

### 094 · 2026-12-01 15:38 CET · Realismus: Almhütte: Raum und verbindlicher Schnittstellenrahmen
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 051
- **Ergebnis:** Raum mit Bohlen, Dielen, Balken, Kamin, Sessel, Textilien, Büchern, Bäumchen, Girlande, Lichtschmuck und fünf Raycast-Targets in lokalen Metern; Schaltfunktion folgt im Lichtschritt.
- **Belege:** src/world/cabin/{index,room}.ts; Typecheck.

### 095 · 2026-12-01 15:39 CET · Realismus: Holz-PBR, Wollfasern, Stein und Schreibtisch
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 051
- **Ergebnis:** Registriertes Walnuss-PBR für Bohlen, prozedurale Stein- und Wollreliefs ohne neue Dateien, Originalsockel, Kakao, Kerze und Lampe. Analytische Tischschatten und Kaustik werden in der Hütte nicht übernommen.
- **Belege:** src/world/cabin/materials.ts, src/world/desk.ts; Typecheck.

### 096 · 2026-12-01 15:40 CET · Realismus: Licht: Feuer, Mond und praktische Lichtquellen
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 051
- **Ergebnis:** Flammen, Glut, Funken, flackerndes 1900-K-nahes Licht; echte, statisch wiederverwendete Schatten und weich auslaufende Schaltung für Feuer, Kerze und Lampe. Prüfungsstand Typecheck.
- **Belege:** src/world/cabin/lights.ts.

### 097 · 2026-12-01 15:40 CET · Realismus: Fenster: räumliche Tiefe und Eisblumen
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 051
- **Ergebnis:** Schneehang, 28 instanzierte Fichten, Schneepartikel, Mond/Halo und prozedurale Eisblumen-Alpha als separate Scheibenebene.
- **Belege:** src/world/cabin/window.ts; Typecheck.

### 098 · 2026-12-01 15:46 CET · Realismus: Feature-Flag, Umgebung und K1-Kameras
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 051
- **Ergebnis:** Flag cabin aus; per ff=cabin:1 realer Aufbau, Debug-Controls erreichbar. Hütte liefert eigene PMREM-Szene; #050-Schattenreihenfolge bleibt. Unbenutzter Dorf-Mondschatten am Hütten-Schreibtisch aus, K1-Totale 208 Calls. K1 vorher/nachher und Kamin aus erfasst.
- **Belege:** _work/almhuette/{vorher,nachher}/; src/core/app.ts; tests/tools/r9-shots.mjs.

### 099 · 2026-12-01 16:37 CET · Realismus: Belichtung ohne Exposure-Eingriff
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 053a
- **Ergebnis:** Zwei schwach gekoppelt flackernde Bounce-Quellen an Decke und Herdstatt als im Briefing erlaubte Alternative zur Lade-Lightmap; keine neuen Schattenpässe. Neutral und Exposure unangetastet.
- **Belege:** src/world/cabin/lights.ts; Typecheck Schritt 1.

### 100 · 2026-12-01 16:38 CET · Realismus: Kaminfeuer und Schattenprofile
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 053a
- **Ergebnis:** Drei gekreuzte HDR-Flammenkarten mit Noise, Glutbett und unregelmäßige Glutkanten. Wärmeres Feuer mit größerer Reichweite, Spot-Schatten auf Mittel/Hoch mit gedrosselter Bewegung, Cube-Schatten nur Hoch.
- **Belege:** src/world/cabin/{fire,lights}.ts; Typecheck Schritt 2.

### 101 · 2026-12-01 16:38 CET · Realismus: Mond, Fensterkreuz und Feuer-Ausklang
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 053a
- **Ergebnis:** Mond hellt bei unveränderten praktischen Warmlichtern Richtung Fensteröffnung auf, vorhandene Bohlen und Sprossen werfen reale Schatten; kalter Reflex aus der Fensterlaibung plus Restglut/Asche und Rauchimpuls.
- **Belege:** src/world/cabin/{fire,lights}.ts; Typecheck Schritt 3.

### 102 · 2026-12-01 16:39 CET · Realismus: Glasumgebung, Kerze und Girlande
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 053a
- **Ergebnis:** Kalte volle Rechteck-Emissionsfläche entfernt; lokale Lichtquellen an Sims und Kerze nachgeführt. Figur nicht ohne Nachweis entfernt.
- **Belege:** src/world/cabin/{environment,lights}.ts; Typecheck Schritt 4.

### 103 · 2026-12-01 16:43 CET · Realismus: Fensterlicht und Außentiefe
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 053a
- **Ergebnis:** Dunklerer Nachthimmel, Mond tiefer gesetzt, rundere Schneepartikel, feinere Eisblumen, dezente reale PMREM-Spiegelung; zusätzlicher kalter Bounce aus der Fensterlaibung feinjustiert.
- **Belege:** _work/huette-r2/licht/nachher/.

### 104 · 2026-12-01 16:53 CET · Realismus: Abnahme Hüttenlicht Runde 2
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 053a
- **Ergebnis:** Schwarz in Totale 65,236→10,803 %, Kamin aus Blau 2,149→14,393 % (B>max(R,G)+10). Spitzlichter weiterhin sehr selten. Fenster Mond/Frost/Reflex sichtbar; Kaminfeuer im festen Frame verdeckt. cabin und fx Exit 0, e2e Ladezeit 10127 ms, GPU 66,7 FPS am Schreibtisch auf Mittel und zwei LINKFAIL. Flag unverändert, alle eigenen Server beendet.
- **Belege:** _work/huette-r2/licht/{nachher,messwerte.txt,cabin.log,e2e.log,fx.log,gpu.log,server-cleanup.log}.
### 099 · 2026-12-01 16:38 CET · R2-LOOK: Gebrochenes Natursteinmauerwerk
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 053b Schritt 1; Basis 511075c und unabhängige Kritik Runde 1
- **Ergebnis:** Unregelmäßige polygonale Steine mit Fase, eigener UV-Streuung, tiefen Mörtelfugen, Feuerraumseiten aus Schamotte, Rußfarben und schwerem Sims. Vorhandener registrierter Stein-PBR-Satz statt neuer Medien. firePose und Trefferobjekte bleiben.
- **Belege:** src/world/cabin/{propsMasonry,room,materials}.ts

### 100 · 2026-12-01 16:39 CET · R2-LOOK: Bohlen, Dielen und Tischholz
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 053b Schritt 2
- **Ergebnis:** Gefaste Blockbohlen mit Lehmhinterleger, Rissen und Stirnholz. Dielen gestaffelt und im Laufbereich heller abgenutzt. Tisch im Hüttenpfad mit gefasten Längsplanken und feinen Gebrauchsspuren.
- **Belege:** src/world/cabin/{propsWood,room,materials}.ts; src/world/desk.ts

### 101 · 2026-12-01 16:39 CET · R2-LOOK: Innenbaum mit feinen Astetagen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 053b Schritt 3
- **Ergebnis:** Schneefreie Hero-Zweigtechnik, separate glänzende physikalische Kugeln, warme Lichter zwischen Zweigen und fünf Geschenke aus einem Batch. Sockel und treePose unverändert im Raum.
- **Belege:** src/world/cabin/room.ts

### 102 · 2026-12-01 16:41 CET · R2-LOOK: Drehprofile, Stoff und Dampf
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js GLSL
- **Prompt/Auftrag:** 053b Schritt 4
- **Ergebnis:** Lathe-Kerze mit unregelmäßiger Schmelzkante, Lampenfuß und Stoffschirm; vorhandene glasierte Lathe-Tasse bleibt. Zwei gewundene Flächen in einem Dampf-Draw statt fünf Kugeln. Ohrensessel, Deckenwellen und geprägte Buchrücken; je ein weicher Kontaktbatch für Tisch und Boden.
- **Belege:** src/world/cabin/propsFinish.ts, src/world/desk.ts; npm run typecheck grün

### 103 · 2026-12-01 16:41 CET · R2-LOOK: Tannengirlande und gestrickte Strümpfe
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 053b Schritt 5
- **Ergebnis:** Bündel aus räumlich ausgerichteten Nadelzweigen, dezentere Lichter und Beeren. Strümpfe mit gerippten Bündchen und Wollrelief, kleine Deko auf dem Sims. Namen der bestehenden Batches und Anker erhalten.
- **Belege:** src/world/cabin/room.ts

### 110 · 2026-12-01 17:34 CET · Realismus: Feuerform und Sichtachsen
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** Flammen näher an die Öffnung, farbige Ränder und begrenzte additive Überstrahlung durch deckungsbasiertes Mischen. Kamin-Nahkamera rechts am Tisch vorbei; separater Sitzplatznachweis ergänzt.
- **Belege:** fire.ts und r9-shots.mjs.

### 111 · 2026-12-01 17:34 CET · Realismus: Gerichtete Mondachse und Schatten
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** Engeres Mondfrustum, kleinerer Bias und Fensterkreuz im vorhandenen Layer-1-Bohlenbatch; den diffusen Mond-Bounce zugunsten der gerichteten Quelle begrenzt.
- **Belege:** lights.ts; kein zusätzlicher Schattenwerfer.

### 112 · 2026-12-01 17:35 CET · Realismus: Tischreflexe
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** Rauere Tischplatte mit geringerer Umgebungs- und Spiegelkomponente, lokale Lichtreflexe bleiben.
- **Belege:** lights.ts, keine Änderungen an desk.ts.

### 113 · 2026-12-01 17:35 CET · Realismus: Rechtecke unter dem Sims
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** Die verdächtigen drei Formen entsprechen Lage und Lamellen der drei Strumpfbündchen, ohne eigene Emission. Vertices in diesem kleinen Bereich warm abgetönt; Raum-Builder bleibt unangetastet.
- **Belege:** lights.ts; genaue visuelle Verifikation ausstehend.

### 114 · 2026-12-01 17:35 CET · Realismus: Warme Resthelligkeit in Kugel und Raum
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** PMREM speichert kein starkes Feuer mehr im abgeschalteten Zustand, praktische Raumreflexe bleiben gedämpft. Emissive Dorfobjekte nicht außerhalb des erlaubten Dateibereichs geändert.
- **Belege:** environment.ts; Punkt 5 betrifft die Lichtumgebung, nicht die Miniaturmaterialien.

### 115 · 2026-12-01 17:35 CET · Realismus: Fenster: Nacht und materialisierte Tiefe
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** Periodisches Sinus-Produkt durch gedrehtes gefiltertes Rauschen ersetzt; echte Fichtenkronen als Schattenwerfer auf Layer 1, weniger Frost, kleinere Flocken und begrenzte Mondscheibe.
- **Belege:** window.ts; ein zusätzlicher instanzierter Schattenwerfer.

### 116 · 2026-12-01 17:35 CET · Realismus: Lampenfleck statt flächigem Warmlicht
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** Vorhandenes Lampenpunktlicht abgeschwächt, Spot ohne Schattenpass aus demselben Schirm zum Tisch.
- **Belege:** lights.ts; kein neuer Draw-Pass.

### 117 · 2026-12-01 17:35 CET · Realismus: Spitzlichter auf sichtbaren Emittenten
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** HDR nur im kompakten Feuerkern, Kerzenkern und Leuchtmittel; globales Exposure und Bloom unverändert.
- **Belege:** fire.ts und lights.ts; Produktionsbuild erfolgreich.

### 118 · 2026-12-01 17:41 CET · Realismus: Sichtnachweise und Fenster-Gegenprobe
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** Kameraprobe mit fester Simulationszeit für Feuer und Ausblendung, zusätzlicher Blick vom Sitzplatz. Die Nahkamera zeigt Flammen, der unveränderte Sitzplatz bleibt verdeckt. Beide Bildmodelle widersprechen sich nach dem Seitentausch; kein Fenster-Sieg.
- **Belege:** _work/huette-r3/licht/{nachher,bewertung.md,messwerte.txt}.

### 119 · 2026-12-01 17:49 CET · Realismus: Abnahme Hüttenlicht Runde 3
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** Kamin-Nahbild zeigt Flammen, Sitzbild nicht. Kalte Pixel bei Kamin aus 13,43→37,73 %, Kreuzschatten nicht eindeutig, Totale 18,46 % Schwarz. Fenster-Gegenprobe beider Modelle inkonsistent. Totale 237 Calls; cabin und fx Exit 0, e2e Navigationstimeout bei 10 s, kein FPS-Start unter Last 8. Preview per PID geschlossen.
- **Belege:** _work/huette-r3/licht/{nachher,messwerte.txt,bewertung.md,cabin.log,e2e.log,fx.log,gpu.log,server-cleanup.log}.

### 120 · 2026-12-01 17:55 CET · Realismus: Nachtrag: Technikprobe vor Lichtänderungen
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** E2E erneut mit cabin:1, Startlast 11,08; unveränderter page.goto-Timeout nach 10 s. GPU-Messung vorbereitet, Ergebnis folgt separat.
- **Belege:** _work/huette-r3/licht/nachtrag/{e2e.log,e2e-last.txt}.

### 121 · 2026-12-01 17:58 CET · Realismus: Sprossenprojektion und GPU-Nachmessung
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** Debug: Strahl durch die Sprossenmitte zielte auf den vorderen Tischrand (.298,.775,.326) und den Boden weit rechts (1.647,0,2.083). Neu auf (.46,.775,-.10), Schattenkarte 2048 und kleinerer Normalbias. Debug-Nachher zeigt laut Bildanalyse eine Kreuzform auf dem Tisch, aber kein gesicherter harter Schatten im Abnahmebild. GPU-Startlast 13,57; 113,3/125,6/122,0 FPS auf Mittel, zwei LINKFAIL.
- **Belege:** _work/huette-r3/licht/nachtrag/{debug-vorher.png,debug-nachher.png,debug-vorher.log,debug-nachher.log,gpu.log}.

### 122 · 2026-12-01 18:00 CET · Realismus: Nachtrag: Fill bei erloschenem Kamin
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 055a
- **Ergebnis:** Lokaler kalter Bounce ohne Ambient-Änderung und ohne Schattenpass. Kamin aus Schwarz 43,00→41,32 %, Blau 37,73→43,76 %. Tischunterseite laut Bildanalyse weiterhin dunkel, kein harter Sprossenschatten im finalen Abnahmebild. Totale 235 Calls. E2E und GPU nicht freigabefähig; GPU-Lauf vor dem zusätzlichen Fill. Eigene Ports frei.
- **Belege:** _work/huette-r3/licht/nachtrag/{final,capture.log,e2e.log,e2e-last.txt,gpu.log,gpu-last.txt,server-cleanup.log}.
### 110 · 2026-12-01 17:47 CET · R3 Material: Polstersessel und Decke
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 055b · Hütte Material R3
- **Ergebnis:** Weiche Radien, Keder und matte Wolle; etwas aus der Kaminachse gerückt. Bestehender Textilbatch wirft auf Layer 1 Schatten.
- **Belege:** src/world/cabin und/oder src/world/desk.ts

### 111 · 2026-12-01 17:47 CET · R3 Material: Kontakte und mattes Tischholz
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 055b · Hütte Material R3
- **Ergebnis:** Weiche dunkle Bodenkontakte im vorhandenen Decal-Bündel, Tisch inklusive Mappe. Glanzfilm auf der Hüttenplatte durch matte Oberfläche ersetzt.
- **Belege:** src/world/cabin und/oder src/world/desk.ts

### 112 · 2026-12-01 17:48 CET · R3 Material: Keramik und Wachs
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 055b · Hütte Material R3
- **Ergebnis:** Tassenfuß, Töpferspur, Lippe und geschwungener Bogenhenkel in einem Keramik-Batch. Wachskrater mit rauem Sheen; getrennter Layer-1-Schattenwerfer, bei insgesamt gleicher Zahl Tischbatches.
- **Belege:** src/world/cabin und/oder src/world/desk.ts

### 113 · 2026-12-01 17:48 CET · R3 Material: Nadelzweige und Geschenkpapier
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 055b · Hütte Material R3
- **Ergebnis:** Dichterer Innenbaum mit feiner prozeduraler Nadel-Normale und zusätzlicher Aststaffelung im bestehenden Kronenbatch. Geknittertes Papier und plastischere Schleifen.
- **Belege:** src/world/cabin und/oder src/world/desk.ts

### 114 · 2026-12-01 17:49 CET · R3 Material: Steine, Schamotte und Asche
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 055b · Hütte Material R3
- **Ergebnis:** Gebrochene Steine mit wechselnden Winkeln und versetzten Stößen, abklingender Ruß, matte Mörtelfugen und Aschesplitter im Steinbatch.
- **Belege:** src/world/cabin und/oder src/world/desk.ts

### 115 · 2026-12-01 17:49 CET · R3 Material: Regal und gealterte Buchrücken
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 055b · Hütte Material R3
- **Ergebnis:** Hellere Regalkanten und asymmetrische Anordnung, Rückenprägung und Abrieb in alter Geometriegruppe.
- **Belege:** src/world/cabin und/oder src/world/desk.ts

### 116 · 2026-12-01 17:49 CET · R3 Material: Turbulenter Dampf
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 055b · Hütte Material R3
- **Ergebnis:** Schmalere Bande und mehrskaliges advectiertes Rauschen statt gleichmäßiger Dampfsäule, weiterhin im einzelnen Dampf-Draw.
- **Belege:** src/world/cabin und/oder src/world/desk.ts

### 117 · 2026-12-01 17:49 CET · R3 Material: Gewebter Vorhang
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 055b · Hütte Material R3
- **Ergebnis:** Weiche Faltenbahnen mit Textilrelief im vorhandenen Schatten-/Textilbatch, neben dem Fensterbereich. Fensterdatei und Trefferobjekt unverändert.
- **Belege:** src/world/cabin und/oder src/world/desk.ts

### 118 · 2026-12-01 18:01 CET · R3 Material: Bild- und Technikprobe dokumentieren
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, GPT-4o, Claude Sonnet 4.5
- **Prompt/Auftrag:** 055b · acht Material-Schritte
- **Ergebnis:** Build grün. Totale 233 Calls, Kamin 123, Fenster 47, Kamin aus 118. Cabin Exit 0 bei Last 11,13. Weitere Suiten sowie FPS wegen Last nicht gestartet. GPT-4o bevorzugt neu in beiden Reihenfolgen, Sonnet jeweils links und damit unentschieden. Vergleich mit Kritik-R2 enthält auch Unterschiede zwischen den Basen; kein isolierter Lichtvergleich.
- **Belege:** _work/huette-r3/material/{endstand,nah,bewertung.md,screenshots.log,cabin.log}
### 104 · 2026-12-01 17:31 CET · Tannen: Dichte, Grün und Schnee neu abstimmen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 057 · Abgestorbene Kronen; Basis dc15160
- **Ergebnis:** Breite, grünere Sprays mit geschlossenem Kronenkern. Distant 7 und Wald 10 Etagen; weniger Profilsegmente pro Zweig. Schnee heller, nur rund 45 % und mit freien Spitzen. Hero-Pfad unverändert, Stamm und Krone weiterhin zwei Batches.
- **Belege:** src/world/spruce.ts

### 105 · 2026-12-01 17:31 CET · Tannen: Silhouetten im Wald und Außenhain
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 057 · Silhouette
- **Ergebnis:** Breite/Höhe ~0,40 im Wald und ~0,39 im Hain. Fenster profitiert vom identischen Distant-Profil ohne Signaturänderung. Keine Änderungen an Instanzanzahl oder Kollidern.
- **Belege:** src/world/village.ts:234,253

### 106 · 2026-12-01 17:39 CET · Tannen: Schnee auf sichtbare Astpartien rücken
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js, Playwright
- **Prompt/Auftrag:** 057 · Krone isoliert kontrollieren
- **Ergebnis:** Erste Isolation: geschlossener Kern verdeckte zu viel Schnee. Auflagen leicht erhöhen und nach außen verschieben; unveränderter Hero-Pfad und unveränderte Batchstruktur.
- **Belege:** _work/tannen/kronen.log; src/world/spruce.ts

### 107 · 2026-12-01 17:43 CET · Tannen: Bildvergleich und Prüfgrenzen dokumentieren
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, Pillow, GPT-4o
- **Prompt/Auftrag:** 057 · 3143a0f, d6bbb14, 203f6e4
- **Ergebnis:** GPT-4o bevorzugt finalen Stand in beiden Reihenfolgen. Isolierte Kronen Wald/Hain/Fenster: Grün 32,3→90,6 / 29,4→95,0 / 27,4→96,8 Prozent. Grau/Weiß 18,2→6,4 / 17,1→3,8 / 17,0→2,4. Test-Hero pixelgleich, 9120 Dreiecke und Schmuckpositionen identisch. Feste Kamera-Draw-Calls identisch, Build grün. E2E und Schlitten grün in der sequenziellen Prüfung (E2E vor dem finalen Schneeversatz), FX TypeError bei fxInfo, Gameplay-M2 und GPU wegen Lastgrenzen nicht gestartet. Lead-Port unverändert.
- **Belege:** _work/tannen/{bewertung.md,farbmessung.log,kronen.log,vorher.log,final.log,build-final.log,e2e.log,fx.log,sleigh.log,gameplay-m2.log,gpu-vorher.log,gpu-nachher.log}; AB-final.png, BA-final.png

### 108 · 2026-12-01 18:01 CET · Tannen: Restprüfung unter Last dokumentieren
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright
- **Prompt/Auftrag:** Restabnahme zu 057 auf b6a4a06
- **Ergebnis:** Erster FX-Lauf bei 11,65 komplett grün; zweiter zulässig gestartet, durch äußeres Befehlszeitlimit nach vollständiger Messmatrix abgebrochen, kein fxInfo-Fehler reproduziert. Vergleich mit eingefrorenem main, E2E, Gameplay-M2 und GPU nicht innerhalb der Lastgrenzen. Ursache nicht bewiesen; kein Tannen-Code geändert.
- **Belege:** _work/tannen-rest/*.log

### 137 · 2026-12-01 18:15 CET · Realismus: Vulkan-Linkfehler auf zwei Tiefendraws eingegrenzt
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Hütte R3 Gesamt: Technik
- **Ergebnis:** Trace 112/113 am Kamin-Spot: cabin-timber und instanzierte Außenkrone, beide MeshDepthMaterial. Ohne USE_SHADOWMAP reproduzierbar. Gezielter opaker GLSL3-Tiefenpfad löst beide Fehler im Mittel-Trace; sichtbare Materialien, Geometrie, Schatten-Layer und Mondkartengröße unverändert.
- **Belege:** _work/huette-r3/technik/0{1,2,3}-trace.log.

### 138 · 2026-12-01 18:15 CET · Realismus: Startmessung für beide Raumvarianten
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Hütte R3 Gesamt: Technik
- **Ergebnis:** E2E prüfte vor dem Fix ausschließlich Hover-Parallaxe. Mit cabin:1 jetzt Drag/Yaw; die Ladegrenze bleibt unverändert. Separate Debug-Performancewerte für PMREM und ersten Schattenframe.
- **Belege:** src/core/app.ts, tests/e2e.mjs.

### 139 · 2026-12-01 18:30 CET · Realismus: Abnahme Hütte R3 Gesamt
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Hütte R3 Gesamt: Technik
- **Ergebnis:** 0 LINKFAIL/0 Konsolenfehler mit und ohne Flag. GPU mit Flag 80,0/85,7/78,2 FPS bei Last 31,07; ohne 121,4/129,5/132,5 bei 21,39. cabin/e2e ohne Flag/fx grün, e2e mit Flag erreicht Einflug und Dorf, scheitert am Zeitlimit im Schlitten-Steigflug. PMREM und erster Schattenframe gemessen; kein isolierter 2048-Nachweis. Totale vor/nach 238 Calls, PIL RGB-Differenz im Mittel < .00013/255; visuell gleich.
- **Belege:** _work/huette-r3/technik/{final-gpu-cabin.log,final-gpu-desk.log,e2e.log,e2e-cabin.log,cabin.log,fx.log,Paar-Totale.png}.
### 110 · 2026-12-01 18:32 CET · Realismus: Variierte Fenster hinter dorfLook
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** D4 Dorffenster
- **Ergebnis:** Deterministische Farbe und Leuchtdichte je Fenster, rund ein Fünftel dunkel, prozedurale Sprossen, Vorhänge und Verlauf in bestehendem Batch; lokale Scheinpositionen bleiben bei der Weiler-Zusammenführung erhalten.
- **Belege:** houses.ts und outerHouses.ts; Typecheck.

### 111 · 2026-12-01 18:33 CET · Realismus: Fensterschein über D3-Instanzen
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** D4 Dorffenster
- **Ergebnis:** Optionale Gruppe window hat nur einen Bodenbatch, keinen Halo. Schalter wirkt weiterhin ausschließlich auf Laternen. Scheinpunkte aus Haus- und Weilertransforms; am Schreibtisch und in der Hütte ausgeblendet.
- **Belege:** src/fx/{index,lanternGlow}.ts; Build.

### 112 · 2026-12-01 18:33 CET · Realismus: Unabhängige Lichtgruppen prüfen
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** D4 Dorffenster
- **Ergebnis:** Gameplay-Test prüft Fensterschein bei ausgeschalteten Laternen.
- **Belege:** tests/gameplay-m2.mjs.

### 113 · 2026-12-01 19:05 CET · Realismus: Dorffenster: prozeduraler Raum und gerichteter Schein
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** D4 Dorffenster
- **Ergebnis:** Blickabhängige Schnittpunkte mit Rückwand, Boden und Seiten des Pseudoraums; warme Laibungskante im Fensterbatch. Bodenlicht weiter vor der Fassade, stärker und entlang der Fensternormalen gestreckt. Kein zusätzlicher Draw Call, Änderungen hinter dorfLook.
- **Belege:** houses.ts, fx/index.ts und fx/lanternGlow.ts; Produktionsbuild; Bildlauf unter _work/dorf-fenster/runde2/.

### 115 · 2026-12-01 18:11 CET · Kugelform: Umlaufende Geländeschulter
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 064 · Basis 9315991, vier optische Eckmassen
- **Ergebnis:** Winkelabhängiger Kamm und drei unterschiedlich phasige Wellen statt separater Eckhügel. Alte Höhen im Kern, am Glasrand, auf Weiler-Pads und in Bach-/Aussichtsschutzbereichen.
- **Belege:** src/world/outerTerrain.ts

### 116 · 2026-12-01 18:11 CET · Kugelform: Drei versetzte Waldgürtel
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 064 · 360° Wald statt vier isolierter Haine
- **Ergebnis:** Gestaffelte Winkel und Mindestabstand, Freihaltung von Bach, Wegen und Höfen. Bestehende instanzierte Kronen-/Stamm-Batches, Kollision nur innerhalb Walk-Radius. Verwehungen folgen dem Waldunterholz. Terrain-Shader unangetastet.
- **Belege:** src/world/village.ts · scenery

### 117 · 2026-12-01 18:23 CET · Kugelform: Bildvergleich und GPU-Budget prüfen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Playwright, NVIDIA ANGLE/Vulkan, GPT-5, Sonnet 4.5
- **Prompt/Auftrag:** 064 · b8c8f83 und 0252751
- **Ergebnis:** 198 statt 46 Randbäume. Alle festen Draw Calls unverändert. Nahvergleich und Draufsicht: Modelle wählen jeweils rechts, daher keine bestandene Gegenprobe. GPU A/B direkt hintereinander, Startlast 32,69/28,87, 0 Link-/Konsolenfehler; p95 +0,1/+0,4/+3,7 ms. E2E bei 14,95 scheitert an 4249,8 ms Einflug; übrige Suiten wegen Last nicht gestartet. Shader und D2 unangetastet.
- **Belege:** _work/kugelform/064/{basis,neu,bewertung.md,gpu-basis.log,gpu-neu.log,e2e.log}

### 118 · 2026-12-01 18:30 CET · Kugelform: Wald natürlicher staffeln
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** 064 Folgeauftrag · Ring verfeinern und Ferngeometrie begrenzen
- **Ergebnis:** Größerer radialer und tangentialer Jitter, Dichtewellen und Lichtungen; Größen .5–1.4, leichte Neigung, Stammfuß nach tiefstem Bodenpunkt unter Krone. Äußerste Kronen als eigener vereinfachter 057-Batch, Stämme weiter gemeinsam.
- **Belege:** src/world/{village,spruce}.ts

### 119 · 2026-12-01 18:32 CET · D2: Statische Bodenkontakte
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** Phase 3 Maßnahme 2 hinter dorfLook
- **Ergebnis:** Ein geneigter Decal-Batch für Laternen, Zäune, Baumfuß und Hausecken, nur im Dorfzustand. Schneemann bleibt beim Figurenbatch; keine Außenbänke in der Basis.
- **Belege:** src/world/villageContact.ts, src/world/village.ts, src/core/app.ts

### 120 · 2026-12-01 18:32 CET · D2: Requisitenmaßstab hinter dorfLook
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, Three.js
- **Prompt/Auftrag:** Phase 3 Maßnahme 5, nur Maßstab
- **Ergebnis:** Laterne 70 Prozent, Christbaumkugeln 40 Prozent; Koordinaten, Stern und Hero-Krone unverändert.
- **Belege:** src/world/village.ts

### 121 · 2026-12-01 18:35 CET · D2: Kontakte an Weilerformen ausrichten
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Formabgleich mit outerHouses
- **Ergebnis:** Ecken berücksichtigen Mühlendrehung und längere Scheunen. Keine Änderung an Hausmeshes.
- **Belege:** src/world/village.ts

### 122 · 2026-12-01 18:47 CET · Kugelform und D2: Statische Prüfung
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol, TypeScript, Vite SSR
- **Prompt/Auftrag:** 064 Folgeauftrag und D2 · Geometrie und Flag prüfen
- **Ergebnis:** Typprüfung und Build grün. 166 Randbäume (108 nah, 58 fern) statt 46 auf main; 568 statt 1208 Dreiecke pro Fernkrone, etwa 37.000 Dreiecke gegenüber derselben Bestückung ohne Fernstufe gespart. D2-Flag erzeugt exakt einen anfangs unsichtbaren Batch mit 124 Kontakten (248 Dreiecke); Laternenmatrix prüft .7/1. Browserbelege bleiben bis zur Freigabe der Testsperre offen.
- **Belege:** _work/kugelform/064-nacharbeit/{geometrie,build,gpu-ab,bilder,suiten}.log

### 123 · 2026-12-01 18:51 CET · N26: Bewegte Miniaturen planen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Three.js, Playwright
- **Prompt/Auftrag:** 065 Teil B · Rad, Windmühle und Bachkahn hinter kugelLeben
- **Ergebnis:** Bachmühlenrad aus starrem Häuserbatch lösen; Windmühle mit eigenem Standort im Waldring und kompakter gemeinsamer Turm-/Flügelgeometrie; niedriger Kahn mit emissiver Buglaterne. Testlauf im Vordergrund unter Sperre.
- **Belege:** ai-log/prompts/065-kugel-leben.md#teil-b--world-bewegung-in-der-kugel

### 124 · 2026-12-01 18:52 CET · N26: Bachmühlenrad ans Wasser setzen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Three.js
- **Prompt/Auftrag:** 065 B1 · vorhandenes Rad beweglich machen
- **Ergebnis:** Das alte Rad bleibt bei Flag 0 unverändert. Bei Flag 1 kommt die Achse in den Häuserbatch und ein separater Rotor an die Wasserkante. Die Schaufeln tauchen sichtbar ein.
- **Belege:** src/world/{waterWheel,houses,outerHouses}.ts

### 125 · 2026-12-01 18:52 CET · N26: Windmühle auf Randhügel
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Three.js
- **Prompt/Auftrag:** 065 B2 · Lichtung und lesbare Flügel
- **Ergebnis:** Hügelstandort ostwärts hinter dem Dorf. Steinbau, Dach und vier bespannte Flügel bilden einen Mesh-Batch. Nur Flügelpositionen und -normalen drehen, keine Schattenpass-Kosten.
- **Belege:** src/world/{windmill,village}.ts

### 126 · 2026-12-01 18:53 CET · N26: Bachkahn und gemeinsames Update
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Three.js
- **Prompt/Auftrag:** 065 B3 · Boot unter der Brücke; keine zusätzlichen Lichter
- **Ergebnis:** Flacher Holzkahn mit emissivem Laternenglas, leichtem Schaukeln und U-Wenden in den Endzonen. Zeithook dreht beide Mühlen und bewegt Kahn. Drei Meshes ohne eigene Schattenpass-Draws.
- **Belege:** src/world/{ambientMotion,village}.ts

### 127 · 2026-12-01 18:55 CET · N26: Bachneigung und Lichtung stabilisieren
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Three.js, Vite SSR
- **Prompt/Auftrag:** Boot soll dem Wasserspiegel folgen; Wald nur lokal ändern
- **Ergebnis:** Der Kahn neigt sich entsprechend der Bachhöhe. Die Lichtung filtert fertige Instanzen, damit die Setzfolge des übrigen Walds unverändert bleibt. Der Rotor markiert nur Feldbereiche seiner nicht interleavten Attribute für den Upload.
- **Belege:** src/world/{ambientMotion,village,windmill}.ts

### 128 · 2026-12-01 19:05 CET · N26: Abnahmelauf und Brückenfreiheit
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Vite SSR, Playwright, NVIDIA ANGLE/Vulkan
- **Prompt/Auftrag:** 065 B4 · Bewegungs- und Budgetnachweis
- **Ergebnis:** Build und Geometrieprobe grün: zwei Brückendurchfahrten über einen Fahrzyklus, mindestens 0,182 Dorfmeter Luft im 0,05-s-Raster. Der erste Vordergrundlauf kam vor dem Werkzeugtimeout (600 s) nicht an die Sperre; keine Bild- oder Laufzeitwerte aus diesem Versuch.
- **Belege:** _work/kugelform/065-n26/{sperrlauf,build,physik}.log; tests/tools/n26-*

### 129 · 2026-12-01 19:17 CET · N26: Gesamte Framekosten senken
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Three.js, Playwright
- **Prompt/Auftrag:** Erster Messlauf: Hütte 229→235 Calls, obwohl nur drei Meshes ergänzt
- **Ergebnis:** Glas rendert die Miniaturszene ein zweites Mal. Darum alle drei Objekte in einem dynamischen Batch zusammenfassen, mit expliziter Emissionsmaske nur für das Laternenglas. A/B-Bildprobe wartet jetzt auf den ersten Frame mit Draw Calls.
- **Belege:** _work/kugelform/065-n26/erster-stand/{bilder.log,messung.json}

### 159 · 2026-12-01 19:40 CET · Realismus: Figurenlicht ohne Studio-PMREM
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Figurenlicht und Lichtfall im Dorf
- **Ergebnis:** GLB-JSON geprüft: elf Modelle mit Metallfaktor 0, ohne Metallmap oder Klarlack. Schreibtisch-Umgebung wurde bisher auch im Dorf verwendet und pro Figurmaterial übernommen. Einmalige schwache Nacht-PMREM nur hinter dorfLook; Innenräume und Glasaufnahme behalten ihre alte Umgebung.
- **Belege:** _work/figuren-aussen/materialien.txt; app.ts, nightEnvironment.ts; Build.

### 160 · 2026-12-01 19:41 CET · Realismus: Auslaufendes Licht unter Fenstern und Laternen
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Figurenlicht und Lichtfall im Dorf
- **Ergebnis:** Fensterschein um 24 % und Laternenradius von 3,65 auf 4,65 m verbreitert; moderate additive Verstärkung, keine neuen Draw Calls oder Lichtquellen.
- **Belege:** src/fx/index.ts; Bildprobe und Build unter _work/figuren-aussen/.

### 161 · 2026-12-01 19:53 CET · Realismus: Abnahme Figurenlicht
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Figurenlicht und Lichtfall im Dorf
- **Ergebnis:** Figurenlicht bleibt 3/10; Fenster 7→5, Laternen 5→6, Erdung 6→6, Film 5→4. Kuppel-Lichtfall weiterhin nicht überzeugend. Das lokale IBL-Debuginstrument saß am alternativen Aufnahmepfad und lief nicht; kein separater Debug-Nachweis. Beide Hauptansichten unverändert 157/144 Calls. e2e, npc und gameplay-m2 in exklusiver Sperre Exit 0. Kein weiterer Bildlauf.
- **Belege:** _work/figuren-aussen/{bewertung.md,bildsperre.log,suitensperre.log,vorher,nachher,e2e.log,npc.log,gameplay-m2.log}.

### 162 · 2026-12-01 21:24 CET · Realismus: Fensterdiagnose und Reparatur
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 069, Punkte 1 und 2
- **Ergebnis:** Alte Far-Grenze 6400 = 8 m schneidet Himmel bei 25 m und entfernte Tannen weg. Durch Blickwinkel kommen seitliche Hanggrenzen hinzu. Hütte erhält 34 m Fernsicht, breiten Hang und durchgehende Himmelskuppel; Lehnziel schaut durch die Öffnung.
- **Belege:** _work/huette-fenster-baum/vorher.log sowie Diagnosebilder.

### 163 · 2026-12-02 00:12 CET · X1: Origami-Boot nach Wettbewerbsvorlage
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** Auftrag 073: Weißes Origami-Papierboot mit rotem Wimpel statt Holzboot. Fahrweg, Wenden und Schaukeln bleiben unverändert.
- **Ergebnis:** Manuell gefaltete Polygonflächen nach Vorlage; Boot bleibt im vorhandenen Sammelmesh, ohne zusätzlichen Pass.
- **Belege:** ai-log/prompts/073-papierschiff.md; docs/wettbewerb-aufgabe1.png

### 164 · 2026-12-02 00:36 CET · X1: Gefaltetes Papierboot und bestehende Bachbewegung
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5; Three.js; Playwright
- **Prompt/Auftrag:** Weißes Origami-Papierboot mit rotem Wimpel als gemeinsames Dorf-/Kugelmodell einsetzen.
- **Ergebnis:** Scharf gefaltete Papierlagen, dunklere Überlappungen, roter Wimpel und maßstabsgefilterte Papierfasern im bisherigen Batch; moveBoat bytegleich. Build und E2E grün, 0 Konsolen-, Seiten- und HTTP-Fehler.
- **Belege:** src/world/paperBoat.ts; src/world/ambientMotion.ts; _work/papierschiff/{build.log,e2e.log}

### 165 · 2026-12-02 00:58 CET · X1: Papierboot auf NVIDIA/Vulkan abgenommen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Playwright, ANGLE/Vulkan (NVIDIA GeForce RTX 5060 Ti), Pillow, openai/gpt-5
- **Prompt/Auftrag:** Is this recognizable as a white origami paper boat with a small red pennant? Rate 1–10
- **Ergebnis:** Wörtliches GPT-5-Urteil: „9“. A/B von 8ce2f31 zu 9ae1681: Dorf 236→236, Kugel 220→220, Hütte 228→228 Draw Calls. Gleiche Bootsposition, Rotation und Kamera; Startlast 1,59. Der WebGL-Kontext des Kandidaten wurde nach Startverlust wiederhergestellt, bevor Bilder und Messdaten erfasst wurden. Kein neuer Build.
- **Belege:** _work/papierschiff/gpu/{dorf-nachher,kugel-nachher,boot-ausschnitt}.png, messung.json, lauf-final.log, bewertung.txt; _work/papierschiff/e2e.log (vorhanden)
### 163 · 2026-12-02 00:59 CET · Realismus: Versenkter Fugenabschluss
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 072b F2
- **Ergebnis:** Dunkle, unbeleuchtete Abdeckung weiter hinter den Bohlen; Fenster bleibt offen. Der hellere Lehm wird nicht wieder eingeführt.
- **Belege:** room.ts; GPU-Nachweis folgt.

### 164 · 2026-12-02 01:20 CET · Realismus: Helle Kanten nach GPU-Sichtprüfung
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 072b F2
- **Ergebnis:** Dunkle Hülle allein gewann den visuellen Vergleich nicht. Fugenabschluss ohne Fog/Tonemapping, feste Tiefenschreibung; die gerundeten Schultern an den Wandfugen erhalten lokale Kontaktabdunklung im vorhandenen Vertex-Farbkanal. Kein neuer Batch.
- **Belege:** _work/balkenspalten2/rueckwand-main-oben-dunkel-unten.png und fix2-build.log.

### 165 · 2026-12-02 01:25 CET · Realismus: F2: NVIDIA-Gegenprobe und Suites
- **Agent/Rolle:** schneekugel-realismus / World-Realismus
- **Modell/Tool:** openai-codex/gpt-6.2-sol + lokale Werkzeuge
- **Prompt/Auftrag:** Auftrag 072b F2
- **Ergebnis:** NVIDIA RTX 5060 Ti Vulkan, sechs Stellen bei DPR 1/2 aufgenommen. Magenta-Durchsicht bei DPR 1 an der Rückwand 15→0, alle sechs final 0; Lehmhülle hatte ebenfalls 0, somit sind helle Kanten nicht mit Durchsicht gleichzusetzen. GPT-5 sieht die helleren Schlitze jetzt oben (main). Totale 229/236 Calls, cabin und e2e Exit 0. Port 18353 frei.
- **Belege:** _work/balkenspalten2/{rueckwand-main-oben-dunkel-unten.png,bewertung-final.md,fugenmessung.txt,final-lauf.log,cabin.log,e2e.log}.
