# KI-Log: Audio (Runde 3)

Format und Regeln: `ai-log/README.md`.

### 001 · 2026-12-14 00:19 CET · Endzeiten und Test für parallele Eieruhren
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/006-audio-timer.md
- **Ergebnis:** Absolute Endzeiten überstehen inaktive Tabs und Neuladen.
- **Belege:** src/timer/uhr.ts, tests/timer.mjs (UI folgt)

### 002 · 2026-12-14 00:20 CET · Eieruhren für Rezept und Küche mit Alarmleiste
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/006-audio-timer.md
- **Ergebnis:** Gleiche Uhren auf beiden Seiten, sichtbarer Alarm und Bildschirm-Wachschutz während der Küchenarbeit.
- **Belege:** src/timer/index.ts, src/timer/timer.css

### 003 · 2026-12-14 00:22 CET · Papier, Plopp und wiederholte Glocken per Web Audio
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/006-audio-timer.md
- **Ergebnis:** Synthetische Klänge ohne Ladekosten, Alarm wiederholen bis zur Bestätigung.
- **Belege:** src/audio/index.ts, src/audio/ton.css; Touchziele in timer.css

### 004 · 2026-12-14 00:23 CET · O Tannenbaum als leise Musikschleife nach Knopfdruck
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/006-audio-timer.md
- **Ergebnis:** Lyria erst auf Wunsch laden, 1,8 s Überblendung und 5 ms Randfades vermeiden einen harten Wechsel.
- **Belege:** ffmpeg: 87,2 s, 112 kbit/s, PCM16-Sprung links/rechts 83/87

### 005 · 2026-12-14 00:25 CET · Ton und Navigation auf beiden Bildschirmgrößen prüfen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/006-audio-timer.md
- **Ergebnis:** Das kleine Buch braucht Platz links für das Lesezeichen; die Suite prüft Musikstart und Navigation per Chip.
- **Belege:** tests/timer.mjs: 390 und 1440, je 240/540/180 s, ein Ablauf, keine Fehler

### 006 · 2026-12-14 00:27 CET · GPU- und Schnittstellenprüfung
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/006-audio-timer.md
- **Ergebnis:** Lokale Einbindung mit Kochbuch, Rezeptdaten und Basisstil: 27 Rezepte, 111 passende Eieruhren. Wake Lock einmal erhalten und freigegeben, eine Benachrichtigung, Vibration angefordert, 16 Oszillatoren für zwei Glocken in 10,5 s.
- **Belege:** npm run build; tests/timer.mjs (390×844, 1440×900, 0 Konsolenfehler); lokale GPU-Proben _work/qa/r3-audio-timer/

### 007 · 2026-12-14 00:38 CET · Offline-Hülle mit relativem Manifest und Build-Kennung
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/011-audio-pwa-timer.md
- **Ergebnis:** Die Build-Liste trennt die Buchhülle von Medien und spart große Rezeptfotos beim Installieren aus.
- **Belege:** public/sw.js, public/manifest.webmanifest, pwa/vite-plugin-sw.ts; je zwei Ergänzungen in vite.config.ts und index.html

### 008 · 2026-12-14 00:39 CET · Aktualisierungen anbieten und Timer über den Worker melden
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/011-audio-pwa-timer.md
- **Ergebnis:** Kein automatisches Neuladen während des Backens; erste Fotos nach Übernahme sichern.
- **Belege:** src/pwa/index.ts, src/pwa/pwa.css, src/timer/index.ts

### 009 · 2026-12-14 00:40 CET · Offline-Test unter Pages-Pfad mit geleertem HTTP-Cache
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/011-audio-pwa-timer.md
- **Ergebnis:** Den tatsächlichen Scope, die Offline-Navigation und das große Rezeptfoto prüfen; Plugin-Import für den nativen Vite-Loader präzisieren.
- **Belege:** tests/pwa.mjs; vite.config.ts:2

### 010 · 2026-12-14 00:40 CET · Offline-Prüfung mit Chromium im privaten Kontext absichern
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/011-audio-pwa-timer.md
- **Ergebnis:** Den eingeschränkten Playwright-Kontext ausweisen, echte Manifestfehler weiterhin ablehnen.
- **Belege:** tests/pwa.mjs:38; drei gültige Icons und 1024 px Rezeptfoto offline mit 009 und 012.

