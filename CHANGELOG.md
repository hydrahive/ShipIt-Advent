# Changelog

Meilensteine und Releases aller Runden, neueste oben. Jeder Eintrag hat einen Git-Tag.

## Runde 3 – Die Weihnachtsbäckerei

### [r3-abgabe] – 2026-12-14 · Abgabe Runde 3 (vom Auftraggeber gemeldet)
Abgegeben am 14.12. um 11:47 CET („abgegeben“, N70), Discord-Post im Format wie Runde 1 und 2 ([POST.md](runde-3-webapp/media/POST.md)). Web App: https://hydrahive.github.io/ShipIt-Advent/runde-3/ · Release: https://github.com/hydrahive/ShipIt-Advent/releases/tag/r3-abgabe · Rückblick: [docs/RETRO-R3.md](docs/RETRO-R3.md).
- Seit `r3-live` nur Doku (Abgabe-Protokoll, Rückblick); App-Code unverändert seit `r3-m2`.

### [r3-live] – 2026-12-14 09:55 · Fertig, Gestaltung eingefroren (N68/N69)
Abgeschlossen auf Wunsch des Auftraggebers („nein das reicht so“, N69). Die OpenRouter-Guthaben sind leer (N68), deshalb gibt es keine weiteren Bildprüfungen oder Bilderzeugungen. App-Code unverändert seit `r3-m2`, danach nur Doku, Medien und ein stabilerer Test.
- Live: https://hydrahive.github.io/ShipIt-Advent/runde-3/ · Post-Text: [media/POST.md](runde-3-webapp/media/POST.md) · 7 Screenshots in [media/](runde-3-webapp/media/)
- Gesamtlauf **14/14 grün** (Lauf 27); Protokoll-Check grün (N1–N69)
- Gesamte Runde (`scripts/changelog-zahlen.sh r3-m0 r3-live runde-3-webapp`): 398 Commits auf dem Pfad, davon 39 Merges; ohne Merges 359 (173 feat, 75 fix, 31 test, 3 asset, 23 docs, 47 log, 3 perf, 2 build, 1 refactor, 1 chore). Alle 398 mit `Agent:`/`Modell:`, 8 Agenten, 39 nummerierte Briefings
- Bekannter Restmangel: Auf dem Handy wirkt das Buch noch wie vor die Hütte gelegt (auf dem Desktop steht es laut Bildprüfung auf dem Lesepult). Zwei Lösungsversuche verloren den Blindvergleich und liegen als Branches `r3/engine/pult` und `r3/world/feuer` (Feuer) vor.

### [r3-m2] – 2026-12-14 07:05 · MVP: alle MUST, Berghütte in 3D (`cd1cbce`)
Phase G nach Auftraggeber-Wunsch N64–N66: Berghütte, altes Buch, Rezepte aus aller Welt, Ablauf-Timer, Klassik.
- **118 Rezepte aus 35 Ländern** in fünf Sparten (Plätzchen, Kuchen & Stollen, Süßes, Festessen, Getränke), jeweils mit Herkunftsland, **118/118 KI-Fotos** im einheitlichen Serienstil (keine Menschen, jedes Bild einzeln geprüft)
- **Echte 3D-Berghütte** (Three.js): Kamin mit Feuer und Feuerschatten, Holzbackofen mit Gusseisentür, Weihnachtsbaum mit Zuckerstangen, Lametta und Holzschmuck, Holztisch mit Mehl und Backzeug, **Lesepult für das Kochbuch**; 60 FPS, ≤ 80 Draw Calls; Bildfassung als Rückfall bei schwachen Geräten
- **Altes Kochbuch**: vergilbtes Papier, Fasern, Eselsohren, Küchenflecken am Rand, Zettel-Reiter statt Tabs, Stempel-Knöpfe; blättern per Wischen oder Weiter-Knopf
- **Backen mit Ablauf**: „▶ Ablauf starten“ führt Schritt für Schritt und stellt die Uhren selbst (kleine Timer, der Reihe nach, mit Schrittanzeige)
- Lichterkette und Schnee mit Böen, Schnee nur draußen vor dem Fenster, „Schnee aus“-Schalter für alles; Elf in 2,5D animiert
- Gemafreie Klassik (KI-Arrangements gemeinfreier Werke, Streicher), sauberes Blättergeräusch (N65)
- Suchabsicht als Chips, freier Zucker (≤ 5 g-Plakette), Sulfite, Fruktose/HFI
- Abnahme jeder Gestaltungsänderung per **verblindetem A/B-Vergleich**; verloren und deshalb nicht übernommen: Feuer-Umbau (0/2, zwei Anläufe), flaches Auflagebrett, kleinere Eier
- Gesamtlauf **14/14 grün** (`tests/alle.sh`); seit r3-m1 (`scripts/changelog-zahlen.sh r3-m1 r3-m2 runde-3-webapp`): 271 Commits auf dem Pfad, davon 27 Merges; ohne Merges 244 (120 feat, 56 fix, 14 test, 1 asset, 15 docs, 37 log, 1 chore). 42 Briefings, 311 Assets mit sha256

