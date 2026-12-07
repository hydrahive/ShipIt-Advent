# 009 · Leben · Nikolaus-Schlitten am Fenster (M1) – 07.12.2026 12:14 CET
Empfänger: schneekugel-npc · Worktree `_wt/r2-npc-schlitten`, Branch `r2/npc/schlitten` (main 0a4d6e8) · Log `03-npc.md`
Abnahme: L3, N1 (L1-Anteil „Winken“)

## Ziel
`src/life/**` (`createLife(ctx, world)`, Stub verdrahtet) bekommt den Nikolaus im Fenster:
- Ein Schlitten mit **deutlich erkennbarem Nikolaus** (rot-weißer Mantel, weißer Bart, Mütze, Sack) und 2–4 Rentieren fliegt von selbst alle 35–50 s in einem sanften Bogen draußen am Fenster vorbei (Dauer 6–8 s), Silhouette vor dem Mond gut lesbar, mit leichtem Glitzerschweif. Erster Vorbeiflug ca. 6 s nach Start.
- Antippen des Fensters (Pickable priority 0, id `window`) → Schlitten kommt (falls nicht gerade unterwegs) sofort, Nikolaus winkt (Arm), `ctx.events.emit('room:tap', {id:'window'})`.
- Bau: prozedurale three.js-Geometrie (Low-Poly, stilisiert-realistisch, eigene Materialien – R-Kein-Teilen), **kein Download**. Optional `window.__R2_LIFE__ = { sleighNow() }` für Tests/Aufnahmen.
- Im Hochformat (< 0,8) ist nur die linke Fensterhälfte sichtbar – Flugbahn dort durchlaufen lassen (Prüfung: `tests/tools/ausschnitt.mjs`). Fensterposition aus `config/layout.ts WINDOW` (Rückwand z = −2,5, Mitte (0.9, 1.45), 1,4 × 1,5 m); Schlitten fliegt außerhalb (z ≈ −6 … −12), so dass er durch die Scheibe sichtbar ist. Die Fensterlandschaft baut World parallel in `src/world/**` – nicht anfassen.

## Besitz
`src/life/**` (neue Dateien frei). Kein `world/**`, kein `config/**`.

## Grenzen
≤ 25 Draw Calls für Schlitten+Gespann, nur aktiv während des Flugs sichtbar. Kein Licht mit Schatten.

## Beleg
GPU-Bildfolge (Echtzeit, Desktop 1280×720 + Handy 390×844): Schlitten vor dem Fenster in 3 Phasen; Frage an analyze_image (openai/gpt-5): „Wer fliegt hier am Fenster vorbei?“ – Antwort muss Nikolaus/Santa nennen.

## Pflicht
- Skills `bereich-schneekugel` + `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md`, `ZIEL.md`, `src/core/types.ts`.
- **Autonomie (Auftraggeber):** nichts herunterladen, nichts beim Auftraggeber anfordern – alles selbst erzeugen (Code/Synthese/generate_*).
- Nur Dateien aus „Besitz“ ändern; Lead-Dateien (`src/core/**`, `src/config/**`, `types.ts`) nicht – Bedarf melden.
- ≤ 20 min. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commit-Hook-Format; Trailer exakt `Modell: openai-codex/gpt-6.2-sol`. Log per `scripts/ailog.sh entry runde-2-minigame <log> …`.
- `npm run build`, `bash tests/tools/mit-sperre.sh node tests/e2e.mjs` und `… node tests/puzzle.mjs` bleiben grün (0 Konsolenfehler!). Eigener Port `SHIPIT_PORT=182xx`, nie 18104.
- Sichtbares nur mit GPU-Bild (`tests/tools/kaltstart.mjs` oder eigenes Skript mit `tests/tools/browser.mjs` gpu:true + `gpu-page.mjs`), Echtzeit.
- Bericht: Branch + Hashes, je ID ✅/❌ mit Beleg, offene Punkte.

## Nachtrag Lead 07.12. 12:55 (M2-Vergabe)
- Basis jetzt main **b7e29ba** (Worktree `_wt/r2-npc-schlitten`). Port `SHIPIT_PORT=18252`.
- **Besitz geändert:** `src/life/sleigh*.ts` (Stub `createSleigh(ctx, world)` liegt, wird aus `life/index.ts` gerufen). `life/index.ts` und `life/cat*.ts` NICHT ändern (Katze kommt parallel).
- Fenster-Klickziel id `window` (priority 0, `enabled` nur im Zustand `room`), mit `hover` (leichtes Aufhellen o. ä., L4).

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
