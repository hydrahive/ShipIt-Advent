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
