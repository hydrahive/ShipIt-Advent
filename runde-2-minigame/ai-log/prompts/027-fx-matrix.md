# 027 · UI/FX (Test) · Gerätematrix T6 als Skript `tests/t6-matrix.mjs` – 07.12.2026 14:52 CET
Empfänger: schneekugel-fx · Worktree `_wt/r2-qa-matrix`, Branch `r2/qa/matrix` (main b429f6c) · Log `05-uifx.md` · Port 18266
Abnahme: T6
Grund: 026 (Endabnahme) durfte keinen Code schreiben; du kennst `tests/quality.mjs`.

## Ziel
Neues Skript `tests/t6-matrix.mjs [bildordner]` (GPU: `launch({gpu:true})`, `watchGpuPage` vor `goto`, `waitForGpuPage`; eigener `preview` auf `SHIPIT_PORT`), läuft **komplett in ≤ 4 min**, Exit 1 bei Verstoß. Formate:
| Name | Viewport | Kontext |
|---|---|---|
| desktop | 1280×720 | Maus, dpr 1 |
| handy | 390×844 | isMobile, hasTouch, dpr 3 |
| handy-quer | 844×390 | isMobile, hasTouch, dpr 3 |
| tablet | 768×1024 | isMobile, hasTouch, dpr 2 |
| tablet-quer | 1024×768 | isMobile, hasTouch, dpr 2 |
Je Format, URL **ohne `?q`** und mit `?titel=1`:
1. Auto-Qualität `__R2__.ctx.quality.level` ausgeben (Erwartung: desktop high, alle Touch-Formate low – Abweichung melden, nicht fixen).
2. Titelkarte sichtbar → Tap/Klick → nach ≤ 1 s weg.
3. Schlittenflug abwarten wie `kaltstart.mjs`, Startbild; Qualitätsknopf + Stumm-Knopf Rahmen: innerhalb Viewport, überlappen sich nicht, liegen nicht über der Bildschirmprojektion eines Päckchens (`present.root` → NDC → px, Bounding-Box).
4. Päckchen `puzzle` per echtem Tap/Klick auf seine Bildschirmposition öffnen (Fallback `__R2__.open` nur melden), Panel: `document.scrollingElement.scrollHeight <= innerHeight` und Panel-Rect im Viewport; Bild.
5. ✕ schließen → Rückkehrbild; Kachel-Maximum Start vs. Rückkehr (`tests/tools/kachel.py` wie kaltstart.mjs, Grenze = max(20, Rauschboden zweier Startbilder + 5)).
6. FPS im Raum über 2 s (rAF-Zählung) ≥ 30, Draw Calls `renderer.info.render.calls` < 200, Konsolenfehler nach GPU-Bereitschaft = 0.
Ausgabe: JSON je Format + Markdown-Tabelle in `<bildordner>/matrix.md`.

## Beleg
Lauf auf b429f6c: `bash $S node tests/t6-matrix.mjs $W/shipitgithub/_work/qa/r2-t6-matrix/b429f6c` → Tabelle wörtlich + Exit-Code; gpt-5 zu `handy-quer` und `tablet` Startbild: „Ist etwas abgeschnitten oder fehlerhaft, und ist der Weihnachtsbaum mit Päckchen gut im Bild?“ wörtlich. Firefox/WebKit: nicht vorhanden (Lead geprüft, 026) – nicht versuchen.

## Besitz
Nur `tests/t6-matrix.mjs`. Keine Quellcode-Änderung (Befunde melden).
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
