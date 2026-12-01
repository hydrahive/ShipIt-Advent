# Zieldokument „Die Schneekugel“

Quelle: `docs/AUFTRAG.md` (Originalauftrag, wörtlich). Dieses Dokument macht daraus prüfbare Abnahme-Punkte.
Jeder Spezialisten-Auftrag nennt die IDs, die er erfüllen muss. Ein Punkt gilt erst als erledigt, wenn ein Beleg
vorliegt (Datei:Zeile, Befehl + Ausgabe, Screenshot-Pfad).

## Termine (CET)
| Meilenstein | Termin |
|---|---|
| M0 Setup + Logs | Di 01.12., vormittags |
| M1 Graybox-Durchstich (alle Szenen verbunden, Platzhalter) | Di 01.12., abends |
| M2 MVP spielbar (alle MUST) + Deploy-Preview | **Mi 02.12., 14:00** |
| Feature-Freeze (SHOULD/COULD, was nicht stabil ist → aus) | **Mi 02.12., 20:00** |
| Abgabe (Link + KI-Nachweis im Discord) | **Mi 02.12., 23:59** |

## Verbindliche Leitplanken
- Repo: `shipitadvent/`, Ordner `runde-1-diorama/` (Monorepo für alle 4 Runden, seit 01.12. 01:08; vorher eigenes Repo `schneekugel/`). Three.js 0.187.x + TypeScript + Vite, statischer Build in `dist/`, `base: './'`.
- Keine Fremdaufnahmen, keine Marken/geschützten Figuren. Jede Quelle → `CREDITS.md`.
- Jeder Agent führt `ai-log/<rolle>.md` nach den Regeln in `ai-log/README.md` und `../docs/workflows/`.
- Git nach `../docs/workflows/02-git.md` (Branches `r1/<rolle>/<thema>`, Commit-Trailer `Agent:`/`Modell:`).
- Arbeitsdateien, Logs, Probeläufe nur in `_work/<thema>/` oder `/tmp`.

## Abnahme-Punkte

### Technik / Setup
- **T1** Vite+TS+Three-Projekt baut ohne Fehler (`npm run build`), `tsc --noEmit` sauber.
- **T2** Build `dist/` < 40 MB, läuft relativ aus Unterordner (GitHub Pages / itch.io).
- **T3** Headless-Test (Playwright) lädt die Seite in < 10 s ohne Konsolenfehler.
- **T4** Qualitätsregler Niedrig/Mittel/Hoch wirkt (Pixelratio, Schatten, Partikelzahl, Post-FX).
- **T5** < 300 Draw Calls in jeder Szene (gemessen über `renderer.info`), Instancing für Schnee/Bäume/Zäune.

### Szene 1 – Schreibtisch (MUST)
- **S1** Schreibtisch mit Kerze (Flackerlicht), Lampe, Plätzchen, Tannenzweig, Wunschzettel, Kakao mit Dampf, Fenster mit Schnee.
- **S2** Schneekugel mit Glas (MeshPhysicalMaterial transmission/ior), Holzsockel mit Titel, Miniatur-Dorf innen, Schnee innen.
- **S3** Kamera-Orbit + Maus-Parallax; UI: Start, Schütteln, Musik an/aus, Qualität.
- **S4** Schütteln: Spring-Damping-Wackeln, Schnee wirbelt auf und setzt sich, Klirr- + Glöckchen-Sound.

### Übergang (MUST)
- **U1** Einflug 3–4 s durch das Glas mit Licht-/Refraktionsblitz, nahtloser Maßstabswechsel ohne Ladebildschirm.
- **U2** Landung über Dorfplatz, Kamera hinter Nikolaus, Steuerung frei; Musik wird per Lowpass dumpf, Dorf-Ambiente blendet ein.

### Welt + Spieler (MUST)
- **W1** Rundes Dorf unter Kuppel mit sanfter Grenze: Dorfplatz mit Baum, ≥4 Häuser, Stall mit Schlitten, Tannen (instanziert), Schneefall, blaue Stunde.
- **W2** Nikolaus: WASD/Shift/Space, Maus-Blick (Pointer Lock), V = 3rd/1st Person, Kollision mit Häusern/Bäumen, Idle/Lauf-Animation.
- **W3** ≥2 begehbare Häuser (Tür mit E), echter Innenraum mit mind. 1 Interaktion je Raum.
- **W4** Schlittenflug: E am Stall, 4 animierte Rentiere, W/S Tempo, Maus lenken, Space/Strg steigen/sinken, Kuppel-Umlenkung, Landen + Aussteigen mit E.
- **W5** ≥3 NPCs mit Sprechblasen-Dialog (Deutsch, 2–4 Zeilen, familientauglich).
- **W6** Quest „5 Geschenke verteilen“ (Elf-Vorarbeiter), Ziele markiert, HUD-Zähler, Abschluss erkennbar.
- **W7** HUD: Geschenk-/Sterne-Zähler, Interaktions-Hinweis, Quest-Liste; Esc-Pausemenü mit Tastenbelegung + „Zurück zum Schreibtisch“.

