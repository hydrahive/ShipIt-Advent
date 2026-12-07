# KI-Log: Audio (Runde 2)

Format und Regeln: `ai-log/README.md`.

### 001 · 2026-12-07 12:54 CET · Synthese für die Nikolausstube
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Web Audio API (Synthese im Browser)
- **Prompt/Auftrag:** prompts/008-audio-grundlage.md inklusive M2-Nachtrag
- **Ergebnis:** Gemeinfreie Melodien als leise Celesta-Playlist: Stille Nacht — Franz Xaver Gruber, 1818; O Tannenbaum — traditionelle Melodie, Komponist unbekannt, Weihnachtsfassung von Ernst Anschütz, 1824. Wiederverwendete R1-Code-Partituren mit eigener Begleitung, keine Lyria-Generierung, keine MP3 oder Downloads. Feuer/Musik über Raum-Tiefpass, SFX direkt.
- **Belege:** src/audio/scores/{index,stille-nacht,o-tannenbaum}.ts; src/audio/{graph,files,sfx}.ts

### 002 · 2026-12-07 12:55 CET · M2-Raum-IDs und Stumm-Schalter
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/008-audio-grundlage.md inklusive M2-Nachtrag
- **Ergebnis:** Raum-ID-Sounds und Päckchen-/Siegereignisse verdrahtet; ein Stumm-Schalter im Raum und in der Tab-Reihenfolge des Panels; speichert die Einstellung.
- **Belege:** src/audio/bind.ts; src/ui/sound-toggle.ts

### 003 · 2026-12-07 13:03 CET · Erster Tap auf Stumm
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/008-audio-grundlage.md inklusive M2-Nachtrag
- **Ergebnis:** Der Stumm-Schalter hält seinen Pointerdown vom App-Unlock fern. War die Seite still und ist die erste Geste ein Stummschalten, bleibt die Seite auch bei langem Drücken still.
- **Belege:** src/ui/sound-toggle.ts

### 004 · 2026-12-07 13:05 CET · M2-Abnahme: Browser-Audio und GPU-Ansichten
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright, Chromium, openai/gpt-5
- **Prompt/Auftrag:** prompts/008-audio-grundlage.md inklusive M2-Nachtrag
- **Ergebnis:** Build, e2e (1.524 ms, Stern, 0 Konsolenfehler) und Puzzle (200/200, Touch) grün. GPU-Audio: RMS 0,00000 vor Klick, 0,02973 nach Tap (Musik 0,03812, Feuer 0,00227), 0,00000 stumm im Panel und nach Reload. Tiefpass 19.000 → 500 → 19.000 Hz, Hochband 2,5–6,5 kHz im Panel −31,9 dB; Päckchen/Sieg/Raum-IDs auf dem SFX-Bus messbar; 0 Audio-Anfragen, 0 Konsolenfehler. Raum-IDs über echte Event-Schnittstelle eingespeist; physische Klickziele folgen aus den parallelen Worktrees.
- **Belege:** _work/qa/r2-audio/{tests/audio.mjs,final-tests.log,kaltstart.log,01-stube.png,03-panel-stumm.png}; Kachel-Maximum Desktop 26,1/255 < 30,6, Handy 1,3/255 < 20. GPT-5 Stube: „Note: 5 (sehr gut) – Die Ton-Schaltfläche ist unten rechts vollständig sichtbar, hebt sich mit dunklem Kreis und weißem Icon gut vom hellen Holzboden ab und verdeckt keine wichtigen Inhalte.“ Panel: „Note: 4“ – „Die Stumm-Schaltfläche ist unten rechts vollständig sichtbar und verdeckt keine relevanten Elemente des Spielpanels. Das Lautsprecher-Icon ist klar, jedoch hebt sich der braune Button vom ebenfalls dunklen Hintergrund nur mittelgut ab – der Kontrast könnte stärker sein.“

