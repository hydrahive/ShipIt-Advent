# KI-Log: Realismus (Baum, Runde 2)

Übernommen vom Lead aus `_work/r2-realismus-baum-log/` (Spezialist schneekugel-realismus, openai-codex/gpt-6.2-sol), damit World und Realismus nicht in dieselbe Datei schreiben.

### 001 · 2026-12-07 11:51 CET · Nordmanntanne modellieren
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** CC0-Suche (Grab3D, Kenney, Quaternius, Poly Pizza) ohne passendes realistisches Set; prozedurale Astkränze und Nadelgeometrie statt Modellimport.
- **Belege:** src/world/tree-fir.ts, src/world/tree.ts

### 002 · 2026-12-07 11:52 CET · Baumschmuck modellieren
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** Rot-goldene Glaskugeln, Kappen und Ösen, Silberlametta, facettierter Stern; prozedurale 128×64 Reflexionen.
- **Belege:** src/world/tree-decor.ts, src/world/tree.ts

### 003 · 2026-12-07 11:54 CET · Baumkerzen mit Flackern
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** 15 feste Kerzen-Handles, Wachs, Dochte und Messinghalter; HDR-Flammenshader mit Glimmen; zwei lokale Punktlichter, auf Low eins; dimmbares setLit und Flash auch bei ausgeschaltetem Grundzustand.
- **Belege:** src/world/tree-candles.ts, src/world/tree.ts

### 004 · 2026-12-07 11:56 CET · Baum nach GPU-Sichtung optimieren
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** Breitere Nadeln, Ast-Schattenproxy statt sechs voller Nadelpässe, Baumständer, heller lesbares Lametta und Glimmen.
- **Belege:** src/world/tree-fir.ts, src/world/tree-decor.ts, src/world/tree-candles.ts; _work/qa/r2-realismus-baum/erste-fassung

### 005 · 2026-12-07 11:58 CET · Kerzen-API für Simon und Glimmen härten
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** Vier vordere Slots zuerst, GLSL-Distanz ohne pow mit negativer Basis, Ausschalten bricht laufenden Flash ab.
- **Belege:** src/world/tree-candles.ts

### 006 · 2026-12-07 12:01 CET · Schattenaufrufe unter 40 halten
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** Separaten Schattenpass des schmalen Stamms entfernt; Ast-Schattenproxy bleibt.
- **Belege:** src/world/tree-fir.ts; GPU-Differenzmessung mit/ohne Baum

### 007 · 2026-12-07 12:02 CET · GPU-Abnahme S2
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI; Bildbewertung openai/gpt-5; Playwright auf RTX 5060 Ti/Vulkan
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** Build und Touch-e2e grün. Baum isoliert inkl. Schatten 35/117868 (High/Medium), 29/110428 (Low); 2/2/1 aktive Kerzenlichter. 15 Handles; Flackerwert, Ausschalten, Flash und Wiederanzünden im Browser geprüft. Keine externen Assets. Handy-Kamera schneidet links die Spitze ab.
- **Belege:** _work/qa/r2-realismus-baum/abgabe/{build.log,e2e.json,kaltstart.json,baum-pruefung.json,desktop-start.png,handy-start.png,baum-detail.png}

### 008 · 2026-12-07 13:04 CET · Baumleben: Kerzen
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/013-realismus-leben.md
- **Ergebnis:** Unsichtbare Trefferhüllen, Rauch als ein instanzierter Pass, Wiederanzünden, Einzelglühen; Simon-Schnittstelle bleibt erhalten.
- **Belege:** src/world/tree-candles.ts, src/world/tree-smoke.ts; Laufbeleg folgt.

### 009 · 2026-12-07 13:05 CET · Baumleben: Kugeln und Berührungshinweis
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/013-realismus-leben.md
- **Ergebnis:** Instanzierte Kugeln, Kappen und Ösen pendeln gemeinsam; individuelle Trefferflächen und Touch-Hinweispuls nach 8 s.
- **Belege:** npm run build; Laufbeleg folgt.
