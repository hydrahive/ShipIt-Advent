## Pflicht (alle R3-Aufträge)
- Zuerst Skills `bereich-schneekugel` und `shipit-testlauf` laden. Lesen: `runde-3-webapp/docs/ARCHITEKTUR.md` (Vertrag), `docs/ZIEL.md` (IDs), `src/core/*.ts`.
- Arbeitsort: Worktree `/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/_wt/r3-<thema>` (existiert, Branch angelegt, `node_modules`-Symlink liegt), dort `cd runde-3-webapp`. `git config core.hooksPath .githooks`. **Nicht mergen, nicht pushen.**
- Nur Dateien aus „Besitz“ ändern. `src/core/**`, `src/main.ts`, `index.html`, `package.json` gehören dem Lead: Bedarf melden. Neue npm-Pakete: nicht installieren, im Bericht anfragen.
- Modul-Einstieg: `src/<modul>/index.ts` mit `export function init(): void`. Der Lead hängt es in `main.ts` ein. Zum Ausprobieren darfst du in deinem Worktree `main.ts` lokal ändern, aber **nicht committen**.
- ≤ 20 min Umsetzung. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commits im Hook-Format (`feat(r3): …`, Leerzeile, Warum, `Abnahme: …`, `Log: runde-3-webapp/ai-log/<log>#NNN`, `Agent: <Name> / <Rolle>`, `Modell: <exakt>`). Log über `scripts/ailog.sh entry runde-3-webapp <log> …` aus der Repo-Wurzel des Worktrees. Assets über `scripts/ailog.sh asset runde-3-webapp …` (sha256).
- Prüfen: `npm run build` grün. Eigene Suite `tests/<modul>.mjs` (Exit 0, eine JSON-Zeile), unter `bash tests/tools/mit-sperre.sh node tests/<modul>.mjs` mit `SHIPIT_PORT=182xx` (eigener Port ≥ 18200, nie 18104). Vorher `npm run build`, die Suite testet `dist/` über `preview()` aus `tests/tools/browser.mjs`.
- Sichtbares nur mit **GPU**-Bild belegen (`launch({ gpu: true })`): Handy 390×844 (hasTouch) und Desktop 1440×900. Bilder nach `../_work/qa/r3-<thema>/` (Pfad relativ zum Worktree-Repo, also `<worktree>/_work/qa/…`).
- Bericht: Branch und Hashes, je Abnahme-ID ✅/❌ mit Beleg, GPU-Bildpfade, offene Punkte, Änderungsbedarf am Vertrag.
