# 004 · Bilder · Rezeptfotos, Einband, Papier, Elf, Nikolaus (M1/M2) – 14.12.2026 00:25 CET
Empfänger: schneekugel-realismus · Worktree `_wt/r3-realismus-bilder`, Branch `r3/realismus/bilder` · Log `01-world.md`
Abnahme: G3 (Buch, Rezepte), R1 (Fotos), T2 (Größen)

## Ziel
Alle Bilder der App, **KI-erzeugt mit `generate_image`, einheitlich im Stil** und klein genug fürs Handy.
- **Stil:** Bis `docs/STIL.md` (Abschnitt „Bildstil“, kommt parallel von schneekugel-fx) da ist, gilt als Entwurf: *gemütliche Weihnachtsküche, warmes Kerzen- und Fensterlicht, Holztisch, Rot-Grün-Weiß-Requisiten (Zuckerstangen, Tannenzweig, rot-weiß kariertes Tuch), Food-Fotografie, 45°-Perspektive, geringe Schärfentiefe, keine Schrift, keine Marken, keine Hände*. Prüfe nach den ersten 3 Bildern, ob `docs/STIL.md` im main-Stand existiert (`git -C <repo> show main:runde-3-webapp/docs/STIL.md`), und gleiche ab.
- **Reihenfolge (nach jedem Paket committen):**
  1. `buch/einband.webp` (roter Leineneinband mit Goldprägung-Ornamenten, **ohne Text**, Titel setzt das Kochbuch per CSS; Schleife bzw. Lesebändchen in Grün), `buch/papier.webp` (cremefarbenes, leicht fleckiges Kochbuchpapier, **nahtlos kachelbar** 1024², prüfen mit `python3 scripts/seamless.py`, falls passend), `buch/vorsatz.webp` (Vorsatzpapier mit Muster aus Plätzchen, Zuckerstangen und Tannenzweigen in Rot/Grün/Weiß)
  2. **Rezeptfotos** für alle 27 IDs aus `docs/ARCHITEKTUR.md` (Tabelle Rezeptliste): `rezepte/<id>.webp` 1024×768 (≤ 120 KB) + `rezepte/<id>-klein.webp` 400×300 (≤ 30 KB). Das Gebäck muss **erkennbar richtig** sein (Vanillekipferl = Halbmonde mit Puderzucker, Zimtsterne = Sterne mit weißer Eiweißglasur, Spitzbuben = Doppelkeks mit Marmeladen-Loch, Schwarz-Weiß-Gebäck = Schachbrett/Schnecke usw.). Vegane Rezepte sehen nicht anders aus, als sie sind.
  (Figuren wie Elf und Nikolaus sowie die Klicker-Grafiken erzeugen andere Rollen: Elf → schneekugel-fx, Nikolaus/Klicker → schneekugel-world.)
- **Modell:** bewährt `google/gemini-3-pro-image-preview` (für Figuren auch `openai/gpt-5-image` testen, wenn die Transparenz schlecht ist). Für Einheitlichkeit nach dem ersten guten Rezeptfoto dieses als `reference_image_path` nehmen.
- **Prüfung je Bild** mit `analyze_image`: Ist das Gebäck richtig erkennbar? Ist Schrift oder eine Marke zu sehen? Gibt es Anatomie-Fehler? Bei Fehlern höchstens **2 Versuche**, dann das bessere nehmen und im Bericht melden (R-Regel-vorab).
- Umwandeln mit `ffmpeg` oder `cwebp` (falls vorhanden) bzw. Python PIL. Rohbilder nach `<worktree>/_work/assets/r3-bilder/` verschieben (aus `generated/` sofort). **Jedes Bild registrieren** mit `scripts/ailog.sh asset runde-3-webapp …` (Prompt wörtlich, Modell, sha256).

## Besitz
`public/bilder/**`, `ai-log/assets.jsonl` (nur über das Skript), `01-world.md`. Sonst nichts.

## Lieferung
Branch und Hashes nach jedem Paket. Kontaktbogen `_work/qa/r3-bilder/kontakt.webp` (alle Bilder als Raster mit Dateinamen; das ist der Beleg, kein GPU-Bild nötig). Tabelle: Datei, Größe in KB, Prüfurteil von analyze_image (wörtlich, kurz), Versuche. Gesamtgröße `public/bilder` (Ziel < 6 MB).
Bei Zeitnot: Paket 1 und so viele Rezeptfotos wie möglich (Reihenfolge der Tabelle) committen, Rest als Liste melden; der Lead vergibt ihn als Folgeauftrag an dich.

## Pflicht (alle R3-Aufträge)
- Zuerst Skills `bereich-schneekugel` und `shipit-testlauf` laden. Lesen: `runde-3-webapp/docs/ARCHITEKTUR.md` (Vertrag), `docs/ZIEL.md` (IDs), `src/core/*.ts`.
- Arbeitsort: Worktree `/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/_wt/r3-realismus-bilder` (existiert, Branch angelegt, `node_modules`-Symlink liegt), dort `cd runde-3-webapp`. `git config core.hooksPath .githooks`. **Nicht mergen, nicht pushen.**
- Nur Dateien aus „Besitz“ ändern. `src/core/**`, `src/main.ts`, `index.html`, `package.json` gehören dem Lead: Bedarf melden. Neue npm-Pakete: nicht installieren, im Bericht anfragen.
- Modul-Einstieg: `src/<modul>/index.ts` mit `export function init(): void`. Der Lead hängt es in `main.ts` ein. Zum Ausprobieren darfst du in deinem Worktree `main.ts` lokal ändern, aber **nicht committen**.
- ≤ 20 min Umsetzung. **Nach jedem Schritt committen, Belege danach. Bei Zeitnot Teilstand committen und melden.**
- Commits im Hook-Format (`feat(r3): …`, Leerzeile, Warum, `Abnahme: …`, `Log: runde-3-webapp/ai-log/<log>#NNN`, `Agent: <Name> / <Rolle>`, `Modell: <exakt>`). Log über `scripts/ailog.sh entry runde-3-webapp <log> …` aus der Repo-Wurzel des Worktrees. Assets über `scripts/ailog.sh asset runde-3-webapp …` (sha256).
- Prüfen: `npm run build` grün. Eigene Suite `tests/<modul>.mjs` (Exit 0, eine JSON-Zeile), unter `bash tests/tools/mit-sperre.sh node tests/<modul>.mjs` mit `SHIPIT_PORT=182xx` (eigener Port ≥ 18200, nie 18104). Vorher `npm run build`, die Suite testet `dist/` über `preview()` aus `tests/tools/browser.mjs`.
- Sichtbares nur mit **GPU**-Bild belegen (`launch({ gpu: true })`): Handy 390×844 (hasTouch) und Desktop 1440×900. Bilder nach `../_work/qa/r3-realismus-bilder/` (Pfad relativ zum Worktree-Repo, also `<worktree>/_work/qa/…`).
- Bericht: Branch und Hashes, je Abnahme-ID ✅/❌ mit Beleg, GPU-Bildpfade, offene Punkte, Änderungsbedarf am Vertrag.
