# KI-Log: UI/FX

Format und Regeln: `ai-log/README.md`.

### 001 · 2026-12-01 02:00 CET · Auftrag 021 begonnen
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Partikel, Post-Processing, Finale und Startscreen/HUD auf r1/fx/effekte.
- **Ergebnis:** Basis gemäß Auftrag 3e71a45; Briefing nennt älteren Stand. Vorhandene node_modules verlinkt, keine Installation.
- **Belege:** git worktree list; Architekturvertrag und Briefing 021

### 002 · 2026-12-01 02:00 CET · Schneewirbel und Q-Beben
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Schüttelwolke für Schreibtisch und Dorf.
- **Ergebnis:** Ein GPU-Points-Batch im Kugel-Pivot; 7,4 s, profilspezifische Dichte. Q nutzt vorhandene Glas- und Glocken-SFX; die Schreibtisch-Feder bleibt unverändert.
- **Belege:** src/fx/snow.ts; npm run typecheck grün

### 003 · 2026-12-01 02:01 CET · Qualitätsabhängige Renderpipeline
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Bloom/Vignette und Draw-Call-Zählung.
- **Ergebnis:** Low rendert direkt; Medium/High mit halber/voller erster Bloom-Mip. Schatten-Map wird mit dem Profil gewechselt; renderer.info umfasst nun den gesamten Frame.
- **Belege:** src/fx/post.ts; npm run typecheck grün

### 004 · 2026-12-01 02:03 CET · Spuren und kleine Partikeleffekte
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Schlitten, Kakao, Backstube, Herzen, Schneeballtreffer und Fußspuren.
- **Ergebnis:** Begrenzte VFX-Pools und ein Instancing-Batch für Fußspuren. Schlitten baut seine lokalen Anker intern auf; ohne sichtbare trail-Knoten emittieren die Fallbacks an Kufen und Rentiergespann.
- **Belege:** src/fx/{ambient,motes,footprints}.ts; npm run typecheck grün

### 005 · 2026-12-01 02:04 CET · Finale als Spiel-Effekt
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Baum, Feuerwerk, Nordlicht, Glückwunsch, Musik und Debug-Hook nach Questabschluss.
- **Ergebnis:** Ein Instancing-Batch für die Lichterkette, additive Burst-Points und ein Shader-Band. Figur bleibt steuerbar im Dorf; auf den Finaletrack folgt der bereits synthetisierte Kapellenchor.
- **Belege:** src/fx/finale.ts; src/core/debug.ts; npm run typecheck grün

### 006 · 2026-12-01 02:05 CET · Papieranhänger und winterliches HUD
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** Startscreen, HUD, Toasts und Sprechblasen thematisch gestalten.
- **Ergebnis:** Systemserif, CSS-Papier, rote Anhänger und barrierearm dekorierte Zähler; keine Mediendateien.
- **Belege:** src/ui/hud.{ts,css}; npm run build
