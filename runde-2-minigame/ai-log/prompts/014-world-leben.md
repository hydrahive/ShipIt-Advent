# 014 · World · Kamin und Nikolausstiefel lebendig (M2) – 07.12.2026 12:55 CET
Empfänger: schneekugel-world · Worktree `_wt/r2-world-leben`, Branch `r2/world/leben` (main b7e29ba) · Log `01-world.md` · Port 18256
Abnahme: L1 (2 von 6), L2, L4, N1, N2

## Ziel
1. **Kamin (L2 + L1):** ständig sanfter Funkenflug (wenige Points, aufsteigend, verglühend) und ganz leichter Rauch im Abzug; Antippen (id `fireplace`) → Holzscheit fällt/rollt nach, Funkenstoß, Kaminlicht 1,2 s heller (`glow`), emit `room:tap {id:'fireplace'}`.
2. **Nikolausstiefel (L1 + N2):** Die Stiefel am Fenster sind antippbar (id `boot`): Stiefel wackelt (Feder-Dämpfung), eine Nuss/Mandarine/ein kleiner Apfel hüpft heraus und fällt zurück (≈1 s), emit `room:tap {id:'boot'}`. Stiefel gut als Nikolaus-Stiefel lesbar (rot, weißer Pelzrand, etwas Süßes oben sichtbar).
3. **L4 Hover:** Hover/Touch-Druck lässt Kamin-Glut bzw. Stiefel dezent aufhellen.
- Registrierung über `ctx.picker.register` (priority 0, `enabled: () => ctx.state.current === 'room'`). `createFireplace` bekommt dafür `ctx` (world/index.ts ist deine Datei).
- Draw Calls höchstens +5 (T5 < 200, Stand 161). Materialien nicht zwischen Raum und Fensterlandschaft teilen (R-Kein-Teilen).

## Besitz
`src/world/index.ts`, `fireplace.ts`, `window.ts`, `materials.ts`, `presents.ts`, `src/world/art/**`. NICHT `src/world/tree*.ts` (Realismus parallel), `life/**`, Rückgabe-Vertrag `World` (candles bleibt).

## Beleg
SwiftShader-Logik (eigenes `tests/raum-leben.mjs`): tap auf Kamin → Event `fireplace`, tap auf Stiefel → `boot`, Päckchen-Tap öffnet weiter (L5), 0 Fehler. Auf Hochkant ist der Kamin außerhalb – ok.
GPU: Funken im Kamin (2 Bilder 200 ms, Kachel-Maximum Ausschnitt), Stiefel mit hüpfender Mandarine, Kaltstart (`kaltstart.mjs`) ohne Fehler, Draw Calls.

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
