# KI-Log: World-Builder (3D) (Runde 3)

Format und Regeln: `ai-log/README.md`. In Runde 3: World (Bilder 004/012, Egg 005, Planer 008/013).

### 001 · 2026-12-14 00:12 CET · Egg: Spielkern
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/005-world-egg.md
- **Ergebnis:** Dialog, Konami, sechs Helfer, vier Extras, Gold und Offline-Ertrag
- **Belege:** src/egg

### 002 · 2026-12-14 00:13 CET · Egg: Stimme
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/005-world-egg.md
- **Ergebnis:** ffmpeg -v error -i _work/assets/r3-egg/hohoho-tts-standard.wav -af 'atrim=end=0.335,volume=7:enable=lt(t\,0.10),afade=t=out:st=0.26:d=0.075,apad=whole_len=9261,aloop=loop=2:size=9261,asetrate=18000,aresample=22050,aecho=0.86:0.91:68|134:0.21|0.09' -b:a 80k runde-3-webapp/public/audio/hohoho.mp3
- **Belege:** ai-log/assets.jsonl

### 003 · 2026-12-14 00:15 CET · Egg: neun WebP
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/005-world-egg.md
- **Ergebnis:** Drei KI-Motive, darunter ein Symbolbogen. Freistellung mit analyze_image geprüft.
- **Belege:** ai-log/assets.jsonl

### 004 · 2026-12-14 00:16 CET · Egg: GPU-Suite
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/005-world-egg.md
- **Ergebnis:** CDP-Wischfolgen, Taps, Audiostart und Spielstand; Alpha des Hauses quantisiert.
- **Belege:** tests/egg.mjs

### 005 · 2026-12-14 00:19 CET · Egg: Zusammenspiel
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/005-world-egg.md
- **Ergebnis:** Rätsel im Impressum, Ruhemodus, stabiler Bonus und Selektoren.
- **Belege:** src/egg/index.ts

### 006 · 2026-12-14 00:21 CET · Egg: Touch am Einband
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/005-world-egg.md
- **Ergebnis:** Mit Buch und Basisstil lokal in main eingehängt: alle drei Geräte grün, keine Fehler.
- **Belege:** npm run build; SHIPIT_PORT=18255 node tests/egg.mjs unter Sperre; _work/qa/r3-world-egg

### 007 · 2026-12-14 00:22 CET · Egg: Partikel und Offline-Test
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/005-world-egg.md
- **Ergebnis:** Ein gemeinsamer Animationslauf. Offline-Test mit neun Stunden Abstand.
- **Belege:** tests/egg.mjs
### 001 · 2026-12-14 00:11 CET · Leineneinband, nahtloses Papier und gemusterter Vorsatz
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, PIL
- **Prompt/Auftrag:** prompts/004-realismus-bilder.md
- **Ergebnis:** einband, papier, vorsatz
- **Belege:** 3 WebP mit SHA256 in assets.jsonl

### 002 · 2026-12-14 00:13 CET · Rezeptfotos von Vanillekipferln bis Elisenlebkuchen
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, PIL
- **Prompt/Auftrag:** prompts/004-realismus-bilder.md
- **Ergebnis:** vanillekipferl, zimtsterne, butterplaetzchen, spitzbuben, elisenlebkuchen
- **Belege:** 10 WebP mit SHA256 in assets.jsonl

### 003 · 2026-12-14 00:16 CET · Rezeptfotos von Spekulatius bis Engelsaugen
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, PIL
- **Prompt/Auftrag:** prompts/004-realismus-bilder.md
- **Ergebnis:** spekulatius, kokosmakronen, schwarz-weiss-gebaeck, pfeffernuesse, engelsaugen
- **Belege:** 10 WebP mit SHA256 in assets.jsonl

### 004 · 2026-12-14 00:16 CET · Nussecken, veganes Gebäck und Mandelplätzchen
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, PIL
- **Prompt/Auftrag:** prompts/004-realismus-bilder.md
- **Ergebnis:** nussecken, hafer-cranberry-kekse, vegane-lebkuchenmaenner, vegane-vanillekipferl, mandelplaetzchen-ohne-zucker
- **Belege:** 10 WebP mit SHA256 in assets.jsonl

### 005 · 2026-12-14 00:18 CET · Crinkles, Stollen, Gugelhupf und Bratapfel
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, PIL
- **Prompt/Auftrag:** prompts/004-realismus-bilder.md
- **Ergebnis:** schoko-crinkles-glutenfrei, christstollen, veganer-stollen, lebkuchen-gugelhupf, bratapfel
- **Belege:** 10 WebP mit SHA256 in assets.jsonl

### 006 · 2026-12-14 00:20 CET · Fünf Festessen vom Ofenrotkohl bis zur Maronensuppe
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, PIL
- **Prompt/Auftrag:** prompts/004-realismus-bilder.md
- **Ergebnis:** ofen-rotkohl, kartoffelkloesse, linsen-nuss-braten, lachs-kraeuterkruste, maronensuppe
- **Belege:** 10 WebP mit SHA256 in assets.jsonl

### 007 · 2026-12-14 00:21 CET · Kinderpunsch und heiße Schokolade in zwei Größen
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, PIL
- **Prompt/Auftrag:** prompts/004-realismus-bilder.md
- **Ergebnis:** kinderpunsch, heisse-schokolade
- **Belege:** 4 WebP mit SHA256 in assets.jsonl

### 008 · 2026-12-14 00:32 CET · Gesperrte Helfer dimmen und Nikolaus sprechen lassen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/008-world-planer.md
- **Ergebnis:** Helle Kacheln und rote Preise ersetzen störende Streichungen.
- **Belege:** src/egg/egg.css

### 009 · 2026-12-14 00:33 CET · Backkorb speichern und Korbzahl in der Leiste anzeigen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/008-world-planer.md
- **Ergebnis:** Rezeptseiten und Planer teilen Faktoren über die Ereignis-API.
- **Belege:** src/planer

### 010 · 2026-12-14 00:33 CET · Backkorb als Buchseite mit Mengenreglern öffnen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/008-world-planer.md
- **Ergebnis:** Große Touchfelder passen Stückzahlen und Portionen direkt an.
- **Belege:** src/planer

