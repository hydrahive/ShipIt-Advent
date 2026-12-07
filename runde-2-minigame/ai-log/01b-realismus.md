# KI-Log: Realismus (Baum, Runde 2)

Übernommen vom Lead aus `_work/r2-realismus-baum-log/` (Spezialist schneekugel-realismus, openai-codex/gpt-6.2-sol), damit World und Realismus nicht in dieselbe Datei schreiben.

### 001 · 2026-12-07 11:51 CET · Nordmanntanne modellieren
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** CC0-Suche (Grab3D, Kenney, Quaternius, Poly Pizza) ohne passendes realistisches Set; prozedurale Astkränze und Nadelgeometrie statt Modellimport.
- **Belege:** src/world/tree-fir.ts, src/world/tree.ts

### 002 · 2026-12-07 11:52 CET · Baumschmuck modellieren
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** Rot-goldene Glaskugeln, Kappen und Ösen, Silberlametta, facettierter Stern; prozedurale 128×64 Reflexionen.
- **Belege:** src/world/tree-decor.ts, src/world/tree.ts

### 003 · 2026-12-07 11:54 CET · Baumkerzen mit Flackern
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** 15 feste Kerzen-Handles, Wachs, Dochte und Messinghalter; HDR-Flammenshader mit Glimmen; zwei lokale Punktlichter, auf Low eins; dimmbares setLit und Flash auch bei ausgeschaltetem Grundzustand.
- **Belege:** src/world/tree-candles.ts, src/world/tree.ts

### 004 · 2026-12-07 11:56 CET · Baum nach GPU-Sichtung optimieren
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** Breitere Nadeln, Ast-Schattenproxy statt sechs voller Nadelpässe, Baumständer, heller lesbares Lametta und Glimmen.
- **Belege:** src/world/tree-fir.ts, src/world/tree-decor.ts, src/world/tree-candles.ts; _work/qa/r2-realismus-baum/erste-fassung

### 005 · 2026-12-07 11:58 CET · Kerzen-API für Simon und Glimmen härten
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** Vier vordere Slots zuerst, GLSL-Distanz ohne pow mit negativer Basis, Ausschalten bricht laufenden Flash ab.
- **Belege:** src/world/tree-candles.ts

### 006 · 2026-12-07 12:01 CET · Schattenaufrufe unter 40 halten
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** Separaten Schattenpass des schmalen Stamms entfernt; Ast-Schattenproxy bleibt.
- **Belege:** src/world/tree-fir.ts; GPU-Differenzmessung mit/ohne Baum

### 007 · 2026-12-07 12:02 CET · GPU-Abnahme S2
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI; Bildbewertung openai/gpt-5; Playwright auf RTX 5060 Ti/Vulkan
- **Prompt/Auftrag:** prompts/003-realismus-baum.md
- **Ergebnis:** Build und Touch-e2e grün. Baum isoliert inkl. Schatten 35/117868 (High/Medium), 29/110428 (Low); 2/2/1 aktive Kerzenlichter. 15 Handles; Flackerwert, Ausschalten, Flash und Wiederanzünden im Browser geprüft. Keine externen Assets. Handy-Kamera schneidet links die Spitze ab.
- **Belege:** _work/qa/r2-realismus-baum/abgabe/{build.log,e2e.json,kaltstart.json,baum-pruefung.json,desktop-start.png,handy-start.png,baum-detail.png}

### 008 · 2026-12-07 13:04 CET · Baumleben: Kerzen
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/013-realismus-leben.md
- **Ergebnis:** Unsichtbare Trefferhüllen, Rauch als ein instanzierter Pass, Wiederanzünden, Einzelglühen; Simon-Schnittstelle bleibt erhalten.
- **Belege:** src/world/tree-candles.ts, src/world/tree-smoke.ts; Laufbeleg folgt.

### 009 · 2026-12-07 13:05 CET · Baumleben: Kugeln und Berührungshinweis
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/013-realismus-leben.md
- **Ergebnis:** Instanzierte Kugeln, Kappen und Ösen pendeln gemeinsam; individuelle Trefferflächen und Touch-Hinweispuls nach 8 s.
- **Belege:** npm run build; Laufbeleg folgt.

