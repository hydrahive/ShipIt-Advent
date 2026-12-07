# 021 · UI/FX · Titelkarte „Nikolausabend“, Schlusskarte, Qualitätsregler – 07.12.2026 14:15 CET
Empfänger: schneekugel-fx · Worktree `_wt/r2-uifx-titel`, Branch `r2/uifx/titel` · Log `05-uifx.md` · Port 18261
Abnahme: N4, T4, G7

## Ziel
`src/ui/index.ts` → `mountUi(ctx)` (Stub liegt, ist in `app.ts` verdrahtet) baut:
1. **Titelkarte (N4):** Beim Start über der (sichtbar weiterlaufenden, leicht abgedunkelten) Stube: großer Schriftzug **„Nikolausabend“** (warme, gut lesbare Zierschrift aus System-/CSS-Mitteln, keine Web-Font-Downloads), Unterzeile „Fünf Päckchen vom Nikolaus“, **Nikolaus-Silhouette** (selbst gezeichnetes SVG: Bischofsmütze/Mitra **oder** Zipfelmütze, Rauschebart, Stab/Sack – eindeutig als Nikolaus lesbar, ohne Text-Hinweis), Hinweis „Tippen zum Starten“. Erstes Tippen/Klick/Taste blendet sie weich aus (≤ 600 ms) und entsperrt Audio (Tippen auf `canvas.parentElement` bubbelt bereits zu `unlockAudio` in app.ts – Karte daher als Kind von `canvas.parentElement` einhängen). Muss in 360×640 und 1280×720 ohne Scrollen passen.
   **Tests nicht blockieren:** Ist `navigator.webdriver` wahr, erscheint die Karte nur mit `?titel=1` (Belege nutzen das). Sonst immer.
2. **Schlusskarte (N4/G7):** Auf `finale:start` nach ~1,5 s kleine Karte im oberen Drittel (Baum bleibt sichtbar!): Silhouette + „Frohen Nikolausabend! – Dein Nikolaus“ (+ Zeile „Alle fünf Päckchen geschafft“), verschwindet nach 8 s oder Tippen. Auf dem Handy gut lesbar (≥ 18 px).
3. **Qualitätsregler (T4):** kleiner runder Knopf (44 px, Stil wie Stumm-Knopf `#r2-sound-toggle`, links daneben, Safe-Area beachten) mit Menü oder Zyklus Niedrig/Mittel/Hoch → `ctx.quality.set(level)`; Wahl in `localStorage` `r2:quality` merken und beim Start anwenden, außer `?q=` ist gesetzt. Beschriftung/aria-label deutsch. Im Spiel-Panel ausgeblendet.

## Beleg
- N4: GPU-Bild Titelkarte Desktop 1280×720 + Handy 390×844 (`?titel=1`); gpt-5 je Bild, Prompt wörtlich: „Welches Fest bzw. welche Figur ist das Thema dieses Bildes? Antworte kurz.“ – Antwort muss Nikolaus/St. Nicholas/Santa nennen. **Zusätzlich** dasselbe mit dem Schriftzug ausgeblendet (z. B. `?titel=1&titelnurbild=1` oder per `page.addStyleTag` den Text verstecken), damit die Silhouette allein erkannt wird. Schlusskarte: GPU-Bild Handy nach `__R2__.finale()` + 3 s, gpt-5 „Was steht auf der Karte, und ist der Baum sichtbar?“.
- T4: Skript (GPU, Desktop 1280×720 und Handy-Emulation `isMobile+hasTouch` 390×844 dpr 3) gibt je Stufe aus: `renderer.getPixelRatio()`, `renderer.shadowMap.enabled`, Partikelzahl Schnee (window.ts drawRange/count, ggf. über `scene` suchen), Post-FX an/aus (`__R2__.ctx`/Render-Pass), sowie **Auto-Wahl ohne `?q`**: Handy → `low`, Desktop → `high`. Dazu je Stufe ein GPU-Bild Desktop (low/medium/high) und Kachel-Maximum zwischen den Stufen (> 0 = Wirkung sichtbar).
- `e2e`/`puzzle` grün (Karte erscheint dort wegen webdriver nicht).

## Besitz
`src/ui/**` außer `sound-toggle.ts` (Audio), `src/fx/**`, `src/transition/**`, neues Test-/Belegskript `tests/quality.mjs`. NICHT `src/core/**`, `world/**`, `life/**`.

## Pflicht (alle Polishing-Aufträge)
- Skills `bereich-schneekugel` + `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (neu: Raum-IDs `musicbox`, `lights:<modus>`, `breath`; Abschnitt „UI über der Szene“), `ZIEL.md`, `src/core/types.ts`.
- Worktree existiert (Branch angelegt, Basis main af61654, `node_modules`-Symlink liegt): dort `cd runde-2-minigame`, `git config core.hooksPath .githooks`. Nicht mergen, nicht pushen.
- **Autonomie:** nichts herunterladen, nichts anfordern – alles selbst erzeugen (Code/SVG/Canvas/Synthese/generate_*).
- Nur Dateien aus „Besitz“ ändern; sonstige Lead-Dateien (`src/core/**`, `src/config/**`, `types.ts`, `registry.ts`) nicht – Bedarf melden.
- ≤ 20 min. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commit-Hook-Format; Trailer `Agent: <name> / <Rolle>`, `Modell: openai-codex/gpt-6.2-sol` (bzw. dein exaktes Plattform-Modell). Log per `scripts/ailog.sh entry runde-2-minigame <log> …` (Repo-Wurzel des Worktrees).
- `npm run build`, `bash $S node tests/e2e.mjs` und `… node tests/puzzle.mjs` bleiben grün (0 Konsolenfehler). `S=/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh`. Eigener Port `SHIPIT_PORT` aus deinem Briefing, nie 18104; Server nur per PID beenden.
- Draw Calls Desktop bleiben < 200 (Stand 171, `renderer.info` über `kaltstart.mjs`). Keine neuen echten Lichter (nur emissiv). Materialien nicht teilen (R-Kein-Teilen).
- Sichtbares nur mit GPU-Bild (`tests/tools/kaltstart.mjs <ordner> [spiel-id]` oder eigenes Skript mit `tests/tools/browser.mjs` gpu:true + `gpu-page.mjs`), Echtzeit. Bilder nach `$W/shipitgithub/_work/qa/<thema>/`. Bewertung `analyze_image` mit `openai/gpt-5`, Einzelbild, Antwort wörtlich.
- Bericht: Branch + Hashes, je Abnahme-ID ✅/❌ mit Beleg (Datei:Zeile, Befehl+Ausgabe, GPU-Bildpfad, gpt-5-Antwort wörtlich), offene Punkte.
