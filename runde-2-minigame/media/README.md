# Nikolausabend – Medien für die Abgabe

Spielstand der Aufnahme: `467e867`. Werkzeugvorlage: Runde 1, Git-Commit `bdcfbaa016ad575e2cdeceda0369dcb2207cddbe` (`media-capture.mjs`, `media-verify.mjs`).

Aus `runde-2-minigame/`, mit vorhandenen Projektabhängigkeiten, Chromium, NVIDIA/Vulkan und `/usr/bin/ffmpeg` sowie `/usr/bin/ffprobe`:

```sh
npm run build
S=/absoluter/Workspace-Pfad/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh
timeout 1100 bash "$S" node tests/tools/media-capture.mjs --nur-screenshots
timeout 1100 bash "$S" node tests/tools/media-capture.mjs --trailer
node tests/tools/media-verify.mjs
```

Ohne Schalter entstehen beide Medienarten. `MEDIA_OUT` ändert das Ausgabeverzeichnis für Aufnahme und Prüfung, `SHIPIT_PORT` den lokalen Preview-Port (Standard 18273). `media-verify.mjs --nur-screenshots` prüft die PNGs separat. Desktop: 1920×1080, `q=high`; Handy: 390×844 CSS-Pixel, DPR 3 (PNG 1170×2532), `q=low`. Je Format: Titel, Stube nach dem Schlittenflug, fünf laufende Spiele und Finale mit Grußkarte.

## Trailer (40 s, ca.)

| Zeit | Einstellung |
|---|---|
| 0–4 s | Titelkarte „Nikolausabend“ |
| 4–12 s | Stube mit Kerzen, Schnee und Nikolaus-Schlitten im Fenster |
| 12–16 s | Christbaumkugel anstupsen und Katze wecken |
| 16–21,5 s | Päckchen-Zoom und Memory |
| 21,5–28 s | Lichter-Simon |
| 28–34 s | Schiebepuzzle mit Lösungsanimation |
| 34–40 s | Rückfahrt in die Stube, Aufleuchten und Nikolaus-Gruß |

Playwright nimmt den GPU-Ablauf in Echtzeit mit festen Eingabezeiten auf. Der Zufallszahlengenerator ist für das reproduzierbare Spielbrett gesetzt; einzelne Animationsframes können je nach Renderlast abweichen. Die Videotonspur ist die bereits im Spiel verwendete Celesta-Fassung von „Stille Nacht“ (Franz Xaver Gruber, 1818), mit dem originalen Synthesizer im Chromium-`OfflineAudioContext` gerendert. FFmpeg schneidet die Aufnahme zu, blendet die Musik je eine Sekunde ein und aus und normalisiert die Lautheit auf ungefähr −16 LUFS. Keine externe Aufnahme und keine Downloads.
