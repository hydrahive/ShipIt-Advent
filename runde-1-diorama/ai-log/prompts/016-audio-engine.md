# Auftrag 016 → schneekugel-audio · Audio-Engine, gemeinfreie Arrangements, SFX

Abnahme: A1 A2

**goal:** Auf Branch `r1/audio/engine` implementiert `createAudio()` in `src/audio/` den Vertrag `Audio` aus `src/core/types.ts` vollständig
mit Web Audio. Musik besteht aus selbst gesetzten Noten gemeinfreier Lieder und wird im Browser synthetisiert. Alle `SfxName` sind synthetisch.
Dazu kommen Lowpass, Wind und Stummschalten. Build grün, Herkunft jeder Melodie geloggt.

**task:**
1. Skill `bereich-schneekugel` laden und befolgen (Worktree `_wt/r1-audio-engine`, Branch `r1/audio/engine`, Log `ai-log/04-audio.md`).
2. Engine:
   - `AudioContext` erst in `unlock()` (nach Nutzerklick)
   - Master → Lowpass (`setLowpass` 0..1 = offen..dumpf ca. 500 Hz) → Ausgang
   - Busse für Musik, SFX und Ambience, Crossfade bei `music(track)` (ca. 1,5 s)
   - `setMuted` mit sanftem Fade
3. Sequencer und Partituren (`src/audio/scores/*.ts`, Notation als Datenarrays):
   - `desk`: Stille Nacht (Franz Xaver Gruber, 1818), warm: Celesta/Spieluhr + weiche Pads
   - `village`: O Tannenbaum (Volksweise, Text Ernst Anschütz 1824), Glockenspiel + Pizzicato
   - `sleigh`: Jingle Bells (James Lord Pierpont, 1857), schnell, mit Schlittenglocken
   - `bakery`/`livingroom`: Kling Glöckchen (Volksweise, 19. Jh.), Spieluhr
   - `chapel`: Chor-artige Pads („Ooh“ per Formant-Filter) zu Stille Nacht oder „Es ist ein Ros entsprungen“ (Michael Praetorius, 1609)
   - `finale`: Jingle Bells oder „Fröhliche Weihnacht überall“ (Volksweise, 19. Jh.) als Tutti
   - `workshop`/`gramophone`: freie Wahl aus gemeinfreien Melodien, `gramophone` mit Knister-Filter
   Loops nahtlos. Instrumente per Oszillator, FM und Hüllkurven, keine Samples aus dem Netz.
4. SFX synthetisch für alle `SfxName` (bell, chime, glass = Klirren, step_snow = Rausch-Knirschen, sleighbells, whoosh, firework, laugh = stilisiert …).
   `at` optional als einfache Stereo-Position, `ambience`: fire = Kaminknistern, wind, village = leises Ambiente.
5. Test: `src/audio/demo.html` (nur Dev) mit Buttons für alle Tracks und SFX. Zusätzlich offline rendern:
   `OfflineAudioContext` via Playwright, je Track 10 s als WAV nach `$W/shipitgithub/_work/audio/`, Pegel prüfen (kein Clipping, nicht stumm).
   Die WAVs bleiben in `_work`, nicht im Repo.
6. Log: Für jedes Lied Titel, Komponist, Jahr und Gemeinfreiheits-Begründung (Komponist > 70 Jahre tot bzw. Volksweise).
   Bitte **keine** modernen Arrangements kopieren, nur die Melodie, die Harmonien setzt du selbst.
   Jede Partitur-Datei bekommt einen Register-Eintrag mit `source: "gemeinfrei (<Werk>, <Komponist>, <Jahr>)"`, `license: "Public Domain (Melodie), Arrangement eigene Erzeugung"`.

**Nicht tun:** außerhalb `src/audio/` nichts ändern. Keine Downloads von Noten oder Audiodateien.
`generate_music` (Lyria) nur, falls die Synthese klanglich gar nicht trägt, und dann nur mit Prompt, der ausdrücklich die gemeinfreie Melodie nennt, wörtlich geloggt.
Nicht mergen, nicht pushen. Unklarheiten selbst entscheiden und loggen.

**known:**
- Vertrag `Audio` in `src/core/types.ts`: `unlock`, `sfx`, `music`, `ambience`, `setWind`, `setLowpass`, `setMuted`, `muted`. Die Namen von `SfxName` und `MusicTrack` stehen dort.
- Die Engine ruft `audio.unlock()` beim ersten Klick auf Start/Schütteln/Musik.
- Beim Einflug fährt `setLowpass` von 0 → 0,8 und `ambience('village')` blendet ein.
- Bundle-Budget: Audio ist reiner Code, also keine Größenprobleme.

**deliverable:**
- Branch und Commit-Hashes
- je Abnahme-ID ✅/❌ mit Beleg
- Liste der Tracks mit Herkunft
- Pfade der Offline-Renderings und ihre Pegel (Peak/RMS)
- Log-Einträge in `04-audio.md`
- offene Punkte
