# 036 · NPC · Realismus D: Organik (Katze, Fensterbäume, Tannenbaum) – 07.12.2026 16:50 CET
Empfänger: schneekugel-npc · Worktree `_wt/r2-realismus-d`, Branch `r2/realismus/d` (main d257162) · Log `03-npc.md` · Port 18284
Abnahme: S1, S2, S3, T5

## Befund (gpt-5 neutral)
„Katze wirkt wie Spielzeug (glatte Oberfläche, wenig Fellstruktur)“; Low-Poly Katze/Bäume/Tannenbaum; „Tannennadeln wirken kopiert, kaum Variation“; „plastischer Baum“.

## Ziel
- **Katze** (`src/life/cat-model.ts`): rundere Geometrie (mehr Segmente, weiche Übergänge Kopf/Körper/Schwanz), **Fell** über 6–10 Shells (InstancedMesh oder eine Geometrie mit Shell-Offset im Shader, Alpha-Rauschen) + **Fresnel-Rand** (Sheen/`MeshPhysicalMaterial.sheen`); Atmen/Ohr/Schwanz-Animation bleiben (tests/katze.mjs grün, `window.catQA`-Kanäle unverändert).
- **Fensterbäume** (`src/world/window.ts`, nur Wald/Bäume): mehr Lagen (Tiefenstaffelung, Dunst), **Schnee auf Ästen** (helle Oberseiten/Kappen), Silhouetten unregelmäßiger. Schlitten/Mond/Schneefall nicht ändern.
- **Tannenbaum** (`src/world/tree-fir.ts`, `src/world/tree-decor.ts`): dichter (mehr, variierte Zweigebenen/Nadelbüschel via Instancing), Nadelfarbe variiert, **mehr Schmuckvarianten** (z. B. Glaszapfen, Strohsterne, matte/glänzende Kugeln, Holzfiguren) – Kerzen (`tree-candles.ts`) und Finale unverändert; tests/baum-leben.mjs, finale.mjs, simon.mjs grün (Kerzen-Positionen!).

## Vorab-Regel (jetzt festgelegt, R-Regel-vorab, gilt für A–D gleich)
Messbild: `SHIPIT_PORT=<dein Port> SHIPIT_LOCK_SHARED=1 SHIPIT_LOCK_WAIT=1200 bash $S node tests/tools/neutral-shot.mjs <ordner> --fps` (Desktop 1920×1080 `?q=high`, ohne UI, Schlitten abgewartet; Handy-FPS `?q=low`). Bewertung: `analyze_image` mit `openai/gpt-5`, **3 getrennte Läufe**, Frage wörtlich ohne weiteren Kontext:
> „Wie realistisch ist die Szene 1–10, was fällt auf? Antworte mit „Realismus: X“, „Stimmung: Y“ (1–10) und 3 Sätzen.“
Baseline (Lead, main d257162, `_work/qa/r2-real/baseline/`): Realismus 5/6/6 → **Median 6**, Stimmung 9/9/9 → **9**, 184 Draw Calls, Handy 60,07 FPS.
Übernahme nur wenn **alle**: Realismus-Median **≥ 7** (über Baseline 6) · Stimmung-Median ≥ 8 · `desktopCalls` ≤ 200 · `handyFps` ≥ 55 (Ziel 60) · `errors: []` · `npm run build` grün · `node tests/e2e.mjs` und deine paketbezogenen Suiten grün (Gesamtlauf `tests/alle.sh` macht der Lead nach dem Merge).
Höchstens **2 Versuche**; Antworten wörtlich gekürzt (Note + 1 Satz) ins Log. Ohne Erfolg: besten Stand committen und „nicht übernehmen“ melden. Zusätzlich ein Paketbild als Beleg (Ausschnitt deines Bereichs, `tests/tools/ausschnitt.mjs` oder eigener Crop), gpt-5 einmal: „Was ist auf diesem Ausschnitt zu sehen, wie realistisch (1–10)?“

## Besitz
`src/life/cat-model.ts`, `src/world/window.ts` (nur Landschaft/Bäume), `src/world/tree-fir.ts`, `src/world/tree-decor.ts`. NICHT `tree-candles.ts`, `tree-finale.ts`, `life/cat.ts`, `lighting.ts`, `fireplace.ts`, `room-decor.ts`, `fairy-lights.ts`.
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