### 011 · 2026-12-14 00:34 CET · Zutaten nach Abteilung bündeln und Vorräte abziehen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/008-world-planer.md
- **Ergebnis:** Ein gemeinsamer Zettel lässt sich abhaken, teilen und ohne Buchrahmen drucken.
- **Belege:** src/planer

### 012 · 2026-12-14 00:35 CET · Kühlzeit, Handarbeit und Ofenspuren als Backplan verteilen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/008-world-planer.md
- **Ergebnis:** Wartezeiten lassen Platz für andere Teige, Temperaturwechsel belegen den Ofen zehn Minuten.
- **Belege:** src/planer

### 013 · 2026-12-14 00:36 CET · Planer mit Touch, Druck und parallelen Öfen prüfen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/008-world-planer.md
- **Ergebnis:** Labels und Vorrat bleiben auch beim Wischblättern antippbar.
- **Belege:** tests/planer.mjs

### 014 · 2026-12-14 00:39 CET · Startzeit per Tipp ändern und Rezeptseiten-API anbinden
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/008-world-planer.md
- **Ergebnis:** Viertelstunden sind auch ohne Eingabe erreichbar. Suite prüft zusätzlich gemischte Einheiten und den Teilen-Aufruf.
- **Belege:** src/planer

### 015 · 2026-12-14 00:40 CET · Miniaturen nur einmal aus dem Bilderordner liefern
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/008-world-planer.md
- **Ergebnis:** Vite benötigt nur die Pfade für die Fallback-Prüfung, keine Kopien im Asset-Bundle.
- **Belege:** src/planer/backkorb.ts

### 016 · 2026-12-14 00:42 CET · Planer und Klicker im Kochbuch geprüft
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/008-world-planer.md
- **Ergebnis:** Integrationskopie mit main ef47ba7 und planer.init vor buch.init: drei Touchgrößen, 405 g Butter, sieben Bleche, 14:00 bis 17:12, je null Fehler. Teilen über Zwischenablage und simuliertes Share-Ziel; Druck per print-Medium.
- **Belege:** npm run typecheck; npm run build; SHIPIT_PORT=18256 unter Sperre: node tests/planer.mjs, PLANER_GPU=1 node tests/planer.mjs, node tests/egg.mjs; _work/qa/r3-world-planer/
### 015 · 2026-12-14 00:39 CET · Kochbuch-Icons für PWA und Browser
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/012-realismus-appbilder.md
- **Ergebnis:** bilder/app/icon-192.png, bilder/app/icon-512.png, bilder/app/icon-maskable-512.png, favicon.png
- **Belege:** SHA256 in assets.jsonl; Kochbuch-Icons für PWA und Browser

### 016 · 2026-12-14 00:40 CET · Weihnachtskochbuch als Vorschau beim Teilen
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/012-realismus-appbilder.md
- **Ergebnis:** bilder/app/vorschau.jpg
- **Belege:** SHA256 in assets.jsonl; Weihnachtskochbuch als Vorschau beim Teilen

### 017 · 2026-12-14 00:43 CET · Vier Kapitelbilder in Gouache
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/012-realismus-appbilder.md
- **Ergebnis:** bilder/deko/kapitel-plaetzchen.webp, bilder/deko/kapitel-kuchen.webp, bilder/deko/kapitel-festessen.webp, bilder/deko/kapitel-getraenke.webp
- **Belege:** SHA256 in assets.jsonl; Vier Kapitelbilder in Gouache

### 018 · 2026-12-14 00:43 CET · Weidenkorb und Sanduhr für leere Seiten
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/012-realismus-appbilder.md
- **Ergebnis:** bilder/deko/leer-korb.webp, bilder/deko/leer-eieruhr.webp
- **Belege:** SHA256 in assets.jsonl; Weidenkorb und Sanduhr für leere Seiten

### 024 · 2026-12-14 00:47 CET · Besorgte Zutaten und Vorräte eindeutig unterscheiden
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/013-world-planer-feinschliff.md
- **Ergebnis:** Häkchen kennzeichnen Einkäufe. Ein Haus verschiebt offene Zeilen in den Vorrat; Liste teilen unterscheidet sich vom Seitenlink.
- **Belege:** src/planer/einkauf.ts

### 025 · 2026-12-14 00:48 CET · Nur offene Einkaufszeilen mit Datum drucken
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/013-world-planer-feinschliff.md
- **Ergebnis:** Besorgtes und Vorräte entfallen samt leeren Abteilungen. Offene Posten erhalten leere Kästchen.
- **Belege:** src/planer/einkauf.ts

### 026 · 2026-12-14 00:48 CET · Rezept- und Ofenspuren auf einer Minutenachse zeichnen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/013-world-planer-feinschliff.md
- **Ergebnis:** Schraffuren zeigen Wartezeit, rote Balken die einzelnen Backvorgänge. Feste Titel begleiten das horizontale Scrollen.
- **Belege:** src/planer

### 027 · 2026-12-14 00:49 CET · Backschritte verdichten und Heizart separat wählen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/013-world-planer-feinschliff.md
- **Ergebnis:** Zeitspannen und Farbpunkte verbinden die Schritte mit den Spuren. Der nächste Start wird im laufenden Tagesplan hervorgehoben.
- **Belege:** src/planer/backplan.ts

### 028 · 2026-12-14 00:51 CET · Ofenbalken, Temperaturwechsel und Teigruhe nachmessen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/013-world-planer-feinschliff.md
- **Ergebnis:** Pixelgrenzen belegen getrennte Ofenbelegungen. Eine echte horizontale Touchgeste prüft das Scrollen ohne Blättern.
- **Belege:** tests/planer.mjs

### 029 · 2026-12-14 00:54 CET · Endzeit in der Achse zeigen und Kontraste verstärken
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/013-world-planer-feinschliff.md
- **Ergebnis:** Größere Spurbeschriftungen und der Endzeitpunkt erleichtern die Orientierung. Der letzte laufende Schritt bleibt markiert.
- **Belege:** src/planer

### 030 · 2026-12-14 00:57 CET · Planer-Feinschliff im Kochbuch geprüft
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/013-world-planer-feinschliff.md
- **Ergebnis:** SwiftShader und Vulkan: je drei Touchgrößen ohne Fehler. Druck ohne Saft und Abrieb; Endzeit 17:12, Temperaturfolgen 175/140/180 °C, Ofenbalken ohne Überschneidung.
- **Belege:** npm run typecheck; npm run build; SHIPIT_PORT=18257 unter Sperre: node tests/planer.mjs und PLANER_GPU=1 node tests/planer.mjs; _work/qa/r3-world-planer2/