### [r3-m1] – 2026-12-14 01:25 · Durchstich: alle Seiten echt (`bf381af`)
- Kochbuch mit 3D-Umblättern (Wischen, Knöpfe, Pfeiltasten), Einband, Lesebändchen, Inhaltsverzeichnis
- 27 Rezepte, 90 Zutaten; Allergene, vegan und Zucker werden aus den Zutaten **berechnet**; KI-Foto je Rezept
- Suche mit Tippfehler-Toleranz; Filter Diabetes (BE/KE je Stück), vegan/vegetarisch, 14 Allergene, Laktose/Fruktose/Sorbit/Histamin; Profil gespeichert
- Rezeptseiten Zutaten (Portionsregler, Tauschtipps), Zubereitung (Eieruhr-Knöpfe), Timer, Geschichte
- Backkorb → gemeinsame Einkaufsliste (nach Abteilung, abhaken, Vorrat, teilen, drucken) → Backplan mit Ofenbelegung
- Mehrere Eieruhren gleichzeitig (überstehen Neuladen), Klänge, Lyria-Musik nach gemeinfreier Melodie
- Easter Egg: Konami-Code (auch per Wischgesten) → Nikolaus „Ho, ho, ho!“ → Plätzchen-Klicker (eigene Hommage an Cookie Clicker)
- Offline-fähig (Service Worker), installierbar (Manifest, Icons), Vorschaubild für Discord
- Gesamtlauf 10/10 grün; 15 Aufträge an 6 Spezialisten ([Briefings](runde-3-webapp/ai-log/prompts/))

### [r3-m0] – 2026-12-14 · Start: Auftrag, Ziel, Architektur
Aufgabe „Web App · Kochen & Backen“ am 13.12. um 23:46 eingegangen (N62), Idee am 13.12. um 23:56 freigegeben und erweitert (N63): Kochbuch mit Umblättern, Rezeptsuche mit Filtern für Diabetes, vegan, Allergien und Unverträglichkeiten, Konami-Easter-Egg mit Nikolaus und Plätzchen-Klicker, Elfen-Look in Rot, Grün, Weiß und Schwarz.
- [ZIEL.md](runde-3-webapp/docs/ZIEL.md) mit den Abnahme-Punkten T, K, R, P, Z, E, G und A; [ARCHITEKTUR.md](runde-3-webapp/docs/ARCHITEKTUR.md) als Vertrag; Gerüst Vite und TypeScript; Pages-Workflow baut Runde 3 mit

## Runde 2 – Nikolausabend

Zahlen je Abschnitt: `scripts/changelog-zahlen.sh <von> <bis> runde-2-minigame` (Commits auf dem Pfad, Typ aus dem Betreff, Merges getrennt).

