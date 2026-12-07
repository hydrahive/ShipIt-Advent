# 026 · QA · Gerätematrix T6 + Kaltstart-Rundgang (S5) auf main 46430ff – 07.12.2026 14:40 CET
Empfänger: schneekugel-endabnahme · Checkout `_wt/r2-qa-matrix` (detached main 46430ff, node_modules-Symlink liegt) · Log `06-qa.md` · Port 18266
Abnahme: T6, S5

## Ziel
1. **T6 Gerätematrix auf GPU (Chromium/Vulkan, `tests/tools/browser.mjs` gpu:true + `gpu-page.mjs`):** Desktop 1280×720 (Maus), Handy 390×844 hochkant (`isMobile`, `hasTouch`, dpr 3), Handy quer 844×390, Tablet 768×1024 und 1024×768 (`hasTouch`). Je Format ohne `?q` (Auto-Wahl prüfen: Handy/Tablet → low, Desktop → high): Startbild, Titelkarte (`?titel=1`, dann Tippen → weg), ein Päckchen per Tap öffnen (Panel passt ohne Scrollen? `scrollHeight <= innerHeight`), Esc/✕ schließen, Rückkehr = Startbild (Kachel-Maximum), Qualitätsknopf sichtbar und nicht über Päckchen/Stumm-Knopf, 0 Konsolenfehler (nach GPU-Bereitschaft), FPS (≥ 30) und Draw Calls. Tabelle Format × Ergebnis.
2. **Firefox/Safari:** Prüfen, ob Playwright-Firefox/WebKit im Projekt verfügbar ist (`ls ~/.cache/ms-playwright`, `node -e "require('playwright-core').firefox.executablePath()"`). Nichts installieren/herunterladen. `/usr/bin/firefox` ist ein Snap-Wrapper und startet im Dienst nicht (Lead geprüft). Ergebnis als Hinweis-Zeile für `docs/PRUEFLISTE.md` formulieren (der Lead trägt ein).
3. **S5 Kaltstart-Rundgang** (`node tests/tools/kaltstart.mjs <ordner>` + eigene Bilder): erstes Bild, Fenster (mit Hauch + Lichterkette), Wandecken, Päckchen offen/zu, Handy hochkant; gpt-5 je Startbild Desktop/Handy: „Gibt es sichtbare Darstellungsfehler (Löcher, flackernde/fehlende Flächen, schwebende Objekte, Streifen)? Wie ruhig und gemütlich wirkt die Szene (1–10)?“ wörtlich.
4. Suiten auf main gesammelt: `e2e memory simon fangen stiefel baum-leben raum-leben raum-leben2 hauch katze finale puzzle audio quality ausschnitt` – Exit-Codes in einer Tabelle.

## Besitz
Nur `tests/t6-matrix.mjs` (neu) und Bilder/Logs unter `$W/shipitgithub/_work/qa/r2-polish-matrix/`. Keine Quellcode-Änderung. Commit: nur der Test – dazu im Checkout `git switch -c r2/qa/matrix` (Branch neu von 46430ff).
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
