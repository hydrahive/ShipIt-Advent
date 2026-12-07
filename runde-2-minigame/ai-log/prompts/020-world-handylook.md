# 020 · World · Handy-Look: Wand/Decke ohne Kachelmuster, Licht auf „low“ nicht flach – 07.12.2026 14:15 CET
Empfänger: schneekugel-world · Worktree `_wt/r2-world-handylook`, Branch `r2/world/handylook` · Log `01-world.md` · Port 18260
Abnahme: S1, S5

## Ziel
1. **Kachelmuster weg:** Auf dem Handy (390×844, `?q=low`, Kamera `CAMERA_PORTRAIT` fov 78) sieht man an Rückwand und Decke ein sich wiederholendes Putzmuster (QA M1/M2). Wiederholung brechen, z. B. zweite Putz-Ebene in anderem Maßstab/gedreht (Detail-Map über `onBeforeCompile`), Weltkoordinaten-UV, großflächige Helligkeitsvariation (Wasserflecken/AO-Verlauf zur Decke/Ecken), Decke eigenes Material (z. B. helle Holzbalken-Decke oder glatter Kalk ohne Relief). Keine neuen Downloads; Texturen ggf. per Python/Canvas selbst erzeugen (`src/world/art/`, `public/textures/stube/`).
2. **Licht auf „low“ nicht flach:** Auf `low` fehlen Schatten (`qualityProfiles.low.shadows=false`). Ziel: warmes Licht mit Tiefe – z. B. Schattenwurf des Keylights auf low mit 512er-Map, Kontaktschatten/AO-Blobs unter Baum, Päckchen, Möbeln (Decal-Planes), Licht-Verlauf von Kamin/Baum (Lightmap-artige Vertex-Farben oder Verlaufs-Overlay), Ecken dunkler. **Erlaubt (Ausnahme R-Besitz):** in `src/core/quality.ts` nur die Werte von `qualityProfiles` ändern (z. B. `low: { ratio: 1, shadows: true }` falls FPS ok). Andere Zeilen nicht.
3. Desktop (`q=high`) darf nicht schlechter werden.

## Vorab-Regel (R-Regel-vorab, max. 2 Versuche, Zahlen jetzt festgelegt)
Messung je Zustand: GPU-Startbild (nach `waitForGpuPage`, Schlitten-Flug abwarten wie `kaltstart.mjs`) **Handy 390×844 `?q=low`** und **Desktop 1280×720 `?q=high`**, je Bild **3 getrennte** gpt-5-Aufrufe mit genau diesem Prompt (P-E):
> „Bewerte dieses Bild einer 3D-Szene (Weihnachtsstube) auf einer Skala 1–10 für Realitätsnähe und Gemütlichkeit. Antworte mit ‚Note: X‘ und begründe in 3 Sätzen. Dann: ‚Wiederholungsmuster an Wand/Decke: ja/nein‘ und ‚Licht flach: ja/nein‘.“

**Vorher** (main af61654) zuerst messen. Übernahme nur wenn: Handy-Median ≥ vorher + 1 **und** „Wiederholungsmuster: nein“ in ≥ 2/3 **und** „Licht flach: nein“ in ≥ 2/3 Handy-Läufen **und** Desktop-Median ≥ vorher. Nach Versuch 2 ohne Erfolg: besten Stand trotzdem committen, im Bericht „nicht übernehmen“ + Zahlen.
Zusätzlich Kachel-Maximum (`tests/tools/kachel.py`) vorher/nachher Handy nur als Info, `kaltstart.mjs` muss exit 0 bleiben; FPS Handy-Format GPU ≥ 30 (P3).

## Besitz
`src/world/index.ts`, `materials.ts`, `src/world/art/**`, `public/textures/stube/**`, `qualityProfiles` in `src/core/quality.ts`. NICHT: `window.ts` (Realismus/NPC zeichnen dort parallel nichts, aber bleib draußen), `presents.ts` (Gameplay ändert Stern), `tree*.ts`, `fireplace.ts`, `life/**`, `ui/**`.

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
