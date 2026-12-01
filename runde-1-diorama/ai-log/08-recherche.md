
### 001 · 2026-12-01 02:38 CET · Auftragsbeginn Dossier B Figuren-Verhalten
- **Agent/Rolle:** schneekugel-recherche / Recherche
- **Modell/Tool:** claude-opus-4-5-20251101 (Agent selbst)
- **Prompt/Auftrag:** ai-log/prompts/025-recherche-b-figuren-verhalten.md
- **Ergebnis:** Worktree _wt/r1-recherche-b, Branch r1/recherche/b von main@c7fa504 angelegt; Grundgerüst docs/recherche/B-figuren-verhalten.md geschrieben; src/world/figure-motion.ts auf r1/realismus/figuren als Abgleich gelesen (onBeforeCompile Vertex-Deformation bereits in Arbeit)
- **Belege:** git worktree add; ZIEL.md R8 gelesen; node_modules/three@0.187.0 lokal (meshopt_simplifier.module.js, SimplifyModifier.js, KTX2Loader.js vorhanden)
# KI-Log: Recherche

Agent: schneekugel-recherche / Recherche. Format und Regeln: `ai-log/README.md`.

### 001 · 2026-12-01 02:20 CET · Auftragsbeginn Dossier A Kugel-Physik
- **Agent/Rolle:** schneekugel-recherche / Recherche
- **Modell/Tool:** claude-opus-4-5-20251101 (Agent selbst), fetch_url, web_search
- **Prompt/Auftrag:** ai-log/prompts/024-recherche-a-kugel-physik.md
- **Ergebnis:** Worktree _wt/r1-recherche-a, Branch r1/recherche/a von main@e2daf6f angelegt; Recherche zu three.js r187 Transmission-Material, Flocken-Sinkphysik begonnen
- **Belege:** git worktree add; ZIEL.md R8 gelesen

### 002 · 2026-12-01 02:20 CET · Quellen gesammelt (three.js r187 Source + Beispiele, Physik)
- **Agent/Rolle:** schneekugel-recherche / Recherche
- **Modell/Tool:** fetch_url (threejs.org, raw.githubusercontent.com/mrdoob/three.js r187), lokaler three@0.187.0 Source in node_modules
- **Prompt/Auftrag:** Teil 1-4 aus 024-recherche-a-kugel-physik.md
- **Ergebnis:** 12 Quellen geprüft: MeshPhysicalMaterial API+Source, transmission_pars_fragment.glsl.js (Transmission-Limitation bestaetigt), webgl_materials_physical_transmission.html, webgl_materials_physical_clearcoat.html, RoomEnvironment.js, webgl_gpgpu_birds.html, webgl_decals.html, Tonemapping/CubeCamera Doku, Stokes-Gesetz (Fachwissen, Web-Suche lieferte keine verifizierbare URL)
- **Belege:** web_search groesstenteils nutzlos (Yandex-Fallback, irrelevante Treffer); Wikipedia blockt Bot-Zugriff (403); raw.githubusercontent.com fuer three.js r187 examples funktionierte zuverlaessig

### 003 · 2026-12-01 02:23 CET · Dossier A geschrieben und committet
- **Agent/Rolle:** schneekugel-recherche / Recherche
- **Modell/Tool:** claude-opus-4-5-20251101 (Agent selbst)
- **Prompt/Auftrag:** ai-log/prompts/024-recherche-a-kugel-physik.md
- **Ergebnis:** runde-1-diorama/docs/recherche/A-kugel-physik.md fertig: 10 priorisierte Empfehlungen (Wirkung/Aufwand, Zahlenwerte), Aufbau-Kapitel (Sockel/Fuellung/Flocken), Rendering-Kapitel (transmission-Limitation, RoomEnvironment, Tonemapping, Kontaktschatten/Kaustik-Fake), Flocken-Sinkphysik-Kapitel (Stokes-Formel, Parametertabelle, TS-Code-Skizze), 12 Quellen
- **Belege:** Datei runde-1-diorama/docs/recherche/A-kugel-physik.md, Commit folgt

