# KI-Log: Gameplay (Runde 3)

Format und Regeln: `ai-log/README.md`. In Runde 3: Kochbuch und Rezeptseiten (engine, 001/009/015).

### 001 · 2026-12-14 00:10 CET · Kochbuch und Navigation
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/001-engine-kochbuch.md
- **Ergebnis:** Buchrahmen, Kapitel nach Architektur, Blättern und Prüfungen in separaten Schritten.
- **Belege:** src/book, src/styles/buch.css, tests/buch.mjs

### 002 · 2026-12-14 00:28 CET · Buchabnahme auf drei Geräten
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/001-engine-kochbuch.md
- **Ergebnis:** SwiftShader mit Platzhaltern, GPU mit Deko, Rezeptfolge, Buchtexturen und Audio (7708c95) im isolierten Prüfbuild. Keine Änderung an main.ts übernommen.
- **Belege:** npm run build; SHIPIT_PORT=18263 node tests/buch.mjs und --gpu unter Testsperre: je 3 Geräte, je 3 Touch-Züge, fehler: []; _work/qa/r3-engine-kochbuch/{einband,doppelseite,mitte,handy,tablet}.png

### 003 · 2026-12-14 00:39 CET · Rezeptseiten und Buchfeinschliff
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/009-engine-rezeptseiten.md
- **Ergebnis:** Rezeptregister, Zutaten mit Mengenregler, Zubereitung, Geschichte und scrollbare Buchseiten in getrennten Schritten.
- **Belege:** src/rezept, src/book, src/styles, tests/rezept.mjs

### 004 · 2026-12-14 00:54 CET · Rezeptprüfung mit und ohne Backkorb
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/009-engine-rezeptseiten.md
- **Ergebnis:** Mengen 40 auf 50, Timer Kneten, Nussprofil und 16 Diabetes-Treffer geprüft. Beide Suiten grün, GPU zusätzlich mit Planer im isolierten Prüfbuild auf 2c4f358.
- **Belege:** SHIPIT_PORT=18269 unter Testsperre: npm run typecheck, npm run build, node tests/rezept.mjs, node tests/buch.mjs und Integration node tests/rezept.mjs --gpu: je drei Geräte, fehler: []. 24 Bilder in _work/qa/r3-engine-rezept/.

### 005 · 2026-12-14 01:08 CET · Gestaltungsrunde A
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/015-engine-gestaltung-buch.md
- **Ergebnis:** Vorher auf GPU gesichert. A/B vorab festgelegt: Desktop Einband/Geschichte, Handy Inhalt/Zutaten/Zubereitung, jeweils zufälliges ab-3.
- **Belege:** _work/qa/r3-engine-gestalt/vorher

### 006 · 2026-12-14 01:16 CET · Gestaltungsrunde A: GPU-Prüfung und Blindvergleich
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt), analyze_image openai/gpt-5
- **Prompt/Auftrag:** prompts/015-engine-gestaltung-buch.md; Welches Bild wirkt mehr wie ein hochwertiges, verspieltes Elfen-Kochbuch und warum? Antworte mit A oder B und einem Satz Begründung.
- **Ergebnis:** Erster Versuch 4/5 nachher. Reihenfolge Einband, Inhalt, Zutaten, Zubereitung, Geschichte: Wahl B/B/B/B/A, Schlüssel nachher B/A/B/B/A. Inhalt verlor wegen höherer Bilddichte. Alle 8 Zutaten auf drei Geräten sichtbar.
- **Belege:** SHIPIT_PORT=18269 unter Sperre: npm run typecheck, npm run build, node tests/buch.mjs, node tests/rezept.mjs sowie --gpu fehlerfrei. RTX 5060 Ti. _work/qa/r3-engine-gestalt/{vorher,nachher,ab}

### 007 · 2026-12-14 01:45 CET · Phase G: altes Buch
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/021-engine-altes-buch.md
- **Ergebnis:** GPU-Vorher mit unverändertem Build, drei Motive vorab festgelegt: Desktop Einband, Desktop Zutaten und Tablet quer Zubereitung, jeweils ab-3.
- **Belege:** _work/qa/r3-engine-altbuch/vorher

### 008 · 2026-12-14 02:01 CET · Abnahme Buch mit Hütte und Herkunft
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt), analyze_image openai/gpt-5
- **Prompt/Auftrag:** prompts/021-engine-altes-buch.md; Welches Bild wirkt mehr wie ein altes, viel benutztes Kochbuch auf einem Hüttentisch – und ist dabei gut lesbar? Antworte mit A oder B und einem Satz Begründung.
- **Ergebnis:** Blindwahl B/A/A = 3/3 nachher. Prüfbuild mit 2145f41, 731866a und Daten 6b4b304. Vier Formate, GPU-Minimum 16,15 px und 5,29:1 bei Stichproben auf Rezeptseiten. Messung ohne Schneepartikel und verdeckte Zeilen.
- **Belege:** SHIPIT_PORT=18269 unter Sperre: npm run typecheck, npm run build, node tests/buch.mjs und node tests/rezept.mjs grün; Integration node tests/rezept.mjs --gpu RTX 5060 Ti. _work/qa/r3-engine-altbuch/{vorher,nachher,ab}

