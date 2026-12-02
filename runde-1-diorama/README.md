# ❄ Die Schneekugel

Unser Beitrag zu **Runde 1 („Diorama“, Thema Weihnachten)** von *Ship It Adventure*.
In einer Almhütte steht auf dem Schreibtisch im Kerzenlicht eine Schneekugel. Man schüttelt sie und fliegt dann ohne Ladebildschirm
durch das Glas in das Dorf darin. Dort spielt man den Nikolaus: Geschenke verteilen, mit den Leuten reden,
Schlitten fliegen und am Ende das Fest erleben.

**Spielen:** https://hydrahive.github.io/ShipIt-Advent/runde-1/
(Chrome, Edge oder Firefox am Desktop, Ton an. Die Musik startet erst nach dem ersten Klick. Auf Handy und Tablet mit Touch-Steuerung.)

Das ganze Spiel haben KI-Agenten gebaut. Wie das ablief, steht in [`AI_PROCESS.md`](AI_PROCESS.md).
Die Logs je Rolle liegen in [`ai-log/`](ai-log/).

## Ablauf
1. **Almhütte:** Vom Schreibtisch aus mit der Maus umschauen. Anklicken lässt sich: Kamin (an/aus), Kerze (auspusten/anzünden),
   Lampe, Fenster (hinauslehnen), **Kakaotasse** (Marshmallow anstupsen), **Wunschzettel** (Schriftrolle mit Weihnachtsgruß)
   und die **Schneekugel** (schütteln, erneut klicken zum Hineinfliegen).
2. **Einflug:** etwa 4,5 s durch das Glas, mit Linse und Lichtblitz, ohne Ladebildschirm.
3. **Dorf:** Der Elf-Vorarbeiter gibt die Quest „5 Geschenke verteilen“. Dazu Nebenquests:
   - Karottennase für den Schneemann
   - Zimt für die Bäckerin
   - 12 versteckte Sterne
4. **Häuser:** Bäckerei, Wohnstube, Werkstatt und Kapelle sind begehbar, jedes mit einer Aktion.
5. **Schlitten:** im Stall mit **E** einsteigen. Vier Rentiere ziehen. Mit der Maus lenken und Höhe halten,
   tief und langsam anfliegen zum Landen.
6. **Finale:** Der Baum leuchtet, Feuerwerk, Nordlicht und Chor.

## Steuerung
| Taste | Aktion |
|---|---|
| W A S D | Laufen |
| Shift | Rennen |
| Leertaste | Springen, im Schlitten steigen |
| Strg / C | Im Schlitten sinken |
| Maus | Umschauen, im Schlitten lenken und steigen/sinken |
| W / S | Im Schlitten abheben und Tempo regeln |
| E | Interagieren (Tür, Reden, Schlitten …) |
| F | Schneeball werfen |
| Q | Schütteln von innen |
| V | Ego- oder Verfolgerperspektive |
| M | Musik an/aus |
| Esc / P | Pause (mit Tastenbelegung und „Zurück zum Schreibtisch“) |

Die Qualität (Niedrig, Mittel, Hoch) lässt sich am Startbildschirm und im Pausemenü umstellen.

## Technik
- **Three.js 0.187**, **TypeScript 5.9**, **Vite 8**. Statischer Build mit relativen Pfaden (`base: './'`).
- **Realismus:**
  - Glas: `MeshPhysicalMaterial` mit Transmission und eigenem HDR-Umgebungslicht (PMREM)
  - Materialien: PBR mit generierten, kachelbaren Texturen (Albedo, Normal, Roughness)
  - Licht: Mondschatten, die dem Spieler folgen; Kerzen- und Bodenlicht-Kaustik
  - Post-Processing: MSAA, Bloom, Finish-Pass mit Korn, Split-Toning und leichter chromatischer Aberration
- **Figuren:** Bild→3D-Modelle (GLB). Bewegt werden sie ohne Skelett über Zonen-Deformation im Vertex-Shader:
  - Gang mit Gelenkbeugung
  - Armschwung
  - Rentier-Trab
  - Kopf-Look-At
- **Audio:** Web Audio. Musik als eigene Arrangements gemeinfreier Melodien (Lyria), je Ort ein Stück.
  Lowpass-Übergang beim Einflug, Geräusche im Raum.
- **Feature-Flags** in `src/config/features.ts`, per URL überschreibbar (`?ff=finale:0`).

## Bauen und testen
```bash
npm ci
npm run dev        # Entwicklung
npm run build      # tsc --noEmit && vite build → dist/
npm run preview    # gebauten Stand ansehen
```
Browser-Tests (Playwright, SwiftShader) bringen je einen eigenen Server mit und brechen ab, wenn ihr Port belegt ist:
```bash
node tests/e2e.mjs           # kompletter Ablauf Start → Quest
node tests/gameplay-m2.mjs   # Schneebälle, Teich, Innenräume, Sterne
node tests/npc.mjs           # Dialoge und Nebenquests
node tests/fx.mjs            # Effekte und Draw Calls je Station und Qualität
node tests/audio-ingame.mjs  # Audio erst nach Klick, Lowpass, Musikdateien
node tests/sleigh.mjs        # Schlitten: Maussteuerung, Landen, Aussteigen
node tests/tools/r9-shots.mjs  # feste Kameras für die Realismus-Bewertung
```

## Deploy
Jeder Push auf `main` baut über `.github/workflows/pages.yml` und veröffentlicht unter `/ShipIt-Advent/runde-1/`.

## Credits
Alle Assets mit Herkunft, Modell, Prompt und Prüfsumme stehen in [`ai-log/assets.jsonl`](ai-log/assets.jsonl).
Daraus erzeugt `scripts/credits.py` die Datei [`CREDITS.md`](CREDITS.md).
Die Melodien sind gemeinfrei (zum Beispiel „Es ist ein Ros entsprungen“, Praetorius 1609). Es werden keine Marken verwendet.

## Weitere Unterlagen
- [`docs/AUFTRAG.md`](docs/AUFTRAG.md): der Auftrag im Wortlaut
- [`docs/ZIEL.md`](docs/ZIEL.md): Abnahme-Punkte
- [`docs/STATUS.md`](docs/STATUS.md): aktueller Stand
- [`docs/STIL.md`](docs/STIL.md): Stilvorgaben (Fotorealismus)
- [`docs/ARCHITEKTUR.md`](docs/ARCHITEKTUR.md): Aufbau des Codes
- [`docs/recherche/`](docs/recherche/): Recherche-Dossiers A (Kugel und Physik) und B (Figuren und Verhalten)
