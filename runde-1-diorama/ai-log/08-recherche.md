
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
