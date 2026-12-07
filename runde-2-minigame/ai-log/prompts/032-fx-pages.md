# 032 · UI/FX · GitHub-Pages-Build Runde 2 + Zahlen-Skript (NICHT pushen) – 07.12.2026 15:25 CET
Empfänger: schneekugel-fx · Worktree `_wt/r2-pages`, Branch `r2/pages/runde2` (main 467e867) · Log `05-uifx.md` · Port 18274
Abnahme: T2, K1

## Ziel
1. `.github/workflows/pages.yml`: Runde 2 zusätzlich bauen und nach `site/runde-2/` kopieren (Runde 1 unverändert), `build.txt` wie R1; `.github/pages-index.html` um Runde 2 „Nikolausabend“ ergänzen. **Nicht pushen, nicht deployen** (öffentliches Repo, Entscheidung des Auftraggebers).
2. Neuer Test `tests/pages-base.mjs`: baut die Seitenstruktur lokal wie der Workflow (`_work/pages-site/` mit `runde-1/`, `runde-2/`, `index.html`), startet einen statischen Server (Node `http`, kein Download) auf `SHIPIT_PORT` und lädt `/ShipIt-Advent/runde-2/` (Server mappt Präfix `/ShipIt-Advent/`): 0 Konsolenfehler, 0 Anfragen mit Status ≥ 400, Puzzlebild (`puzzle/dorf.webp`) als `image/webp` geladen und in `.pz-tile` aufgelöst unter `/ShipIt-Advent/runde-2/puzzle/`, Draw Calls > 0. SwiftShader genügt (Logik), ein GPU-Bild als Beleg.
3. `scripts/r2-zahlen.sh` (Repo-Wurzel): gibt als Markdown aus Quellen aus – Commits Runde 2 (`git log --oneline -- runde-2-minigame | wc -l`, ab Tag r2-m0), Briefings (`ai-log/prompts/*.md`), Lead-Log-Einträge (`^## ` in `00-lead.md`), Log-Einträge je Rolle, Assets (aktive Einträge `assets.jsonl`), Testsuiten (`tests/*.mjs`), `dist/`-Größe, Codezeilen `src/` (TS), Commits mit Agent-/Modell-Trailer (Anteil). Jede Zahl mit dem Befehl daneben (R-Doku-Zahlen).

## Besitz
`.github/**`, neu `tests/pages-base.mjs`, neu `scripts/r2-zahlen.sh`. Nichts in `src/`.
## Pflicht (alle Polishing-Aufträge)
- Skills `bereich-schneekugel` + `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (neu: Raum-IDs `musicbox`, `lights:<modus>`, `breath`; Abschnitt „UI über der Szene“), `ZIEL.md`, `src/core/types.ts`.
- Worktree existiert (Branch angelegt, Basis siehe Kopf, `node_modules`-Symlink liegt): dort `cd runde-2-minigame`, `git config core.hooksPath .githooks`. Nicht mergen, nicht pushen.
- **Autonomie:** nichts herunterladen, nichts anfordern – alles selbst erzeugen (Code/SVG/Canvas/Synthese/generate_*).
- Nur Dateien aus „Besitz“ ändern; sonstige Lead-Dateien (`src/core/**`, `src/config/**`, `types.ts`, `registry.ts`) nicht – Bedarf melden.
- ≤ 20 min. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commit-Hook-Format; Trailer `Agent: <name> / <Rolle>`, `Modell: openai-codex/gpt-6.2-sol` (bzw. dein exaktes Plattform-Modell). Log per `scripts/ailog.sh entry runde-2-minigame <log> …` (Repo-Wurzel des Worktrees).
- `npm run build`, `bash $S node tests/e2e.mjs` und `… node tests/puzzle.mjs` bleiben grün (0 Konsolenfehler). `S=/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh`. Eigener Port `SHIPIT_PORT` aus deinem Briefing, nie 18104; Server nur per PID beenden.
- Draw Calls Desktop bleiben < 200 (Stand 183, `renderer.info` über `kaltstart.mjs`). Keine neuen echten Lichter (nur emissiv). Materialien nicht teilen (R-Kein-Teilen).
- Sichtbares nur mit GPU-Bild (`tests/tools/kaltstart.mjs <ordner> [spiel-id]` oder eigenes Skript mit `tests/tools/browser.mjs` gpu:true + `gpu-page.mjs`), Echtzeit. Bilder nach `$W/shipitgithub/_work/qa/<thema>/`. Bewertung `analyze_image` mit `openai/gpt-5`, Einzelbild, Antwort wörtlich.
- Bericht: Branch + Hashes, je Abnahme-ID ✅/❌ mit Beleg (Datei:Zeile, Befehl+Ausgabe, GPU-Bildpfad, gpt-5-Antwort wörtlich), offene Punkte.