### Audio (MUST)
- **A1** Musik startet erst nach Klick, M/Button schaltet stumm; nur gemeinfreie Melodien, selbst arrangiert/generiert, Herkunft geloggt.
- **A2** SFX: Glöckchen, Glas, Schritte, Tür, Schlittenglocken, Wind; Lowpass-Übergang.

### REALISMUS (Kurswechsel N7, 01.12. ~02:08 – Priorität direkt nach MUST, siehe docs/STIL.md)
- **R1** Schneekugel physisch korrekt: Glas sitzt im Sockel-Kragen, untere Kugel durch Fundament (Schnee/Fels/Erde) lückenlos bis zur Glaswand gefüllt, nichts schwebt, Flüssigkeitsfüllung.
- **R2** Glas fotorealistisch: Brechung, Fresnel-Reflexion der Umgebung (HDRI), Glanzlichter von Kerze/Lampe/Fenster, Sockel mit Holzmaserung und Plakette.
- **R3** PBR-Materialien mit generierten Texturen (Albedo/Normal/Roughness) für Holz, Schnee, Fassaden, Dächer, Stein, Stoffe – keine glatten Einfarbflächen.
- **R4** Realistische Figuren (Nikolaus, Rentiere, Bewohner) als 3D-Modelle aus Bild→3D, im Spiel bewegt.
- **R5** Licht realistisch: Schatten, Tonemapping, Umgebungslicht aus HDRI, AO, Nebel/Atmosphäre.
- **R6** Flocken mit Sinkphysik in Flüssigkeit (Taumeln, Strömung nach Schütteln, Absetzen).
- **R7** Audio realistisch: Musik als echte Arrangements gemeinfreier Melodien (Generator), realistische Geräusche.
- **R8** Recherche-Dossier (Physik, Design, Verhalten) mit Quellen; umgesetzte Empfehlungen markiert.
- **R9** Realismus-Bewertung per Bildanalyse ≥ 7/10 für Schreibtisch, Kugel nah, Dorf, Nikolaus; Budget T2/T5 weiter eingehalten.

### SHOULD (bis Feature-Freeze, sonst deaktivieren)
- **H1** Weitere Häuser (Ziel 4) und NPCs (Ziel 5+ inkl. Schneemann, Chor, Rentiere streicheln, Bäckerin, Kinder).
- **H2** Schneebälle (F) mit Bogen, Spritzer, NPC-Reaktion.
- **H3** Zugefrorener Teich mit Rutschen.
- **H4** Finale: Baum leuchtet, Feuerwerk, Nordlicht, Chor.
- **H5** Kuppel-Blick nach außen (verschwommener Riesen-Schreibtisch).
- **H6** Sound-Feinschliff, Bloom/Vignette, Fußspuren, Q-Beben.

### COULD
- **C1** Rodeln
- **C2** Flug-Parcours
- **C3** Mobile-Touch
- **C4** Outro zurück zum Schreibtisch
- **C5** 12 Sterne sammeln

### Lieferung
- **L1** README.md (Steuerung, Build, Deploy, Credits-Verweis), CREDITS.md vollständig mit Lizenzen.
- **L2** Öffentlicher Deploy-Link (GitHub Pages oder itch.io) funktioniert.
- **L3** `media/`: 3 Screenshots (1920×1080) + Trailer MP4 1080p, 60–90 s, Reihenfolge laut Auftrag.
- **L4** `ai-log/*.md` je Rolle vollständig; `AI_PROCESS.md` (2–3 Absätze); Discord-Post-Text in `media/POST.md`.
- **L5** End-to-End-Durchlauf Start → Schütteln → Einflug → Haus → NPC → Schlitten → Quest ohne Bug (Playwright-Skript + Protokoll).

### Auftraggeber-Wünsche N10–N12 (01.12. mittags, vor dem Freeze)
Vorlage: 4 Inspirationsbilder in `_work/inspiration/insp-1…4.png`. Bei allen: Boden auf 20–35 % der Kugelhöhe, viel Luft darüber,
hügelige Landschaft mit Terrassen, 8–10 kleine beleuchtete Häuser, Wege, Brücke über einen Bach, Tannen, Figuren, Pferdeschlitten,
großer Mond, warmes Fensterlicht gegen kühles Blau.
- **G1** Horizont tiefer: Der Dorfboden liegt bei ≤ 35 % der Kugelhöhe (heute 62 %). Belegt durch Rechnung aus `layout.ts` und Screenshot frontal.
- **G2** Welt viel größer: Begehbare Fläche ≥ 3× heute (heute ≈ 10 600 m²), ≥ 12 Häuser, Hügel und Terrassen, Bach mit Brücke, Wald, Wege. Kollision und Grenzen passen.
- **G3** Belebt: ≥ 15 sichtbar laufende oder arbeitende Figuren bzw. Tiere im Dorf (Bewohner, Kinder, Rehe, Pferdeschlitten), Rauch aus allen Schornsteinen, warme Fenster.
- **G4** Leben schon am Schreibtisch: In der Schreibtisch-Ansicht sieht man durch das Glas Figuren laufen (animiert), ohne T5 zu reißen (< 300 Draw Calls, Ziel ≤ 220 auf Mittel).
- **G5** Ambiente: Gesamteindruck „wie eine richtig coole Open-Source-Map“. Belegt per Paarvergleich vorher/nachher (Skill `realismus-bewertung`) mit gpt-4o-Begründung.
- **G6** Ship-It-Logo eingebunden (Startbildschirm und/oder Sockel-Plakette); Quelle: Wettbewerbs-Infografik (`docs/wettbewerb-aufgabe1.png`).
- **G7** Weihnachtskarten-Schriftzug in der Schreibtisch-Ansicht: oben „Wir wünschen eine frohe Weihnachtszeit“, unten „Till und Hydra“, goldglänzende Schreibschrift (freie Schrift, OFL), lesbar in allen drei Qualitätsstufen.
- Leitplanken bleiben: T2 (≥ 60 FPS Mittel auf der GPU, `fps-gpu.mjs`), T5, 0 Konsolenfehler (auch auf der GPU), alle 6 Suiten grün, Build < 40 MB.