### 035 · 2026-12-14 01:41 CET · Berghütte quer mit Effektankern
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image (openai/gpt-5), Pillow
- **Prompt/Auftrag:** prompts/019-realismus-huette-bilder.md
- **Ergebnis:** KI, 1376×768 auf 2560×1440 skaliert, Tischanteil angepasst, WebP Q84. public/bilder/huette/quer/{szene.webp,anker.json}. Rohbild: „Sehr fotorealistisch und gemütlich: Kamin links, Glut im separaten Backofen, verschneites Fenster, geschmückter Baum mit Zuckerstangen, Lametta und handgemachten Anhängern. Mehl und Backwerkzeug sichtbar, Tischmitte frei. Keine Schrift; kleine KI-Unsauberkeit: Mehlverteilung wirkt etwas künstlich.“ Vergleich: openai/gpt-5-image nicht mehr verfügbar (404), deshalb openai/gpt-5.4-image-2, gleicher Prompt: „Fotorealistisches, gemütliches Hütteninterieur: Kamin und separater Holzofen, Schneefenster, Weihnachtsbaum mit Zuckerstangen, Lametta und handgemachtem Schmuck. Mehl und Backzeug links; Tischmitte frei. Keine sichtbare Schrift, keine klaren KI-Artefakte. 16:9-Mittelschnitt problemlos möglich.“ Gemini bevorzugt wegen breiterer Quelle und Lichtpunkten. Endbild: „Fotorealistisch und gemütlich: Kamin und separater Holzofen mit Glut; draußen Schneefenster. Christbaum mit Zuckerstangen, Lametta, handgefertigten Anhängern. Mehl und Backwerkzeuge, Eier, Zimt; Tischmitte bewusst frei. Keine sichtbare Schrift. Keine eindeutigen KI-Fehler, höchstens leicht gleichmäßige Mehlverteilung.“ Anker: „Ringe falsch: liegen auf Ornamenten, nicht auf leuchtenden Baumlichtern. Auf echte Lichter korrigieren. Sonst alles korrekt. Abzugpunkt (magenta) korrekt.“ Nach Korrektur im Ausschnitt: „Licht (Kerzen).“ Gesamt: „Cyan: nein; Magenta: ja; Gelb: ja; Grün: ja; weiße Buchzone: ja.“ Feuerrahmen erweitert und im Ausschnitt geprüft, ob zentrale Flammen umfasst: „Ja.“
- **Belege:** SHA256 in assets.jsonl; _work/qa/r3-huette/anker-quer.png

### 036 · 2026-12-14 01:47 CET · Berghütte hoch mit Effektankern
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image (openai/gpt-5), Pillow
- **Prompt/Auftrag:** prompts/019-realismus-huette-bilder.md
- **Ergebnis:** KI, Referenz quer/szene.webp, 704×1520 auf 1080×2340 skaliert, Tischanteil angepasst, WebP Q80. public/bilder/huette/hoch/{szene.webp,anker.json}. Versuch 1: „Fotorealistischer, gemütlicher Raum: Kamin und separater Ofen mit Glut; Schneefenster. Weihnachtsbaum mit Zuckerstangen, Lametta und handgemachten Anhängern. Mehlspuren, Ausstecher, Eier, Gewürze; Tischmitte frei. Keine Schrift sichtbar. Mögliche KI-Fehler: uniformes Mehl, zu gleichmäßiges Lametta-Licht, leicht malerisches Fenster, geringe Tiefenschärfe-Inkonsistenzen.“ Versuch 2: „Fotorealistisch, sehr gemütlich: Kamin und separater Holzofen mit Glut; draußen Schneefenster. Weihnachtsbaum mit Zuckerstangen und Lametta. Handarbeits-/Backszene: Mehl, Eier, Ausstecher, Zimt. Tischmitte frei. Keine sichtbare Schrift; minimale KI-Artefakte.“ Versuch 3 gewählt wegen 9 klarer Lichtpunkte: „Fotorealistisch, sehr gemütlich: Kamin und separater Holzofen mit Glut, Schneefenster. Weihnachtsbaum mit Zuckerstangen, Lametta, handgefertigten Strohsternen, Äpfeln. Mehlspuren, Ausstecher, Nudelholz; Tischmitte frei. Keine sichtbare Schrift; keine auffälligen KI-Fehler.“ Endbild: „Fotorealistische, gemütliche Hüttenszene: Kaminfeuer, separater Ofen mit Glut, verschneites Fenster; Weihnachtsbaum mit Zuckerstangen, Lametta, handgefertigten Anhängern. Mehlspuren, Ausstecher, Zimt auf rustikalem Tisch; Mitte frei. Keine Schrift sichtbar; mögliche KI-Artefakte: unklare Proportionen/Ausstecher, leicht weichgezeichnete Kanten.“ Anker: „cyan Feuer: ja; magenta Ofenglut: teils – Rechteck korrekt, Ring falsch; gelb Fenster: ja; grün Baum: ja; Ringe auf Baumlichtern: ja; weiß Tischmitte: ja. Abzugspunkt magenta: ja, wegen fehlplatziertem Ring.“ Nach Korrektur um 8 px rechts und 6 px hoch: „Ja. Das magenta Rechteck markiert die Glut im Feuerraum. Der Kreis liegt am Rauchabzug/Ofenrohr über der Kuppel – das führt Rauch/Heißgase ab, nicht Dampf.“
- **Belege:** SHA256 in assets.jsonl; _work/qa/r3-huette/anker-hoch.png