### 011 · 2026-12-14 00:41 CET · Schnellwahl und Backzeiten für die Eieruhren ergänzen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/011-audio-pwa-timer.md
- **Ergebnis:** Zwei Eingabezeilen, direkt startbare Zeiten und ein illustrierter Hinweis nutzen die leere Buchseite. Rezeptzeiten stehen ab 700 px zu zweit.
- **Belege:** src/timer/index.ts, src/timer/timer.css

### 012 · 2026-12-14 00:42 CET · Touch-Timer und Systemmeldungen auf drei Geräten prüfen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/011-audio-pwa-timer.md
- **Ergebnis:** Schnellwahl und typische Zeiten antippen, drei Uhren prüfen und die Meldung direkt vom aktiven Worker lesen.
- **Belege:** tests/timer.mjs: 390, 820 und 1440 px, 480/600/360 s, ein Alarm je Gerät, keine Fehler

### 013 · 2026-12-14 00:45 CET · Hinweis zur kürzeren Backzeit über die Auswahlliste setzen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/011-audio-pwa-timer.md
- **Ergebnis:** Der Hinweis lag auf dem Handy hinter der Sprechblase und muss vor dem Antippen lesbar sein.
- **Belege:** src/timer/index.ts:123, src/timer/timer.css; GPU-Befund 390×844

### 014 · 2026-12-14 00:47 CET · Offline-, Update- und GPU-Abnahme
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/011-audio-pwa-timer.md
- **Ergebnis:** Integrationsbuild mit 009 (c986a90), Icons 012 und lokal eingebundener PWA: 22 Hüllendateien, 37 Medien gelistet, große Fotos separat. Keine Installierbarkeitsfehler im regulären Chromium-Kontext, im privaten nur in-incognito. Test-Update nach Bestätigung mit einer weiterlaufenden Eieruhr und genau einem verbleibenden eigenen Cache.
- **Belege:** npm run build; tests/pwa.mjs und tests/timer.mjs Exit 0; Foto 1024 px offline, Touch 390/820/1440, GPU _work/qa/r3-audio-pwa/.

### 015 · 2026-12-14 01:07 CET · Gezeichnete Sanduhren zeigen den Füllstand der Eieruhren
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/017-audio-gestaltung-timer.md
- **Ergebnis:** Tuschekonturen und Stechpalmen ersetzen den Ring, der Sand folgt der Restzeit. Die Leeransicht verwendet die vorhandene Illustration.
- **Belege:** src/timer/sand.ts, index.ts, timer.css; GPU-Vorherbilder unter _work/qa/r3-audio-gestalt/vorher/

### 016 · 2026-12-14 01:08 CET · Rezeptzeiten mit Zeitleiste und gespeicherter Folge starten
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/017-audio-gestaltung-timer.md
- **Ergebnis:** Die nächste Uhr beginnt zur Endzeit der vorherigen; Pause und Verlängerung verschieben die Folge, Stopp verwirft den Rest.
- **Belege:** src/timer/uhr.ts, index.ts, timer.css

### 017 · 2026-12-14 01:09 CET · Große Lebkuchenzeiten und Backkarten mit Rezeptfotos
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/017-audio-gestaltung-timer.md
- **Ergebnis:** Die Backzeiten bleiben unter aktiven Uhren zugänglich. Die Schnellwahl hat sieben kreisrunde 54-Pixel-Touchziele.
- **Belege:** src/timer/index.ts, timer.css

### 018 · 2026-12-14 01:09 CET · Globale Feldgestaltung für Name und Minuten übernehmen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/017-audio-gestaltung-timer.md
- **Ergebnis:** Nur die Platzierung im Raster bleibt lokal; Farbe, Rand, Schrift und Innenabstand kommen aus basis.css.
- **Belege:** src/timer/timer.css, src/timer/index.ts

### 019 · 2026-12-14 01:09 CET · Mini-Sanduhren mit Restzeit in die Timer-Leiste setzen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/017-audio-gestaltung-timer.md
- **Ergebnis:** Im schmalen Kopf stehen Glas und Ziffern übereinander. Die Leiste bleibt seitlich verschiebbar.
- **Belege:** src/timer/index.ts und timer.css

