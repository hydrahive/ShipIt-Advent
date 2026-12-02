# Die Schneekugel – Medienpaket R2-LOOK

Die Tools rendern 20–30 Sekunden und drei saubere PNGs bei 1920×1080. Das Wettbewerbsset wurde vom fertigen Spielstand `f42ec96` mit Standardflags in NVIDIA/ANGLE-Vulkan aufgenommen.

```sh
npm run build
S=/absoluter/Workspace-Pfad/shipitgithub/runde-1-diorama/tests/tools/mit-sperre.sh
# S muss auf das Sperrskript im Hauptrepo zeigen (absoluter Pfad).
MEDIA_GPU=vulkan timeout 1500 bash "$S" node tests/tools/media-capture.mjs \
  --dauer 25
node tests/tools/media-verify.mjs
```

Für einen Worktree `S` direkt auf `<Workspace>/shipitgithub/runde-1-diorama/tests/tools/mit-sperre.sh` setzen. `--nur-screenshots` nutzt keine Videokodierung und darf unter `SHIPIT_LOCK_SHARED=1` laufen. `--trailer` rendert nur das Video. `MEDIA_OUT` ändert die Ausgabe (`media/` ist Standard), `SHIPIT_SCREENSHOTS` das Arbeitsverzeichnis für Rohframes und Logs (`_work/media/`), `PROBE_PORT` den Testport. Die Ausgabe heißt `trailer.mp4` und `screenshot-1-schreibtisch.png` (Almhütten-Totale), `screenshot-2-dorf.png` (Dorfplatz) und `screenshot-3-finale.png` (Finale). Unbekannte Feature-Flags werden ignoriert. Ohne Vulkan läuft das Video über SwiftShader; falls nötig sind `MEDIA_WIDTH=1280 MEDIA_FPS=24` möglich. Standbilder bleiben bei 1920×1080.

| Zeit (25 s, mit Linse) | Einstellung |
|---|---|
| 0–3 s | Hütten-Totale, langsamer Schwenk |
| 3–6 s | Kaminfeuer |
| 6–8 s | Fensterblick mit Schnee |
| 8–10 s | Kugel schütteln |
| 10–14,5 s | Einflug durchs Glas |
| 14,5–18 s | Dorfplatz bei Nacht |
| 18–21 s | Schlittenflug |
| 21–25 s | Finale mit Wettbewerbssiegel |

Der Bildtakt ist an `manualClock` gebunden. Ohne Linse dauert der Einflug 3,5 s; die übrigen Shots passen sich der Gesamtdauer an. Die vorhandenen Musikstücke `desk`, `village`, `sleigh`, `finale` (siehe `CREDITS.md`) werden an den Schnitten weich überblendet.

Spielbar mit Maus und Tastatur oder Touch-Stick und Bildschirmtasten. In der Hütte lassen sich Kamin, Fenster, Lampe, Kerze und Wunschzettel erkunden. Der Trailer zeigt den nahtlosen Einflug durchs Glas.