### 005 · 2026-12-07 18:29 CET · Soundtrack: 14 Lyria-Kandidaten, 7 ausgewählt (gemeinfreie Melodien)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** generate_music google/lyria-3-pro-preview (14×, kein Seed verfügbar); ffmpeg ebur128/volumedetect/silencedetect/astats/loudnorm
- **Prompt/Auftrag:** prompts/046-audio-soundtrack-lyria.md (alle 14 Prompts wörtlich, Zeiten aus date, behalten/verworfen markiert); Auftraggeber 18:12 (GESPRAECH N52)
- **Ergebnis:** Stube/Titel stube.mp3 = „Es ist ein Ros entsprungen“ (trad. 16. Jh., Praetorius 1609) 70,9 s −18,4 LUFS 852009 B; Puzzle puzzle.mp3 = „Lasst uns froh und munter sein“ (trad. 1826) 64,6 s −18,4 LUFS 776150 B; Memory memory.mp3 = „O Tannenbaum“ (Anschütz 1824) 67,6 s −18,3 LUFS 811572 B; Simon simon.mp3 = „Stille Nacht“ (Gruber 1818) 66,3 s −18,4 LUFS 796212 B; Fangen fangen.mp3 = „Jingle Bells“ (Pierpont 1857) 58,5 s −18,4 LUFS 703111 B; Stiefel stiefel.mp3 = „Ihr Kinderlein, kommet“ (Schulz 1794) 61,5 s −18,4 LUFS 738847 B; Finale finale.mp3 = „O du fröhliche“ (1816/1829) 69,7 s −18,4 LUFS 836649 B. Summe 5.514.550 B (≤ 6 MB), MP3 96 kbps, TP ≤ −5,0 dBTP, 0 Clip-Samples. Verworfen: stube-b, puzzle-a, memory-a, simon-b, fangen-b („Morgen, Kinder“ Hering 1809), stiefel-b, finale-b – Auswahlregel vor dem Vergleich festgelegt (Naht-RMS, Roh-Clipping). Nutzungsbedingungen: Gemini API Additional Terms „Use of Generated Content“ – Google beansprucht kein Eigentum; SynthID-Wasserzeichen; Hörqualität nicht maschinell prüfbar → docs/HOERPROBE.md.
- **Belege:** ai-log/prompts/046-roh/{kandidaten.txt,regel.txt,zeiten.txt,sha256.txt,loop.sh}; assets.jsonl (7 Einträge 18:28:54, sha256); Rohdateien _work/r2-soundtrack/roh/ (14, sha256 in 046-roh/sha256.txt)

### 006 · 2026-12-07 18:32 CET · Soundtrack in die Szenen eingebaut
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/046-audio-soundtrack-lyria.md # Briefing 046b
- **Ergebnis:** Freie MusicTrack-Aliase nutzen vorhandene Partituren ohne Änderung am Lead-Vertrag. Sequenzielles Laden ab Unlock, Synthese bis zur Dekodierung bzw. bei Fehler. 1,2 s ab Öffnungs-/Schließbeginn; Raum-Tiefpass synchron zur Panel-Sichtbarkeit; Simon auf 35 %, Finale läuft bis zum nächsten Spiel.
- **Belege:** src/audio/{files,index,bind}.ts

### 007 · 2026-12-07 18:35 CET · Soundtrack-Automation und GPU-Pegelkurve
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright, Web Audio API, ffprobe, ffmpeg
- **Prompt/Auftrag:** prompts/046-audio-soundtrack-lyria.md # Briefing 046b, Testpunkte
- **Ergebnis:** Browserprobe misst Schicht-RMS, beide Fade-Rampen, Tiefpass, Effekte und Master-Mute. Statischer Unterordner, alle Szenen, 404/Decode/Synth-Varianten und Dateien im Build geprüft; GPU-Lauf exportiert Echtzeitdaten.
- **Belege:** tests/audio{,-files}.mjs

### 008 · 2026-12-07 18:38 CET · Höranleitung für die sieben Titel
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/046-audio-soundtrack-lyria.md # Briefing 046b, Hörprobe
- **Ergebnis:** Vorlagen mit Urhebern/Fassungen, Track-Werte, Päckchen-Zuordnung und Synth-Vergleich beschrieben; Melodietreue bleibt Hörurteil.
- **Belege:** docs/HOERPROBE.md, ai-log/prompts/046-roh/kandidaten.txt

### 009 · 2026-12-07 18:47 CET · Fade-Stichprobe an AudioContext-Zeit gekoppelt
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright
- **Prompt/Auftrag:** prompts/046-audio-soundtrack-lyria.md # Briefing 046b, Fade-Messung
- **Ergebnis:** Messfenster beginnt vor dem Tap und endet erst nach 1,5 s AudioContext-Zeit relativ zum tatsächlichen Start der neuen Quelle. SwiftShader-Audio grün: auf/zu nach je 1214 ms, Mute 0, sieben HTTP 200, 404-/Decode-Fallback und Synth-Vergleich hörbar.
- **Belege:** _work/qa/r2-soundtrack/audio.log

