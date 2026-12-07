# 023 · Realismus · Fensterhauch mit Fingerzeichnung + Finale auf dem Handy – 07.12.2026 14:15 CET
Empfänger: schneekugel-realismus · Worktree `_wt/r2-realismus-hauch`, Branch `r2/realismus/hauch` · Log `01b-realismus.md` · Port 18263
Abnahme: L1, G7

## Ziel
1. **Fensterhauch** (`src/life/breath.ts`, Stub liegt, verdrahtet): leicht beschlagene Scheibe (zarter, unregelmäßiger Nebel v. a. an den unteren Rändern/Ecken, die Landschaft bleibt erkennbar). Eigene transparente Plane knapp vor der Scheibe (`WINDOW` aus `config/layout.ts`, Rückwand z = −2.5), eigene CanvasTexture als Maske (z. B. 256×256). **Wischen/Ziehen** mit Maus oder Finger auf der Scheibe wischt den Hauch frei (Raycast auf die Plane, weiche Pinselspur), die Spur beschlägt in ~10–15 s wieder. Je begonnenem Strich einmal `room:tap {id:'breath'}` emitten (bind.ts macht leises Rascheln). Ein **Tap** (≤ 12 px) bleibt dem Fenster/Schlitten (`window`) vorbehalten – du reagierst nur auf Ziehen, keine Picker-Registrierung mit Tap-Logik nötig; nur im Zustand `room`; Parallax/Kamera nicht stören. Nach 8 s ohne Eingabe auf Touch kurz Hauch aufblühen lassen (L4-Hinweis).
2. **Finale auf dem Handy deutlich (G7):** QA M2: gpt-5 nennt auf dem Handy den goldenen Schnee nicht. `src/world/tree-finale.ts`: auf `low`/Hochformat Flocken größer/heller bzw. näher an der Kamera, mehr Glanz am Stern, ggf. kurzer warmer Lichtschein (Overlay-Sprite) – Desktop nicht verschlechtern; Draw Calls +≤ 1.

## Vorab-Regel Finale (max. 2 Versuche)
GPU Handy 390×844 `?q=low`: Bild 3 s nach `__R2__.finale()`, 3 gpt-5-Läufe „Was passiert gerade am Baum und in der Luft? Antworte in 2 Sätzen.“ – Übernahme, wenn ≥ 2/3 Antworten goldenen/glitzernden Schnee bzw. Funkeln **und** leuchtenden Baum/Stern nennen. Vorher (main) auch messen.

## Beleg
SwiftShader `tests/hauch.mjs` (neu): Maus-Drag über die Scheibe → `breath`-Event, Maskenpixel an Strichstelle aufgehellt, nach 20 s wieder beschlagen; Tap aufs Fenster löst weiterhin `window` aus; 0 Fehler. GPU: Desktop-Bild mit gezeichnetem Herz/Stern im Hauch, gpt-5 „Was ist auf der Fensterscheibe zu sehen?“ wörtlich; Finale-Bilder vorher/nachher Handy.

## Besitz
`src/life/breath.ts` (+ neue `src/life/breath-*.ts`), `src/world/tree-finale.ts`, `tests/hauch.mjs`, `tests/finale.mjs`. NICHT `world/window.ts`, `world/index.ts`, `life/index.ts`, andere `life/*`.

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