### 010 · 2026-12-07 13:24 CET · Baumleben: Touch-, Audio- und GPU-Belege
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI, Playwright, NVIDIA RTX 5060 Ti/Vulkan, openai/gpt-5 für Bildbewertung
- **Prompt/Auftrag:** prompts/013-realismus-leben.md
- **Ergebnis:** Baumtest: candle:out, candle:on, ornament:0.40, Simon-Flash bei ausgeschalteter Kerze, selbstständiges Wiederanzünden nach 20103 ms, Touch-Glühen, 8-s-Hinweis und Päckchenvorrang bestanden, 0 Fehler. Build/e2e/puzzle grün. Desktop GPU High 161 → 161 Draw Calls (Rauch 162). Audio im lokalen Integrationsstand 567c346 mit echten Taps: SFX-RMS 0.02648 / 0.01982 / 0.04162 bei 0 Konsolenfehlern. GPU-Kaltstart dieses Integrationsstands ohne Fehler nach Stabilisierung, aber Start↔Rückkehr außerhalb der Kachelgrenze (Desktop 92.9 bei x960 y160; Handy 20.1 bei x352 y320); kein T8-Pass beansprucht.
- **Belege:** tests/baum-leben.mjs; _work/qa/baum-leben/{logic.log,e2e.log,puzzle.log,gpu.log,integration-audio.log,integration-kaltstart.log,gpu/*.png}; Kachelmax (Gesamt/ROI): Flackern 29.4/3.8, Kerze an→aus 67.6/65.6, Rauch 25.3/10.8, Kugelpendel 26.2/17.2. Einzelbewertung: Rauch 4/5 und 5/5, S-förmiger grauer Faden über Docht ohne Flamme; Kugel je 4/5, mit goldener Kappe erkennbar, Aufhängung kaum sichtbar.

### 011 · 2026-12-07 13:28 CET · Finale: Lichtwelle und goldener Glitzerschnee
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/018-realismus-finale.md
- **Ergebnis:** Eigener Points-Pass mit Fade, Kerzen von unten nach oben, Stern dauerhaft im laufenden Raum heller. Kern und Audio unverändert, keine externen Assets.
- **Belege:** src/world/tree-finale.ts, src/world/tree-decor.ts und src/world/tree-candles.ts

### 012 · 2026-12-07 13:29 CET · Abnahmeprüfung für Finale und Fortschritt
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen), Playwright
- **Prompt/Auftrag:** prompts/018-realismus-finale.md
- **Ergebnis:** Logik- und GPU-Modus mit Staffelung, Abklingen, Touch-Päckchen und Persistenz. Build inkl. tsc und GLSL-Check grün.
- **Belege:** tests/finale.mjs; _work/qa/r2-realismus-finale/build.log

### 013 · 2026-12-07 13:45 CET · GPU-Messung vom Schlittenflug getrennt
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen), Playwright
- **Prompt/Auftrag:** prompts/018-realismus-finale.md
- **Ergebnis:** Die Bildfolge beginnt nach dem ersten Schlittenflug. Die Draw Calls können dadurch ohne zweiten Render direkt verglichen werden.
- **Belege:** tests/finale.mjs

### 014 · 2026-12-07 13:48 CET · G7: Baumfinale auf echter GPU abnehmen
- **Agent/Rolle:** schneekugel-realismus / Baum
- **Modell/Tool:** Playwright, NVIDIA GeForce RTX 5060 Ti via ANGLE/Vulkan 1.4.312; openai/gpt-5 für sechs Einzelbilder
- **Prompt/Auftrag:** Fortsetzung 018; Einzelbildfrage wörtlich: „Was passiert am Baum?“
- **Ergebnis:** Vorhandenen dist-Build auf Port 18255 geprüft; Desktop 1280×720 High und Handy 390×844 Low, Echtzeitfolge vor / +2 s / +6 s nach __R2__.finale(), nach komplett beendetem ersten Schlittenflug (Schlitten in allen Messbildern unsichtbar). Je 13 → 15 brennende Kerzen, Lichtwelle 1183 ms, Stern-Emissivität 0 → 5.92 bei +2 s; Schneepass bei +2 s und +6 s aktiv (156 Desktop / 100 Handy); anschließend aus, Stern 0.72. Draw Calls vor/+2 s/+6 s/nach: Desktop 168/169/169/168, Handy 102/103/103/102, isoliertes Delta +1 je Format. Desktop-WebGL-Kaltstart verlor den Kontext einmal und stellte ihn vor den Bildern wieder her; 0 verbleibende Fehler. Separater Lead-Logiklauf: Finale nach Schließen des letzten gelösten Spiels, Persistenz und Regressionstests bestanden.
- **Belege:** _work/qa/r2-realismus-finale/{aufnahme.mjs,gpu.log,kachel.log,desktop-{vor,2s,6s,nach}.png,handy-{vor,2s,6s,nach}.png}; _work/qa/r2-finale-lead/tests.log (build=0, finale=0, e2e=0, baum=0, simon=0).
- **Einzelbildantworten von `openai/gpt-5` (wörtlich):**
  - Desktop vor: „Die Kerzen am Weihnachtsbaum brennen.“
  - Desktop +2 s: „Am Weihnachtsbaum leuchten die Lichter und es glitzern Partikel um ihn herum. Er ist geschmückt, darunter liegen Geschenke – daneben schläft eine Katze.“
  - Desktop +6 s: „Am Weihnachtsbaum brennen Kerzen und die Lichter funkeln.“
  - Handy vor: „Unter dem Weihnachtsbaum schläft eine Katze neben den Geschenken.“
  - Handy +2 s: „Die Kerzen am Weihnachtsbaum brennen – und daneben schläft eine Katze.“
  - Handy +6 s: „Am Weihnachtsbaum brennen die Kerzen.“
- **Lesbarkeit:** Im Desktopbild bei +2 s benennt gpt-5 das Glitzern um den Baum ausdrücklich; im Handyformat benennt es keine Partikel. Die GPU-Messung bestätigt den aktiven Schneepass in beiden Formaten.
- **32×32-Kachelmaximum (RGB-Mittel je Kachel, Skala 0–255):**
  - Desktop +2 s gegen vorher: jeweils 146,83 im Gesamtbild und in der linken Bildhälfte (x448/y64).
  - Desktop +6 s gegen vorher: jeweils 145,05 im Gesamtbild und in der linken Bildhälfte (x448/y64).
  - Handy +2 s gegen vorher: jeweils 32,66 im Gesamtbild und in der linken Bildhälfte (x96/y448).
  - Handy +6 s gegen vorher: jeweils 32,66 im Gesamtbild und in der linken Bildhälfte (x96/y448).

### 015 · 2026-12-07 14:16 CET · Vorab-Messung fürs Handyfinale vorbereiten
- **Agent/Rolle:** schneekugel-realismus / Realismus
- **Modell/Tool:** OpenAI, Playwright
- **Prompt/Auftrag:** prompts/023-realismus-hauch.md
- **Ergebnis:** GPU-Aufnahme auf 390×844 Low bei +3 s und genau einen Schneepass festgelegt.
- **Belege:** tests/finale.mjs

### 016 · 2026-12-07 14:18 CET · Fensterhauch auf separater Scheibenebene
- **Agent/Rolle:** schneekugel-realismus / Realismus
- **Modell/Tool:** OpenAI, Canvas
- **Prompt/Auftrag:** prompts/023-realismus-hauch.md
- **Ergebnis:** Weich auslaufender Wischpinsel, Wiedereinbeschlagen in 12 s, Touch-Hinweis und Tap weiterhin beim Schlitten. Unveränderte Basis: strikte Handy-Bildbewertung 0/3.
- **Belege:** src/life/breath.ts; _work/qa/r2-realismus-hauch/vorher/handy-3s.png

### 017 · 2026-12-07 14:18 CET · Handyfinale: Goldschnee vor die Zweige holen
- **Agent/Rolle:** schneekugel-realismus / Realismus
- **Modell/Tool:** OpenAI, Three.js
- **Prompt/Auftrag:** prompts/023-realismus-hauch.md
- **Ergebnis:** Versuch 1: größerer, wärmerer Goldschnee mit mehr Präsenz zwischen den Funkelspitzen und höherer Stern-Emissivität nur Low/Hochformat. Keine zusätzlichen Pässe.
- **Belege:** src/world/tree-finale.ts

### 018 · 2026-12-07 14:21 CET · Fensterhauch: Strich, Ton, Tap und Rückkehr der Maske prüfen
- **Agent/Rolle:** schneekugel-realismus / Realismus
- **Modell/Tool:** OpenAI, Playwright
- **Prompt/Auftrag:** prompts/023-realismus-hauch.md
- **Ergebnis:** Echte Maus- und Touch-Gesten, geschlossener Strich, Maskenpixel, Web-Audio-Quelle, unveränderter Schlittentap und GPU-Screenshot.
- **Belege:** tests/hauch.mjs

### 019 · 2026-12-07 14:22 CET · Hauchmaske über GPU-Kaltstart erhalten
- **Agent/Rolle:** schneekugel-realismus / Realismus
- **Modell/Tool:** OpenAI, Canvas
- **Prompt/Auftrag:** prompts/023-realismus-hauch.md
- **Ergebnis:** Accelerated Canvas2D verlor beim Vulkan-Kaltstart seine Maske; CPU-Backing für ohnehin CPU-generierte Maske wählen.
- **Belege:** src/life/breath.ts:13

### 020 · 2026-12-07 14:33 CET · Abnahme 023: Hauch und Handyfinale auf Vulkan
- **Agent/Rolle:** schneekugel-realismus / Realismus
- **Modell/Tool:** Playwright, NVIDIA RTX 5060 Ti via ANGLE/Vulkan, openai/gpt-5
- **Prompt/Auftrag:** prompts/023-realismus-hauch.md
- **Ergebnis:** Finale-Vorab-Regel 0/3 Basis, 3/3 Versuch 1, 3/3 nach Kaltstart-Fix wiederholt; Finale übernehmen. Desktop High 172 → 173 → 172; Handy Low 105 → 106 → 105 (Basis Handy 104 → 105 → 104). SwiftShader: Hauch, Finale, E2E, Puzzle, Raum-Leben, Baum-Leben, Katze und Audio grün. Vulkan-Kaltstart-Rundgang bestanden (Desktop 32,0 bei Grenze 34,8; Handy 6,8 bei Grenze 20,0).
- **Belege:** _work/qa/r2-realismus-hauch/{vorher,final}/handy-3s.png; hauch/desktop-herz.png; hauch/desktop-herz-fenster.png; {logiksuite,final-gpu,kaltstart,kachel,audio-logik}.log
- **Fensterhauch:** Maus Alpha 120 → 0 → 120, Touch Alpha 101 → 0 → 101 nach 20 s; pro Drag ein `breath`, danach separater Tap `window`, jeweils 13 gestartete Web-Audio-Quellen für einen `step_snow`-Aufruf, 0 Konsolenfehler. Touch-Puls nach 8 s. Im GPU-Vollbild antwortet `openai/gpt-5` auf „Was ist auf der Fensterscheibe zu sehen?“: „Der Mond.“ Im Fensterausschnitt: „Ein Herz, in die beschlagene Scheibe gemalt.“
- **Handy-Bewertung** (`openai/gpt-5`, Einzelbilder, Frage unverändert: „Was passiert gerade am Baum und in der Luft? Antworte in 2 Sätzen.“), Antworten wörtlich:
  - Basis 1: „Am Baum brennen die Kerzen und der Stern leuchtet. In der Luft schweben bzw. fallen kleine Schneeflocken.“
  - Basis 2: „Am Weihnachtsbaum brennen Kerzen und die Lichter funkeln. In der Luft schweben kleine Schneeflocken und fallen sanft herab.“
  - Basis 3: „Am Weihnachtsbaum brennen Kerzen und die Kugeln glänzen. In der Luft fallen leise Schneeflocken.“
  - Versuch 1, Lauf 1: „Am Baum brennen die Kerzen und der Christbaum leuchtet festlich. In der Luft schweben und rieseln kleine, glitzernde Schneeflocken/Partikel.“
  - Versuch 1, Lauf 2: „Am Baum brennen Kerzen und die Lichter leuchten. In der Luft schweben glitzernde Schneeflocken bzw. Funken herum.“
  - Versuch 1, Lauf 3: „Am Weihnachtsbaum leuchten die Kerzen und Dekolichter. In der Luft schweben funkelnde Schneeflocken bzw. Glitzerpartikel wie herabfallender Schnee.“
  - Finaler Build, Lauf 1: „Am Weihnachtsbaum brennen Kerzen und er leuchtet. In der Luft schweben und wirbeln glitzernde Schneeflocken/Partikel umher.“
  - Finaler Build, Lauf 2: „Am Weihnachtsbaum brennen Kerzen und die Lichter/der Schmuck leuchten. In der Luft schweben funkelnde Schneeflocken bzw. Lichtpunkte umher.“
  - Finaler Build, Lauf 3: „Am Weihnachtsbaum brennen die Kerzen und der Baum leuchtet. In der Luft schweben funkelnde Schneeflocken bzw. Glitzerpartikel.“
- **32×32-Kachelmaximum:** Handyfinale Basis ↔ final: gesamt 24,7/255, Baumausschnitt 26,1/255 (bewegte Szene). Desktop-Fensterausschnitt vor ↔ nach dem Zeichnen: 49,4/255.

### 021 · 2026-12-07 15:24 CET · Hauch: klarer Fingerstrich mit Kondenskante (Versuch 1)
- **Agent/Rolle:** schneekugel-realismus / Realismus
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** 030-realismus-hauch-sterne.md: Hauch im Vollbild; Vorab-Regel je Format.
- **Ergebnis:** Breiter klarer Kern, örtliche Kondenskante, 12 s Rückkehr; GPU-Test in beiden Formaten.
- **Belege:** GPU- und Logiknachweise folgen.

### 022 · 2026-12-07 15:25 CET · Sterne: helle Silhouetten im Hochformat (Versuch 1)
- **Agent/Rolle:** schneekugel-realismus / Realismus
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** 030-realismus-hauch-sterne.md: drei Sterne im Handy-Vollbild, Desktop bleibt unverändert.
- **Ergebnis:** Hochformat: etwas höher und weiter vorn, größer, stärker emissiv, mit weichem Sprite-Halo; keine echten Lichter.
- **Belege:** GPU- und Logiknachweise folgen.

### 023 · 2026-12-07 15:36 CET · Hauch: Herz auf freier Scheibe (Versuch 2)
- **Agent/Rolle:** schneekugel-realismus / Realismus
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** 030-realismus-hauch-sterne.md: Herz vollständig per Touch zeichnen, Gesamtbild.
- **Ergebnis:** V1 Desktop 3/3 Herz (9,9,9), Handy nur 1/3 Herz (zweimal Smiley), Median 7: Spitze hinter Stiefel bzw. am Bildrand. V2 nutzt die freie obere linke Scheibe und hebt dort den Grundhauch minimal an.
- **Belege:** V1: _work/qa/r2-hauch-sterne/v1/{desktop,handy}-herz.png; V2 folgt.

### 024 · 2026-12-07 15:36 CET · Sterne: Geäst räumen und Kontur stärken (Versuch 2)
- **Agent/Rolle:** schneekugel-realismus / Realismus
- **Modell/Tool:** OpenAI (exakte Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** 030-realismus-hauch-sterne.md: 3/3 im Handybild, Desktop weiter drei Sterne.
- **Ergebnis:** V1 Zählung Handy 4/3/3, Desktop 2. V2 zieht den verdeckten Catch-Stern auch am Desktop vor die Zweige; Hochformat bekommt markantere Goldkontur.
- **Belege:** V1: _work/qa/r2-hauch-sterne/v1/{desktop,handy}-sterne.png; V2 folgt.

### 025 · 2026-12-07 15:46 CET · Vorab-Regel: Hauch verwerfen, Sterne übernehmen
- **Agent/Rolle:** schneekugel-realismus / Realismus
- **Modell/Tool:** openai/gpt-5 via analyze_image
- **Prompt/Auftrag:** Wörtlich: „Ist auf der Fensterscheibe etwas mit dem Finger in den Beschlag gezeichnet? Wenn ja, was? Wie gut erkennbar (1–10)?“ / „Wie viele goldene Sterne siehst du über den Päckchen?“
- **Ergebnis:** V2 Hauch Desktop: „Ja – ein Herz. Erkennbarkeit: etwa 8/10.“ / „Ja – ein Herz. Erkennbarkeit: 8/10.“ / „Ja – ein Herz. Erkennbarkeit: 9/10.“ Handy: „Ja – ein Herz, durchstoßen von einem Pfeil. Erkennbarkeit: ca. 7/10.“ / „Ja – ein Smiley-Gesicht. Erkennbarkeit: ca. 6/10.“ / „Nein, ich sehe keine Fingerzeichnung im Beschlag auf der Fensterscheibe. Erkennbarkeit: 0/10.“ Damit Handy 1/3, Median 6: beide Hauch-Versuche verwerfen. V2 Sterne: Handy 3× „Drei.“; Desktop „Drei.“; übernehmen.
- **Belege:** GPU RTX 5060 Ti/Vulkan, _work/qa/r2-hauch-sterne/{v1,v2}; V2 Desktop 183/186 Calls (ohne/mit 3 Sternen), Handy 139/145. Beide GPU-Skripte Exit 0.
