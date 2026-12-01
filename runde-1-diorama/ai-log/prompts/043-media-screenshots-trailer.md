# Auftrag 043 → schneekugel-fx · Medienpaket v1: 3 Screenshots + Trailer (L3)

Abnahme: L3

**Auftrag laut `docs/AUFTRAG.md`:**
- „/media: 3 Screenshots, Trailer (MP4, 1080p)“
- „Am Ende 3 Screenshots + 60–90 s Trailer (Schreibtisch → Schütteln → Einflug → Dorf → Haus → Schlittenflug → Finale)“

**Lage:** main `6cceb22` mit Kamera-Look (MSAA, Finish), Dorf-PBR, Innenräume und Bewohnern, alle 6 Suiten grün. `runde-1-diorama/media/` ist leer.
Diese Version v1 ist eine **Vorschau**. Nach dem Feature-Freeze (Mi 20:00) wird der Trailer mit demselben Skript neu erzeugt. Deshalb muss alles **reproduzierbar per Skript** sein.

**goal:** Auf Branch `r1/media/v1` (von main):
- `tests/tools/media-capture.mjs` (Playwright, Port-Wächter, Server als Prozessgruppe, Qualität **Hoch**, Viewport 1920×1080) erzeugt:
  1. **3 Screenshots** 1920×1080 PNG → `runde-1-diorama/media/screenshot-1-schreibtisch.png`, `-2-dorf.png`, `-3-schlitten-oder-finale.png`. Schönste Kamera wählen: Kugel mit Kerzenlicht; Dorf auf Augenhöhe mit Nikolaus und Laternen; Schlitten über dem Dorf oder das Finale mit Feuerwerk.
  2. **Trailer-Rohmaterial** als Einzelbild-Sequenz mit fester Zeitbasis. SwiftShader schafft keine Echtzeit, deshalb die Spielzeit pro Bild deterministisch vorstellen: `?debug` bzw. `window.__SHIPIT__` um `step(dt)` erweitern (falls nicht vorhanden, minimal in `src/core/debug.ts` und `app.ts`-Loop: wenn `__SHIPIT__.manualClock` gesetzt ist, fester dt und Rendern nur auf Anforderung). Ziel 30 fps, Szenenfolge Schreibtisch (Orbit) → Schütteln → Einflug → Dorf-Gang → Haus betreten → Schlittenflug → Finale, gesamt **60–90 s**.
  3. `ffmpeg` (vorhanden unter `/usr/bin/ffmpeg`) → `runde-1-diorama/media/trailer.mp4`, H.264, 1920×1080, 30 fps, CRF ~20, Musik unterlegt: die eigenen Lyria-MP3 aus `public/audio/music/` (desk → village → sleigh → finale) mit Überblendungen. Dazu ein dezenter Titel am Anfang („Die Schneekugel“) und ein Abspann mit Repo-Link und „KI-generiert mit HydraHive“ per ffmpeg-`drawtext`. Schriftdatei lokal suchen (`fc-list`), sonst ohne Text.
- Größen: Trailer ≤ 40 MB (gehört nicht in `dist/`, `media/` liegt außerhalb von `public/`), Screenshots je ≤ 4 MB
- Neue Assets in `ai-log/assets.jsonl` eintragen (Typ media, Herkunft eigenes Rendering), danach `python3 scripts/credits.py runde-1-diorama`
- e2e und fx bleiben grün (falls Debug oder Loop angefasst wurden)

**Schritte, Commit je Schritt:**
1. `manualClock`/`step` in der Debug-API, falls nötig. → Commit, e2e grün
2. Screenshots. → Commit. Je Bild eine Bildanalyse „Taugt das als Wettbewerbs-Screenshot? Note 1–10, was stört?“, Ergebnis loggen.
3. Frames und Trailer. → Commit (MP4 ins Repo, die Frames **nicht**, die liegen unter `_work/media/frames/`)
4. Kontrolle: `ffprobe`-Ausgabe (Dauer, Auflösung, fps, Audio-Spur), 6 Standbilder aus dem Trailer als Kontaktbogen → `_work/media/kontakt.png`, Bildanalyse „Ist die Szenenfolge erkennbar?“

**Regeln:**
- Nicht anfassen: Spielinhalte (`src/world`, `src/npc`, `src/gameplay` außer lesend), Ausnahme minimaler Debug/Loop-Haken
- Rechenzeit: Frames in Blöcken rendern und Fortschritt nach `_work/media/progress.log` schreiben. Läuft das Rendern im Hintergrund, **keine Abfrageschleife im selben Werkzeugaufruf**, sondern höchstens 5 Einzelabfragen im Abstand von ≥ 60 s. Zu langsam? Dann 24 fps oder 1280×720 hochskaliert. Lieber kürzer (60 s) als gar nicht.
- Eigene Server per PID beenden. Nicht mergen, nicht pushen.
- Trailer `Agent: schneekugel-fx / UI-FX`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/05-uifx.md`.

**deliverable:**
- Commits
- Pfade
- `ffprobe`-Ausgabe
- Screenshot-Noten
- Kontaktbogen-Pfad und Analyse
- Testausgaben
- L3 ✅/❌
