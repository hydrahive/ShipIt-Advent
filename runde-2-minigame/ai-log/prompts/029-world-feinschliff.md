# 029 · World · Kontaktschatten + Kaminsockel (Vorab-Regel) – 07.12.2026 15:25 CET
Empfänger: schneekugel-world · Worktree `_wt/r2-world-fein`, Branch `r2/world/feinschliff` (main 467e867) · Log `01-world.md` · Port 18271
Abnahme: S1, T5

## Ziel
- Weiche Kontaktschatten (AO-Decals, eigene Planes mit prozeduraler CanvasTexture, `depthWrite:false`, leichter polygonOffset) unter **Beistelltisch der Spieluhr** (Beine), **Stiefeln** auf der Fensterbank und **Päckchen** (Stapel unter dem Baum). Möglichst EIN gemeinsames InstancedMesh/zusammengeführtes Mesh je Material → Draw Calls Desktop **≤ 200** (Stand 183).
- **Kaminsockel nicht überstrahlt:** Glut/Emissive bzw. Bloom-Anteil am Sockel senken (`fireplace.ts`), Feuer bleibt lebendig.
- Positionen der Spieluhr/Stiefel aus `src/life/*` bzw. `world` nur lesen (Spieluhr gehört npc; Tisch-Pos aus Code ermitteln, nicht ändern).

## Vorab-Regel (jetzt festgelegt, R-Regel-vorab)
Prompt P-E wörtlich aus `020-world-handylook.md` Zeile 12. Bilder: GPU-Startbild Handy 390×844 `?q=low` und Desktop 1280×720 `?q=high`, Schlittenflug abgewartet (wie kaltstart.mjs), Titelkarte aus. Je Bild **3** getrennte gpt-5-Läufe (`analyze_image`, `openai/gpt-5`).
0. Baseline main 467e867 messen (B_H, B_D; erwartet 8/8).
1. Übernahme nur wenn: Handy-Median ≥ 8 **und** Desktop-Median ≥ 8 **und** Median ≥ Baseline je Format **und** „Wiederholungsmuster: nein“ ≥ 2/3 Handy **und** `kaltstart.mjs` exit 0 **und** Draw Calls Desktop ≤ 200 **und** Handy-FPS GPU ≥ 30.
2. Zusatzfrage je Desktop-Bild einmal wörtlich: „Stehen Beistelltisch, Stiefel und Päckchen sichtbar auf ihrem Untergrund (Kontaktschatten) oder wirken sie schwebend? Ist der Kaminsockel überstrahlt?“
3. Höchstens **2 Versuche**. Ohne Erfolg: besten Stand committen, im Bericht „nicht übernehmen“ + alle Zahlen.

## Besitz
`src/world/index.ts`, `src/world/fireplace.ts`, neu `src/world/art/contact-shadows.ts`. NICHT `presents.ts`, `life/**`, `core/**`.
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
