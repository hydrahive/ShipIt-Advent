# 003 · UI/FX · Stil „Elfenwerkstatt“ und Schnickschnack (M1) – 14.12.2026 00:25 CET
Empfänger: schneekugel-fx · Worktree `_wt/r3-fx-stil`, Branch `r3/fx/stil` · Log `05-uifx.md`
Abnahme: G1, G2, G4, T6 (Kontrast, reduced-motion für Schnee und Staub)

## Wunsch des Auftraggebers (wörtlich)
> die komplette app mit grafiken und viel schnick schnak aufgewertet werden, farben weihnachtliche farben, rot grün weis schwarz als hätte ein elf die seite gebaut ;)

## Ziel
1. **`docs/STIL.md`** (verbindlich für alle Rollen): Farbpalette Rot/Grün/Weiß/Schwarz und Gold nur als Akzent (Werte, Einsatz, Kontrast-Paare AA), Schriften (Überschrift `Mountains of Christmas`, Handschrift-Notizen `Caveat`, Fließtext `Lora`, alle schon als `@fontsource/*` installiert, per CSS-Import einbinden), Abstände, Radien, Schatten, Knopf-Stile (Lebkuchen-Knopf, Zuckerstangen-Rand), Symbolsprache und **Abschnitt „Bildstil“** für die Bild-Rolle: ein Satz Stilvorgabe für alle KI-Bilder (z. B. warmes Kerzenlicht, Draufsicht/45°, rot-grüne Requisiten, Papier und Holz). Die Bild-Rolle startet parallel mit einem Entwurf und übernimmt deine Vorgabe danach.
2. **`src/styles/basis.css`**: Variablen ergänzen, Grundtypografie, Knöpfe, Chips (für die Filter), Schalter, Eingabefelder, Fokus-Ring, Klebezettel (`.zettel`), Stempel „Elfen-geprüft“ (`.stempel`), Zuckerguss-Überschrift (`.zuckerguss`), Zuckerstangen-Rahmen (`.zuckerstange`), Wachssiegel (`.siegel`). Reines CSS und SVG, keine Bilder nötig. Klassen in STIL.md dokumentiert, damit Kochbuch, Suche und Planer sie nutzen.
3. **`src/deko/**` (Schnickschnack, `init()`)** auf eigenen Ebenen laut ARCHITEKTUR.md (`#deko` mit pointer-events none, `#elf`):
   - Schneefall (Canvas, sanft, ≤ 1 ms/Frame, pausiert bei verborgenem Tab), abschaltbar
   - Lichterkette oben mit blinkenden Birnchen in Rot, Grün, Weiß und Gold (SVG/CSS), Antippen lässt eine Birne aufblitzen
   - Mehl- bzw. Puderzucker-Staub beim Umblättern (auf `'route'` hören)
   - **Elf-Maskottchen** unten rechts. **Du erzeugst ihn selbst** mit `generate_image` (`transparent: true`, Modell `google/gemini-3-pro-image-preview`, bei schlechter Freistellung `openai/gpt-5-image`): `public/bilder/figuren/elf-winkt.webp`, `elf-backt.webp` (mit Teigrolle), `elf-zeigt.webp`. Ein frecher Weihnachtself in Rot-Grün mit Glöckchenmütze, **keine bekannte Figur**, ≤ 600 px hoch, ≤ 80 KB, Prüfung mit `analyze_image`, höchstens 2 Versuche je Bild, Asset registrieren (`scripts/ailog.sh asset …`, Prompt wörtlich). Bis die Bilder da sind, eine CSS/SVG-Figur. Leichte Wipp-/Blinzel-Animation per CSS. Sprechblase mit wechselnden Sprüchen und Tipps alle 40–60 s bzw. beim Antippen (≥ 15 Sprüche, frech und herzlich, deutsch). Er reagiert auf Ereignisse: `'timer:fertig'` („Raus damit, sonst wird's Kohle!“), `'backkorb'`, `'filter'`.
   - Kleine Kritzeleien und Sternchen am Seitenrand per CSS-Klasse `.kritzel`
   - Schalter „Schnee aus“ und „Weniger Bewegung“, gespeichert. `prefers-reduced-motion` schaltet beides automatisch ab.
   - `window.__R3__.deko` für Tests (Schnee an/aus, Elf sagt …)
4. Mindestens **8 Schnickschnack-Elemente** (G2), im Bericht als Liste mit Datei:Zeile.

## Besitz
`public/bilder/figuren/elf-*.webp`, `docs/STIL.md`, `src/styles/basis.css`, `src/styles/deko.css`, `src/deko/**`, `tests/deko.mjs`. NICHT `src/book/**` (das Kochbuch baut schneekugel-engine parallel; es benutzt deine Variablen und Klassen).

## Lieferung
Branch und Hashes, STIL.md, `tests/deko.mjs` (Schnee läuft, reduced-motion schaltet ab, Elf spricht beim Antippen, 0 Konsolenfehler). **GPU-Bilder:** eine Musterseite `_work/qa/r3-fx-stil/muster.html` bzw. ein Test-Modus `?muster` mit allen Komponenten (Knöpfe, Chips, Zettel, Stempel, Überschriften, Elf, Lichterkette, Schnee) auf Handy und Desktop. Kontrastwerte der Text-Paare als Tabelle.

## Pflicht (alle R3-Aufträge)
- Zuerst Skills `bereich-schneekugel` und `shipit-testlauf` laden. Lesen: `runde-3-webapp/docs/ARCHITEKTUR.md` (Vertrag), `docs/ZIEL.md` (IDs), `src/core/*.ts`.
- Arbeitsort: Worktree `/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/_wt/r3-fx-stil` (existiert, Branch angelegt, `node_modules`-Symlink liegt), dort `cd runde-3-webapp`. `git config core.hooksPath .githooks`. **Nicht mergen, nicht pushen.**
- Nur Dateien aus „Besitz“ ändern. `src/core/**`, `src/main.ts`, `index.html`, `package.json` gehören dem Lead: Bedarf melden. Neue npm-Pakete: nicht installieren, im Bericht anfragen.
- Modul-Einstieg: `src/<modul>/index.ts` mit `export function init(): void`. Der Lead hängt es in `main.ts` ein. Zum Ausprobieren darfst du in deinem Worktree `main.ts` lokal ändern, aber **nicht committen**.
- ≤ 20 min Umsetzung. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commits im Hook-Format (`feat(r3): …`, Leerzeile, Warum, `Abnahme: …`, `Log: runde-3-webapp/ai-log/<log>#NNN`, `Agent: <Name> / <Rolle>`, `Modell: <exakt>`). Log über `scripts/ailog.sh entry runde-3-webapp <log> …` aus der Repo-Wurzel des Worktrees. Assets über `scripts/ailog.sh asset runde-3-webapp …` (sha256).
- Prüfen: `npm run build` grün. Eigene Suite `tests/<modul>.mjs` (Exit 0, eine JSON-Zeile), unter `bash tests/tools/mit-sperre.sh node tests/<modul>.mjs` mit `SHIPIT_PORT=182xx` (eigener Port ≥ 18200, nie 18104). Vorher `npm run build`, die Suite testet `dist/` über `preview()` aus `tests/tools/browser.mjs`.
- Sichtbares nur mit **GPU**-Bild belegen (`launch({ gpu: true })`): Handy 390×844 (hasTouch) und Desktop 1440×900. Bilder nach `../_work/qa/r3-fx-stil/` (Pfad relativ zum Worktree-Repo, also `<worktree>/_work/qa/…`).
- Bericht: Branch und Hashes, je Abnahme-ID ✅/❌ mit Beleg, GPU-Bildpfade, offene Punkte, Änderungsbedarf am Vertrag.