### 020 · 2026-12-14 01:12 CET · Serienstart, Pause und Ablauf auf drei Touchgrößen prüfen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/017-audio-gestaltung-timer.md
- **Ergebnis:** Der Test prüft die Folge auch nach Reload und über mehrere verstrichene Schritte sowie Sanduhren, Fotokarten und Touchgrößen.
- **Belege:** tests/timer.mjs: Folge 1/45/3/11 auf allen Geräten

### 021 · 2026-12-14 01:14 CET · Dritte Sanduhr oberhalb der Ausblendung halten
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/017-audio-gestaltung-timer.md
- **Ergebnis:** Name und Restzeit teilen sich eine Zeile. Der Test misst die Reserve vor dem unteren Seitenrand.
- **Belege:** tests/timer.mjs: 65/65/98 px Restplatz bei 54 px Ausblendung

### 022 · 2026-12-14 01:17 CET · Mit globalem Feldstil Platz vor dem Scrollhinweis sichern
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/017-audio-gestaltung-timer.md
- **Ergebnis:** Die Lichterkette benötigt 24 px mehr Höhe. Nur bei mindestens drei Uhren rücken Titel und Formular enger zusammen.
- **Belege:** src/timer/timer.css; GPU-Probe mit fx cc2f9ab und nur dessen oberem Leistenversatz: 59/65/74 px Reserve.

### 023 · 2026-12-14 01:18 CET · Vier verblindete Bildpaare und Offline-Test
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT; Bildprüfung openai/gpt-5
- **Prompt/Auftrag:** prompts/017-audio-gestaltung-timer.md; Welche Seite wirkt mehr wie eine liebevoll gestaltete Kochbuch-Seite und warum? Bitte A oder B und einen kurzen Satz.
- **Ergebnis:** Vier von vier für die neue Seite: B/A/A/B bei Handy leer, Handy voll, Handy Rezept, Desktop Rezept. Jeweils die per Bildhash gesetzte Position ab-3.png vor der Auswertung des Schlüssels beurteilt.
- **Belege:** GPU _work/qa/r3-audio-gestalt/final; tests/timer.mjs und tests/pwa.mjs Exit 0; Touch 390/820/1440, Rezeptfoto 1024 px offline.

### 024 · 2026-12-14 01:55 CET · Eigenen Speicherplatz für die Zubereitungsfolge vorsehen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/023-audio-ablauf-klassik.md
- **Ergebnis:** Freie Eieruhren bleiben unabhängig vom geführten Ablauf.
- **Belege:** src/core/store.ts:10

### 025 · 2026-12-14 01:55 CET · Ablaufwechsel im Ereignisvertrag ergänzen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/023-audio-ablauf-klassik.md
- **Ergebnis:** Seite und Leiste erhalten dieselbe aktuelle Schrittnummer.
- **Belege:** src/core/events.ts

### 026 · 2026-12-14 01:56 CET · Geführte Zubereitung mit Endzeiten und Handarbeit modellieren
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/023-audio-ablauf-klassik.md
- **Ergebnis:** Arbeit wartet auf Bestätigung, zeitgebundene Schritte holen verpasste Wechsel nach. Die Suite prüft echte Rezepte per Touch und Zeitsprung.
- **Belege:** src/timer/ablauf.ts, uhr.ts, tests/ablauf.mjs (Anzeige folgt)

### 027 · 2026-12-14 01:57 CET · Ablauf in der Zubereitung und als ersten Chip zeigen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/023-audio-ablauf-klassik.md
- **Ergebnis:** Bestehende und neue Rezeptseiten erhalten die kompakte Anzeige. Die Leiste reserviert den linken Bereich nur einmal.
- **Belege:** src/timer/ablauf.ts, ablauf.css, index.ts, timer.css

### 028 · 2026-12-14 02:02 CET · Vier normalisierte Lyria-Arrangements für das Kaminzimmer
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/023-audio-ablauf-klassik.md
- **Ergebnis:** Neue Aufnahmen nach gemeinfreien Vorlagen mit Streichern, 112 kbit/s und nach MP3-Kodierung jeweils −18,0 LUFS.
- **Belege:** ai-log/assets.jsonl, public/audio/klassik-1 bis 4, FFmpeg ebur128 und showspectrumpic

### 029 · 2026-12-14 02:03 CET · Klassik mischen und mit drei Sekunden Überblendung spielen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/023-audio-ablauf-klassik.md
- **Ergebnis:** Die ältere Spieluhrschleife weicht vier Streicherstücken. Zwei Spieler wechseln ohne direkte Wiederholung; Titel und Jahr stehen im Tonmenü.
- **Belege:** src/audio/klassik.ts, index.ts, ton.css; tests/timer.mjs prüft Überlappung und Einzelstart in der Zubereitung.

