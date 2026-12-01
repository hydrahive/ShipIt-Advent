# Auftrag 028 → schneekugel-audio · Realismus-Ton: echte Arrangements (Lyria) und realistische Geräusche

Abnahme: R7 A1 A2

**goal:** Auf Branch `r1/audio/realismus` spielt das Spiel je Ort echte, generierte Instrumental-Arrangements gemeinfreier Melodien (Lyria) statt reiner Synthese.
Wichtige Geräusche (Glas, Glöckchen, Schlittenglocken, Kamin, Wind, Schritte im Schnee, Tür) klingen realistisch. Die bestehende Engine
(Lowpass, Mute, Crossfade, Ambience) bleibt, die Synthese bleibt als Fallback und Grammophon-Klang.
Audio-Assets gesamt ≤ 12 MB, `npm run test:audio` und `tests/e2e.mjs` grün.

**task:**
1. Skill `bereich-schneekugel` neu laden, `docs/STIL.md` (Abschnitt Ton) lesen.
   Trailer `Agent: schneekugel-audio / Audio`, `Modell: openai-codex/gpt-6.2-sol`. Worktree `_wt/r1-audio-realismus`, Branch von **main @ 4cc3c87**. Log `ai-log/04-audio.md`.
2. **Musik per `generate_music`** (`google/lyria-3-pro-preview` für längere Stücke, `google/lyria-3-clip-preview` für 30-s-Loops).
   **Jeder Prompt nennt ausdrücklich die gemeinfreie Melodie mit Komponist/Herkunft und Jahr, „instrumental, no vocals“, „faithful to the traditional melody, original arrangement“.**
   - `desk`: Stille Nacht (Gruber 1818), Felt-Piano + Celesta, intim, Kaminknistern ganz leise
   - `village`: O Tannenbaum (Volksweise/Anschütz 1824), kleines Kammerensemble, Glockenspiel, Pizzicato
   - `sleigh`: Jingle Bells (Pierpont 1857), lebhaft, Schlittenglocken, Streicher
   - `bakery`/`livingroom`: Kling Glöckchen (Volksweise 19. Jh.), Spieluhr, Akustikgitarre
   - `chapel`: Es ist ein Ros entsprungen (Praetorius 1609) oder Stille Nacht, kleiner Chor „ooh/aah“ ohne Text, Orgel
   - `workshop`: O Tannenbaum, verspielt, Holzbläser
   - `finale`: Jingle Bells oder Fröhliche Weihnacht überall (Volksweise), Tutti, festlich
   Für jeden Track 2 Versuche erlaubt. Den besten wählen (Pegel, keine Stimmen, sauberes Ende), wörtlich loggen, auch die verworfenen.
   Lead-Probe (belegt): `lyria-3-clip-preview` liefert 30,8 s MP3, 44,1 kHz Stereo, mittlerer Pegel −14,3 dB, max. 0 dB, ohne Gesang
   (`$W/shipitgithub/_work/assets/audio-probe/stille-nacht-lyria-clip.mp3`, Prompt in `ai-log/prompts/028-audio-probe.txt`).
3. **Aufbereitung mit ffmpeg:**
   - Lautheit normalisieren (`loudnorm` I = −20 LUFS für Musik), Fade-in und Fade-out bzw. Loop-Crossfade
   - Ausgabe OGG/Opus 96–128 kbps oder MP3 128 kbps nach `public/audio/music/<track>.<ext>`. Safari: MP3 oder AAC als Fallback beachten → **MP3 128 kbps** als einziges Format ist am einfachsten.
4. **Geräusche:**
   - Realistischere SFX entweder per verbesserter Synthese (physikalisch modellierte Glocke, Glas = inharmonische Partiale + Abklingen, Schnee-Knirschen = gefiltertes, granuliertes Rauschen)
     oder per `generate_music` mit kurzen Prompts (z. B. „single crisp glass clink, close-up, no music“). Begründen und loggen.
   - Pflicht: `glass`, `chime`, `bell`, `sleighbells`, `fire` (Loop), `wind` (Loop), `step_snow`, `door`
5. **Engine (`src/audio/`):**
   - Datei-Tracks per `fetch` + `decodeAudioData` vorladen (Lazy: `desk` sofort nach `unlock`, Rest im Hintergrund), über die bestehenden Busse abspielen
   - Fehlt eine Datei oder ist noch nicht geladen, gilt der Synthese-Fallback
   - `gramophone` = Datei-Track des Raums durch Bandpass + Knistern
   - Vertrag `Audio` unverändert
6. **Herkunft:** Jede Datei registrieren mit `source: "KI-generiert (Lyria) – Melodie gemeinfrei (<Werk>, <Komponist>, <Jahr>)"`, `license: "eigene Erzeugung (KI, <modell>); Melodie Public Domain"`, Prompt wörtlich.
7. **Prüfen:**
   - `npm run test:audio` (vor Klick still, nach Klick hörbar, Mute wirkt)
   - zusätzlich für jeden Track: geladen, Pegel > 0, keine Stimmen → `transcribe_audio` sollte „leer“ melden
   - `tests/e2e.mjs` grün, Build-Größe loggen

**Nicht tun:** außerhalb `src/audio/`, `public/audio/`, `tests/audio-*` nichts ändern. Keine Fremdaufnahmen herunterladen. Nicht mergen, nicht pushen.

**known:**
- Deine Engine (Busse, Lowpass, Mute, Crossfade, Synthese) ist auf main und im Spiel belegt (Lead-Log #018: RMS 0,1375 nach Klick, Mute 0,00000).
- Der Auftraggeber bewertet den Ton als „noch vor Alpha“ → Realismus hat Vorrang.
- `generate_music` legt Dateien in `<workspace>/generated/` ab. Sofort nach `$W/shipitgithub/_work/assets/audio/` verschieben, Ordner löschen.
- Vite 8 preview nur mit `--bypass-lock`, Testserver als Prozessgruppe, nie `pkill -f`, Port ≥ 18200.

**deliverable:**
- Branch und Commit-Hashes
- je Abnahme-ID ✅/❌ mit Beleg
- Track-Liste (Datei, Dauer, KB, LUFS, Werk/Komponist/Jahr, Modell, gewählter Versuch)
- SFX-Liste mit Methode
- Testausgaben
- Log-Einträge
- Hinweis, welche Tracks der Auftraggeber anhören sollte
