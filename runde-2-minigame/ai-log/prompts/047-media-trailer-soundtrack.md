# 047 · Medien · Trailer mit neuem Soundtrack – 07.12.2026 18:59 CET
Empfänger: schneekugel-engine (Fortsetzung 031/044; Folgeschritt aus Auftrag 08f2044c) · Basis main **baeed27** (Merge Soundtrack) · Log `07-media.md`
Abnahme: K2 (Trailer), K1 (Register)

## Anlass
Soundtrack-Paket (046, GESPRAECH N52) ist gemergt. `media/trailer.mp4` (Stand 13c4dd9) enthält noch die alte Synthese (Offline-Render „Stille Nacht“ desk-Partitur, `tests/tools/media-capture.mjs:192–231`). Reihenfolge laut Auftrag: erst Soundtrack-Merge (erledigt), dann Trailer neu.

## Ziel
Trailer neu, 40 s wie bisher, Bild aus derselben Szenenfolge (Skript-Choreografie unverändert), **Ton = die neuen Lyria-Dateien passend zur Szene**:
- 0–16 s Stube/Titel → `public/audio/music/stube.mp3`
- 16–21,5 s Memory → `memory.mp3`; 21,5–28 s Kerzen-Simon → `simon.mp3` (35 % wie im Spiel); 28–34 s Puzzle → `puzzle.mp3`; ab 34 s Finale → `finale.mp3`
- Übergänge per ffmpeg-Crossfade ≈1,2 s an den Zeitpunkten aus `recordTrailer` (`at(16)`, `at(21.5)`, `at(28)`, `at(34)`), Ein-/Ausblenden 1 s und Loudnorm wie bisher.
- Umsetzung: in `media-capture.mjs` die Funktion `musicWav` durch eine ffmpeg-Mischung der MP3s ersetzen (deine Datei); Option `MEDIA_MUSIK=synth` darf die alte Variante behalten. Spielcode nicht ändern.

## Ablauf
- Branch `r2/media/trailer-soundtrack` von main baeed27 in eigenem Worktree `_wt/r2-media-trailer` (node_modules-Symlink). Testseite 18104 nicht anfassen, eigener Port 18273, exklusive Sperre für den Trailer.
- `node tests/tools/media-capture.mjs --trailer`, `MEDIA_OUT=media node tests/tools/media-verify.mjs`.
- Beleg: ffprobe (Dauer, Streams), ebur128 der Tonspur, Spektrogramm-/Pegelbild der Tonspur mit markierten Übergängen; Kreuzkorrelation oder RMS-Abgleich je Abschnitt gegen das jeweilige MP3 (zeigt, dass die richtige Datei läuft). 3 Standbilder (8 s, 24 s, 37 s) auf GPU mit gpt-5 einzeln bewertet wie bisher.
- Register: `scripts/ailog.sh asset … media/trailer.mp4` (Quelle: Spielstand baeed27 + die 7 Lyria-Dateien mit Melodie/Komponist/Jahr), Log-Eintrag `07-media.md`. media/README.md Zeile mit Stand/Musik aktualisieren.
- Commit-Hook-Format, Trailer `Agent:`/`Modell:`. Nicht mergen, nicht pushen. ≤ 25 min.
