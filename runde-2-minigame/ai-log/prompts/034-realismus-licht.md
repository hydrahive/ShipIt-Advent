# 034 · Realismus · Realismus B: Licht – 07.12.2026 16:50 CET
Empfänger: schneekugel-realismus · Worktree `_wt/r2-realismus-b`, Branch `r2/realismus/b` (main d257162) · Log `01b-realismus.md` · Port 18282
Abnahme: S1, S2, S5, T5

## Befund (gpt-5 neutral)
„Kaminfeuer: Lichtabfall auf dem Boden sehr stark und scharf begrenzt“; „Kerzen und Kamin leuchten stark ohne passende Schatten/Reflexionen“; „zu helle, gleichmäßige Innenbeleuchtung im Vergleich zum mondhellen Außenbereich“; Lichterkette nur links/oben; linke Seite düster.

## Ziel
- **Kamin überstrahlt Boden nicht**: weicher, breiterer Abfall (Distanz/Decay des Kamin-PointLights, Position), Glut-Emissive/Bloom-Schwelle prüfen (`fx/post.ts` nur Parameter), Sockel bleibt nicht überstrahlt (029-Stand halten).
- **Raumlicht** (`world/lighting.ts`): weniger gleichmäßig; **Fill-Licht links** (warm innen / kühler Mondanteil vom Fenster: schwaches, bläuliches RectAreaLight oder DirectionalLight ohne Schatten), Hemisphere absenken für mehr Kontrast; leichte **Lichtkegel** (volumetrisch angedeutet: additive, sehr transparente Kegel-/Plane-Sprites vom Fenster/Mond).
- **Lichterkette** (`life/fairy-lights.ts`): komplett ums Fenster (auch unten/rechts sichtbar durchhängend) und zusätzlich entlang des **Regals links** (Position: linke Wand x≈−2.95, z −1.9…−0.4, Höhe ~1.9 – Paket A baut dort ein Regal; nur Girlande an der Wand, keine Kollision prüfen müssen). Modi/Klickziel bleiben (tests/raum-leben2.mjs grün).
- **Kerzen-Falloff** (`world/tree-candles.ts`): weicher, plausibler Abfall der 3 echten Lichter (max. 3 echte Kerzenlichter bleiben, S2), leichte Flacker-Varianz.
- Exposure/ToneMapping nur in `core/app.ts` (Lead-Datei, Änderung im Bericht nennen; Zeilen 23–24).

## Vorab-Regel (jetzt festgelegt, R-Regel-vorab, gilt für A–D gleich)
Messbild: `SHIPIT_PORT=<dein Port> SHIPIT_LOCK_SHARED=1 SHIPIT_LOCK_WAIT=1200 bash $S node tests/tools/neutral-shot.mjs <ordner> --fps` (Desktop 1920×1080 `?q=high`, ohne UI, Schlitten abgewartet; Handy-FPS `?q=low`). Bewertung: `analyze_image` mit `openai/gpt-5`, **3 getrennte Läufe**, Frage wörtlich ohne weiteren Kontext:
> „Wie realistisch ist die Szene 1–10, was fällt auf? Antworte mit „Realismus: X“, „Stimmung: Y“ (1–10) und 3 Sätzen.“
Baseline (Lead, main d257162, `_work/qa/r2-real/baseline/`): Realismus 5/6/6 → **Median 6**, Stimmung 9/9/9 → **9**, 184 Draw Calls, Handy 60,07 FPS.
Übernahme nur wenn **alle**: Realismus-Median **≥ 7** (über Baseline 6) · Stimmung-Median ≥ 8 · `desktopCalls` ≤ 200 · `handyFps` ≥ 55 (Ziel 60) · `errors: []` · `npm run build` grün · `node tests/e2e.mjs` und deine paketbezogenen Suiten grün (Gesamtlauf `tests/alle.sh` macht der Lead nach dem Merge).
Höchstens **2 Versuche**; Antworten wörtlich gekürzt (Note + 1 Satz) ins Log. Ohne Erfolg: besten Stand committen und „nicht übernehmen“ melden. Zusätzlich ein Paketbild als Beleg (Ausschnitt deines Bereichs, `tests/tools/ausschnitt.mjs` oder eigener Crop), gpt-5 einmal: „Was ist auf diesem Ausschnitt zu sehen, wie realistisch (1–10)?“

## Besitz
`src/world/lighting.ts`, `src/world/fireplace.ts` (nur Licht/Glut/Emissive – NICHT Ziegel-Material/`fitBrickUv`-Aufrufe), `src/life/fairy-lights.ts`, `src/world/tree-candles.ts` (nur Licht), `src/fx/post.ts` (nur Bloom-Parameter), `src/core/app.ts` Z. 23–24 (Lead-Freigabe). NICHT `room-decor.ts`, `art/surfaces.ts`, `presents.ts`, `tree-fir.ts`, `tree-decor.ts`, `window.ts`, `life/cat*`.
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
