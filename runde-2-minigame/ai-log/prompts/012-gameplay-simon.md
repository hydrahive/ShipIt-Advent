# 012 · Gameplay · Lichter-Simon „Kerzen-Melodie“ (M2) – 07.12.2026 12:55 CET
Empfänger: schneekugel-engine · Worktree `_wt/r2-gameplay-simon`, Branch `r2/gameplay/simon` (main b7e29ba) · Log `02-gameplay.md` · Port 18254
Abnahme: G3, G8, T7 (G6 Teil)

## Ziel
`src/games/simon/index.ts` (Stub, `export const simon: GameDef`) wird ein Simon-Spiel mit **vier Kerzen** als DOM/CSS/SVG:
- Vier große Kerzen (Rot, Gold, Grün, Weiß – Nikolausfarben) mit Flamme; spielt eine Folge vor (Kerze leuchtet + Ton), Spieler tippt nach.
- **Steigende Länge**: jede Runde +1, Tempo leicht schneller ab Länge 6. Fehler → Runde endet, Ergebnis = erreichte Länge.
- **Highscore** = `score` (längste Folge) aus `api.best()`, sichtbar; Ende: Ergebnis + Bestwert + „Nochmal“ (G8). `api.win({score})` beim Rundenende, wenn score ≥ 3 (sonst nur Ergebnis, kein Stern) – genau einmal je Spiel.
- **Echte Baumkerzen**: bei jeder vorgespielten Kerze zusätzlich `api.candle?.(i, 450)` (i = 0–3; der Baum dahinter blitzt durch den Blur) – Vertrag in ARCHITEKTUR.
- Töne je Kerze: `api.audio.sfx('chime', { pitch })` mit 4 Tonhöhen (C-E-G-C), Fehler `pop` tief, Erfolg kleines `bell`.
- Nikolaus-Motiv: kleiner SVG-Nikolaus-Kopf über den Kerzen nickt bei richtiger Folge, schüttelt sanft bei Fehler.
- Eingaben während des Vorspielens gesperrt; Touch + Maus; passt in 360×640 und 1280×720 ohne Scrollen.
- `window.__R2_DEBUG__ = { solve() }` (setzt score 5 und ruft win), `sequence()` liefert die aktuelle Folge für Tests; bei `destroy` entfernen.

## Besitz
`src/games/simon/**`, neue Datei `tests/simon.mjs`. NICHT `registry.ts`, `games/common/**`, `core/**`.

## Beleg
`tests/simon.mjs` (SwiftShader, hasTouch 390×844): öffnen, 3 Runden per tap korrekt nachspielen (Folge über `__R2_DEBUG__.sequence()`), dann Fehler → Ergebnis 3 + „Nochmal“, Bestwert gespeichert (`__R2__.progress.best('simon')`), `world.candles[0..3]` wurden geflasht (Spy), Größe ohne Scrollen 360×640/1280×720, 0 Konsolenfehler.
GPU-Bild: Panel mit leuchtender Kerze (Desktop + Handy).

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
