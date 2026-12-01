# Die Schneekugel – Medienpaket v1

Aufnahme aus dem Spiel (ohne Debug- und HUD-Einblendungen), Qualität **Hoch**.

```sh
npm run build
MEDIA_GPU=vulkan node tests/tools/media-capture.mjs
node tests/tools/media-verify.mjs
```

`MEDIA_GPU=vulkan` nutzt die lokal vorhandene Vulkan-GPU für die Einzelbildsequenz. Das Finale wird auf diesem Backend wegen eines sichtbaren Renderfehlers in einer separaten SwiftShader-Aufnahme (720p, 10 native Bilder/s; auf 1080p und 30 fps gebracht) ersetzt. Ohne die Variable läuft auch der Trailer über SwiftShader; falls nötig sind `MEDIA_WIDTH=1280 MEDIA_FPS=24` möglich. Standbilder bleiben bei 1920×1080. `--stills` und `--trailer` führen die Schritte getrennt aus. `SHIPIT_SCREENSHOTS` legt das Arbeitsverzeichnis für Rohframes, Protokolle und Prüfung fest (Standard: `_work/media/`), `MEDIA_OUT` kann die Ausgabe aus `media/` umlenken. Port: `PROBE_PORT`, standardmäßig `18286`.

| Zeit | Szene |
|---|---|
| 00:00 | Schreibtisch und Titel |
| 00:08 | Schütteln |
| 00:14 | Einflug durch die Kugel |
| 00:18 | Dorfgang und Dorfplatz |
| 00:26 | Haustür und Wohnstube |
| 00:36 | Schlittenflug |
| 00:49 | Finale und Abspann |

Musik: die vier bereits registrierten Lyria-Spieltracks `desk`, `village`, `sleigh` und `finale` (siehe `CREDITS.md`).

Die Schreibtisch-PNG enthält den Weihnachtsgruß und das Wettbewerbssiegel, aber nicht die Startmenü-Steuerung. Die Trailer-Rohframes lesen absichtlich nur den WebGL-Canvas; der Trailer behält seinen separaten FFmpeg-Titel und Abspann. Die kommittierten Medien bleiben die v1-Vorschau.
