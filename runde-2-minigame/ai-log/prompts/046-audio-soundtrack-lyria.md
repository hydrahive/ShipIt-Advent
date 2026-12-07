# 046 · Audio · Soundtrack aus gemeinfreien Weihnachtsliedern (Lyria) – 07.12.2026 18:15–18:27 CET
Erzeugt vom Lead (Projekt-Agent, Claude Opus 5.5) mit `generate_music`, Modell **google/lyria-3-pro-preview** (alle 14 Aufrufe).
Anlass: Auftraggeber 18:12 (GESPRAECH N48): „ohje ich habe gerade das erste mal die musik gehört die muss besser sein gerade ist es nur sehr sehr einfach bissl midi klang. wir haben musikmodelle da kann man richtig gute weihnachtslieder machen, es gibt viele gema freie die man neu machen könnte vielleicht einen kleinen soundtrack oder so, und bei jedem offenen päckchen ein neues. es ist ein ross entsprungen und solche sachen.“

- Seed: Das Werkzeug `generate_music` nimmt keinen Seed an und gibt keinen aus → „kein Seed“.
- Zeiten: `date` vor bzw. nach jedem Aufruf (Rohliste `_work/r2-soundtrack/zeiten.txt`).
- Rohdateien (alle 14, auch verworfene) mit sha256: `_work/r2-soundtrack/roh/`, `_work/r2-soundtrack/sha256.txt`.
- Nur gemeinfreie Melodien: Komponist/Herkunft + Jahr stehen in jedem Prompt. Alle genannten Urheber starben vor 1955 (Praetorius †1621, Gruber †1863, Anschütz †1861, Hering †1853, Pierpont †1893, Schulz †1800, Falk †1826, Holzschuher †1847); kein bestehendes geschütztes Arrangement wurde vorgegeben, das Arrangement erzeugt Lyria neu.

## Prompts (wörtlich)

### stube-a · 18:15:30–18:16:05 CET · Stube/Titelkarte · BEHALTEN → `public/audio/music/stube.mp3`
```
Instrumental Christmas arrangement of the public-domain German carol "Es ist ein Ros entsprungen" (traditional melody, 16th century; four-part setting by Michael Praetorius, 1609). Play the original melody clearly and recognizably. Warm, calm fireside living-room mood on Christmas Eve: soft felt piano carries the melody, gentle string ensemble pads underneath, delicate celesta and tiny sleigh-bell sparkles. Slow tempo around 66 BPM, 3/4-free flowing feel, intimate, cozy, no drums, no vocals, no lyrics. About 75 seconds, steady dynamics throughout, ending that leads seamlessly back into the beginning so it can loop.
```

### stube-b · 18:16:25–18:16:56 CET · Stube · VERWORFEN
```
Instrumental Christmas Eve fireside piece based on the public-domain German carol "Es ist ein Ros entsprungen" (traditional melody, 16th century; harmonized by Michael Praetorius, 1609). Present the original hymn melody recognizably, first on solo piano, then repeated with warm legato strings and a soft celesta counter-line, a few quiet glockenspiel bell tones. Gentle, peaceful, candlelit and cozy, slow tempo about 60 BPM, soft dynamics, no percussion, no vocals, no lyrics. Length about 80 seconds; avoid a big final cadence, let the end flow back into the opening so it loops seamlessly.
```

### puzzle-a · 18:16:56–18:17:31 CET · Puzzle · VERWORFEN
```
Playful instrumental Christmas piece based on the public-domain German St. Nicholas song "Lasst uns froh und munter sein" (traditional folk melody, first printed 1826). Play the original melody clearly and recognizably. Bright glockenspiel carries the tune, cheerful pizzicato strings and light woodwinds (flute, clarinet) answer, a soft triangle and sleigh bells. Light, bouncy, childlike and cozy, tempo about 112 BPM, moderate volume, no heavy drums, no vocals, no lyrics. About 70 seconds, even energy, ending that leads back into the beginning so it can loop seamlessly.
```

### puzzle-b · 18:17:31–18:18:03 CET · Puzzle · BEHALTEN → `puzzle.mp3`
```
Cheerful instrumental arrangement of the public-domain German children's St. Nicholas carol "Lasst uns froh und munter sein" (traditional melody, 1826). Melody stated clearly on celesta and glockenspiel, playful pizzicato string bass line, staccato bassoon and piccolo flourishes, gentle sleigh bells. Whimsical, toy-like, warm winter evening, tempo about 104 BPM, soft to medium dynamics, no drums kit, no vocals, no lyrics. About 75 seconds, steady dynamics, no fade-out and no big ending, so it can loop seamlessly.
```

