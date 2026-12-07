# 030 · Realismus · Hauch-Zeichnung deutlicher + Sterne auf dem Handy – 07.12.2026 15:25 CET
Empfänger: schneekugel-realismus · Worktree `_wt/r2-hauch-sterne`, Branch `r2/realismus/hauch-sterne` (main 467e867) · Log `01b-realismus.md` · Port 18272
Abnahme: L1, G6

## Befund (Lead 015)
Hauch-Zeichnung im Vollbild dezent (Herz 6/10 nur im Ausschnitt erkannt); goldene Sterne über erledigten Päckchen im Handy-Gesamtbild nur 2/3 erkannt.

## Ziel
- `src/life/breath.ts`: frei gewischte Spur kontrastreicher (Hauch etwas dichter/heller am Rand der Spur, Spur klarer, ggf. leichte Tropfen-/Kondenskante), Landschaft bleibt erkennbar; Beschlagen nach 10–15 s bleibt.
- `src/world/presents.ts` (nur Stern): auf `low`/Hochformat Stern größer/heller, leichter Glanz-Halo (emissiv/Sprite, kein echtes Licht), Desktop nicht verschlechtern. Draw Calls Desktop ≤ 200 (Stand 183; ≤ +2).

## Vorab-Regel
- Hauch: GPU Desktop 1280×720 + Handy 390×844, ein Herz per echtem Ziehen (Maus bzw. Touch) aufs Fenster gemalt, Gesamtbild (kein Ausschnitt); gpt-5 3× je Bild wörtlich: „Ist auf der Fensterscheibe etwas mit dem Finger in den Beschlag gezeichnet? Wenn ja, was? Wie gut erkennbar (1–10)?“ Übernahme wenn ≥ 2/3 „Herz“ je Format **und** Median ≥ 7.
- Sterne: Handy 390×844 `?q=low` mit 3 Sternen (localStorage wie `tests/puzzle.mjs`), gpt-5 3× wörtlich: „Wie viele goldene Sterne siehst du über den Päckchen?“ Übernahme wenn 3/3 „3“ und Desktop-Bild weiterhin 3.
- Höchstens 2 Versuche je Teil; Teile einzeln übernehmbar (getrennte Commits).

## Besitz
`src/life/breath.ts`, `src/world/presents.ts` (nur Stern), `tests/hauch.mjs`. NICHT `world/index.ts`, `fireplace.ts`.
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
