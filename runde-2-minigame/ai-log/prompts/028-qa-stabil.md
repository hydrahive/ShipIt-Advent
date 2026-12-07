# 028 · Test · Suiten stabil unter Last + Gesamtlauf-Skript – 07.12.2026 15:25 CET
Empfänger: schneekugel-npc · Worktree `_wt/r2-stabil`, Branch `r2/qa/stabil` (main 467e867) · Log `03-npc.md` · Port 18270
Abnahme: T1, T3, T9

## Befund
Endlauf 14b68d5 (`_work/qa/r2-polish-final/`): im Serienlauf rot, einzeln grün:
- `tests/stiefel.mjs:61` waitUsed → `page.waitForFunction: Timeout 6000ms exceeded` (Aufruf Zeile 145), `stiefel.log`.
- `tests/raum-leben2.mjs` AssertionError actual false (`raum-leben2.log`, Zeile im Log suchen).

## Ziel
1. Ursache je Suite belegen (Last/Timeout vs. echter Wettlauf), dann Wartezeiten **zustandsbasiert** machen (`waitForFunction` auf Zustand statt fester Sleeps; Timeouts unter Last großzügig, z. B. ×3, max 30 s). Keine Prüfung abschwächen (Assertions bleiben inhaltlich gleich).
2. Neues Skript `tests/alle.sh <ausgabeordner>`: build + alle Suiten (`tests/*.mjs` außer Werkzeugen, inkl. `t6-matrix.mjs` mit Ordner, `tools/ausschnitt.mjs`, `tools/kaltstart.mjs`), je Suite Log + Exit-Code in `<ordner>/summary.txt`, Gesamt-Exit ≠ 0 bei einem Fehler. Unter `mit-sperre.sh` exklusiv aufrufbar.
3. Beleg: `bash $S bash tests/alle.sh $W/shipitgithub/_work/qa/r2-stabil/lauf1` **zweimal hintereinander** komplett grün; zusätzlich stiefel + raum-leben2 je 3× unter künstlicher Last (z. B. parallel `node -e 'for(;;){}'` ×4 während des Laufs, danach per PID beenden) grün.

## Besitz
`tests/stiefel.mjs`, `tests/raum-leben2.mjs`, neu `tests/alle.sh`; andere Suiten nur bei belegtem Flaky-Befund (melden). Kein Quellcode in `src/`.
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