### memory-a · 18:18:03–18:18:40 CET · Memory · VERWORFEN
```
Gentle instrumental Christmas arrangement of the public-domain German carol "O Tannenbaum" (traditional folk melody; Christmas lyrics by Ernst Anschütz, 1824). Play the original melody clearly and recognizably on a delicate music box, answered by a concert harp with flowing arpeggios, soft high strings underneath. Tender, nostalgic, cozy Christmas tree glow, tempo about 84 BPM in 3/4, soft dynamics, no percussion, no vocals, no lyrics. About 70 seconds, steady dynamics, ending that flows back into the opening so it loops seamlessly.
```

### memory-b · 18:18:40–18:19:23 CET · Memory · BEHALTEN → `memory.mp3`
```
Instrumental lullaby-style version of the public-domain carol "O Tannenbaum" (traditional German folk melody, Christmas version by Ernst Anschütz, 1824). The melody is clearly recognizable, played by a tinkling wind-up music box and a warm concert harp, with a soft celesta echo and quiet sustained cello. Calm, magical, sparkling, like ornaments on a Christmas tree, tempo about 80 BPM, waltz feel 3/4, gentle dynamics, no drums, no vocals, no lyrics. About 75 seconds, no fade-out, loop-friendly ending.
```

### simon-a · 18:19:23–18:19:53 CET · Kerzen-Simon · BEHALTEN → `simon.mp3`
```
Soft instrumental background arrangement of the public-domain carol "Stille Nacht, heilige Nacht" (Silent Night), melody by Franz Xaver Gruber, 1818. Melody clearly recognizable on a gentle celesta, with very quiet sustained strings and a soft low piano drone; sparse, airy, lots of space between notes so other sounds can sit on top. Peaceful, candlelit, hushed, tempo about 60 BPM in 6/8, very soft dynamics, no percussion, no vocals, no lyrics. About 70 seconds, constant quiet level, no fade-out, loopable ending.
```

### simon-b · 18:19:53–18:20:27 CET · Kerzen-Simon · VERWORFEN
```
Delicate instrumental version of "Silent Night" ("Stille Nacht"), public-domain melody composed by Franz Xaver Gruber in 1818. The original melody played softly on celesta and glass harmonica-like bells, accompanied by a warm string pad and a few soft harp chords. Dreamy, intimate, snowy night by candlelight, slow 6/8 at about 56 BPM, quiet and even, minimal arrangement, no drums, no vocals, no lyrics. About 75 seconds, no crescendo and no final ritardando, loop-friendly.
```

### fangen-a · 18:20:27–18:21:04 CET · Geschenke fangen · BEHALTEN → `fangen.mp3`
```
Upbeat instrumental Christmas arrangement of "Jingle Bells", public-domain melody by James Lord Pierpont, 1857. Play the original verse and chorus melody clearly and recognizably. Lively orchestral pops style: bright sleigh bells, brushed snare, walking pizzicato bass, cheerful brass and woodwinds, glockenspiel accents. Fast, fun, energetic sleigh-ride game music, tempo about 140 BPM, steady medium-loud energy, no vocals, no lyrics. About 60 seconds, constant energy, no fade-out and no big final ending, so it loops seamlessly.
```

### fangen-b · 18:21:04–18:21:36 CET · Geschenke fangen · VERWORFEN
```
Brisk instrumental arrangement of the public-domain German Christmas song "Morgen, Kinder, wird's was geben" (melody by Carl Gottlieb Hering, 1809). Play the original melody clearly and recognizably. Bright and bouncy: xylophone and glockenspiel lead, pizzicato and staccato strings, perky clarinet, sleigh bells and light woodblock rhythm. Joyful, excited children on Christmas Eve, quick tempo about 132 BPM, steady energy, no vocals, no lyrics. About 60 seconds, no fade-out and no final ritardando, so it loops seamlessly.
```

### stiefel-a · 18:21:36–18:22:02 CET · Stiefel füllen · BEHALTEN → `stiefel.mp3`
```
Light instrumental arrangement of the public-domain German Christmas carol "Ihr Kinderlein, kommet" (melody by Johann Abraham Peter Schulz, 1794). Play the original melody clearly and recognizably. Airy and gentle: flute and clarinet share the melody, soft pizzicato strings, light acoustic guitar or harp strums, a few glockenspiel sparkles. Friendly, light-footed, cozy, tempo about 96 BPM, soft to medium dynamics, no drums, no vocals, no lyrics. About 65 seconds, even dynamics, no fade-out, loop-friendly ending.
```

