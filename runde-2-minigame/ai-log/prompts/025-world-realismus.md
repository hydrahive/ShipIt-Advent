# 025 · World · Paket E: Realismus der Stube (auf Basis 020 Versuch 2) – 07.12.2026 14:40 CET
Empfänger: schneekugel-world · Worktree `_wt/r2-world-realismus`, Branch `r2/world/realismus` (= main 46430ff + Merge deines 020-Versuchs 2, efa9199) · Log `01-world.md` · Port 18265
Abnahme: S1, S5

## Lead-Entscheidung zu 020
020 nach Vorab-Regel nicht übernommen (Handy-Median 7, nicht ≥ 8), obwohl Muster 0/3 und flaches Licht 0/3 erreicht wurden. Versuch 2 ist Ausgangsstand für Paket E; E hat eine **neue, eigene** Regel gegen den **aktuellen main** (mit Spieluhr, Lichterkette, Hauch, Titel, Qualitätsregler) und höchstens 2 weitere Versuche.

## Ziel (Realismus, Befunde gpt-5 auf main)
- Kontaktschatten/Bodenhaftung: Beistelltisch der Spieluhr (Bein schwebt/versinkt), Päckchenstapel, Stiefel auf der Fensterbank, Baumfuß → weiche AO-Decals (eigene Planes, je Material ein Mesh, Draw Calls +≤ 3) bzw. Schatten auf `low` (aus 020).
- Sockel vor dem Kamin überstrahlt (Bloom) → Glut-/Glowstärke am Sockel senken (`fireplace.ts`), Feuer bleibt lebendig.
- „Stilisierte, glatte Materialien“: Rauheit/Bump-Variation an Holz, Boden, Putz; leichte Ecken-AO (Verlauf an Wand-/Deckenkanten); ggf. Fußleisten/Deckenleiste mit Profilschatten.
- Keine Änderungen an Spieluhr/Lichterkette/Hauch (life/**) – Tisch-Position melden, falls die nachjustiert werden müsste.

## Vorab-Regel (jetzt festgelegt, R-Regel-vorab)
Prompt P-E unverändert wie in 020. **5** getrennte gpt-5-Läufe je Bild (Median aus 5). Bilder: GPU-Startbild Handy 390×844 `?q=low` und Desktop 1280×720 `?q=high`, Schlittenflug abgewartet, Titelkarte aus (webdriver).
1. **Baseline zuerst** auf main 46430ff (in einem detached Checkout oder `git stash`-frei: `git worktree add --detach /tmp/r2-base-025 46430ff` + node_modules-Symlink) messen: Handy-Median B_H, Desktop-Median B_D.
2. Übernahme nur wenn: Handy-Median ≥ B_H + 1 **und** Desktop-Median ≥ B_D **und** Handy „Wiederholungsmuster: nein“ ≥ 3/5 **und** Handy „Licht flach: nein“ ≥ 3/5 **und** `kaltstart.mjs` exit 0, Draw Calls Desktop < 200, Handy-FPS GPU ≥ 30.
3. Versuch A = efa9199 (020-v2 auf aktuellem main) unverändert messen. Erfüllt A die Regel → fertig. Sonst Versuch B (deine Verbesserungen oben) messen. Mehr Versuche gibt es nicht; den besten Stand committen, im Bericht „übernehmen/nicht übernehmen“ + alle Zahlen + Antworten wörtlich (gekürzt auf Note + Muster + flach, eine Begründung je Bild wörtlich genügt).

## Besitz
`src/world/index.ts`, `materials.ts`, `art/**`, `fireplace.ts`, `window.ts` (nur Stiefel-Kontaktschatten), `public/textures/stube/**`, `qualityProfiles` in `src/core/quality.ts`. NICHT `presents.ts` (024 Gameplay ändert Stern parallel), `tree*.ts`, `life/**`, `ui/**`.
## Pflicht (alle Polishing-Aufträge)
- Skills `bereich-schneekugel` + `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (neu: Raum-IDs `musicbox`, `lights:<modus>`, `breath`; Abschnitt „UI über der Szene“), `ZIEL.md`, `src/core/types.ts`.
- Worktree existiert (Branch angelegt, Basis siehe Kopf, `node_modules`-Symlink liegt): dort `cd runde-2-minigame`, `git config core.hooksPath .githooks`. Nicht mergen, nicht pushen.
- **Autonomie:** nichts herunterladen, nichts anfordern – alles selbst erzeugen (Code/SVG/Canvas/Synthese/generate_*).
- Nur Dateien aus „Besitz“ ändern; sonstige Lead-Dateien (`src/core/**`, `src/config/**`, `types.ts`, `registry.ts`) nicht – Bedarf melden.
- ≤ 20 min. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commit-Hook-Format; Trailer `Agent: <name> / <Rolle>`, `Modell: openai-codex/gpt-6.2-sol` (bzw. dein exaktes Plattform-Modell). Log per `scripts/ailog.sh entry runde-2-minigame <log> …` (Repo-Wurzel des Worktrees).
- `npm run build`, `bash $S node tests/e2e.mjs` und `… node tests/puzzle.mjs` bleiben grün (0 Konsolenfehler). `S=/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh`. Eigener Port `SHIPIT_PORT` aus deinem Briefing, nie 18104; Server nur per PID beenden.
- Draw Calls Desktop bleiben < 200 (Stand 171, `renderer.info` über `kaltstart.mjs`). Keine neuen echten Lichter (nur emissiv). Materialien nicht teilen (R-Kein-Teilen).
- Sichtbares nur mit GPU-Bild (`tests/tools/kaltstart.mjs <ordner> [spiel-id]` oder eigenes Skript mit `tests/tools/browser.mjs` gpu:true + `gpu-page.mjs`), Echtzeit. Bilder nach `$W/shipitgithub/_work/qa/<thema>/`. Bewertung `analyze_image` mit `openai/gpt-5`, Einzelbild, Antwort wörtlich.
- Bericht: Branch + Hashes, je Abnahme-ID ✅/❌ mit Beleg (Datei:Zeile, Befehl+Ausgabe, GPU-Bildpfad, gpt-5-Antwort wörtlich), offene Punkte.
