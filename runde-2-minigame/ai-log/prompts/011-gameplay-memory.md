# 011 · Gameplay · Nikolaus-Memory (M2) – 07.12.2026 12:55 CET
Empfänger: schneekugel-engine · Worktree `_wt/r2-gameplay-memory`, Branch `r2/gameplay/memory` (main b7e29ba) · Log `02-gameplay.md` · Port 18253
Abnahme: G2, G8, T7 (G6 Teil)

## Ziel
`src/games/memory/index.ts` (Stub, `export const memory: GameDef`, schon im Register) wird ein schönes Memory als DOM/CSS (kein three.js):
- 4×4 = **8 Paare** Nikolaus-Motive: Stiefel, Mütze, Rentier, Glocke, Mandarine, Lebkuchen, Nikolausstab, Sack – als **eigene Inline-SVG** (keine Emojis, gerätegleich), warme Farben, Kartenrücken mit rotem Geschenkpapier-Muster + „N“.
- 3D-Kartenflip (CSS, 250 ms), zwei offen → Paar bleibt offen mit kurzem Glanz, sonst nach 700 ms zurück; Eingaben währenddessen gesperrt.
- **Zugzähler** (1 Zug = 2 Karten), Zeit, Bestwert (`api.best()`, weniger Züge besser) sichtbar; Ende: Ergebnis + Bestwert + Knopf „Nochmal“ (G8). `api.win({moves, ms})` genau einmal je Lösung.
- Töne über `api.audio.sfx`: Flip `click`, Paar `chime`, Fehl `pop` leise, Sieg `bell`.
- Mischung zufällig je Runde. Touch und Maus (Tippen), Tastatur optional.
- Passt in 360×640 und 1280×720 ohne Scrollen (Vertrag: Element ist `--board` breit, `--board + --game-extra` hoch).
- `window.__R2_DEBUG__ = { solve() }` solange offen (deckt alle auf, ruft win), bei `destroy` entfernen.

## Besitz
`src/games/memory/**`, neue Datei `tests/memory.mjs`. NICHT `registry.ts`, `games/common/**` (Simon/Fangen parallel), `soon/`.

## Beleg
`tests/memory.mjs` (SwiftShader, hasTouch 390×844): Päckchen `memory` per `__R2__.open('memory')` öffnen, echtes Paar per tap finden (Lösung aus DOM-Daten lesen), Fehlpaar dreht zurück, Zugzähler stimmt, debug-solve → Ergebnis + Nochmal, `scrollHeight <= innerHeight` bei 360×640 und 1280×720, 0 Konsolenfehler.
GPU-Bild Panel offen (Desktop + Handy): `kaltstart.mjs ../_work/qa/r2-memory memory` + gelöstes Bild.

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
