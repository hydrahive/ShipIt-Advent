# 018 · Realismus · Finale: Baum strahlt auf (M2, SHOULD) – 07.12.2026 13:28 CET
Empfänger: schneekugel-realismus · Worktree `_wt/r2-realismus-finale`, Branch `r2/realismus/finale` (Basis main a349cb5) · Log `01b-realismus.md` · Port 18255
Abnahme: G7

## Ziel
Auf `ctx.events.on('finale:start')` (Vertrag ARCHITEKTUR „Finale“, Test-Hook `__R2__.finale()`) feiert der Baum ≈ 8 s lang:
- Alle Kerzen brennen (ausgepustete zünden), Lichter laufen von unten nach oben auf (flash gestaffelt), **Stern an der Spitze strahlt** hell (Emissive + Bloom), Lametta/Kugeln glitzern stärker.
- **Besonderer Schneefall im Raum**: sanft goldene/glitzernde Flocken rieseln vor der Kamera um den Baum (eigene Points in `src/world/tree-finale.ts`, R-Kein-Teilen), blenden nach 8 s aus. Danach bleibt der Stern dauerhaft etwas heller (Erinnerung „alles geschafft“).
- Keine Eingabe blockieren; Päckchen bleiben klickbar. Draw Calls +≤ 3.

## Besitz
`src/world/tree*.ts` (neu: `tree-finale.ts`), Test `tests/finale.mjs`. NICHT world/index.ts, fireplace, window, life, audio.

## Beleg
`tests/finale.mjs` (SwiftShader): `__R2__.finale()` → alle `world.candles` lit, Stern-Emissive erhöht, Flocken sichtbar, nach 10 s ausgeblendet, 0 Fehler. GPU-Bildfolge Desktop + Handy (vor / 2 s / 6 s), gpt-5-Einzelbewertung „Was passiert am Baum?“ wörtlich.

## Pflicht (alle M2-Aufträge)
- Skills `bereich-schneekugel` + `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (Vertrag, neu: „Raum-IDs“, `World.candles`, `GameApi.candle`), `ZIEL.md`, `src/core/types.ts`.
- Worktree existiert schon (Branch angelegt, `node_modules`-Symlink liegt): dort `cd runde-2-minigame`, `git config core.hooksPath .githooks`. Nicht mergen, nicht pushen.
- **Autonomie (Auftraggeber):** nichts herunterladen, nichts anfordern – alles selbst erzeugen (Code/SVG/Canvas/Synthese/generate_*).
- Nur Dateien aus „Besitz“ ändern; Lead-Dateien (`src/core/**`, `src/config/**`, `types.ts`, `registry.ts`) nicht – Bedarf melden.
- ≤ 20 min. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commit-Hook-Format; Trailer `Agent: <name> / <Rolle>`, `Modell: <exaktes Modell>`. Log per `scripts/ailog.sh entry runde-2-minigame <log> …` (Repo-Wurzel des Worktrees).
- `npm run build`, `bash $S node tests/e2e.mjs` und `… node tests/puzzle.mjs` bleiben grün (0 Konsolenfehler). `S=/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh`. Eigener Port `SHIPIT_PORT` aus deinem Briefing, nie 18104; Server nur per PID beenden.
- Sichtbares nur mit GPU-Bild (`tests/tools/kaltstart.mjs <ordner> [spiel-id]` oder eigenes Skript mit `tests/tools/browser.mjs` gpu:true + `gpu-page.mjs`), Echtzeit. Bilder nach `../_work/qa/<thema>/`.
- Bericht: Branch + Hashes, je ID ✅/❌ mit Beleg (Datei:Zeile, Befehl+Ausgabe, GPU-Bildpfad), offene Punkte.