### stiefel-b · 18:22:02–18:22:38 CET · Stiefel füllen · VERWORFEN
```
Playful, light instrumental version of the public-domain carol "Ihr Kinderlein, kommet" (melody composed by Johann Abraham Peter Schulz, 1794). The original melody clearly recognizable on glockenspiel and piccolo flute, with bouncy pizzicato strings and a soft accordion-like reed organ, gentle sleigh bells. Warm, cheerful, homely St. Nicholas evening, tempo about 100 BPM, light texture, no drum kit, no vocals, no lyrics. About 70 seconds, steady level, no fade-out, loops seamlessly.
```

### finale-a · 18:22:38–18:23:14 CET · Finale/Schlusskarte · BEHALTEN → `finale.mp3`
```
Festive instrumental orchestral arrangement of the public-domain German Christmas hymn "O du fröhliche" (traditional Sicilian hymn melody "O sanctissima", German text by Johannes Daniel Falk 1816 and Heinrich Holzschuher 1829). Play the original hymn melody clearly and recognizably. Warm full orchestra: strings, French horns, soft brass choir, timpani rolls, harp glissandi, tubular bells and glockenspiel, optional wordless choir 'aah' pads. Joyful, radiant, celebratory finale as the Christmas tree lights up, tempo about 80 BPM, majestic but warm, no lyrics sung. About 75 seconds, ending that can loop back to the start.
```

### finale-b · 18:23:14–18:23:51 CET · Finale · VERWORFEN
```
Celebratory instrumental Christmas finale based on the public-domain hymn "O du fröhliche" (melody: traditional Sicilian mariners' hymn "O sanctissima"; German Christmas text Johannes Daniel Falk, 1816, revised by Heinrich Holzschuher, 1829). Original melody clearly recognizable, first on warm horns and strings, then full orchestra with church bells, glockenspiel and harp, a soft wordless choir humming underneath. Bright, glowing, triumphant yet cozy, tempo about 76 BPM, rich dynamics but no extreme peaks, no lyrics, no solo singer. About 80 seconds, loop-friendly ending without long fade.
```

## Nachbearbeitung (ffmpeg, `_work/r2-soundtrack/loop.sh`)
1. Stille < −50 dB am Anfang/Ende entfernen (`silenceremove`, vorwärts + `areverse`).
2. Nahtloser Loop: letzte 3 s werden mit den ersten 3 s überblendet (`acrossfade d=3 qsin`), die Datei beginnt also nach dem Kopf und endet in ihn hinein → `AudioBufferSourceNode.loop = true` ohne Sprung.
3. Lautheit 2-Pass `loudnorm I=−18 LUFS, TP=−1,5 dBTP, LRA=11, linear`.
4. MP3 44,1 kHz Stereo, 96 kbps CBR, Metadaten entfernt.

## Auswahlregel (vor dem Vergleich festgelegt, `_work/r2-soundtrack/regel.txt`)
1. Pflicht: Dauer nach Loop 45–90 s; 0 Samples ≥ 0 dBFS nach Normalisierung; True Peak ≤ −1,0 dBTP; Roh-Stille am Anfang ≤ 1,5 s.
2. Rang: kleinste Naht-Differenz |RMS letzte 0,5 s − RMS erste 0,5 s| der fertigen Loop-Datei.
3. Bei Abstand < 1 dB: geringeres Roh-Clipping (Anzahl Samples bei 0 dBFS im Rohfile).

