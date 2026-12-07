# 016 · Leben · Katze auf dem Teppich (M2) – 07.12.2026 13:02 CET
Empfänger: schneekugel-npc · Worktree `_wt/r2-npc-katze`, Branch `r2/npc/katze` (Basis: main nach Merge Schlitten) · Log `03-npc.md` · Port 18258
Abnahme: L1 (1 von 6), L2, L4

## Ziel
`src/life/cat.ts` (Stub `createCat(ctx, world)`) bekommt eine **schlafende Katze** auf dem Teppich (Teppich Mitte (-1.04, 0, -0.92), 2,78 × 1,59 m; Päckchen stehen bei x −1,75…−0,75, z −1,7…−0,95 – Katze **vorne rechts auf dem Teppich**, z. B. (-0.15, 0, -0.55), nicht vor einem Päckchen, auch im Hochformat sichtbar: `tests/tools/ausschnitt.mjs` prüfen).
- Prozedural (three.js, Low-Poly, weich, getigert per Canvas-Textur oder Vertex-Farben), eingerollt schlafend: Körper, Kopf auf den Pfoten, Ohren, Schwanz um den Körper. **Kein Download.**
- **L2:** atmet sichtbar (Körper skaliert langsam), Schwanzspitze zuckt alle paar Sekunden, Ohr zuckt gelegentlich.
- **L1:** Antippen (id `cat`) → hebt den Kopf, streckt sich kurz, schnurrt (`room:tap {id:'cat'}`), rollt sich wieder ein; nach dem 3. Antippen schaut sie 3 s zum Fenster (`cat:look`).
- **L4:** Hover/Touch-Druck → dezentes Aufhellen. Picker priority 0, `enabled` nur im Zustand `room`. Päckchen haben Vorrang (L5).
- ≤ 8 Draw Calls, wirft Schatten nur, wenn billig.

## Besitz
`src/life/cat*.ts`, neue Datei `tests/katze.mjs`. NICHT `life/index.ts`, `life/sleigh*`, `world/**`.

## Beleg
`tests/katze.mjs` (SwiftShader, hasTouch 390×844 und 1280×720): Tap auf projizierte Katzenposition → Event `cat`, 3× → `cat:look`; 0 Fehler. GPU-Bild Desktop + Handy (Katze schlafend, Katze wach), gpt-5-Frage „Welches Tier liegt auf dem Teppich und was tut es?“ wörtlich.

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
