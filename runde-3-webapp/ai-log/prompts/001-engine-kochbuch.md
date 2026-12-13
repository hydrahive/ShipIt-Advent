# 001 · Engine · Kochbuch mit Umblättern (M1) – 14.12.2026 00:20 CET
Empfänger: schneekugel-engine · Worktree `_wt/r3-engine-kochbuch`, Branch `r3/engine/kochbuch` · Log `02-gameplay.md`
Abnahme: K1, K2, K4 (Teil), K5, T4 (Teil), T6 (reduced-motion fürs Blättern)

## Ziel
`src/book/**` macht aus `#app` ein **aufgeschlagenes Kochbuch**, das man echt umblättert. Wunsch des Auftraggebers: „wie ein kochbuch mit umblättern … entweder wischen oder weiter knopf“.
- Hört auf das Ereignis `'route'` (`src/core/events.ts`) und zeigt die Seite(n) zur Route. Inhalt liefert `renderer(route.seite)` aus `src/core/seiten.ts` (bis die Module kommen: Platzhalter). Das Buch rendert nur Rahmen, Papier, Bund, Seitenzahl, Kopfzeile und Navigation.
- **Doppelseite** ab Breite ≥ 900 px (bzw. quer ≥ 700 px) nach `doppelseiten()`; **Handy** eine Seite nach `seitenfolge()`. Beim Wechsel der Größe ohne Neuladen umschalten.
- **Umblättern mit sichtbarer, gebogener Seite** (Page Curl): Die Seite hebt sich an der Ecke, rollt mit Schatten und Glanz über den Bund und zeigt dabei die Rückseite. Umsetzung frei: CSS-3D mit mehreren Streifen oder Canvas-/WebGL-Curl, keine neue npm-Abhängigkeit (sonst anfragen). Länge etwa 650 ms. 60 FPS auf dem Handy anstreben.
- **Auslöser:** Wischen bzw. Ziehen mit Finger oder Maus von der Seitenkante. Die Seite folgt dem Finger, beim Loslassen über halber Strecke blättert sie fertig, sonst fällt sie zurück. Dazu die Knöpfe „‹ Zurück“ und „Weiter ›“ unten an der Seite (gut tippbar, ≥ 44 px), Pfeiltasten ←/→, Bild↑/Bild↓ und Reiter. Klick auf eine Ecke blättert ebenfalls.
- Nach dem Blättern wird die Adresse (`gehe(route)`) gesetzt. Browser-Zurück blättert rückwärts. Ein Sprung über viele Seiten (Reiter, Suche → Rezept) zeigt einen schnellen „Daumenkino“-Effekt mit 3–5 Blättern.
- **Einband** (`#/`): geschlossenes Buch, roter Leineneinband mit Goldprägung „Die Weihnachtsbäckerei“, Schleife und Knopf „Aufschlagen“. Das Aufklappen ist eine eigene Animation. Bilder kommen später von der Bild-Rolle (`public/bilder/buch/einband.webp`, `papier.webp`). Bis dahin CSS-Verläufe, Bildpfade aber schon vorsehen (Fallback, wenn die Datei fehlt).
- **Reiter/Lesezeichen** am Seitenrand: Inhalt, Suche, Plätzchen, Kuchen & Stollen, Festessen, Getränke, Backkorb, Einkauf, Timer. Farben Rot, Grün, Weiß, Schwarz. Auf dem Handy als ausklappbare Lesebändchen-Leiste.
- **Inhaltsverzeichnis** (`#/inhalt`) und **Impressum** (`#/impressum`) gehören dir. Inhalt: Kategorien mit Seitenzahlen. Die Rezepte kommen später aus `src/data`, bis dahin Beispiel-IDs aus ARCHITEKTUR.md. Impressum: „Gebaut von KI-Agenten in HydraHive2“, Link zum Repo, Platz für den Rätselzettel (Text liefert die Egg-Rolle).
- `prefers-reduced-motion`: Statt des Blätterns gibt es eine kurze Überblendung.
- `window.__R3__.buch = { blaettern(richtung), zustand() }` für Tests.

## Besitz
`src/book/**`, `src/styles/buch.css`, `tests/buch.mjs`. NICHT: `src/core/**` (Änderungsbedarf melden), `basis.css` (gehört fx; Farben nur über die CSS-Variablen daraus).

## Lieferung
Branch und Hashes. `tests/buch.mjs` (SwiftShader, hasTouch 390×844 und 1440×900): Einband → Aufschlagen → 3× Wischen vorwärts (echte Touch-Events bzw. `page.mouse`-Ziehen) → Adresse wechselt → Browser-Zurück → Pfeiltaste → 0 Konsolenfehler. **GPU-Bilder:** Einband, Doppelseite, Seite in der Mitte der Blätterbewegung (Animation per Test-Haken anhalten), Handy-Einzelseite.

## Pflicht (alle R3-Aufträge)
- Zuerst Skills `bereich-schneekugel` und `shipit-testlauf` laden. Lesen: `runde-3-webapp/docs/ARCHITEKTUR.md` (Vertrag), `docs/ZIEL.md` (IDs), `src/core/*.ts`.
- Arbeitsort: Worktree `/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/_wt/r3-engine-kochbuch` (existiert, Branch angelegt, `node_modules`-Symlink liegt), dort `cd runde-3-webapp`. `git config core.hooksPath .githooks`. **Nicht mergen, nicht pushen.**
- Nur Dateien aus „Besitz“ ändern. `src/core/**`, `src/main.ts`, `index.html`, `package.json` gehören dem Lead: Bedarf melden. Neue npm-Pakete: nicht installieren, im Bericht anfragen.
- Modul-Einstieg: `src/<modul>/index.ts` mit `export function init(): void`. Der Lead hängt es in `main.ts` ein. Zum Ausprobieren darfst du in deinem Worktree `main.ts` lokal ändern, aber **nicht committen**.
- ≤ 20 min Umsetzung. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commits im Hook-Format (`feat(r3): …`, Leerzeile, Warum, `Abnahme: …`, `Log: runde-3-webapp/ai-log/<log>#NNN`, `Agent: <Name> / <Rolle>`, `Modell: <exakt>`). Log über `scripts/ailog.sh entry runde-3-webapp <log> …` aus der Repo-Wurzel des Worktrees. Assets über `scripts/ailog.sh asset runde-3-webapp …` (sha256).
- Prüfen: `npm run build` grün. Eigene Suite `tests/<modul>.mjs` (Exit 0, eine JSON-Zeile), unter `bash tests/tools/mit-sperre.sh node tests/<modul>.mjs` mit `SHIPIT_PORT=182xx` (eigener Port ≥ 18200, nie 18104). Vorher `npm run build`, die Suite testet `dist/` über `preview()` aus `tests/tools/browser.mjs`.
- Sichtbares nur mit **GPU**-Bild belegen (`launch({ gpu: true })`): Handy 390×844 (hasTouch) und Desktop 1440×900. Bilder nach `../_work/qa/r3-engine-kochbuch/` (Pfad relativ zum Worktree-Repo, also `<worktree>/_work/qa/…`).
- Bericht: Branch und Hashes, je Abnahme-ID ✅/❌ mit Beleg, GPU-Bildpfade, offene Punkte, Änderungsbedarf am Vertrag.