### 010 · 2026-12-07 18:52 CET · Soundtrack-Abnahme auf SwiftShader und Vulkan
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright, Chromium Vulkan, ffprobe, ffmpeg
- **Prompt/Auftrag:** prompts/046-audio-soundtrack-lyria.md # Briefing 046b, Abnahme
- **Ergebnis:** Build 7.174.703 B, e2e, pages-base, Simon und Audio grün. Sieben Dateien unverändert, je HTTP 200 relativ, 45–90 s und −19…−17 LUFS. RTX 5060 Ti: Fade auf/zu 1226/1206 ms; Master nach Stumm RMS 0; Tiefpass 19000→500→19000 Hz, Hochband im Panel −32,3 dB. Fangen auf Branch: bekannter page.goto-Timeout der alten Basis (94e8751.fangen.log gleicher Fehler); aktuelles main mit separatem Startfix grün (r2-gesamt-4/fangen.log).
- **Belege:** _work/qa/r2-soundtrack/{audio.log,audio-gpu.log,rms-verlauf.json,pegelkurve.svg,summary.txt}; shipitgithub/_work/qa/{r2-fix045/94e8751.fangen.log,r2-gesamt-4/fangen.log}

### 011 · 2026-12-07 18:54 CET · Fangen gegen unveränderte Branch-Basis verglichen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright
- **Prompt/Auftrag:** prompts/046-audio-soundtrack-lyria.md # Briefing 046b, Fangen-Gegenprobe
- **Ergebnis:** Unverändertes main am Abzweig 3086b62 separat gebaut, ohne MP3 und ohne Audio-Änderungen. Auch die Gegenprobe erreichte die Navigation des zweiten Desktop-Tabs (fangen.mjs:148) nicht erfolgreich; äußeres Zeitlimit beendete Browser/Suite dort. Bekannter identischer 30-s-Timeout auf 94e8751 ebenso für Zeile 148 dokumentiert, aktuelles main mit Startfix grün.
- **Belege:** _work/qa/r2-soundtrack/{basis-build.log,fangen-basis-3086b62.log,summary.txt}

### 012 · 2026-12-07 19:04 CET · Nur lesender GPU-Tontest für die Testseite
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright, Web Audio API
- **Prompt/Auftrag:** Folgeauftrag zu bf1ac5b1: Pixel- und Tonprobe auf 127.0.0.1:18104
- **Ergebnis:** SHIPIT_URL verwendet den laufenden Server ohne Start/Stop. Echte Titel- und Puzzle-Taps, Fade, Mute, Tiefpass, Screenshots und Synth-Vergleich; die Unterordner-Suite bleibt der Standard.
- **Belege:** tests/audio.mjs; tests/audio-files.mjs

### 013 · 2026-12-07 19:13 CET · Echte Testseite: GPU-Abnahme für Ton und Pixel
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright, Chromium Vulkan, openai/gpt-5 (Sichtprüfung)
- **Prompt/Auftrag:** Folgeauftrag zu bf1ac5b1: GPU-Test 18104, nur lesend
- **Ergebnis:** Auf der laufenden Testseite: vor Tap 0 MP3/RMS 0, sieben HTTP 200, Stubenmusik RMS 0,01644; Fade auf/zu 1214/1226 ms, Panel-Stumm RMS 0, Tiefpass 19000→500→19000 Hz, Hochband im Panel −32,2 dB. Synth-RMS 0,01004 ohne MP3. In beiden Modi 0 HTTP-/Konsolen-/Seitenfehler. Stuben-Rückkehr Kachel-Maxima 6,7/255 gesamt und 0,2/255 am Lautsprecher; GPU-Sichtprüfung beider Bilder 5/5 ohne Fehlerbild. Server-PID blieb 3070034.
- **Belege:** _work/qa/r2-soundtrack-18104/{lauf.log,01-stube.png,02-panel.png,04-rueckkehr.png,kachel.log,sichtpruefung.md,rms-verlauf.json,pegelkurve.svg}
