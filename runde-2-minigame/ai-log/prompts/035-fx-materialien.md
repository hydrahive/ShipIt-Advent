# 035 · UI/FX (Material) · Realismus C: Materialien + Anhänger – 07.12.2026 16:50 CET
Empfänger: schneekugel-fx · Worktree `_wt/r2-realismus-c`, Branch `r2/realismus/c` (main d257162) · Log `05-uifx.md` · Port 18283
Abnahme: S1, S4, N2, T5

## Befund (gpt-5 neutral)
„wiederholende Muster am Schornstein und Boden“, gestreckte Kamin-Ziegel, „gleichmäßige Holztexturen“, „Geschenkpapiere … zu perfekt“, alle Päckchen gleiches Etikett.

## Ziel
- **Kamin-Ziegel ohne Streckung**: `fitBrickUv(mesh)` in `src/world/art/surfaces.ts` (wird für jede Ziegel-Box in `fireplace.ts` aufgerufen) – UV je Fläche nach Weltmaß (z. B. 0,25 m Ziegelraster) neu setzen (BoxGeometry-Gruppen) oder triplanar per `onBeforeCompile`; `brickMaterial()` mit leichter Farbvariation.
- **Dielen** (`floorMaterial()`): Maserung + **Roughness-Map** (prozedurale CanvasTexture oder vorhandene `eiche-relief` als roughnessMap), Fugen, keine sichtbare Kachelwiederholung (Variation über zweite Textur mit anderem Repeat/Rotation).
- **Teppich** (`rugMaterial()`): **Fasernormalmap** (prozedural, CanvasTexture → normalMap), Randfransen optional nur per Textur.
- **Geschenke** (`src/world/art/gift-print.ts`, `src/world/presents.ts` nur Anhänger/Papier): **unterschiedliche Anhängertexte** je Päckchen: puzzle „Für Till“, memory „Für Bibi“, simon „Für Hydra“, catch „Für alle“, boots „Von: Nikolaus“ – **auf jedem Anhänger** zusätzlich klein „Von: Nikolaus“ (N2 bleibt erfüllt); Papiertexturen je Päckchen leicht unterschiedlich (Muster + Knitter-Normal/Roughness). Stern-Code (030) nicht verändern. `createPresent(id, spec)` – `senderTag()` nimmt jetzt optional den Text an.
- Neue Texturen nur prozedural (Canvas zur Laufzeit) oder per Python/Pillow-Skript nach `public/textures/stube/` mit Eintrag in `ai-log/assets.jsonl` (`scripts/ailog.sh asset …`).

## Vorab-Regel (jetzt festgelegt, R-Regel-vorab, gilt für A–D gleich)
Messbild: `SHIPIT_PORT=<dein Port> SHIPIT_LOCK_SHARED=1 SHIPIT_LOCK_WAIT=1200 bash $S node tests/tools/neutral-shot.mjs <ordner> --fps` (Desktop 1920×1080 `?q=high`, ohne UI, Schlitten abgewartet; Handy-FPS `?q=low`). Bewertung: `analyze_image` mit `openai/gpt-5`, **3 getrennte Läufe**, Frage wörtlich ohne weiteren Kontext:
> „Wie realistisch ist die Szene 1–10, was fällt auf? Antworte mit „Realismus: X“, „Stimmung: Y“ (1–10) und 3 Sätzen.“
Baseline (Lead, main d257162, `_work/qa/r2-real/baseline/`): Realismus 5/6/6 → **Median 6**, Stimmung 9/9/9 → **9**, 184 Draw Calls, Handy 60,07 FPS.
Übernahme nur wenn **alle**: Realismus-Median **≥ 7** (über Baseline 6) · Stimmung-Median ≥ 8 · `desktopCalls` ≤ 200 · `handyFps` ≥ 55 (Ziel 60) · `errors: []` · `npm run build` grün · `node tests/e2e.mjs` und deine paketbezogenen Suiten grün (Gesamtlauf `tests/alle.sh` macht der Lead nach dem Merge).
Höchstens **2 Versuche**; Antworten wörtlich gekürzt (Note + 1 Satz) ins Log. Ohne Erfolg: besten Stand committen und „nicht übernehmen“ melden. Zusätzlich ein Paketbild als Beleg (Ausschnitt deines Bereichs, `tests/tools/ausschnitt.mjs` oder eigener Crop), gpt-5 einmal: „Was ist auf diesem Ausschnitt zu sehen, wie realistisch (1–10)?“

## Besitz
`src/world/art/surfaces.ts`, `src/world/art/gift-print.ts`, `src/world/presents.ts` (nur Anhänger/Papier, nicht Stern/Glühen), `src/world/materials.ts` (nur `surface()` falls Optionen nötig), neue Texturen in `public/textures/stube/`. NICHT `fireplace.ts`, `lighting.ts`, `room-decor.ts`, `world/index.ts`.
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
