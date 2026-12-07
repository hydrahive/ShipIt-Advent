# 015 · Gameplay · Geschenke fangen (M2) – 07.12.2026 12:58 CET
Empfänger: schneekugel-engine · Worktree `_wt/r2-gameplay-fangen`, Branch `r2/gameplay/fangen` (main b7e29ba) · Log `02-gameplay.md` · Port 18257
Abnahme: G4, G8, T7 (G6 Teil)

## Ziel
`src/games/catch/index.ts` (Stub, `export const catchGame: GameDef`) wird „Geschenke fangen“ als **Canvas-2D** im Panel (kein three.js):
- Oben ein Dachfirst mit Schnee und ein **Nikolaus** (gezeichnet: roter Mantel, weißer Bart, Mütze, Sack), der links/rechts läuft und Päckchen in Bögen wirft (Wurfanimation Arm).
- Unten hält der Spieler einen **Sack**: folgt Maus/Finger horizontal (Pointer-Events, `touch-action: none`), Wischen = Ziehen.
- Päckchen fallen mit leichter Schwerkraft; gefangen = +1 (kleiner Pop-Effekt, `api.audio.sfx('present')`), verpasst = Leben weg (3 Herzen/Sterne), gelegentlich ein **Kohlestück** (nicht fangen, sonst Leben weg, `pop` tief). Tempo steigt langsam; Runde 30–60 s typisch.
- Ende nach 3 verpassten: Ergebnis + **Highscore** (`api.best()?.score`) + „Nochmal“ (G8). `api.win({score})` beim Rundenende, wenn score ≥ 5 (Stern), genau einmal je Runde.
- devicePixelRatio-scharf, `requestAnimationFrame` im Spiel, bei `destroy` stoppen; dt-basiert (30–144 Hz gleich schnell). Passt in 360×640 und 1280×720 ohne Scrollen.
- `window.__R2_DEBUG__ = { solve(), state() }` (solve: score 6 + Ende + win; state: {score, lives, items}) solange offen.

## Besitz
`src/games/catch/**`, neue Datei `tests/fangen.mjs`. NICHT `registry.ts`, `games/common/**`.

## Beleg
`tests/fangen.mjs` (SwiftShader, hasTouch 390×844): öffnen, Finger-Drag bewegt Sack (Position ändert sich), mindestens 1 Päckchen per gesteuertem Drag gefangen (score > 0 via state()), debug-solve → Ergebnis + Nochmal, Highscore gespeichert, Größe ohne Scrollen 360×640/1280×720, 0 Konsolenfehler.
GPU-Bild: laufendes Spiel mit fallenden Päckchen (Desktop + Handy).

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