### 037 · 2026-12-14 01:48 CET · GPU-Stellproben der Berghütte
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / Playwright, analyze_image (openai/gpt-5)
- **Prompt/Auftrag:** prompts/019-realismus-huette-bilder.md
- **Ergebnis:** Desktop: „Ja: Kamin, separater Holzofen, verschneites Fenster, geschmückter Baum, Mehlspuren und Backzeug vorhanden; Tischmitte frei. Die Hütte wirkt fotorealistisch und sehr gemütlich.“ „Ja. Die Buch-Stellprobe liegt vollständig und glaubwürdig auf dem Tisch und verdeckt weder Kamin noch Ofen noch Baum.“ Handy: „Ja: Kamin, separater Ofen, Schneefenster, geschmückter Baum. Mehl und Backzeug (Ausstecher, Nudelholz, Eier, Gewürze) vorhanden; Tischmitte frei. Hütte wirkt fotorealistisch und sehr gemütlich.“ „Ja, die Buch-Stellprobe liegt plausibel vollständig auf dem Tisch und verdeckt weder Kamin, Ofen noch Baum.“
- **Belege:** _work/qa/r3-realismus-huette/{quer,hoch}{,-stellprobe}.png; dist auf Port 18274, leere CSS-Papierfläche, keine Buchintegration

### 038 · 2026-12-14 01:56 CET · Menschenfreie Hütte im Querformat
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image (openai/gpt-5), Pillow
- **Prompt/Auftrag:** 019b – menschenfreies Querbild, Mittelprüfung und neue Anker; Folgeauftrag zu prompts/019-realismus-huette-bilder.md
- **Ergebnis:** Ist irgendwo ein Mensch oder Körperteil zu sehen? JA/NEIN. Versuch 1: „NEIN. Weder am Kamin noch am separaten Backofen mit Glut, im Schneefenster, am Baum mit Zuckerstangen/Lametta/Handarbeit, noch bei Mehl und Backzeug in der freien Mitte ist ein Mensch oder Körperteil sichtbar.“ Ausschnitt: „NEIN. Zwischen Kamin und Ofen ist eine Holzwand mit sichtbaren Rundholz-Enden; unten liegt gestapeltes Feuerholz.“ Versuch 2 (mehr Tischfläche): „NEIN. Weder am Kamin noch am Ofen oder Fenster, am Baum oder am Tisch ist ein Mensch oder Körperteil zu sehen; nur Backutensilien, Eier, Zimt, Tannenschmuck, Feuer, Mehlspuren. Freie Mitte zeigt keine Personen.“ Ausschnitt: „NEIN. Eine brennende Kerze auf dem Sims zwischen Kamin und Ofen.“ Endbild: „NEIN.“ „Perspektive von Tisch/Raum plausibel: Ja.“ Ausschnitt: „NEIN. Sichtbar sind zwei Feuerstellen mit brennendem Holz, Stein- und Holzwände, Holzlager, Kerze auf dem Sims, Ofentür, Tannenzweig mit Deko. Kein Torso oder Pullover.“
- **Belege:** _work/qa/r3-019b/final-mitte.png; assets.jsonl letzter Eintrag

### 039 · 2026-12-14 01:58 CET · Effektanker auf das neue Querbild ausrichten
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image (openai/gpt-5), Pillow
- **Prompt/Auftrag:** 019b – menschenfreies Querbild, Mittelprüfung und neue Anker; Folgeauftrag zu prompts/019-realismus-huette-bilder.md
- **Ergebnis:** Korrektur: Fensterfläche auf freien Teil beschränkt, Lichtpunkte auf neun reduziert und Buchzone auf 58 % angepasst. Detail: „Ja, passt: Cyan auf Feuer, Magenta-Rechteck auf Ofenglut, Magenta-Kreis über dem Ofen am Abzugsrohr.“ Endprüfung: „NEIN. Ja – cyan auf Feuer links, magenta auf Glut, gelb im Fenster, grün auf Baum, weiß auf leerer Tischmitte.“ „Ja, die Buch-Stellprobe liegt plausibel auf dem Tisch und verdeckt keine Hintergrundmotive.“ GPU Desktop: „Mensch/Körperteil: NEIN“; Handy: „Mensch/Körperteil: NEIN.“
- **Belege:** _work/qa/r3-019b/{anker-quer,quer,hoch,quer-stellprobe}.png; dist auf Port 18274, neun Lichtpunkte je Format
### 035 · 2026-12-14 01:45 CET · Hüttenbild und Buchanker gemeinsam auf den Bildschirm projizieren
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/022-world-huette-effekte.md
- **Ergebnis:** Die Bühne nutzt das Format aus Auftrag 019 und berücksichtigt Beschnitt und Parallaxerand.
- **Belege:** src/huette/buehne.ts

### 036 · 2026-12-14 01:46 CET · Flammen und Luftschlieren in einem WebGL-Zug zeichnen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/022-world-huette-effekte.md
- **Ergebnis:** Lokale Rauschfelder und instanzierte Lichtpunkte vermeiden Vollbildshader und zusätzliche Bibliotheken.
- **Belege:** src/huette/licht.ts

### 037 · 2026-12-14 01:46 CET · Kamin, Ofen, Baum und schwebenden Mehlstaub beleben
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/022-world-huette-effekte.md
- **Ergebnis:** Ein gemeinsamer Lichttakt verbindet die Feuerstelle mit Wand und Tisch. Kleine Displays erhalten weniger Partikel.
- **Belege:** src/huette/effekte.ts

### 038 · 2026-12-14 01:47 CET · Hüttenlicht mit Parallaxe und Ruhemodus steuern
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/022-world-huette-effekte.md
- **Ergebnis:** Ein gemeinsamer Takt pausiert im Hintergrund. Nach WebGL-Kontextverlust werden Lichtzug und Textur neu aufgebaut.
- **Belege:** src/huette/index.ts

### 039 · 2026-12-14 01:48 CET · Hüttenbühne auf drei Touchgrößen mit Vulkan prüfen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/022-world-huette-effekte.md
- **Ergebnis:** Drei Sekunden Bildtakt mit kompletter App, isolierte Sequenzen, Ankerprüfung und Stillstand im Ruhemodus.
- **Belege:** tests/huette.mjs

### 040 · 2026-12-14 01:51 CET · Funken aus dem Feuer lösen und die Flammen abdämpfen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/022-world-huette-effekte.md
- **Ergebnis:** Weniger Überstrahlung, individuelle Kerzenrhythmen und Anker im Laufzeitcache. Messung nach Abklingen der Parallaxe.
- **Belege:** src/huette

### 041 · 2026-12-14 01:56 CET · Bild und Anker beim ersten Workerstart zusammen puffern
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/022-world-huette-effekte.md
- **Ergebnis:** Die Übernahme durch den Worker kann vor dem Dekodieren erfolgen. Offline bleibt bei fehlendem Format die Ersatzbühne sichtbar.
- **Belege:** src/huette/buehne.ts