### [r2-abgabe] – 2026-12-07 · Abgabe Runde 2 (vom Auftraggeber gemeldet)
Abgegeben am 07.12. um 22:56 CET („ok aufgabe ist abgegeben“, N58), Discord-Post im Format wie Runde 1 ([POST.md](runde-2-minigame/media/POST.md)). Spiel: https://hydrahive.github.io/ShipIt-Advent/runde-2/ · Release: https://github.com/hydrahive/ShipIt-Advent/releases/tag/r2-abgabe · Rückblick: [docs/RETRO-R2.md](docs/RETRO-R2.md).
Seit r2-m0 (gesamte Runde, `scripts/changelog-zahlen.sh r2-m0 r2-abgabe runde-2-minigame`): 314 Commits auf dem Pfad, davon 44 Merges; ohne Merges 270 (52 feat, 42 fix, 31 test, 10 asset, 30 docs, 96 log, 4 perf, 3 chore, 1 refactor, 1 build). Im ganzen Repo 320 Commits seit `r2-m0`, alle mit `Agent:`/`Modell:`. 44 Briefings, 7 Agenten, 52 aktive Assets mit sha256, 20 Suiten im Gesamtlauf (`tests/alle.sh`, zuletzt 20/20 grün auf `2a13046`); Zahlen per `scripts/r2-zahlen.sh`.
- Seit `r2-live` nur Doku: Discord-Post einteilig (N56–N57), Link-Prüfung, Abgabe-Doku. Spielcode unverändert seit `2a13046` (Freeze).

### [r2-live] – 2026-12-07 19:33 · Veröffentlicht auf GitHub Pages (`c88afcf`)
**Spielen:** https://hydrahive.github.io/ShipIt-Advent/runde-2/ · Release: https://github.com/hydrahive/ShipIt-Advent/releases/tag/r2-live · Abgabe im Discord bis Mi 09.12., 23:59 (dann Tag `r2-abgabe`).
Seit r2-m2 (bis `c88afcf`): 199 Commits auf dem Pfad, davon 29 Merges; ohne Merges 170 (23 feat, 27 fix, 16 test, 7 asset, 24 docs, 67 log, 2 perf, 2 chore, 1 refactor, 1 build) – `scripts/changelog-zahlen.sh r2-m2 c88afcf runde-2-minigame`.
- **Polishing (Lead 014/015):** Handy-Look, Titelkarte „Nikolausabend“, Spieluhr, Lichterkette, Fensterhauch, Qualitätsstufen, Gerätematrix (T4/T6)
- **Fehler N46 (14:50):** Puzzlebilder fehlten (relative `url()` in CSS-Variable) – Fix `631b9bb`; Puzzle startet leicht lösbar
- **Realismus (R019, Lead 019):** Raum bewohnt – Sessel, Regal, Bilder, Kranz, Strümpfe, Kakao (`854bb6c`); fünf Anhänger „Für Till/Bibi/Hydra/alle“ + „Von: Nikolaus“, Ziegel, Dielen, Teppich (`463ec46`); Katze mit Fell, dichtere Tanne, Fensterwald mit Astschnee (`409bfea`); Paket B „Licht“ nicht übernommen
- **Soundtrack (N52):** sieben Lyria-3-Arrangements gemeinfreier Lieder, eins je Szene, 1,2 s Überblendung ([Hörprobe](runde-2-minigame/docs/HOERPROBE.md))
- **Stabilität:** Renderloop nach `load`, Picker mit aktuellen Matrizen; `tests/alle.sh` 20/20 grün
- **Abgabematerial:** 16 GPU-Screenshots, Trailer 40 s mit Soundtrack, Post-Text, `AI_PROCESS.md` mit Zahlen per Skript, `CREDITS.md`
- **Protokollpflicht (N50):** Buddy-Akte, `scripts/protokoll-check.sh` (Aufträge und Nachrichten dynamisch aus der Plattform)
- **Außendarstellung (N53–N55):** Haupt-README mit „Jetzt spielen“ und Rundenbeschreibung, Runde-2-README mit Demo-Link, Status live, Release, Repo-Topics
- **Offen:** Discord-Post, Firefox/Safari-Test, Hörprobe durch den Auftraggeber