### 009 · 2026-12-14 02:47 CET · Hütte öffnen und Bedienung ans Buch binden
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/032-engine-buch-buehne.md
- **Ergebnis:** Vorher auf vier GPU-Formaten, A/B vorab festgelegt: Desktop und Handy Inhalt, jeweils ab-3.
- **Belege:** _work/qa/r3-engine-buehne/vorher

### 010 · 2026-12-14 03:09 CET · Abnahme Buchbühne
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt), analyze_image openai/gpt-5
- **Prompt/Auftrag:** prompts/032-engine-buch-buehne.md
- **Ergebnis:** Desktop B nachher, Handy zunächst B vorher, nach stärkerem Schatten und seitlich mehr Holz B nachher. Finale Motive 2/2. GPU mindestens 16,20 px und 7,76:1.
- **Belege:** tests/buch.mjs und tests/rezept.mjs --gpu fehlerfrei; _work/qa/r3-engine-buehne/{nachher,mobil2,ab}

### 011 · 2026-12-14 03:24 CET · Buch auf dem Tisch – Projektionsdiagnose
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/033-engine-buch-liegt.md
- **Ergebnis:** Vorher Panettone: 8° aktiv, bei 3800px Distanz hinten 813,69 und vorn 828,03px. Handy: 83px Maskenrest verdeckt den nächsten Schritt. A/B Desktop Panettone, Handy Vanillekipferl, jeweils ab-3.
- **Belege:** _work/qa/r3-engine-liegt/vorher.log

### 012 · 2026-12-14 03:42 CET · Panettone und Vanillekipferl – Blindvergleich
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt), analyze_image openai/gpt-5
- **Prompt/Auftrag:** prompts/033-engine-buch-liegt.md; Welches Bild zeigt eher ein altes, benutztes Kochbuch, das wirklich auf dem Hüttentisch liegt, und ist dabei gut lesbar? Antworte mit A oder B und einem Satz Begründung.
- **Ergebnis:** Desktop zuerst B vorher, nach stärkerer Flucht und eingerückten Markern B nachher. Handy B nachher. Final 2/2; 11,5 Grad, Breite hinten 744,26 vorn 830,00. Handy-Maske 23 statt 83px.
- **Belege:** SHIPIT_PORT=18269 unter Sperre: node tests/rezept.mjs --gpu und node tests/buch.mjs grün, mindestens 15,14px und 8,10:1 in den Rezeptstichproben. _work/qa/r3-engine-liegt/{vorher,nachher,entwurf2,ab}

### 013 · 2026-12-14 05:04 CET · Buchauflage auf dem Tisch der Three.js-Hütte
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/037-engine-buch-sitz.md
- **Ergebnis:** Vorher auf vier Geräten mit 199012 Dreiecken gemessen. Blindvergleich ab-3: Desktop Inhalt und Handy Vanillekipferl Zubereitung.
- **Belege:** _work/qa/r3-engine-sitz/vorher.log

### 014 · 2026-12-14 05:26 CET · Abnahme Buchauflage – A/B nicht bestanden
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt), analyze_image openai/gpt-5
- **Prompt/Auftrag:** prompts/037-engine-buch-sitz.md; Wo liegt das Buch glaubwürdiger auf dem Tisch und wirkt die Bedienung stimmiger?
- **Ergebnis:** A/B 0/2: Desktop Schlüssel nachher=A, Modell B; Handy Schlüssel nachher=B, Modell A. Einzelprüfung JA/NEIN scheiterte an OpenRouter 402 und liegt nicht vor. Suiten rezept --gpu, deko, suche, buch grün; Randabstand 13/18 px; Schrift min 15,63 px, Kontrast 8,11:1.
- **Belege:** _work/qa/r3-engine-sitz/{vorher,nachher,ab}, rezept.log, deko.log, suche.log, buch.log

### 015 · 2026-12-14 06:36 CET · Buch auf der Pultleiste – Ausgangsmessung
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/039-engine-handy-pult.md
- **Ergebnis:** main auf GPU nach 5,8 s: Handy Buchunterkante 733,8 px, Bänder bis 795,3, --pult-unten 810,0. Pult.ts setzt unten=max(Buchunterkante+34, Bänderunterkante+9), das Pult folgt also dem Buch. Desktop 824,4 zu 890,0, Tablet 1049,8 zu 1126,4.
- **Belege:** _work/qa/r3-engine-pult/main.log

### 016 · 2026-12-14 06:57 CET · Buch auf der Pultleiste – Teilstand
- **Agent/Rolle:** schneekugel-engine / Kochbuch
- **Modell/Tool:** OpenAI API (Modell-ID nicht offengelegt)
- **Prompt/Auftrag:** prompts/039-engine-handy-pult.md
- **Ergebnis:** Handy-Einzelprüfung Zwischenstand v2: JA. A/B main vs. nachher nicht ausgeführt (Zeitlimit, OpenRouter 402 bei Modellangabe). buch und rezept --gpu grün; deko vor der letzten CSS-Änderung grün.
- **Belege:** _work/qa/r3-engine-pult/{main,v1,v2}, buch.log, rezept.log