### 042 · 2026-12-14 01:59 CET · Vulkan-Folge und Offline-Wiederkehr mit Bild und Buch
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/022-world-huette-effekte.md
- **Ergebnis:** Kopie 9982fcb mit 019 (2145f41) und 021 (3035d3b), huette vor deko. 181 Frames in 3016–3017 ms auf drei Touchgrößen. Handy 1576145 Bytes, ohne Bilder 223161. PWA samt zusätzlicher Offline-Fotoprüfung grün.
- **Belege:** SHIPIT_PORT=18258 unter Sperre: npm run typecheck; npm run build; node tests/huette.mjs; node tests/pwa.mjs; _work/qa/r3-world-huette/
- **Bildurteil Desktop-Folge (openai/gpt-5):** „Ja: Kaminfeuer und Ofenglut sichtbar, warm und glaubhaft. Funken kaum erkennbar. Baumlichter sichtbar, leicht zu gleichmäßig – etwas künstlich. Mehlstaub vorhanden, aber statisch/zu ordentlich. Lichtflackern nur minimal zwischen den Frames. Insgesamt stimmig, aber leicht ins Inszenierte, nicht kitschig.“
- **Bildurteil Handy-Folge (openai/gpt-5):** „Kaminfeuer und Ofenglut klar sichtbar, wirken warm und plausibel. Funken kaum erkennbar. Baumlichter stimmig, nicht übertrieben. Mehlstaub sichtbar, aber sehr gleichmäßig – etwas gestellt. Lichtflackern lässt sich in Standbildern kaum beurteilen; die drei Zeitpunkte zeigen kaum Veränderung. Insgesamt eher natürlich, leicht inszeniert.“
- **Ausschnitt Handy:** „Drei nebeneinander stehende Aufnahmen eines Kaminfeuers: brennende Holzscheite, lodernde Flammen, aufsteigende Funken, unten Glut; dahinter eine gemauerte Feuerstelle.“
- **Kachel-Maximum** (32 px, Frames 1/8): Desktop gesamt 33,3, Feuer 29,9; Handy gesamt 16,0, Feuer 12,0 von 255.

### 048 · 2026-12-14 02:22 CET · Blockstube und Tischprojektion in Metern aufbauen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** R1 craft.ts 6ebc7a5 und propsWood.ts f09beca, Texturen aus Snapshot fb8fa77. Die Kamera projiziert die Buchfläche für das DOM.
- **Belege:** src/huette/stube

### 049 · 2026-12-14 02:23 CET · R1-Kamin mit Scheiten, Glut und Flammenzungen bauen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** Adaption von fire.ts 1ea69f1 und propsMasonry.ts f21f014: Rauch auch bei brennenden Scheiten, Funken im Brennraum.
- **Belege:** src/huette/stube

### 050 · 2026-12-14 02:23 CET · Backofen mit Ziegelbogen und glimmender Gusstür bauen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** Flackernde Kohlen sitzen hinter den Gitterstäben. Ein Rauchrohr führt bis zur Holzdecke.
- **Belege:** src/huette/stube/ofen.ts

### 051 · 2026-12-14 02:24 CET · R2-Tanne mit Kerzen, Äpfeln und Zuckerstangen schmücken
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** tree-fir.ts f5fd5e5 mit angepasster Nadeldichte und Sterngeometrie aus tree-decor.ts c5fc9c7. Kerzen werden instanziert.
- **Belege:** src/huette/stube

### 052 · 2026-12-14 02:25 CET · Bohlen, Mehlstaub und Backzutaten am Tischrand verteilen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** Die Mitte bleibt für die Seiten frei, die seitlichen Requisiten rücken im Hochformat nach innen.
- **Belege:** src/huette/stube/tisch.ts

### 053 · 2026-12-14 02:25 CET · Feuer, Ofen, Kerzen und Mond beleuchten die Stube
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** ACES-Tonemapping, Schatten am Kamin und indirektes Licht auf der Backfläche folgen dem Takt der Flammen.
- **Belege:** src/huette/stube

### 054 · 2026-12-14 02:26 CET · 3D-Bühne laden und bei schwacher GPU zurückfallen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** 022 bleibt unter ?huette=bild verfügbar. Vier langsame Sekunden auf kleiner Stufe lösen den Wechsel aus. Ohne WebGL2 bleibt das Gemälde.
- **Belege:** src/huette

### 055 · 2026-12-14 02:30 CET · Bühnenvergleich und Zeichenaufrufe auf Vulkan prüfen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** Messung erfordert echten 3D-Pfad und prüft den expliziten Bildmodus separat. Start wartet bei kaltem Vulkan-Kontext auf Wiederherstellung.
- **Belege:** src/huette/index.ts

### 056 · 2026-12-14 02:32 CET · Kontaktschatten setzen und Feuerlicht abstimmen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** Die Tischrequisiten erhalten weiche Auflageschatten. Weniger Umgebungslicht und mehr Mondlicht trennen Wärme und Nacht.
- **Belege:** src/huette/stube

### 057 · 2026-12-14 02:35 CET · Kaminlicht über die Platte führen und Texturen offline laden
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** Nach dem ersten Blindvergleich weniger Grundlicht, tiefere Flammen und eine Tannengirlande am Sims. Texturen bei Offline-Aufruf aus dem Shell-Cache dekodieren.
- **Belege:** src/huette/stube

### 058 · 2026-12-14 02:37 CET · Hüttentexturen unabhängig vom Netzwerkstatus im Cache suchen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** Browser können trotz getrennter Verbindung online melden. Der bereits gefüllte Shell-Cache hat deshalb Vorrang.
- **Belege:** src/huette/stube/raum.ts