### [r2-m2] – 2026-12-07 14:01 · MVP: alle MUST-Spiele (`ab5a7e7`)
Seit r2-m1: 68 Commits (17 feat, 7 fix, 14 test, 2 docs, 17 log), 10 Merges. Geplant war Dienstagabend.
- Memory, Lichter-Simon mit den Baumkerzen, Geschenke fangen
- „Stiefel füllen“ (war COULD, doch umgesetzt) und Finale nach dem letzten Stern
- Leben im Raum: Schlitten, Kerzen, Kugeln, Kamin, Katze, Stiefel
- Audio: Musik nach dem ersten Klick, Kaminknistern, Klänge

### [r2-m1] – 2026-12-07 12:40 · Durchstich (`99edbe2`)
Seit r2-m0: 43 Commits (12 feat, 8 fix, 1 test, 3 asset, 2 docs, 10 log, 2 perf), 5 Merges. Geplant war Montagabend.
- Stube, Baum, ein Päckchen mit Zoom-Übergang, Schiebepuzzle mit vier erzeugten Bildern
- Hochkant-Kamera: Baum und alle Päckchen im Bild
- Verworfen nach vorab festgelegter Regel: Baum-Versuch 2 (Median 6 < 7), Puzzlebild „Schlitten“ (Anatomie)
- QA M1 auf GPU, Fehler der Stufen hoch und mittel behoben, Testseite auf Port 18104

### [r2-m0] – 2026-12-07 11:47 · Setup (`eb88e12`)
Seit r1-abgabe (alle Pfade): 8 Commits (1 feat, 5 docs, 1 log, 1 chore), keine Merges.
- Konzept „Nikolausabend“, `ZIEL.md` final, `PLAN.md`, Gerüst
- Werkzeuge aus Runde 1 kopiert

## Runde 1 – Die Schneekugel

### [r1-abgabe] – 2026-12-02 · Abgabe Runde 1 (vom Auftraggeber freigegeben)
Seit r1-m1: 568 Commits (195 feat, 92 fix, 69 test, 13 asset), 82 Merges. Freigabe durch den Auftraggeber am 02.12. um 07:25 („schaut alles sehr gut aus, ich denke wir sind fertig“, N37).
- **M2 (Gameplay):** Häuser mit Aktionen, Karottennase, Zimt, 12 Sterne, Schneebälle, Schlitten mit Landen, Finale mit Feuerwerk und Nordlicht
- **R2-LOOK (N15, „spielbarer Weihnachtsfilm“):**
  - Almhütte mit Kamin und Fensterwelt
  - Linsen-Übergang durchs Glas
  - fotorealistisches Nachtdorf mit Laternen- und Figurenlicht
  - Filmlook mit Kinobalken beim Einflug
- **Kugel lebendig (N26):** Schütteln bis zur Kuppel, Dauerschnee, Mühlrad, Windmühle, Schiffchen
- **Nutzerrunde N27–N34:**
  - Gespann, Arme, Ausweichen
  - Nordlicht-NaN (schwarzes Rechteck)
  - Fensterwelt, ruhigere Maus
  - Touch-Steuerung für Handy und Tablet
  - Rückflug-Musik
- **Extras N33/N35:**
  - Ship-It-Papierschiff auf dem Bach
  - Marshmallows im Kakao
  - Wunschzettel als Schriftrolle mit Gruß „Der goldene Stern“
  - Tropfenflamme mit Docht
