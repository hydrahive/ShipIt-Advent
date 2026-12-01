# Auftrag 030 → schneekugel-audio · Nachtrag: Kapelle, Chor und robuster Lowpass-Test

Abnahme: R7

**goal:** Auf Branch `r1/audio/kapelle` hat die Kapelle ein eigenes Lyria-Arrangement (Orgel und wortloser Chor),
und `tests/audio-ingame.mjs` misst den Lowpass nach dem Einflug robust, auch unter Serverlast. `npm run test:audio` und `tests/e2e.mjs` sind grün.

**task:**
1. Skill `bereich-schneekugel` laden. Trailer `Agent: schneekugel-audio / Audio`, `Modell: openai-codex/gpt-6.2-sol`.
   Worktree `_wt/r1-audio-kapelle`, Branch von **main @ d5ce740**. Log `ai-log/04-audio.md`.
2. **Kapelle:** `generate_music` neu versuchen, max. 3 Versuche, Modell `google/lyria-3-clip-preview`, bei Bedarf auch `google/lyria-3-pro-preview`.
   Prompt nennt „Es ist ein Ros entsprungen“ (Michael Praetorius, 1609) **oder** „Stille Nacht“ (Gruber, 1818) in einer Kirchen-Fassung:
   kleine Pfeifenorgel, wortloser Chor „ooh/aah“, Hall wie in einer Dorfkapelle, instrumental ohne Text. Gleiche Aufbereitung wie die anderen Tracks
   (−20 LUFS, MP3 128 kbps, `public/audio/music/chapel.mp3`), registrieren, die Zuordnung `chapel` in `src/audio/` umstellen.
   Schlagen alle Versuche fehl: loggen, beim Ersatz bleiben, im Bericht melden.
3. **Test robuster:** In `tests/audio-ingame.mjs` die Lowpass-Prüfung nach dem Einflug so ändern, dass sie wartet, bis der Filter seinen Zielwert erreicht hat
   (`waitForFunction` mit Toleranz, Zeitlimit 10 s), statt einmalig zu messen. Hintergrund: Im Sammellauf unter Last gemessen wurden `Lowpass nach Einflug: 1215.8 Hz` (rot), einzeln grün.
   Die Prüfung „Taste M vor Klick bleibt still“ (vom Lead ergänzt) bleibt erhalten.
4. Prüfen: `npm run test:audio` dreimal hintereinander grün, `tests/e2e.mjs` grün.

**Nicht tun:** außerhalb `src/audio/`, `public/audio/`, `tests/audio-*` nichts ändern. Nicht mergen, nicht pushen.

**known:** Deine Etappe ist auf main (`abd9890`). Lead-Fix #029 in `src/core/app.ts`: Taste M vor dem ersten Klick entsperrt den Ton nicht mehr.
`fx.mjs` zählt Audio jetzt über `window.__SHIPIT_AUDIO__` (Debug-Wrapper in `app.ts`), nicht mehr über Filterfrequenzen.

**deliverable:**
- Branch und Commit-Hashes
- Kapellen-Track (Prompt, Versuch, LUFS, KB) oder Fehlschlag-Protokoll
- Ausgabe der 3 Testläufe
- Log-Einträge
