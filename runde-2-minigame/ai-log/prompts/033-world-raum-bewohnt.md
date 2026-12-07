# 033 · World · Realismus A: Raum bewohnt (linke Hälfte) – 07.12.2026 16:50 CET
Empfänger: schneekugel-world · Worktree `_wt/r2-realismus-a`, Branch `r2/realismus/a` (main d257162) · Log `01-world.md` · Port 18281
Abnahme: S1, S5, T5

## Befund (gpt-5 neutral auf media/02-stube.png)
Linke Raumseite leer und düster; Szene „klar als Render erkennbar“, „glatte Materialien“, Geschenke/Strümpfe „zu perfekt, ohne Falten“.

## Ziel
In `src/world/room-decor.ts` (Stub liegt, von `world/index.ts` aufgerufen, Tick je Frame) die **linke Raumhälfte** wohnlich ausstatten, realistisch proportioniert, PBR (Rauheit-Variation, leichte Bump-/Normal aus vorhandenen Texturen via `surface()` oder CanvasTexture), Schatten werfen/empfangen wo sichtbar:
- **Ohrensessel** (gerundet: `LatheGeometry`/`ExtrudeGeometry` mit Bevel, keine nackten Boxen) mit **Wolldecke** über der Lehne (Faltenwurf per verformter Plane).
- **Bücherregal** an der linken Wand mit Büchern (`InstancedMesh`, Höhen/Farben/Neigung variiert, einige schräg).
- **Bilderrahmen** (Winterlandschaft o. ä., CanvasTexture), **Türkranz/Adventskranz** (Instancing für Zweige/Beeren).
- **Strümpfe am Kamin-Sims** (3 Stück, unterschiedliche Farben, leicht durchhängend; Kamin-Position aus `fireplace.ts` nur lesen: root (1.94,0,−2.13), rotY −.18, Sims y≈1.04).
- **Kakaotasse mit Dampf** (Partikel/Sprite-Schleier, sanft) und **Plätzchenteller** (Instancing) auf Beistelltisch/Sesselnähe.
Kamerabild: `CAMERA_HOME` in `config/layout.ts` (nur lesen); Handy-Ausschnitt `CAMERA_PORTRAIT` nicht zustellen (Baum + 5 Päckchen + halbes Fenster bleiben sichtbar). Nichts darf Päckchen/Baum/Katze verdecken oder Klickziele überlagern (L5).
Draw-Call-Budget: **+≤ 10** (Material-Batching via `BufferGeometryUtils.mergeGeometries`/`InstancedMesh`).

## Vorab-Regel (jetzt festgelegt, R-Regel-vorab, gilt für A–D gleich)
Messbild: `SHIPIT_PORT=<dein Port> SHIPIT_LOCK_SHARED=1 SHIPIT_LOCK_WAIT=1200 bash $S node tests/tools/neutral-shot.mjs <ordner> --fps` (Desktop 1920×1080 `?q=high`, ohne UI, Schlitten abgewartet; Handy-FPS `?q=low`). Bewertung: `analyze_image` mit `openai/gpt-5`, **3 getrennte Läufe**, Frage wörtlich ohne weiteren Kontext:
> „Wie realistisch ist die Szene 1–10, was fällt auf? Antworte mit „Realismus: X“, „Stimmung: Y“ (1–10) und 3 Sätzen.“
Baseline (Lead, main d257162, `_work/qa/r2-real/baseline/`): Realismus 5/6/6 → **Median 6**, Stimmung 9/9/9 → **9**, 184 Draw Calls, Handy 60,07 FPS.
Übernahme nur wenn **alle**: Realismus-Median **≥ 7** (über Baseline 6) · Stimmung-Median ≥ 8 · `desktopCalls` ≤ 200 · `handyFps` ≥ 55 (Ziel 60) · `errors: []` · `npm run build` grün · `node tests/e2e.mjs` und deine paketbezogenen Suiten grün (Gesamtlauf `tests/alle.sh` macht der Lead nach dem Merge).
Höchstens **2 Versuche**; Antworten wörtlich gekürzt (Note + 1 Satz) ins Log. Ohne Erfolg: besten Stand committen und „nicht übernehmen“ melden. Zusätzlich ein Paketbild als Beleg (Ausschnitt deines Bereichs, `tests/tools/ausschnitt.mjs` oder eigener Crop), gpt-5 einmal: „Was ist auf diesem Ausschnitt zu sehen, wie realistisch (1–10)?“

## Besitz
Nur `src/world/room-decor.ts` (+ neue Dateien unter `src/world/decor/`). NICHT `world/index.ts`, `lighting.ts`, `fireplace.ts`, `art/surfaces.ts`, `presents.ts`, `life/**`, `tree*.ts`, `window.ts`.
## Pflicht (alle Polishing-Aufträge)
- Skills `bereich-schneekugel` + `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (neu: Raum-IDs `musicbox`, `lights:<modus>`, `breath`; Abschnitt „UI über der Szene“), `ZIEL.md`, `src/core/types.ts`.
- Worktree existiert (Branch angelegt, Basis siehe Kopf, `node_modules`-Symlink liegt): dort `cd runde-2-minigame`, `git config core.hooksPath .githooks`. Nicht mergen, nicht pushen.
- **Autonomie:** nichts herunterladen, nichts anfordern – alles selbst erzeugen (Code/SVG/Canvas/Synthese/generate_*).
- Nur Dateien aus „Besitz“ ändern; sonstige Lead-Dateien (`src/core/**`, `src/config/**`, `types.ts`, `registry.ts`) nicht – Bedarf melden.
- ≤ 20 min Umsetzung + Messung. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commit-Hook-Format; Trailer `Agent: <name> / <Rolle>`, `Modell: openai-codex/gpt-6.2-sol` (bzw. dein exaktes Plattform-Modell). Log per `scripts/ailog.sh entry runde-2-minigame <log> …` (Repo-Wurzel des Worktrees).
- `npm run build`, `bash $S node tests/e2e.mjs` und `… node tests/puzzle.mjs` bleiben grün (0 Konsolenfehler). `S=/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh`. Eigener Port `SHIPIT_PORT` aus deinem Briefing, nie 18104; Server nur per PID beenden.
- Draw Calls Desktop bleiben < 200 (Stand 184, `renderer.info` über `kaltstart.mjs`). Keine neuen echten Lichter (nur emissiv). Materialien nicht teilen (R-Kein-Teilen).
- Sichtbares nur mit GPU-Bild (`tests/tools/kaltstart.mjs <ordner> [spiel-id]` oder eigenes Skript mit `tests/tools/browser.mjs` gpu:true + `gpu-page.mjs`), Echtzeit. Bilder nach `$W/shipitgithub/_work/qa/<thema>/`. Bewertung `analyze_image` mit `openai/gpt-5`, Einzelbild, Antwort wörtlich.
- Bericht: Branch + Hashes, je Abnahme-ID ✅/❌ mit Beleg (Datei:Zeile, Befehl+Ausgabe, GPU-Bildpfad, gpt-5-Antwort wörtlich), offene Punkte.