- **Fehler N33/N34/079:**
  - Fensterbäume beim Start (Dorfdunst auf gemeinsamen Materialien)
  - Spalten in den Blockwänden (dunkle Fugenhülle; der erste Versuch war schlechter und wurde zurückgenommen)
  - zweiter „Mond“ durch die Scheibenspiegelung
- **Medien:**
  - Trailer 25 s 1080p30 mit Musik, drei Standbilder 1920×1080 auf GPU
  - Build + Medien 23,45 MB
  - Abweichung von ZIEL L3 (60–90 s): Die Wettbewerbsinfografik nennt keine Länge, die kompakte Fassung wurde bevorzugt.
- **Qualität:**
  - alle Suiten grün (cabin, e2e, npc, gameplay-m2, sleigh, fx, audio-ingame, touch, start-texturen auf GPU)
  - Bildbelege auf echter GPU (Vulkan)
  - Diagnose: Kontextverlust beim Headless-Vulkan-Kaltstart ist eine Umgebungsursache
- **Bekannt offen:** Dorf-Figuren wirken teils bronzen; Papierboot im Dorf etwas groß; Kerze stilisiert.

### [r1-m1] – 2026-12-01 · Durchspielbarer Durchstich
- Architektur: ein Koordinatensystem, der Schreibtisch ist ein 400-facher Riese um die Kugel. Echter Einflug ohne Szenenwechsel.
- Engine (schneekugel-engine):
  - Startscreen, Einflug mit Glasblitz, Nikolaus in Third- und Ego-Perspektive
  - zwei begehbare Häuser, Schlittenflug mit Kuppelumlenkung
  - Geschenk-Quest 5/5, drei NPC-Dialoge, HUD, Pause
- Welt (schneekugel-world): Schreibtisch mit Kerze, Lampe, Plätzchen, Wunschzettel und Kakao, Glaskugel mit Sockel, Bastel-Dorf mit 6 Häusern, Nikolaus aus Filz
- Audio (schneekugel-audio): 9 Tracks aus gemeinfreien Melodien (Gruber 1818, Anschütz 1824, Pierpont 1857, Volksweise), 18 synthetische Effekte, Lowpass-Übergang
- Tests: `tests/e2e.mjs` (kompletter Durchlauf), `tests/audio-ingame.mjs` (Pegel im Spiel)
- GitHub Pages live: https://hydrahive.github.io/ShipIt-Advent/runde-1/

### [unreleased] – 2026-12-01 · Veröffentlicht auf GitHub
- Repo öffentlich unter https://github.com/hydrahive/ShipIt-Advent, Vorlagen nach `.github/`
- Abläufe 02 (Remote/Push-Regeln) und 07 (GitHub Pages als Deploy-Weg) ergänzt

### [r1-m0] – 2026-12-01 · Eingang, Werkzeuge, Repo, Abläufe
- Auftrag und Infografik wörtlich notiert (`runde-1-diorama/docs/AUFTRAG.md`)
- 36 Abnahme-Punkte mit IDs (`runde-1-diorama/docs/ZIEL.md`), Meilensteinplan
- Werkzeug-Bestandsaufnahme mit Belegen (`runde-1-diorama/docs/WERKZEUGE.md`)
- KI-Log-System: Logs pro Rolle, Asset-Register `assets.jsonl`, Helfer `scripts/ailog.sh`
- HydraHive-Testseite (Port 18104) als Vorschau-Kanal
- Monorepo `shipitadvent` eingerichtet. Das Vorgänger-Repo `schneekugel` wurde mit Historie per subtree übernommen.
- Arbeitsabläufe `docs/workflows/01–08`, Entstehungs-Chronik, Gesprächsprotokoll
- Git-Hooks (Commit-Format, Pflicht-Trailer, Größen-, Geheimnis- und Asset-Prüfung), Commit-Vorlage, Issue- und PR-Vorlagen
- Skripte: `credits.py`, `neue-runde.sh`, `setup-repo.sh`