### 008 · 2026-12-01 03:55 CET · Recherche: Dossier B Teil 2 (Abschnitte 2–6) und Umsetzungsstand
- **Agent/Rolle:** schneekugel-recherche / Recherche (Commit durch den Lead, weil der Lauf nach 32 Iterationen vor dem Commit pausierte)
- **Modell/Tool:** claude-sonnet-5, web_search, fetch_url
- **Prompt/Auftrag:** ai-log/prompts/037-recherche-b-teil2.md (Läufe d4aefa2d und 85064958)
- **Ergebnis:** `docs/recherche/B-figuren-verhalten.md` hat jetzt 497 Zeilen:
  - Abschnitte 2 (Bewegung ohne Skelett), 3 (Rentier-Gang), 4 (GLB-Optimierung), 5 (NPC-Verhalten) und 6 (Kamera/Eis/Schlitten), dazu eine Quellenliste
  - Top-10 markiert: ✅ 1, 5, 6, 9 · 🟡 7, 10 · ⏳ 2, 3, 4, 8
- **Belege:** figure-motion.ts:89 (customProgramCacheKey), :108 (beginnormal_vertex), sleigh.ts (Maus-Pitch, Flare)

### 009 · 2026-12-01 ~16:00 CET · R2-LOOK Phase 0, Dossier C geschrieben und committet
- **Agent/Rolle:** schneekugel-recherche / Recherche
- **Modell/Tool:** claude-sonnet-5 (Agent selbst), lokale Prüfung `node_modules/three/examples/jsm/postprocessing/*.js` + `src/` (Haupt-Repo, da im Worktree kein `node_modules`), 2 Web-Suchen (AgX/Neutral-Vergleich erfolglos wegen Suchmaschinen-Fallback, GTAO-Kosten erfolgreich via Tavily-Fallback), 1 `fetch_url` (threejs.org Klassenindex)
- **Prompt/Auftrag:** ai-log/prompts/050C-recherche-C.md
- **Ergebnis:** `docs/recherche/C-filmlook.md` fertig (138 Zeilen): Kurzfazit, Empfehlungstabelle (11 Techniken: Tonemapping/LUT/Finish-Pass/BokehPass/Mini-DoF/FilmPass/Bloom-Candela/GTAOPass/SSAOPass/Brennweite/Dolly), 5 TS-Skizzen, 5 beschriebene Referenzbilder, 7 Quellen. Kernentscheidung: eigener Finish-Pass + Mini-DoF + LUT bleiben Mittel-Budget, GTAOPass/BokehPass nur Hoch.
- **Belege:** Datei `docs/recherche/C-filmlook.md`, Commit folgt (dieser Lauf)

### 010 · 2026-12-01 ~16:25 CET · R2-LOOK Phase 0, Dossier D geschrieben und committet
- **Agent/Rolle:** schneekugel-recherche / Recherche
- **Modell/Tool:** claude-sonnet-5 (Agent selbst), lokale Prüfung `node_modules/three/examples/jsm/{misc,math,lights}` + `src/world/desk.ts` (Haupt-Repo, Worktree ohne `node_modules`), 2 Web-Suchen ohne verwertbare Treffer (Suchmaschinen-CAPTCHAs/Fehltreffer, daher Fachwissen statt URL für Farbtemperatur/Frost)
- **Prompt/Auftrag:** ai-log/prompts/050D-recherche-D.md
- **Ergebnis:** `docs/recherche/D-almhuette-licht.md` fertig (148 Zeilen): Kurzfazit, Empfehlungstabelle (8 Techniken: Echtzeit-Punktlicht-Schatten/Lightmap/Kamin-Flacker/Fenster-Eisblumen/Fenster-Parallaxe/Glut-Partikel/Rauch/PBR-Blockhütte), 6 TS-Skizzen, 5 beschriebene Referenzbilder, 6 Quellen. Kernentscheidung: Kamin ohne Schatten als Hauptlicht (Mittel), Schatten nur Hoch, Lightmap für statische Geometrie.
- **Belege:** Datei `docs/recherche/D-almhuette-licht.md`, Commit folgt (dieser Lauf)
