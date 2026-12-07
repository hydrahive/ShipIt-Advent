# 031 · Engine · Abgabe-Medien: GPU-Screenshots + Trailer mit Musik – 07.12.2026 15:25 CET
Empfänger: schneekugel-engine · Worktree `_wt/r2-media`, Branch `r2/media/abgabe` (main 467e867) · Log `02-gameplay.md` · Port 18273
Abnahme: K2

## Ziel
Werkzeug `tests/tools/media-capture.mjs` für Runde 2 (Vorlage R1: `runde-1-diorama/tests/tools/media-capture.mjs` + `media-verify.mjs` kopieren/anpassen, Quell-Commit ins Log), Ausgabe nach `runde-2-minigame/media/`:
1. **Screenshots (GPU, NVIDIA/Vulkan, PNG):** Desktop 1920×1080 `?q=high`: `01-titel.png` (Titelkarte), `02-stube.png` (Startbild nach Schlitten), `03-puzzle.png` … `07-stiefel.png` (je Spiel mitten im Spiel, nicht Startzustand: puzzle, memory, simon, catch, boots), `08-finale.png`; Handy 390×844 dpr 3 `?q=low`: `h1-titel.png`, `h2-stube.png`, `h3-puzzle.png` (≥ 1 weiteres Spiel optional). Kein Debug-Overlay, keine Testmarker.
2. **Trailer `trailer.mp4` 30–45 s**, 1920×1080, H.264 (yuv420p, `+faststart`), ≤ 25 MB, **mit Musik**: Ablauf Titel → Stube (Kerzen, Fenster mit Schlitten) → Raum-Interaktion (Kugel, Katze) → Päckchen öffnen (Zoom) → 2–3 Spiele kurz → Puzzle-Lösungsanimation → Finale → Schlusskarte. Aufnahme deterministisch (Frame für Frame per Screenshot oder Playwright `recordVideo` auf GPU – wie R1).
   - Musik: die **spieleigene** Synth-Musik (Stille Nacht, Gruber 1818) per `OfflineAudioContext` oder `MediaStreamAudioDestinationNode`+`MediaRecorder` im Browser rendern → WAV/Opus, dann mit `ffmpeg` (`/usr/bin/ffmpeg`) muxen, Ein-/Ausblenden 1 s, Lautheit ≈ −16 LUFS. Keine Downloads, keine externen Audios.
3. `media/README.md`: Befehle zur Neuerzeugung, Szenenliste mit Zeiten, Quell-Commit.
4. Prüfung (`media-verify.mjs`): `ffprobe` Dauer/Auflösung/Audiostream, Dateigrößen; je Screenshot gpt-5 einmal wörtlich: „Was zeigt dieses Bild? Gibt es Darstellungsfehler?“ (Antwort wörtlich ins Log).

## Besitz
Neu `tests/tools/media-capture.mjs`, `tests/tools/media-verify.mjs`, `runde-2-minigame/media/**` außer `POST.md`. Kein Quellcode in `src/` (fehlt ein Hook, z. B. Musik-Export, als Befund melden und notfalls nur in `tests/` lösen).
## Pflicht (alle Polishing-Aufträge)
- Skills `bereich-schneekugel` + `shipit-testlauf` laden. Lesen: `runde-2-minigame/docs/ARCHITEKTUR.md` (neu: Raum-IDs `musicbox`, `lights:<modus>`, `breath`; Abschnitt „UI über der Szene“), `ZIEL.md`, `src/core/types.ts`.
- Worktree existiert (Branch angelegt, Basis siehe Kopf, `node_modules`-Symlink liegt): dort `cd runde-2-minigame`, `git config core.hooksPath .githooks`. Nicht mergen, nicht pushen.
- **Autonomie:** nichts herunterladen, nichts anfordern – alles selbst erzeugen (Code/SVG/Canvas/Synthese/generate_*).
- Nur Dateien aus „Besitz“ ändern; sonstige Lead-Dateien (`src/core/**`, `src/config/**`, `types.ts`, `registry.ts`) nicht – Bedarf melden.
- ≤ 20 min. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commit-Hook-Format; Trailer `Agent: <name> / <Rolle>`, `Modell: openai-codex/gpt-6.2-sol` (bzw. dein exaktes Plattform-Modell). Log per `scripts/ailog.sh entry runde-2-minigame <log> …` (Repo-Wurzel des Worktrees).
- `npm run build`, `bash $S node tests/e2e.mjs` und `… node tests/puzzle.mjs` bleiben grün (0 Konsolenfehler). `S=/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh`. Eigener Port `SHIPIT_PORT` aus deinem Briefing, nie 18104; Server nur per PID beenden.
- Draw Calls Desktop bleiben < 200 (Stand 183, `renderer.info` über `kaltstart.mjs`). Keine neuen echten Lichter (nur emissiv). Materialien nicht teilen (R-Kein-Teilen).
- Sichtbares nur mit GPU-Bild (`tests/tools/kaltstart.mjs <ordner> [spiel-id]` oder eigenes Skript mit `tests/tools/browser.mjs` gpu:true + `gpu-page.mjs`), Echtzeit. Bilder nach `$W/shipitgithub/_work/qa/<thema>/`. Bewertung `analyze_image` mit `openai/gpt-5`, Einzelbild, Antwort wörtlich.
- Bericht: Branch + Hashes, je Abnahme-ID ✅/❌ mit Beleg (Datei:Zeile, Befehl+Ausgabe, GPU-Bildpfad, gpt-5-Antwort wörtlich), offene Punkte.