| Kandidat | Dauer s | LUFS | LRA | TP dBTP | Naht dB | Roh-0-dB-Samples | Roh-Stille Anfang s | Entscheidung |
|---|---|---|---|---|---|---|---|---|
| stube-a | 70,92 | −18,4 | 5,2 | −6,3 | 3,68 | 2930 | 0,93 | **behalten** (b: Naht 6,23, Roh-Clipping 12862) |
| stube-b | 80,95 | −18,4 | 10,4 | −3,7 | 6,23 | 12862 | 1,19 | verworfen |
| puzzle-a | 69,00 | −18,4 | 5,1 | −6,1 | 2,10 | 2284 | 0 | verworfen |
| puzzle-b | 64,61 | −18,4 | 2,3 | −6,4 | 1,02 | 2237 | 0 | **behalten** (Naht) |
| memory-a | 70,11 | −18,4 | 5,7 | −7,0 | 9,59 | 1234 | 0 | verworfen (Naht) |
| memory-b | 67,55 | −18,3 | 7,4 | −6,8 | 1,79 | 2716 | 0 | **behalten** |
| simon-a | 66,29 | −18,4 | 4,9 | −6,6 | 1,18 | 1121 | 0 | **behalten** (Abstand 0,02 dB → weniger Roh-Clipping) |
| simon-b | 65,69 | −18,4 | 6,1 | −7,0 | 1,20 | 2596 | 1,35 | verworfen |
| fangen-a (Jingle Bells) | 58,52 | −18,4 | 4,6 | −5,0 | 0,03 | 3413 | 0 | **behalten** (Naht) |
| fangen-b (Morgen, Kinder) | 54,21 | −18,3 | 3,1 | −6,9 | 2,96 | 1525 | 0 | verworfen |
| stiefel-a | 61,51 | −18,4 | 8,9 | −7,2 | 0,74 | 1314 | 0 | **behalten** (Naht) |
| stiefel-b | 64,48 | −18,5 | 3,6 | −5,4 | 1,18 | 1461 | 0 | verworfen |
| finale-a | 69,66 | −18,4 | 9,0 | −6,5 | 0,57 | 1551 | 0,57 | **behalten** (Naht) |
| finale-b | 70,07 | −18,3 | 10,7 | −6,2 | 4,57 | 4418 | 0,47 | verworfen |

Alle 14 erfüllen die Pflichtkriterien (0 Clip-Samples nach Normalisierung, TP ≤ −3,7 dBTP). Summe der 7 Dateien: 5.514.550 B (≤ 6 MB).

## Nutzungsbedingungen (geprüft 18:27 CET)
- Lyria 3 läuft über die Gemini API (hier über OpenRouter). Gemini API Additional Terms of Service, Abschnitt „Use of Generated Content“ (zitiert nach adtestbench.com/de/editorial-policy, Stand 23.03.2026; Originalseite ai.google.dev/gemini-api/terms verlangt Anmeldung): „Google won’t claim ownership over that content. You acknowledge that Google may generate the same or similar content for others and that we reserve all rights to do so.“
- Alle Lyria-Ausgaben enthalten ein unhörbares SynthID-Wasserzeichen (ai.google.dev/gemini-api/docs/…/music-generation) → als KI-generiert erkennbar, so auch im Asset-Register und in CREDITS deklariert.
- Folge: Aufnahmen = KI-generiert, keine Rechte Dritter beansprucht; Melodien gemeinfrei. Kein Exklusivrecht (ähnliche Ausgaben für andere möglich).

## Hörqualität
Kein Agent kann Wohlklang oder Melodietreue verlässlich beurteilen. Deshalb `docs/HOERPROBE.md` für den Auftraggeber, mit Vergleich `?musik=synth`.

---

