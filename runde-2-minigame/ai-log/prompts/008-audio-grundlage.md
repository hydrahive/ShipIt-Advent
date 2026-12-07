# 008 · Audio · Grundlage Stube + Päckchen (M1) – 07.12.2026 12:14 CET
Empfänger: schneekugel-audio · Worktree `_wt/r2-audio-grundlage`, Branch `r2/audio/grundlage` (main 0a4d6e8) · Log `04-audio.md`
Abnahme: A1, A2, A3

## Ziel
`src/audio/bind.ts` (Stub, in app.ts verdrahtet) macht die Stube hörbar – nur über `ctx.events` und `ctx.audio`:
- Nach erstem Klick/Tap (app.ts ruft `audio.unlock()`): Kaminknistern-Ambiente (Synthese aus R1-Engine, `ambience('fire')`), leise gemeinfreie Musik aus vorhandenen Synth-Partituren (`src/audio/scores`: Stille Nacht, Gruber 1818; O Tannenbaum, trad. 1824), ruhig, Spieluhr-/Celesta-Klang.
- `present:open` → Rascheln/Whoosh + Glöckchen beim Schleifen-Aufspringen; `present:opened` → `setLowpass(1)` (A3); `present:closed` → `setLowpass(0)`; `game:win` → Stern-Klang; `room:tap` → kurzer Glasklang (Platzhalter, Leben-Rolle nutzt später eigene ids).
- Stumm-Schalter `src/ui/sound-toggle.ts` (neu, deine Datei): runder Knopf unten rechts, im Raum **und** über dem Panel erreichbar (z-index > Panel), Zustand in localStorage, emittiert `music:toggle`. Einbinden aus `bind.ts` (DOM selbst anhängen).
- **R1-Musikdateien gibt es in R2 nicht:** `src/audio/files.ts` so anpassen, dass keine mp3 angefragt wird (sonst 404 = Konsolenfehler, e2e rot). Neue Musik via `generate_music` ist COULD und nur mit gemeinfreier Melodie + Komponist/Jahr im Prompt.

## Besitz
`src/audio/**`, `src/ui/sound-toggle.ts`, `public/audio/**`.

## Beleg
Pegelmessung wie R1 (`runde-1-diorama/tests/audio-ingame.mjs` als Vorlage → `tests/audio.mjs`, deine Datei): vor Klick stumm, nach Klick hörbar, Stumm wirkt, Tiefpass bei offenem Panel messbar (Spektrum/Pegel hoher Bänder).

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
- Basis jetzt main **b7e29ba** (Worktree `_wt/r2-audio-grundlage` neu angelegt). Port `SHIPIT_PORT=18251`.
- `room:tap`: Ton nach Präfix der Raum-ID (ARCHITEKTUR „Raum-IDs“): `window` Schlittenglöckchen, `candle:out` leises Pusten/Zischen, `candle:on` Streichholz, `ornament:<0..1>` Glasklang mit Tonhöhe aus Detail, `fireplace` Knacken + Funken, `boot` dumpfes Plopp, `cat` Schnurren (Synthese), `cat:look` kurzes Miau-artiges Gurren. Unbekannte IDs → `click`.
- Spiele rufen eigene SFX direkt über `api.audio.sfx` (Spielereignisse A2); bind.ts nur Raum/Päckchen/Musik.
- Musik: Komponist + Jahr je Partitur ins Log (A1), keine mp3 anfragen.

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
