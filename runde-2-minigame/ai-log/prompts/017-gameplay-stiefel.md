# 017 · Gameplay · Stiefel füllen (M2, COULD) – 07.12.2026 13:14 CET
Empfänger: schneekugel-engine · Worktree `_wt/r2-gameplay-stiefel`, Branch `r2/gameplay/stiefel` (Basis main mit Memory/Simon/Fangen/Audio) · Log `02-gameplay.md` · Port 18259
Abnahme: G5, G8, T7

## Ziel
`src/games/boots/index.ts` (Stub `export const boots: GameDef`, im Register) wird ein ruhiges Timing-Spiel als DOM/CSS/SVG:
- Ein großer **Nikolausstiefel** (rot, weißer Pelzrand) unten; darüber pendelt eine Hand/Ast mit der nächsten Leckerei (Nuss, Mandarine, Apfel, Lebkuchen, Zuckerstange) hin und her. Tippen = loslassen.
- Fällt sie in den Stiefel → stapelt sich sichtbar, Füllstand steigt (`chime`, Tonhöhe steigt mit Füllstand); daneben → kullert weg (`pop`). Pendel wird je Treffer etwas schneller.
- 10 Leckereien je Runde; Ergebnis = Treffer (score). Stiefel voll (≥ 7) → kleiner Jubel: Stiefel hüpft, Sterne, `bell`.
- Ende: Ergebnis + Bestwert (`api.best()?.score`) + „Nochmal“ (G8). `api.win({score})` beim Rundenende, wenn score ≥ 5, genau einmal je Runde.
- Touch + Maus + Leertaste; passt in 360×640 und 1280×720 ohne Scrollen. Nikolaus-Motiv: Anhänger „Von: Nikolaus“ am Stiefel.
- `window.__R2_DEBUG__ = { solve(), state() }` solange offen.

## Besitz
`src/games/boots/**`, neue Datei `tests/stiefel.mjs`. NICHT `registry.ts`, `games/common/**`.

## Beleg
`tests/stiefel.mjs` (SwiftShader, hasTouch 390×844): öffnen per Päckchen-Tap, getimter tap trifft (score > 0 via state()), debug-solve → Ergebnis + Nochmal, Bestwert gespeichert + Stern, Größe ohne Scrollen 360×640/1280×720, 0 Konsolenfehler. GPU-Bild Desktop + Handy.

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