### 059 · 2026-12-14 02:45 CET · GPU-Messung und nicht bestandenen Blindvergleich melden
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** Bei 60 FPS und 47 Draw Calls blieben Hütte, Rezept und PWA grün. Blindvergleich ab-3 mit Buch (76161af): Desktop A statt B, Handy B statt A. 0/2, nicht übernehmen. Vite warnt vor 604-kB-Chunk. Quelle der R1-Texturen: f27bcd8, 6cfaa7f, 52f4f31.
- **Belege:** ai-log/01-world.md
### 048 · 2026-12-14 02:13 CET · Weltfotos A – Basler Brunsli bis Polvorones
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket A
- **Ergebnis:** basler-brunsli, pepparkakor, melomakarona, kourabiedes, polvorones
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 049 · 2026-12-14 02:16 CET · Weltfotos A – Ricciarelli bis Piparkoogid
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket A
- **Ergebnis:** ricciarelli, mexican-wedding-cookies, shortbread, krumkake, piparkook
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 050 · 2026-12-14 02:22 CET · Weltfotos A – Matcha-Schneebälle bis Bûche de Noël
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket A
- **Ergebnis:** snowball-matcha, ghoriba, panettone, pandoro, buche-de-noel
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 051 · 2026-12-14 02:24 CET · Weltfotos A – Christmas Pudding bis Rosca de Reyes
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket A
- **Ergebnis:** christmas-pudding, christmas-cake, bolo-rei, roscon-de-reyes, rosca-de-reyes
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 052 · 2026-12-14 02:24 CET · Weltfotos A – Kerststol, Julekake und Makowiec
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket A
- **Ergebnis:** kerststol, julekake, makowiec
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 053 · 2026-12-14 03:14 CET · Weltfotos B – Bejgli bis Fruitcake
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket B
- **Ergebnis:** bejgli, vanocka, kozunak, potica, fruitcake
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 054 · 2026-12-14 03:19 CET · Weltfotos B – Pan de Pascua bis Schoko-Nusskuchen
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket B
- **Ergebnis:** pan-de-pascua, japanese-christmas-cake, black-cake, buccellato, glutenfreier-schoko-nusskuchen
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 055 · 2026-12-14 03:25 CET · Weltfotos B – Risalamande bis Turrón
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket B
- **Ergebnis:** risalamande, riz-a-la-malta, pavlova, tiramisu-weihnacht, turron
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 056 · 2026-12-14 03:25 CET · Weltfotos B – Torrone bis Arroz con leche
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket B
- **Ergebnis:** torrone, marzipankartoffeln, dominosteine, kutia, arroz-con-leche
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 057 · 2026-12-14 03:25 CET · Weltfotos B – Flan, Brigadeiros und Rabanadas
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket B
- **Ergebnis:** coquito-flan, brigadeiros, rabanadas
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 058 · 2026-12-14 03:26 CET · Weltfotos B – WebP-Größen optimiert
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket B
- **Ergebnis:** 23 große Bilder aus den gleichen Originalen in Q70, Kleinversionen unverändert
- **Belege:** 389606 Bytes gespart; SHA256 in assets.jsonl
### 065 · 2026-12-14 03:14 CET · Feuer aus drei weichen Flammenschichten aufbauen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** 030b/1: Phasenversetzte Zungen, körnige Glut und eine stärkere Lichtquelle direkt im Feuerraum.
- **Belege:** src/huette/stube/fire.ts

### 066 · 2026-12-14 03:17 CET · Rinde, Jahresringe und Asche statt glatter Scheite
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** 030b/2: Unregelmäßige Silhouetten und längs aufreißende Rinde, getrennte UV-Bereiche für die Schnittflächen.
- **Belege:** src/huette/stube/scheite.ts

### 067 · 2026-12-14 03:18 CET · Bruchstein facettieren und Ruß am Feuerbogen vertiefen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** 030b/3: Vier Fasensegmente, flächenbezogene UVs, Relief und ein Rußverlauf an der heißen Öffnung.
- **Belege:** src/huette/stube/mauer.ts

### 068 · 2026-12-14 03:18 CET · Bohlen variieren, Gusseisen mattieren und Nadeln auffächern
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** 030b/4: Unregelmäßige Schattenfugen, rußiges Eisen mit Rauheit 0,89 sowie kleine matte Hagebutten zwischen feinen Nadeln.
- **Belege:** src/huette/stube/ofen.ts

### 069 · 2026-12-14 03:23 CET · Kaminreflex, Kontaktschatten und warmes HDR-Bloom ergänzen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** 030b/5: Warmlicht-Schwelle nach R1 post.ts fbf86e0, Viertelauflösung und zwei Durchläufe. Renderstatistik zählt Posteffekte mit.
- **Belege:** src/huette/stube/atmosphaere.ts

### 070 · 2026-12-14 03:26 CET · Schneeanker auch mit der 3D-Hütte offline bereitstellen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** 030b: Die beiden kleinen Ankerdateien gelangen nach der ersten Worker-Übernahme in den Laufzeitcache, ohne die Bildfassung zu laden.
- **Belege:** src/huette/index.ts

### 071 · 2026-12-14 03:32 CET · 030b: Vergleich der 3D-Stände und Leistung
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/030-world-huette-3d.md
- **Ergebnis:** a50aa67 gegen 4be7285, jeweils ab-3: zweimal A = nachher. Auf 83c6a4d (nur Cache ergänzt) Tests auf vier Formaten je 60 FPS und 63 Calls, Offline-Test grün.
- **Belege:** SHIPIT_PORT=18259 unter Sperre: npm run typecheck; npm run build; node tests/huette.mjs; node tests/pwa.mjs; _work/qa/r3-world-huette3d-030b/
- **A/B-Frage** (openai/gpt-5): Welche Szene wirkt mehr wie eine echte, gemütliche Berghütte, in der das Feuer wirklich brennt? Wähle A oder B mit kurzer Begründung.
- **Desktop**, Schlüssel 5/Desktop/schluessel.json, ab-3, Seed 3954139399: „A – Die Flammen wirken unregelmäßiger und heller, und ihr warmes Glühen färbt Steine, Tisch und Umgebung. In B sind die Flammen flacher und die Beleuchtung wirkt gleichmäßiger und weniger wie echtes Feuer.“
- **Handy**, Schlüssel 5/Handy/schluessel.json, ab-3, Seed 2036011210: „A – Die warme, diffuse Lichtstimmung und der stärkere Feuerschein auf Wänden und Buch wirken natürlicher. In B ist das Licht flacher und kühler, wodurch das Feuer weniger „lebendig“ wirkt.“
- **Einschränkung:** Mit Buch unterscheidet sich auch die Dekoration seit dem Main-Merge. Im vergrößerten Ausschnitt bleiben regelmäßige Formen an Rinde, Steinen und Nadeln sichtbar. Kachel-Maxima (32 px): Desktop Buch 169,0, Kamin 176,2, Handy Buch 67,1, Kamin 88,6 von 255.