### 030 · 2026-12-14 02:07 CET · Restzeit auch bei langen Rezeptnamen sichtbar halten
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/023-audio-ablauf-klassik.md
- **Ergebnis:** Schrittnummer und Zeit erhalten eine eigene Spalte; der Sand folgt der verbliebenen Zeit.
- **Belege:** src/timer/ablauf.ts, ablauf.css

### 031 · 2026-12-14 02:11 CET · Freie Eieruhren ins kürzere Buchformat einpassen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/023-audio-ablauf-klassik.md
- **Ergebnis:** Ab der dritten Uhr rückt die Eingabe in eine Zeile, damit das Ende der dritten Karte sichtbar bleibt.
- **Belege:** src/timer/timer.css; Integrationsprobe mit 021

### 032 · 2026-12-14 03:25 CET · Eine Startaktion statt konkurrierender Schrittknöpfe anbieten
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/034-audio-ablauf-klar.md
- **Ergebnis:** Die Schrittliste wird Lesetext mit Zeitangaben. Nur das aufklappbare Menü stellt eine Einzeluhr, ohne das frühere Uhrsymbol.
- **Belege:** src/timer/schritte.ts, ablauf.ts, ablauf.css, tests/timer.mjs

### 033 · 2026-12-14 03:26 CET · Aktuellen Schritt mit Weiter-Taste oder laufender Sanduhr zeigen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/034-audio-ablauf-klar.md
- **Ergebnis:** Die Steuerung bleibt oben, Handarbeit wird nur am aktiven Schritt bestätigt. Der Schrittwechsel scrollt ausschließlich im Blatt und berücksichtigt reduzierte Bewegung.
- **Belege:** src/timer/ablauf.ts, ablauf.css

### 034 · 2026-12-14 03:26 CET · Abschluss mit Neustart und Backkorb anzeigen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/034-audio-ablauf-klar.md
- **Ergebnis:** Das Ende des letzten Schritts unterscheidet sich sichtbar vom Abbruch. Die Fertig-Ansicht bleibt für den aktuellen Besuch erhalten.
- **Belege:** src/timer/ablauf.ts, ablauf.css

### 035 · 2026-12-14 03:32 CET · Touchpfad bis zum Abschluss und Neustart prüfen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/034-audio-ablauf-klar.md
- **Ergebnis:** Die Suite prüft den einzigen Einstieg, Schrittwechsel, den Countdown nach Neuladen, Fokus und Abschluss auf drei Bildschirmgrößen.
- **Belege:** tests/ablauf.mjs; erster Handy-Durchlauf erfolgreich, Gesamtlauf wird wiederholt

### 036 · 2026-12-14 03:32 CET · Countdown zusammenhalten und Weiter deutlich absetzen
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT
- **Prompt/Auftrag:** prompts/034-audio-ablauf-klar.md
- **Ergebnis:** Kein Umbruch mitten in der Restzeit. Der dunkelgrüne Weiterknopf hebt sich vom Blatt ab; die Stempelklassen der Engine bleiben erhalten.
- **Belege:** src/timer/ablauf.css, ablauf.ts, tests/ablauf.mjs

### 037 · 2026-12-14 03:42 CET · GPU- und Verständnistest des geführten Backens
- **Agent/Rolle:** schneekugel-audio / Audio
- **Modell/Tool:** OpenAI ChatGPT; Bildprüfung openai/gpt-5
- **Prompt/Auftrag:** prompts/034-audio-ablauf-klar.md; Was passiert, wenn ich hier tippe? Ist klar, wie man das Rezept Schritt für Schritt backt?
- **Ergebnis:** Handybild: geführter Ablauf und automatische Uhren erkannt. Die Buchnavigation unten wurde als Schrittwechsel interpretiert; Erledigt im Arbeitsschritt selbst ist klar erkennbar. Hinweis an Lead: tests/rezept.mjs erwartet noch alte Einzelknöpfe und Abhaken.
- **Belege:** npm run build; tests/ablauf.mjs und tests/timer.mjs: 390/820/1440, Start 1, Fertig und Fokus true, Rest 750/180 s, keine Fehler; _work/qa/r3-audio-klar/