### R2-LOOK „interaktiver Film“ (Auftraggeber N15, 01.12. ~15:30; Wortlaut `docs/AUFTRAG-R2-LOOK.md`)
Ersetzt die Stilvorgabe „Modellbau-Optik“. Priorität = Reihenfolge. Was am **Mi 02.12. 20:00** nicht abnahmefähig ist, bleibt hinter einem Feature-Flag aus, der heutige Stand bleibt dann sichtbar.
- **K0** Recherche-Dossiers C (Filmlook), D (Innenraum/Feuer), E (Schnee/Dorf), F (Physik) mit Quellen, Referenzbildern, Technik für three 0.187, Kosten (ms, Draw Calls, MB), Empfehlung. Lead-Entscheidung schriftlich je Dossier.
- **K1** Almhütte statt Arbeitszimmer:
  - Blockbohlen, Balkendecke, Dielen, Steinkamin mit Feuer, Sessel mit Wolldecke, Teppich, Bäumchen, Lichterkette, Girlande, Strümpfe, Bücher, Schreibtisch mit Kugel, Kerze, Kakao
  - Flag `cabin`
- **K2** Sitzende Kamera: frei umschauen (Maus ziehen/Touch, 360° horizontal, begrenzt vertikal, gedämpft, Atmen)
- **K3** Blick-und-Klick-Interaktion mit Hinweis: Kamin an/aus (Licht und Schatten des ganzen Raums weich), Fenster (hinlehnen), Kerze, Lampe, Kugel schütteln, Kugel bzw. Start löst den Einflug aus
- **K4** Fenster mit echter 3D-Außenszene mit Parallaxe (Hang, Tannen, Schnee, Mond) und Eisblumen
- **K5** Licht physikalisch begründet, jede Helligkeit hat eine sichtbare Quelle. Echte Schatten oder Lightmaps statt der fest eingebrannten Tischschatten und Kaustik.
- **K6** Übergang ohne Schnitt: Schärfeverlagerung, dumpfer Raumton, Brechung am Glas. Aus dem Dorf ist die Hütte unscharf sichtbar, mit Feuerschein.
- **K7** Dorf:
  - Höhenprofil, Hohlwege, Wehen
  - Häuser mit Dachüberstand, Laibungen, Schneelast, Eiszapfen, ohne gekachelte Optik
  - Dichte: Zäune, Brunnen, Marktstand, Bänke, Waldrand
  - Licht: Fenster und Laternen beleuchten Schnee, Bodennebel, Lichtkegel
- **K8** Figuren: matte Stoffe und Haut, korrekte Proportionen (Kinder), Bodenschatten, Fußspuren, Atemwolken
- **K9** Open World bis zur Glaswand. Physik: Geländekollision, Schneeballabdruck, Schnee fällt von angestoßenen Ästen, Schlitten mit Trägheit.
- **K10** Gemeinsames Grading (warm innen, kalt außen), Tiefenschärfe, Korn, Bloom, AO. Niedrig, Mittel und Hoch schalten sauber.
- **K11** Abnahme je Phase: 3 feste Kamerapunkte vorher/nachher. Die unabhängige Kritik-Agentin `schneekugel-kritik` bewertet jedes Bild 1–10 in den Kategorien Stileinheit, Lichtglaubwürdigkeit, Materialien, Bildtiefe und „Filmstandbild?“. Unter 8 → Mängelliste → nachbessern, höchstens 3 Runden.
- **K12** Technik: alle Suiten grün, 0 Konsolenfehler (auch GPU), 60 FPS Mittel (`fps-gpu.mjs`), < 300 Draw Calls, < 40 MB, Budgets in STATUS. Assets nur selbst erzeugt oder CC0.
- **K13** Neuer Trailer 20–30 s (Kamin schalten, Fensterblick, Einflug, Dorf bei Nacht) und 3 saubere Screenshots ohne Overlays.