### 078 · 2026-12-14 04:38 CET · 036: Kaminvergleich vor dem Umbau
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036-world-feuer-r1.md
- **Ergebnis:** R1 eigener GPU-Nahblick über debug und R3 Stand 38dcc09 (nur Briefings seit 215857a). Vier R1-Zungen und Licht übernehmen, Goldton und Glut erhalten.
- **Belege:** _work/qa/r3-world-feuer/R1-R3-Vorher.png
- **Bildkritik vor dem Umbau (openai/gpt-5), wörtlich:**

> Nicht zutreffend: Das rechte Feuer wirkt glaubwürdiger.
>
> - Form: rechts unregelmäßige, fransige Flammenzungen; links glatte, vereinfachte Silhouetten.
> - Farbe: rechts gelb‑orange mit Helligkeitsverlauf und dunkleren Rändern; links fast weißlich, wenig Variation.
> - Licht: rechts warmes, abgestuftes Aufhellen; links überhelle, flächige Flecken und kaum plausible Schatten.
> - Glut: rechts sichtbares Glutbett mit einzelnen Funken; links keine echte Glut, nur helle Kleckse.
> - Rauch: keiner sichtbar (bei beiden).

### 079 · 2026-12-14 04:39 CET · Vier R1-Flammen und wandernde Feuerschatten zurückbringen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036-world-feuer-r1.md
- **Ergebnis:** Normalmischung statt additiver Kreuzflächen, Goldton über Glut erhalten. Mobiler Lichtkegel nach R1 mit 5 bzw. 8 Schattenupdates pro Sekunde.
- **Belege:** src/huette/stube/fire.ts

### 080 · 2026-12-14 04:39 CET · Eier mit 58 Millimetern in eine kleinere Schale legen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036-world-feuer-r1.md
- **Ergebnis:** Die Schale behält auf beiden Kamerastufen denselben Maßstab. Vier einzeln geneigte Eier ersetzen die großen Kugeln.
- **Belege:** src/huette/stube/tisch.ts

### 081 · 2026-12-14 04:40 CET · Gusseisentür mit Falz und offener Glutfuge modellieren
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036-world-feuer-r1.md
- **Ergebnis:** Bogen, versenkte Glut, Scharniere, Nieten und ein abstehender Griff geben der Backofentür Tiefe.
- **Belege:** src/huette/stube/ofen.ts

### 082 · 2026-12-14 04:40 CET · Obergrenze der Hütte auf 80 Zeichenaufrufe prüfen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036-world-feuer-r1.md
- **Ergebnis:** Der Hüttentest prüft das engere Budget aus Auftrag 036 auf allen vier Formaten.
- **Belege:** tests/huette.mjs

### 083 · 2026-12-14 04:42 CET · Glut entrasteren und Feuerschein am Herd spiegeln
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036-world-feuer-r1.md
- **Ergebnis:** Erster Blindvergleich 0/2: Durchgängige helle Basis, weiche Zungenspitzen und eigener R1-Bodenreflex statt punktförmiger Kohlen.
- **Belege:** src/huette/stube/fire.ts

### 084 · 2026-12-14 04:45 CET · 036: Vergleich nach dem Umbau – 1/2, nicht übernehmen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036-world-feuer-r1.md
- **Ergebnis:** R1 fire.ts 1ea69f1 und lights.ts 66a9cb1 angepasst. Erster A/B 0/2, nach Glut- und Lichtkorrektur 1/2. Kein Merge empfohlen. 60 FPS auf vier Größen, 63–68 Calls.
- **Belege:** _work/qa/r3-world-feuer/R1-R3-Nachher.png, Desktop/ab-3.png, Handy/ab-3.png; node tests/huette.mjs
- **R1 links, R3 rechts, nachher (openai/gpt-5), wörtlich:**

> - Form: Links geschwungene, variierende Flammenzungen; rechts kantige, kachelartige Segmente und harte Abrisse.
> - Farbe: Links sauberer Übergang von weiß/gelb zu orange; rechts fast nur grellweiß/gelb mit Banding.
> - Licht: Links weiches, warmes Bounce‑Light und plausibler Helligkeitsabfall auf Boden/Steinen; rechts flacher, überbelichteter Kern und ein unmotiviert heller Fleck im Hintergrund.
> - Glut: Links wenige, unterschiedlich helle Glutstücke; rechts homogenes, musterhaftes Punkteraster ohne Tiefe.
> - Rauch: keiner sichtbar.
> - Bewegung: im Standbild nicht beurteilbar.
> - Zusatz: Links kleine Funken in der Luft; rechts fehlen sie.

- **Desktop (A neu, B alt):** „B – Die Flammen haben Struktur und Farbverlauf, werfen warme Highlights und Schatten auf Holz und Steine. In A ist die Flamme überstrahlt und beleuchtet die Umgebung kaum, wirkt flach.“
- **Handy (B neu, A alt):** „B – Der Brand wirkt heißer (heller Kern) und wirft deutliches, warmes Spill‑Light auf Steine und Holz. In A ist das Feuer zu dunkel und beleuchtet die Feuerkammer kaum, dadurch wirkt die Szene flacher und weniger glaubwürdig.“
### 078 · 2026-12-14 04:28 CET · Weltfotos C – Malva Pudding bis Baklava
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket C
- **Ergebnis:** malva-pudding, gulab-jamun, treacle-tart, mince-pies, baklava
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 079 · 2026-12-14 04:34 CET · Weltfotos C – Gebrannte Mandeln bis Karpfen blau
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket C
- **Ergebnis:** gebrannte-mandeln, chia-zimt-pudding, bratbirne-ohne-zucker, weihnachtsgans, karpfen-blau
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 080 · 2026-12-14 04:34 CET · Weltfotos C – Kartoffelsalat bis Bacalhau
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket C
- **Ergebnis:** kartoffelsalat-heiligabend, roast-turkey, beef-wellington, tamales, bacalhau
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 081 · 2026-12-14 04:39 CET · Weltfotos C – Pierogi bis Lasagne di Natale
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket C
- **Ergebnis:** pierogi, barszcz, janssons-frestelse, pinnekjott, lasagne-natale
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 082 · 2026-12-14 04:39 CET · Weltfotos C – Coq au vin, Pernil und Jollof Rice
- **Agent/Rolle:** schneekugel-realismus / Bilder
- **Modell/Tool:** OpenAI ChatGPT / generate_image, analyze_image, Pillow
- **Prompt/Auftrag:** prompts/029-realismus-weltfotos.md – Paket C
- **Ergebnis:** coq-au-vin, pernil, jollof-rice
- **Belege:** Mensch-Frage je Motiv: NEIN. SHA256 in assets.jsonl