# Briefing 046b · Einbau Soundtrack (an schneekugel-audio) – 07.12.2026 18:30 CET
Worktree `_wt/r2-audio-soundtrack`, Branch `r2/audio/soundtrack` (main 3086b62 + Lead-Commit 4c88eeb mit den 7 MP3 in `public/audio/music/`, Register, Log #005). Log `04-audio.md`. Abnahme: T2, A1, A2, A3 (K1 nur eigene Logzeilen).

## Ziel
Die 7 Lyria-Dateien ersetzen hörbar die Synth-Musik; Synthese bleibt Fallback und Vergleich.
- `src/audio/files.ts`: `musicFiles` je Track befüllen (Mapping unten), URL relativ über `import.meta.env.BASE_URL` (base './'). Laden erst nach `unlock()` (A1), Stube zuerst, Rest nacheinander. Fehler (404/Decode) → Track bleibt Synthese, **kein** Konsolenfehler.
- Mapping (MusicTrack-Vertrag bleibt unverändert, Lead-Datei types.ts nicht anfassen): `livingroom`/`desk` → `stube.mp3` (Stube + Titelkarte), Spiel-Tracks über einen kleinen audio-eigenen Index `GameId → Datei` (`puzzle` → puzzle.mp3, `memory` → memory.mp3, `simon` → simon.mp3, `catch` → fangen.mp3, `boots` → stiefel.mp3), `finale` → finale.mp3. Freie MusicTrack-Namen dafür nutzen (z. B. `bakery`, `workshop`, `chapel`, `sleigh`, `village`) **oder** eine interne Funktion `audio.gameMusic(id)` über `roomSfx`-Muster (Cast wie `playRoomDetail`) – deine Wahl, im Log begründen.
- `src/audio/bind.ts`: `present:open` → Crossfade ≈1,2 s auf das Spiel-Stück; `present:closed` (bzw. `present:close`) → Crossfade ≈1,2 s zurück zur Stube; `finale:start` → finale.mp3 (Schlusskarte), danach zurück zur Stube bzw. Finale weiterlaufen lassen (deine Wahl, loggen). Simon: Musik im Spiel deutlich leiser (z. B. Pegel ×0,35), weil die Kerzen eigene Töne spielen.
- Tiefpass/Ducking (A3) behalten: Spielmusik **nicht** durch den Raum-Tiefpass schicken (sonst dumpf), Raum-Ambiente/Feuer weiter gedämpft; Stube-Stück im Panel aus (überblendet). Stumm-Schalter wirkt auf alles (Master), im Raum und im Panel.
- `?musik=synth` → keine Datei anfragen, bisherige Partituren (Vergleich für den Auftraggeber). Pegel Datei vs. Synthese grob angleichen.
- Loop: Dateien sind bereits nahtlos (Ende in Kopf übergeblendet) → `source.loop = true` ohne loopStart/End.
- `docs/HOERPROBE.md` (neu, deine Datei): Tabelle Titel, Komponist/Jahr, Szene, Dauer, Dateiname, Größe, LUFS (Werte aus `ai-log/prompts/046-roh/kandidaten.txt`/ffprobe), Anleitung „so hörst du jedes Stück“ (welches Päckchen), Vergleichslink `?musik=synth` (relativ, z. B. `./?musik=synth`), ehrlicher Hinweis: Melodietreue/Klang nur per Gehör prüfbar.

## Tests (`tests/audio.mjs` erweitern, deine Datei)
- Vor Klick: 0 Audio-Anfragen, RMS 0 (A1 bleibt).
- Nach Tap: stube.mp3 HTTP 200 und decodiert (z. B. Debug-Zähler in audio, `window.__R2__`-unabhängig: eigener `window.__R2_AUDIO__ = { loaded: [...], active, fallback }` nur lesend), RMS Musik > 0.
- Päckchen öffnen (`__R2__.open('puzzle')` o. ä.): aktiver Track wechselt, während ≈1,2 s beide Schichten > 0 (Crossfade belegt), danach Spiel-Stück; Schließen → zurück zu Stube.
- Stumm: RMS 0 im Raum und im Panel.
- Kein 404 / 0 Konsolenfehler; alle 7 Dateien per Request geladen (nach Öffnen aller Päckchen oder Vorladen).
- Fallback: Route `**/audio/music/*.mp3` → 404 abfangen (Playwright `route`) → Musik-RMS > 0 über Synthese, 0 unbehandelte Fehler; `?musik=synth` → 0 mp3-Anfragen.
- Dateiprüfung (node + ffprobe/ffmpeg per child_process): je Datei 45–90 s, −19…−17 LUFS, Summe ≤ 6 MB.
- Unterordner: `tests/pages-base.mjs` muss grün bleiben (mp3 aus Unterordner, relativ). Falls die Suite mp3 nicht anfasst: im eigenen Test `dist/` unter `/ShipIt-Advent/runde-2/` statisch ausliefern und mp3-Anfragen = 200 prüfen.
- Danach: `npm run build` (dist < 10 MB: `du -sb dist`), `tests/e2e.mjs`, `tests/pages-base.mjs`, `tests/simon.mjs`, `tests/fangen.mjs`, `tests/audio.mjs` grün, alles über `tests/tools/mit-sperre.sh`, eigener Port `SHIPIT_PORT=18252` (nie 18104).
- **GPU-Tonprobe** (Echtzeit, `tests/tools/browser.mjs` gpu:true): Raum → Puzzle → zurück, RMS-Verlauf als JSON + Pegelkurve; Beleg in `_work/qa/r2-soundtrack/`.

## Besitz
`src/audio/**`, `public/audio/**`, `tests/audio.mjs` (+ neue `tests/audio-*.mjs` falls nötig), `docs/HOERPROBE.md`, eigene Zeilen in `ai-log/04-audio.md`. NICHT: `src/core/**`, `types.ts`, `src/ui/**` (außer Bedarf melden), media/, README, CREDITS, AI_PROCESS, GESPRAECH.
