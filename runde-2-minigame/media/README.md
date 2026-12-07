# Nikolausabend – Medien für die Abgabe

Spielstand der Screenshots: `94e8751`; Trailer: `46f3200` (Soundtrack-Merge `baeed27`, Ton = ffmpeg-Mischung der Spiel-MP3s nach Briefing 047, siehe `ai-log/07-media.md#007`). Werkzeugvorlage: Runde 1, Git-Commit `bdcfbaa016ad575e2cdeceda0369dcb2207cddbe` (`media-capture.mjs`, `media-verify.mjs`).

Aus `runde-2-minigame/`, mit vorhandenen Projektabhängigkeiten, Chromium, NVIDIA/Vulkan und `/usr/bin/ffmpeg` sowie `/usr/bin/ffprobe`:

```sh
npm run build
S=/absoluter/Workspace-Pfad/shipitgithub/runde-1-diorama/tests/tools/mit-sperre.sh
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

Playwright nimmt den GPU-Ablauf in Echtzeit mit festen Eingabezeiten auf. Der Zufallszahlengenerator ist für das reproduzierbare Spielbrett gesetzt; einzelne Animationsframes können je nach Renderlast abweichen. Die Bild-Choreografie bleibt gegenüber Auftrag 044 unverändert.

Die Tonspur verwendet fünf der sieben [Lyria-Arrangements](../docs/HOERPROBE.md): `stube.mp3` → `memory.mp3` → `simon.mp3` (35 % Amplitudenfaktor) → `puzzle.mp3` → `finale.mp3`. `fangen.mp3` und `stiefel.mp3` bleiben ungenutzt, weil diese Spiele im Trailer nicht gezeigt werden. FFmpeg überblendet linear über je 1,2 s, zentriert auf 16, 21,5, 28 und 34 s. Je eine Sekunde Ein- und Ausblende und zweipassiges lineares Loudnorm auf ungefähr −16 LUFS erhalten die Pegelverhältnisse. Keine externe Aufnahme und keine Downloads.