### 090 · 2026-12-14 05:05 CET · Schneeschalter aus main mit der Feuerbeleuchtung vereinen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036b-world-feuer-desktop.md
- **Ergebnis:** Auftrag 036b: main 92e5384, flocken.visible und der Rückfall bleiben erhalten.
- **Belege:** ai-log/01-world.md

### 091 · 2026-12-14 05:06 CET · Glühkugel entfernen und den heißen Kern auf Gold begrenzen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036b-world-feuer-desktop.md
- **Ergebnis:** Hohe lineare Farbwerte (6,6/3,8/1,34) füllten die ACES-Schulter. Nur die heißesten Stellen erhalten jetzt einen hellen Kern.
- **Belege:** src/huette/stube/fire.ts

### 092 · 2026-12-14 05:06 CET · Flammenränder glätten und Farbstufen im Lichtsaum auflösen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036b-world-feuer-desktop.md
- **Ergebnis:** Drei versetzte Rauschoktaven modulieren Breite und Höhe. Begrenztes HDR-Bloom und statisches Dithering halten die Farbverläufe ruhig.
- **Belege:** src/huette/stube/fire.ts

### 093 · 2026-12-14 05:07 CET · Glutraster durch einzelne pulsierende Kohlestücke ersetzen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036b-world-feuer-desktop.md
- **Ergebnis:** 26 unregelmäßige Bruchstücke mit verschiedenen Temperaturen und zwei langsamen Rhythmen sitzen im Aschebett.
- **Belege:** src/huette/stube/fire.ts

### 094 · 2026-12-14 05:07 CET · Rückwand abdunkeln und den Bodenreflex verbreitern
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036b-world-feuer-desktop.md
- **Ergebnis:** Den Abstand der Lichtquelle zur rückwärtigen Wand vergrößern. Weniger Licht im Brennraum und mehr Reflex an der Tischkante.
- **Belege:** src/huette/stube/szene.ts

### 095 · 2026-12-14 05:07 CET · Zwei feine Rauchschwaden in den Abzug leiten
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036b-world-feuer-desktop.md
- **Ergebnis:** Weiche Ränder und unabhängige Phasen ersetzen die einzelne breite Rauchfläche.
- **Belege:** src/huette/stube/fire.ts

### 096 · 2026-12-14 05:22 CET · Glut aufhellen und Flammen sowie Rauch deutlicher zeichnen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036b-world-feuer-desktop.md
- **Ergebnis:** Nach dem ersten Blindvergleich 0/2: Das Glutbett wirkte stumpf, die Zungen zu weich, der Rauch unsichtbar.
- **Belege:** src/huette/stube/fire.ts

### 097 · 2026-12-14 05:29 CET · 036b: Blindvergleich gegen main nicht bestanden, nicht übernehmen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5
- **Prompt/Auftrag:** prompts/036b-world-feuer-desktop.md
- **Ergebnis:** Zwei Läufe (8543c11..96e5334, bd5424d) und 036-Stand e813731 gegen main 92e5384: Bildmodell wählte jeweils main (0/2 je Lauf). 60 FPS, 63/68 Calls.
- **Belege:** _work/qa/r3-world-feuer/036b/{lauf1,Desktop,Handy,bDesktop,bHandy}/
- **Blindvergleich gegen main 92e5384, Frage „Wo brennt das Feuer echter und beleuchtet den Raum glaubwürdiger?“ (openai/gpt-5). Ergebnis: 0/2 je Lauf, nicht übernehmen.**
- Lauf 1 (96e5334), Desktop (nachher = B), Urteil A = main: „In A haben die Flammen deutlich mehr Struktur und Dynamik … (auch wenn die Gluttextur am Boden etwas gitterartig wirkt). In B bestehen die Flammen dagegen nur aus sehr weichgezeichneten, glatten Formen ohne feine Details.“ Handy (nachher = B), Urteil A = main: „In A strahlt das Feuer ein weiches, natürliches Licht … ab … In B wirkt die Umgebung gleichmäßiger und zu flächig aufgehellt.“
- Lauf 2 (bd5424d, Glut heller, Rauch deutlicher), Desktop (nachher = B), Urteil A = main: „In B wirken die Flammen dagegen wie glatte, vereinfachte Farbflächen mit einem künstlich wirkenden grauen Rauchschleier.“ Handy (nachher = A), Urteil B = main: „In B strahlt das Feuer ein warmes, weiches Licht ab, das die Rückwand … aufhellt … In A bleibt die Kaminrückwand trotz der Flammen dunkel und flach.“
- 036-Stand e813731 gegen main, Desktop (nachher = B), Urteil A = main: „In B wirken die Flammen dagegen stark überstrahlt, verwaschen und zu simpel (ohne Funken).“ Handy (nachher = B), Urteil A = main: „… statt wie in B zu einer überbelichteten, flachen und verwaschenen Fläche zu verschmelzen.“
- R1↔R3 (Lauf 1), rechts R3: „Links überstrahlt ein rosastichiger Schein unnatürlich Steine und Tischbein; rechts beleuchtet das Feuer Holz und Steine stimmiger.“ · „Rauch: Auf beiden Bildern nicht sichtbar.“ Die Kritik nennt nicht mehr „kachelartig“, „Banding“ oder „Punkteraster“, bewertet R3 aber ausdrücklich als glaubwürdiger als R1.
- Ursache der Überstrahlung auf Desktop: `fire.ts` (e813731) setzte lineare Kernwerte 6,6/3,8/1,34 mit Normal-Mischung plus eine zusätzliche additive Kugel (Alpha .72), `atmosphaere.ts` addierte darüber das Bloom. In 8543c11 entfernt. Pegel im Desktopausschnitt: weiße Pixel 3965 → 44.
