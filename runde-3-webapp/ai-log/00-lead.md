# KI-Log: Lead/Architekt (Runde 3)

Format und Regeln: `ai-log/README.md`. Agent: SHIP-IT Projekt-Agent, Modell: Claude Opus 5.5 (Anthropic).

## 001 · 2026-12-13 23:47 – 2026-12-14 00:15 CET · M0
- Runde angelegt (`scripts/neue-runde.sh 3 webapp`), Auftrag wörtlich (N62), Vorschlag „Weihnachtsbäckerei“ (A62), Freigabe und Wünsche (N63).
- `ZIEL.md`, `ARCHITEKTUR.md` (Vertrag, Besitz, Rezept-IDs), Gerüst: `src/core/{types,events,store,router,seiten}.ts`, `main.ts`, `index.html`, `vite.config.ts`.
- Testwerkzeuge kopiert aus `runde-2-minigame/tests/tools/` (Quell-Commit `3e44343`): `browser.mjs`, `mit-sperre.sh`, `port-guard.mjs`, `kachel.py`, `ab-paar.py`.
- Cookie Clicker: `curl -sI https://orteil.dashnet.org/cookieclicker/` → `HTTP/2 403`, `x-frame-options: SAMEORIGIN` ⇒ nicht einbettbar, eigene Hommage (E3).
- Pages: `pages.yml` und `pages-assemble.sh` bauen `runde-3-webapp` mit und legen es unter `/runde-3/` ab (R-Außen-zuerst).

## 002 · 2026-12-14 00:20–00:40 CET · M1-Aufträge 001–006 (parallel)
- Worktrees `_wt/r3-{engine-kochbuch,npc-daten,fx-stil,realismus-bilder,world-egg,audio-timer}`, Branches `r3/<rolle>/<thema>` von `ee32ba7`.
- Briefings wörtlich in `ai-log/prompts/001–006` und `_pflicht.md`. Bilder nach Besitz getrennt: Buch und Rezepte → realismus, Elf → fx, Nikolaus und Klicker → world.
- „Ho ho ho“: `generate_speech` (Standard-TTS) → `_work/assets/r3-hohoho/hohoho-tts-standard.wav`, 2,64 s; `transcribe_audio` (de): „Hororo, hororo, frohe Weihnachten!“. MiniMax-Sprache ist nicht nutzbar (API-Schlüssel fehlt). Die Nachbearbeitung macht world (005).
- `tsconfig`: `allowImportingTsExtensions` für Node-Datentests (`ee32ba7`).

## 003 · 2026-12-14 00:18–00:25 CET · Prüfung und Merge 002 (Daten)
- Bericht d2302742: 27 Rezepte, 90 Zutaten, `test:daten` grün (vegan 9, glutenfrei 11, Diabetes ≤ 5 g 16, nussfrei 16).
- Eigene Stichprobe (`/tmp/r3-stich.ts`): Zimtsterne ei+nuesse, Kinderpunsch vegan ohne Allergene, Christstollen gluten/milch/nuesse; `skaliere(vanillekipferl, 0.5)` → „1 Stück ei“, „¼ TL vanille“; Suche „lebkuhen“ → lebkuchen-gugelhupf; Filter ohne Gluten+Nüsse → 7 Rezepte; Tauschtipp Butter → vegane Backmargarine. ✓
- Auffällig, nicht blockierend: Zimtsterne 5,6 g zugesetzter Zucker/Stück → nicht „Diabetes“ (korrekt nach Regel). Elisenlebkuchen nicht in Suche „lebkuhen“ (nur Gugelhupf) → Folgeauftrag Suche.
- Merge `9d3b9fa`. Vertrag: `RezeptInfo.jeStueck.ke` ergänzt (Wunsch npc), toter Kommentar entfernt; `'diabetes'` in `tausch.loest` abgelehnt (Berechnung über Zuckerwerte reicht).
- 006 audio-timer verschickt (5581f92c), da Platz frei.

## 004 · 2026-12-14 00:20–00:35 CET · Prüfung und Merge 003 (Stil/Deko)
- Bericht 26cee22e: STIL.md, basis.css, 12 Schnickschnack-Elemente, 3 Elf-Posen (je ≈ 23 KB), Kontrast AA für alle Textpaare, `tests/deko.mjs` auf GPU grün. G4 als ❌ gemeldet, nur wegen der Lizenz.
- Lead-Entscheidung G4: Mountains of Christmas steht unter Apache-2.0, nicht OFL. Beide Lizenzen sind frei und erlauben Selbst-Hosting, daher wird ZIEL G4 auf „OFL oder Apache-2.0“ präzisiert. → G4 ✅.
- Eigene Bildprüfung `desktop.png` (analyze_image): verspielt-weihnachtlich ✓. Kleinkram für den Feinschliff: Elf-Stiefel am unteren Rand angeschnitten, Sprechblase ohne Zipfel, Elf-Kleidung säuft vor Dunkelgrün ab, Rahmenecken der Zuckerstange.
- Merge `14ef3f5`. Vertrag: `KEYS.deko` ergänzt, Übergangs-Cast in `src/deko/index.ts` entfernt. `main.ts` hängt `deko()` ein und setzt die Rezeptfolge aus `REZEPTE`.

## 005 · 2026-12-14 00:23–00:40 CET · Prüfung und Merge 005 (Easter Egg)
- Bericht 0ea24b2f: Konami über Tastatur und Touch (Gesten + B/A-Sterne), Nikolaus-Auftritt, Plätzchen-Klicker (6 Helfer, Upgrades, goldenes Plätzchen, Offline-Ertrag 14 400), 10 Assets registriert. E2 als ❌ gemeldet, weil `transcribe_audio` für world gesperrt ist.
- Lead-Transkription der world-Fassung `hohoho.mp3` (erste Ho-Silbe dreimal, tiefer gestimmt): Whisper de → „Vielen Dank fürs Zuschauen.“, en → „Thank you for watching.“ – also **nicht als Sprache erkannt** (typische Whisper-Halluzination bei unklarem Audio).
- Neu erzeugt: `generate_speech` Stimme `onyx`, Text „Ho, ho, ho! Frohe Weihnachten!“ → Transkript „Ho, ho, ho, frohe Weihnachten!“. Variante v2 (Tonhöhe −2 Halbtöne) → nur „Frohe Weihnachten!“ erkannt, verworfen. **v3** (nur leichter Hall + Lautheit, ffmpeg-Befehl im Asset-Register) → „Ho, ho, ho, frohe Weihnachten!“ ✓ → `public/audio/hohoho.mp3` (23,8 KB, 2,5 s). Rohdateien in `_work/assets/r3-hohoho/`. → **E2 ✅**.
- Bildprüfung (analyze_image): Nikolaus sauber freigestellt, keine bekannte Figur, „Ho ho ho!“ gut lesbar. Mängel für Feinschliff: Sprechblase ohne Zipfel; **gesperrte Helfer im Klicker komplett durchgestrichen** (wirkt wie Bug); Backelf-Icon vor Dunkelgrün kontrastarm.
- `tests/egg.mjs` angepasst: Rätselzettel erst prüfbar, wenn das Impressum (src/book) gemergt ist; `requestfailed` mit `ERR_ABORTED` (Abbruch durch reload) zählt nicht, HTTP ≥ 400 weiter Fehler. Lauf auf main: `{"egg":true,…,"ho":true,"gold":true,"offline":14400,"fehler":[]}`.
- Merge `96d4fdc`, `main.ts` hängt `egg()` ein.

## 006 · 2026-12-14 00:31–00:50 CET · Merge 001, 004, 006, 007 und Integration
- Berichte: 001 Kochbuch (a7be26e0, `435c65f`, K1/K2/K4/K5/T4/T6 ✅), 004 Bilder (1e151d7f, 3 Buchgrafiken + 27 Rezeptfotos + Kleinversionen, 57 WebP, 3,26 MB, alle registriert), 006 Timer/Ton (5581f92c, `32776d0`, Z1–Z3/K3/G5 ✅), 007 Suche (34fa615e, R2–R6 ✅, „lebkuhen“ findet Elisenlebkuchen).
- Besitzprüfung: `git diff --name-only main...<branch>` je Branch nur in eigenen Pfaden ✓. Merges `15a3c84` (Reihenfolge Kochbuch → Bilder → Timer → Suche, nur ai-log/assets.jsonl automatisch zusammengeführt).
- `main.ts`: alle Module eingehängt (deko, ton, timer, suche, egg, buch zuletzt, dann Router). Übergangs-Renderer `rezept`: Teil `timer` → `rezeptTimerSeite`, übrige Teile Platzhalter bis 009.
- Gesamtlauf 1 (`_work/qa/r3-gesamt-1`): build 0, daten 0, **buch 1**, deko 0, egg 0, suche 0, timer 0. Ursache: `tests/buch.mjs:52` verlangte `aria-label` an jedem Knopf im Buch; die Filter-Chips der Suche haben sichtbaren Text (barrierefrei). Prüfung auf „aria-label ODER Text“ geändert → buch 0.
- Lead-Rundgang GPU (`tests/tools/lead-rundgang.mjs`, `_work/qa/r3-rundgang-1/`, 10 Bilder, 0 Fehler/404). Bildkritik (analyze_image, wörtlich gekürzt): Buch-Metapher „funktioniert grundsätzlich sehr gut“, „hochwertig, verspielt-weihnachtlich: Ja, absolut“. Mängel → Aufträge 009–011: Elf-Sprechblase verdeckt Inhalt und Seitenzahlen; Listen am Seitenende hart abgeschnitten (kein Scroll-Hinweis); doppelte Schleife auf dem Einband; Rezeptseiten Platzhalter; „Meine Eieruhren“ leer und Eingabezeile gequetscht; Allergen-Symbole klein und kontrastarm.
- Testseite 18104 = `15a3c84` + Integration.

## 007 · 2026-12-14 00:43–00:55 CET · Merge 008 (Planer + Klicker-Fixes)
- Bericht 88058d91 (`dcc68cd`): Backkorb-API und Zähler, Einkaufsliste (Butter 405 g zusammengefasst, nach Abteilung, abhaken, Vorrat, Teilen, Drucken), Backplan (Ofenbelegung, Kühlen, Timer-Knöpfe; Ende 1032 min ab Test-Start), Klicker-Fixes. P1–P3, T4 ✅, GPU-Suite grün.
- Besitz ✓. Merge `aa93a94`, `main.ts` hängt `planer()` ein. **Gesamtlauf 2** (`_work/qa/r3-gesamt-2`): build, daten, buch, deko, egg, planer, suche, timer = 0.
- Bildprüfung (analyze_image, `_work/qa/r3-world-planer/stapel-handy.png`, `Backplan-Desktop.png`): „sehr stimmiges, liebevolles Weihnachts-Design“. Mängel → 013: Checkbox UND „Hab ich“ je Zeile (doppelt, Zustand widersprüchlich); Backplan nur Liste, „keine echte Zeitleiste / fehlende Ofen-Spur“; Feld „Bleche je Ofen“ mischt Heizart; Karten hoch (nur 3,5 von 20 Schritten sichtbar); abgehakte Zeilen werden mitgedruckt; Reiter „Backplan“ fehlt. Abgeschnittene Listen: global in 009.

## 008 · 2026-12-14 00:47–01:05 CET · Merge 010 (Elf) und 012 (App-Bilder)
- 010 (18f9ea19, `a4d28ee`): Blase ≤ 4,8 s, ortsabhängig, ✕/Escape, keine Überdeckung in 9 Gerät×Seite-Kombinationen (Rechteck-Test). 012 (b04d7856): Icons 192/512/maskable, favicon, vorschau.jpg 1200×630, 4 Kapitel- und 2 Leer-Illustrationen, alle registriert; 48-px-Icon erkennbar.
- Besitz ✓, Merges ok. Eigene Prüfung `vorschau.jpg` (analyze_image): keine Schrift/Marke, keine KI-Fehler bis auf „minimale Unsauberkeiten … im Aquarellstil kaum auffallend“, „sehr einladend und festlich“.
- `index.html`: favicon, Open-Graph-/Twitter-Tags mit absoluter Vorschau-URL (Discord-Einbettung).
- Gesamtlauf 3: **deko 1**. Ursache: `tests/deko.mjs:100` wartete 5,0 s auf das Schließen der Blase, die nach 4,8 s schließt; unter Last (Load 4,6) zu knapp. 2 Einzelläufe: 0, 1 (wackelig). Timeout auf 9 s → 3/3 Läufe 0.

## 009 · 2026-12-14 00:57–01:25 CET · Merge 009 (Rezeptseiten) und 011 (PWA), Tag r3-m1
- 009 (edb6b95c, `3cc7721`): src/rezept für alle 27 Rezepte (Zutaten mit Regler, Plaketten, BE/KE, Tauschtipps, Profilhinweis; Zubereitung mit Eieruhr-Knöpfen; Geschichte), Einband neu, aktiver Reiter, Inhalt profilabhängig, Scroll-Hinweise. 011 (14638389, `4800c70`): Manifest, Service Worker mit Build-Liste (Vite-Plugin `pwa/vite-plugin-sw.ts`), Update-Toast, Timer-Schnellwahl, Leeransicht.
- Besitz ✓ (011 änderte wie erlaubt nur `vite.config.ts` +2 Zeilen, `index.html` +2 Zeilen). Merges ok, `index.html` automatisch zusammengeführt (og-Tags + Manifest).
- Integration: Übergangs-Renderer in `main.ts` entfernt, `rezept()` und `pwa()` eingehängt; Backkorb-Knopf in `src/rezept/zutaten.ts` über statischen Import `inKorb` aus `src/planer/korb` statt `window.__R3__` (Knopf jetzt immer da).
- Gesamtlauf 4: **pwa 1** – offline 2× `ERR_INTERNET_DISCONNECTED` für `favicon.png` (Favicon kam mit 012 nach dem PWA-Branch; liegt im Vorab-Cache, aber der Fetch-Filter in `public/sw.js:43` ließ es nicht durch). Fix: `favicon\.png$` in den Filter. pwa 2/2 grün; **Gesamtlauf 5: 10/10 grün** (build, daten, buch, deko, egg, planer, pwa, rezept, suche, timer).
- Lead-Rundgang 2 GPU (`_work/qa/r3-rundgang-2/`, 12 Bilder, 0 Fehler). Bildkritik wörtlich gekürzt: Handy „Nein, noch nicht – es wirkt eher wie ein netter Web-App-Prototyp mit Weihnachts-Theme“; Desktop „6/10 … gestalterisch und atmosphärisch sehr gelungen … Punktabzug für Layout-Präzision“. Hauptpunkte: Fade schneidet Inhalt/Stempel mitten ab, „Scrollen ↓“-Knopf wirkt technisch, `[L] Laktose`-Kürzel statt Symbol, Formularfelder roh, Einband kahl, Elf klebt am Zahnrad, Lautsprecher über Lichterkette, Geschichte recycelt Foto, Sterne ohne Legende, Seitenzahl 114 auf Timer.
- **Entscheidung:** M1 (alle Ansichten verbunden, Funktionen da) erreicht → Tag `r3-m1`. Vor M2 eine **Gestaltungsrunde** (015–018), abgenommen nach R019/R-Keine-Noten-Gates: Mängel-Checkliste aus dieser Kritik + verblindeter A/B-Vergleich, keine absolute Note als Gate.

## 010 · 2026-12-14 01:07–01:25 CET · Merge 013 (Planer-Gantt) und 014 (Nachweis-Werkzeuge), Protokoll grün
- 013 (3d96359e, `c082f5c`): Einkauf mit einer Abhak-Logik (besorgt ≠ Vorrat), Druck nur offene Zeilen, Backplan mit Gantt-Zeitleiste, Ofen-Spur und kompakter Schrittliste, getrennte Felder Öfen/Heizart. P2/P3/T4 ✅.
- 014 (728a7939, `23127e8`): `protokoll-check.sh` rundenfähig (R3: Aufträge und Nachrichten direkt aus der Lead-Session), `plattform-protokoll.py index-r3` → `ai-log/AUFTRAEGE.md`, `scripts/r3-zahlen.sh`, `CREDITS.md`. A2/A4 als ❌ gemeldet, und zwar wegen **Lead-Lücken**, nicht wegen der Werkzeuge: drei Rollen-Logs mit Vorlagensatz „Noch keine Einträge“, N62 nur gekürzt in GESPRAECH.
- Besitz ✓, Merges ok. Lead-Nacharbeit: Kopfzeilen 01/02/05 auf den echten R3-Umfang gesetzt; **Nachtrag N62 wörtlich** aus `sessions.db` (nur angehängt); `AUFTRAEGE.md` neu erzeugt (17 Aufträge, 1 abgelehnt). → `protokoll-check.sh runde-3-webapp main`: **(a)–(g) alle ✅**.
- R2-Gegenprobe: (g) 21/25. Vier Nachrichten nach der R2-Abgabe (07.12. 23:26 – 08.12. 01:15, Modul-Sichtung/dev) fehlten seit R2, sind also keine Regression durch 014. Als wörtlicher Nachtrag angehängt → R2-Check **alles grün**.
- Gesamtlauf 6: 10/10 grün. `r3-zahlen.sh`: 137 Commits, 137/137 mit Trailern, 7 Agenten, 82 aktive Assets, 9 Suiten, dist 6,2 MB, 3109 TS-Zeilen, 27 Rezepte, 90 Zutaten.

## 011 · 2026-12-14 01:15–01:45 CET · N64 Umgestaltung: Phase G geplant
- N64 (01:11) wörtlich aus `sessions.db` in GESPRAECH. Protokoll (f)/(g) grün (N1–N64, 3/3).
- **Entscheidungen** (auch in ZIEL „Phase G“):
  - Hütte als 2,5D: KI-Bild je Format mit Ankern, Echtzeit-Effekte darüber. Kein modellierter 3D-Raum, weil das Bild fotorealistischer wirkt und weniger Risiko trägt (R1/R2-Lehren).
  - Elf als 2,5D-Gliederpuppe statt `image_to_3d` (Lehren image3d-schleife/-views). 3D nur nach gewonnenem A/B.
  - Rezept = Doppelseite (Zutaten | Zubereitung mit Ablauf-Timern). Alte Adressen `timer`/`geschichte` leiten um.
  - Musik: Lyria-Arrangements gemeinfreier Klassik. Keine fremden Aufnahmen, denn auch alte Aufnahmen gemeinfreier Werke sind oft noch leistungsschutzrechtlich geschützt.
  - Sparten bleiben die bestehenden 5 Kategorien (Typ unverändert). Je Sparte 20–28 Rezepte, gesamt **118** (27 vorhanden + 91 neu), aus ≥ 35 Ländern → `docs/REZEPTLISTE.md` (Vertrag für Daten und Bilder).
- Vertrag: `Rezept.herkunft`, `Zutat.alkohol`, `RezeptInfo.alkohol`, `Filter.ohneAlkohol/land/kontinent`, `Kontinent` (optional bis Datenauftrag; dann Pflicht per Test). `flag-icons` 7.8 (MIT) und `three` 0.187 (MIT, Reserve für Feuer-Shader bzw. Elf) installiert.
- Laufende Gestaltungsaufträge 015–017 nicht abgebrochen, denn sie sind fast fertig (Commits liegen vor). Übernommen wird, was in Phase G weiter trägt: Tintenkreise, Symbolsatz, Feldstile, Sanduhren, Scroll-Fixes. Werkbank-Hintergrund und rechte Reiter werden in Phase G ersetzt.
- Reihenfolge (Limit 5 parallel): 019 Hütten-Bilder (realismus) sofort → danach Rezeptdaten in 4–5 Paketen (npc + zweite Datenrolle), Hütten-Effekte (world), altes Buch + Zettel-Reiter + Doppelseite + Perspektive (engine), Lichterkette/Schnee/Elf (fx), Ablauf-Timer + Klassik-Playlist (audio), 91 Rezeptfotos (realismus, mehrere Pakete).

## 012 · 2026-12-14 01:35–01:55 CET · Merge Gestaltungsrunde 015/016/017
- 015 engine (`fa49f62`): Checkliste 9/9, verblindeter A/B 4/5 „nachher“. 016 fx (`4fce5d7`): 6/6, A/B 4/4 Paare (11/12 Einzelurteile). 017 audio (`241d748`): 5/5, A/B 4/4. Alle nach R019 übernommen.
- Besitz ✓ (fx änderte erlaubt `src/timer/timer.css`: Versatz von `#leiste`). Merge-Konflikt `timer.css` (beide Seiten hängten an) aufgelöst. Beim Auflösen fehlte zunächst eine `}`, Klammerbilanz danach 110/110.
- Lead-Einbau Plaketten (fx `plakette()`): `src/rezept/zutaten.ts` (vegan/vegetarisch, neu „Zuckerarm“ bei Diabetes-tauglich, Allergene, Unverträglichkeiten) und `src/suche/karten.ts` (vegan + Allergene), dadurch keine Emoji-/`[L]`-Mischung mehr.
- Gesamtlauf 7: rezept 1, timer 1. rezept: Test zählte die alte Klasse `.rz-allergen` und zählt jetzt `.plakette[data-zeichen]`. timer: Test verlangte 54 px unter der letzten Karte. Seit engine 015 ist der Fade 12 px mit 28 px Polster, gemessen sind 27 px. Bildprüfung `nachher/390.png`: „dritte Sanduhr-Karte vollständig sichtbar“, also Schwelle auf 14 px angepasst (begründet im Test). **Gesamtlauf 8: 10/10 grün.**
- 018 endabnahme pausiert nach 1200 s (Teil A fertig gerechnet), fortgesetzt mit resume_token (d0a81d8d), zuerst Bericht A.

## 013 · 2026-12-14 01:55–02:05 CET · Phase-G-Aufträge vergeben
- Briefings 021 (engine: altes Buch auf dem Tisch, Zettel-Reiter, Doppelseite), 022 (world: Hütten-Bühne + Echtzeit-Animationen), 023 (audio: Ablauf-Timer + Klassik-Playlist), 024 (fx: Lichterkette, Schnee mit Böen und Liegenbleiben, 2,5D-Elf) geschrieben. Bilder nach Besitz getrennt (Hütte → realismus 019, Elf-Teile → fx 024).
- Verschickt (Limit 5: 018-Fortsetzung, 019 laufen): **020** npc (91b40e7b), **021** engine (877a9343), **022** world (f1188234). **023** und **024** sind vorbereitet (Worktrees `_wt/r3-audio-ablauf`, `_wt/r3-fx-licht` existieren) und gehen raus, sobald 018/019 zurück sind.
- `scripts/plattform-protokoll.py index-r3`: Fortsetzungen per `resume_token` (z. B. 018 → d0a81d8d) haben keinen Briefing-Pfad im Text und ließen den Index abbrechen. Sie erben jetzt den letzten Auftrag desselben Agenten („NNN (Fortsetzung)“).

## 014 · 2026-12-14 01:49–02:10 CET · Prüfung 019 (Hütten-Bild) – Querbild zurück
- 019 (fd04d6fa): quer 2560×1440 (414 KB), hoch 1080×2340 (340 KB), anker.json je Format, GPU-Stellproben. Vergleichsmodell `openai/gpt-5-image` lieferte 404, darum `gpt-5.4-image-2` verglichen; Gemini gewählt.
- Lead-Bildprüfung (analyze_image, wörtlich gekürzt): quer alle Elemente „Ja“, Fotorealismus 6/10, Gemütlichkeit 7/10, aber **„Zudem steht ein Mann unangekündigt im Bild, dessen Kopf oben abgeschnitten ist“**. Gegenprobe Ausschnitt x 400–1500 / y 0–800: „JA … Mann in einem braunen Strickpullover“. Das verstößt gegen „keine Menschen“ und gegen N64 („als würden wir davor stehen“). hoch: alle Elemente „Ja“, 6/10, „Perspektivbruch … Tischplatte (steile Draufsicht)“, kein Mensch.
- **Nicht gemergt.** Folgeauftrag 019b an realismus (1c00dc05): Querbild neu ohne Menschen (Hochbild als Referenz, Mensch-Frage Pflicht in jeder Prüfung), Anker neu. Ankerschlüssel bleiben gleich, damit world (022) nicht bricht.
- Lehre: Bei Personen-Ausschluss die Prüffrage ausdrücklich „Ist ein Mensch zu sehen? JA/NEIN“ stellen. Die allgemeine Elementprüfung des Spezialisten hat ihn übersehen.

## 015 · 2026-12-14 01:51–02:15 CET · Merge 020 (Daten-Fundament Phase G)
- 020 (91b40e7b, `bb83c5a`): `zutaten/{basis,welt-1..3,hilfe,index}.ts`, `rezepte/<sparte>-welt.ts` (leer vorbereitet), `laender.ts` (35 Länder, 6 Kontinente), Herkunft und Alkohol Pflicht (types.ts, `?` entfernt wie erlaubt), Filter land/kontinent/ohneAlkohol, 12 neue Plätzchen. `test:daten`: 39 Rezepte, 106 Zutaten, Plätzchen 28, 16 Länder, 79 fehlend (Warnung).
- Besitz ✓. Merge ok. Gesamtlauf 9: 10/10 grün.
- Restliche 79 Rezepte: Kuchen 21, Süßes 21, Festessen 19, Getränke 18. Pakete je ≤ 11 Rezepte (R-Zuschnitt), auf zwei Daten-Spezialisten verteilt. Zweiter Daten-Spezialist neu angelegt (npc ist ausgelastet, `recherche` darf keine Dateien im Repo besitzen bzw. hat kein file_patch).

## 016 · 2026-12-14 01:56–02:25 CET · 018 zweimal pausiert, Teil B aus Artefakten ausgewertet
- 018-Fortsetzung (d0a81d8d) erneut nach 1200 s pausiert, ohne schriftlichen Bericht. Nach der Lehre „Artefakte zuerst prüfen“: `_work/qa/r3-endabnahme/b.log`, `b2.log` (GPU, Handy/Tablet/Desktop) selbst gelesen:
  - Suche: „platzchen“ 16, „zimt“ 6, „lebkuhen“ 4 (inkl. elisenlebkuchen), „ohne ei“ 16, vegan+ohne Gluten 4, Diabetes+ohne Nüsse 10, ohne Milch+Ei+Nüsse 5; `falsch: []` überall; Chips entfernen, Profil nach Neuladen ✓.
  - Rezept ×2 → Backkorb → Zimtsterne → Einkauf: Mandeln 500 g (2×100 + 300 ✓), Butter 360 g (2×180 ✓), Mehl 500 g (2×250 ✓); Vorrat/Abhaken nach Neuladen ✓; Teilen „Liste kopiert!“, Druck ✓.
  - Backplan 14:00, 1 Ofen: `ofenDoppelt: []`, `handDoppelt: []`, Kühlen vor Backen je Rezept ✓.
  - Timer: Restzeit nach Neuladen 598455 vs. Soll 598453 ms ✓, Leiste rot, Vibration, Benachrichtigung, Wake Lock ✓; **Glocke vom Audio-Haken nicht erfasst** (offen).
  - Konami: „Ho ho ho!“, `hohoho.mp3` gespielt, 6 Helfer, Stand nach Neuladen ✓. Konsolenfehler: 0 auf allen Geräten.
  - Desktop/Tablet `rezept_korb`, `einkauf` mit Timeout im ersten Skript: im zweiten Lauf (b2) desktop vollständig ✓ – Selektorfrage des Prüfskripts, kein App-Fehler.
- Letzte Fortsetzung (7fd563eb) nur noch für den **schriftlichen Teil A** (Inhalte) ohne weitere Prüfungen.

## 017 · 2026-12-14 01:58–02:20 CET · N65 Blätter-Geräusch „kratzt“ – Sofort-Fix vom Lead
- Ursache `src/audio/index.ts:30–43` (audio 006): Weißes Rauschen durch einen **Bandpass, der auf 4,4 kHz hochfährt**, drei harte Einsätze (Anstieg 9 ms) mit je 0,13 Gain, die sich überlagern.
- Messung offline (OfflineAudioContext, 48 kHz, Mittel aus 5 Renderings, `_work/qa/r3-n65/messen.mjs` → `messung.json`): **alt: Spitze +1,3 dBFS (übersteuert → Kratzen), RMS −16,8 dBFS, Anteil über 3 kHz 29,6 %**.
- Neu: rosa Rauschen (Paul-Kellet) mit leichter Faserstruktur, Hochpass 180 Hz, Tiefpass 1,4→1,8→0,9 kHz, **ein** Einsatz mit 40 ms Anstieg und weichem Ausklang, leichte Tonhöhen-Variation, Sperre 260 ms gegen Daumenkino-Serien. **Messung neu: Spitze −18,8 dBFS, RMS −37,4 dBFS, Anteil über 3 kHz 5,2 %**, also 20 dB leiser in der Spitze, ohne Übersteuerung, kaum Höhen.
- Gegenprobe der übrigen Klänge (Worst-Case-Summe der Teiltöne): Glocke −6,4 dBFS, Glöckchen −16,1, Plopp −21,4. Keine Übersteuerung. Die Glocke ist bewusst laut (Timer-Alarm).
- Regressionstest `tests/klang-pegel.mjs` (kein Bandpass, Tiefpass da, Gain ≤ 0,2, Sperre), läuft im Gesamtlauf mit.
- Hinweis an audio (023 läuft auf `src/audio`): Fix per `git merge main` übernehmen.

## 018 · 2026-12-14 01:59–02:25 CET · 019b geprüft und gemergt
- 019b (1c00dc05, `f3e3555`, `f4bf81e`): Querbild neu (Hochbild als Referenz, Prompt „empty room, no people …“), Anker neu vermessen, Asset neu registriert (alter Eintrag bleibt).
- Lead-Gegenprüfung: Gesamtbild „1) NEIN“ (Mensch), alle 7 Elemente „ja“, Fotorealismus 6/10, Gemütlichkeit 7/10, größter Mangel „unstimmige Perspektive zwischen Tisch und Hintergrund“. Drei Ausschnitte (links/Mitte/rechts, obere 70 %): je **NEIN**.
- Merge des Branches `r3/realismus/huette` (quer neu, hoch `2145f41`). Perspektive als bekannter Mangel festgehalten: Die Hütten-Effekte (022) und die Buch-Perspektive (021) können ihn mildern (Tischkante bzw. Vignette). Ein Neubild nur, wenn danach Zeit bleibt.

## 019 · 2026-12-14 02:02–02:30 CET · Merge 022 (Hütten-Bühne) und Integration
- 022 (f1188234, `d94b597`): `src/huette` mit WebGL2-Effekt-Layer, **17 Animationen** (Flammen-Shader, Glut, Funken, Rauch, Hitzeflimmern Kamin und Ofen, Lichtflackern Wand, Tisch und Buch, Ofendampf, Baumlichter, Lamettareflexe, Schmuckglanz, Fensterschnee, Mehlstaub, Parallaxe). 60 FPS auf allen drei Größen (Vulkan), Ruhemodus ohne rAF, Pause bei verborgenem Tab. Setzt `--buch-x/y/b`, `--flucht-y`.
- Besitz ✓. Merge ok. `main.ts`: `huette()` vor `deko()`.
- Gesamtlauf 10: **buch 1**. `tests/buch.mjs:24` erkannte das Blätter-Geräusch an der Pufferlänge 0,32 s, seit N65 (Lead 017) sind es 0,30 s. Der Fehler lag beim Lead (Test nicht mitgezogen). Korrigiert, buch 0. Alle anderen Suiten grün, neu: huette 0, klang-pegel 0.
- Lead-Rundgang 3 (GPU, `_work/qa/r3-rundgang-3/`), Bildkritik Desktop/Inhalt wörtlich gekürzt: „Das Buch füllt rund 75–80 % der Fläche aus … Hütte nur ein schmaler Streifen“, „Buch … flache 2D-Fläche … wie ein darübergelegtes UI-Popup“, „Wichtel taucht dreimal auf“, Tabs rechts ragen über Baum, Bedienknöpfe schweben, Schnee liegt auf dem Papier.
  → Perspektive, Zettel-Reiter und Buchlage gehören zu 021 (läuft). **Größe des Buchs** (Hütte sichtbar lassen) und **Elf-Randfiguren nicht doppelt** an engine nachgereicht (Folgehinweis nach 021). Schnee über dem Papier → 024 (fx, läuft): soll auf dem Papier liegen bleiben, nicht darüber schweben.

## 020 · 2026-12-14 02:08–02:45 CET · Merge 021 (altes Buch), Abschluss 018, N66 → 3D-Hütte
- **021** (877a9343, `27d029a`): Buch in leichter Perspektive auf dem Tisch (Anker), vergilbt, ausgefranst, Kleckse, abgegriffener Einband, Zettel-Reiter statt Tabs, Rezept = Doppelseite (Zutaten + Notiz | Zubereitung), Flagge. Verblindeter A/B 3/3 „nachher“, Lesbarkeit ≥ 16,15 px effektiv bei 5,29:1. Besitz ✓, Merge `06cbe1d`.
- Gesamtlauf 11: planer 1, timer 1, beide Testfolgen von 021:
  - planer: Gantt-Balken grenzen lückenlos aneinander. Durch die CSS-3D-Perspektive entstehen Subpixel-Überlappungen von ≈ 0,03–0,05 px (gemessen: right 467,0826 vs. left 467,0526) → Toleranz 0,03 → 0,5 px.
  - timer: Das Buch ist kleiner, auf dem Handy liegt die 3. Uhr teilweise unter dem Rand (−61 px). Bildprüfung: „nur zwei Karten sichtbar … Scrollhinweis ‚weiter unten ↓‘ vorhanden“. Regel neu: Liegt eine Karte unter dem Rand, muss der Hinweis da sein. Der Block „Rezept-Eieruhren-Seite“ läuft nur noch, wenn `.uhr-schritte` existiert, denn `#/rezept/<id>/timer` leitet seit B3 um (Nachfolger: Ablauf 023).
- **018 abgeschlossen** (7fd563eb): 9/10 Abnahme-IDs ✅, Z2 nicht vollständig belegt (Glocke, Hintergrund-Tab). Befunde: **K1** Textsuche „ohne ei“/„vegan“/„ohne nuss“/„ohne milch“/„ohne zucker“ liefert genau die falschen Rezepte (Teilzeichenkette „ei“ in Weizenmehl). **K2** „Ohne Sulfite“ schließt 0/27 aus (Orangeat, Zitronat, Rosinen, Essig, Saft als ungeschwefelt angelegt). Wichtig: W1 „Zuckerarm“ bei 6 BE Klößen und 25 g Fruchtzucker, W2 Fruktose ohne Haushaltszucker (gefährlich bei HFI), W3 ganzes Ei bei ×0,5, W4 Glocke nach Neuladen stumm bis zur ersten Berührung. Klein N1–N9. Ohne Befund: vegan bzw. tierisch, alle 27 Rezepte backbar, Texte. → **031** an npc (Daten); Oberflächen-Teile (erkannte Filter-Chips, Plakette „≤ 5 g freier Zucker“, Glocken-Hinweis) macht der Lead nach dem Merge.
- **N66 (02:10):** „das mit dem feuer ist nicht schön das sieht man das es overlay ist, da war die technik des zimmer der schneekugel viel schöner“. Lead-Gegenprüfung R1-Screenshot: „eindeutig eine echte 3D-Szene … Feuerlicht breitet sich physikalisch nachvollziehbar auf den umliegenden Oberflächen aus … echte Verdeckung“. **Entscheidung:** Die Hütte wird echte Three.js-Szene nach R1 `world/cabin` (Feuer `fire.ts`, Lichter, Materialien) plus R2-Baum. Bausteine werden kopiert. Die 2,5D-Fassung bleibt als Rückfall für schwache Geräte. → **030** an world. Die eigene Entscheidung von Lead 011 („2,5D wirkt fotorealistischer“) war falsch, denn der Auftraggeber bewertet die Integration von Licht und Feuer höher als den Fotorealismus des Bildes.

## 021 · 2026-12-14 02:21–03:05 CET · Merge 024 (Licht/Schnee/Elf) und 023 (Ablauf/Klassik)
- **024** fx (823201e7, `0868580`): Lichterkette mit Glaskolben, Glühfaden und Lichthof, Schnee in Tiefenschichten mit Böen, Hauben auf Buch, Zetteln und Kabel, taut; Elf als 2,5D-Gliederpuppe (6 Ebenen). A/B 3/3, Schnee 0,28–0,52 ms/Frame. Merge `ba21aa0` (fx berührte zusätzlich `CREDITS.md`, unkritisch).
- **023** audio (b9983698, `aa93dfc`): `src/timer/ablauf.ts` (Schritte nacheinander, Zeit-Schritte automatisch, Arbeit mit „Erledigt“), Anzeige in der Zubereitung, Leiste; `KEYS.ablauf`, Ereignis `'ablauf'` (erlaubt). 4 Klassik-Stücke (Lyria, −18 LUFS), `musik.mp3` entfernt. Kern-Abnahme T4 ❌ nur, weil die Integrationsprüfung an der belegten Testsperre scheiterte → vom Lead im Gesamtlauf nachgeholt.
- Merge-Konflikt `tests/timer.mjs` (Lead 020 vs. audio). Übernommen: audios Prüfung des kleinen Einzel-Timers in der Zubereitung (passt zu B3). **N65-Fix in `src/audio/index.ts` blieb erhalten** (geprüft: `letztesBlaettern`, Tiefpass).
- **Lead-Fehler:** `git stash` während eines offenen Merges (für eine Vorher-Messung) hat MERGE_HEAD verworfen. Behoben: Inhalte gesichert, hart auf `ba21aa0` zurückgesetzt (nur lokale, nicht gepushte Merge-Arbeit), Merge 023 neu ausgeführt, Testanpassungen wieder eingespielt. Lehre: für Vorher-Messungen einen eigenen Worktree nehmen, nie `stash` mitten im Merge.
- Gesamtlauf 12: huette 1 (Desktop 52 FPS), rezept 1 (13,9 px).
  - rezept: Gemessen wurden auch die Einzel-Timer-Knöpfe `.rz-start`, die 023 auf Wunsch N64 („alle etwas kleiner“) auf 14 px gesetzt hat. Fließtext bleibt ≥ 15 px (gemessen 16,49), Knöpfe eigene Grenze ≥ 13 px; Uhr-Symbol ≥ 12 px statt 18.
  - huette: Ursachensuche per Abschaltprobe (GPU, Desktop): alles 45 FPS, ohne `#deko` 58, ohne Elf 46, ohne Lichterkette 55, ohne Lichthöfe 51. Ursache: große Lichthof-Pseudoelemente mit `mix-blend-mode: screen/plus-lighter` über dem WebGL-Canvas (024). Fix: normale Deckkraft statt Blend (0,23→0,16 bzw. 0,4→0,32), Farbwechsel per Deckkraft einer zweiten Glasebene statt animiertem `color`. Danach huette-Test 60/60/60.
- **Gesamtlauf 13: 13/13 grün** (build, daten, ablauf, buch, deko, egg, huette, klang-pegel, planer, pwa, rezept, suche, timer).

## 022 · 2026-12-14 03:05–03:15 CET · Vergaben 025, 032; Index-Skript robuster
- **025** an den neuen Spezialisten `schneekugel-rezepte` (2145bbb5): Kuchen, Stollen & Festbrote 4–24. **032** an engine (c85fa501): Buch kleiner und Hütte sichtbar, Elf nur einmal (Randfiguren raus), Bedienung als Bändchen am Buch, Zettel im Buchblock (Befund Rundgang 3).
- Laufend damit: 029A Fotos, 030 3D-Hütte, 031 Datenkorrekturen, 025, 032. Warteschlange: 026 Süßes (npc, nach 031), 027 Festessen, 028 Getränke (rezepte, nach 025), 029B–D Fotos.
- `plattform-protokoll.py index-r3` brach am Folgeauftrag 019b ab (kein Pfad im Text). Erkennt jetzt „Folgeauftrag NNNb“, Unklares wird als „(Folge)“ eingetragen statt abzubrechen. Offene Prompt-Verweise (b) betreffen nur Briefings, die erst über diesen Index referenziert werden.

## 023 · 2026-12-14 02:44–03:35 CET · Merge 031 (Datenkorrekturen 018) und 029A (23 Weltfotos); Oberfläche dazu
- **031** npc (c9a4c76f): K1 Suchabsicht („ohne ei“, „vegan“ …) wird als Filter erkannt, 0 unpassende Treffer; K2 Sulfite an Orangeat, Zitronat, Rosinen, Trockenfrüchten, Essig (6 von 39 Rezepten jetzt ausgeschlossen); W1 `freierZucker` und `hinweisKH` im Vertrag, Diabetes-Filter 23 → 22; W2 Fruktose an Zuckerarten und HFI-Hinweis; W3 halbe Eier; N1–N8.
- **029A** realismus (163cb077): 23 Fotos, Mensch-Frage 23× NEIN. Lead-Kontaktbogen-Prüfung: „Alle 23 Motive passen landestypisch exakt … Einheitlichkeit 9/10“, nur `piparkook` minimal abweichend (Tuch statt Karo).
- **Lead-Oberfläche für 031:**
  - Suche: Erkannte Wünsche erscheinen als Chip „🔎 Ohne Ei ✓“, ein Tipp übernimmt sie ins Profil; „ohne <unbekannt>“ zeigt einen Warnzettel. Neuer Test `tests/suche-absicht.mjs`: „ohne ei“ 21, „vegan“ 11, „ohne nuss“ 20, „ohne milch“ 19 Treffer, **0 falsch**, Chip da, Übernahme ins Profil ✓.
  - Rezept: Plakette heißt jetzt „≤ 5 g freier Zucker · x BE“ statt „Zuckerarm“, dazu Zeile „davon x g frei (zugesetzt, Saft, Honig, Sirup)“, Hinweis ab 3 BE, eine Nachkommastelle.
  - Ton: Nach dem Neuladen mit gestellten Uhren erscheint „🔔 Einmal tippen, damit die Eieruhr klingeln darf“ (018 W4).
- Gesamtlauf 14: planer 1, rezept 1, Ursachen:
  - planer: „2.5 Eier“, denn halbe Eier aus 031 trafen auf eine Stückanzeige ohne Bruch (echter Anzeigefehler) → `src/planer/einkauf.ts` zeigt „2 ½ Eier“, Test prüft „kein Dezimalpunkt“. Zitronensaft heißt jetzt „…, frisch gepresst“.
  - rezept: Soll-Werte auf eine Nachkommastelle; Diabetes-Liste über `info().diabetesGeeignet` (Kinderpunsch fällt jetzt wegen Saftzucker richtig raus); **`tauschTipps` stürzte bei Teilfiltern ohne `text` ab** (031) → robust gemacht.
- **Gesamtlauf 15: 13/13 grün** (+ neuer Test suche-absicht grün).

## 024 · 2026-12-14 03:10–03:30 CET · Merge 025 (Kuchen), 030 bewertet → 030b
- **025** rezepte (2145bbb5): 21 Kuchen, Stollen und Festbrote, Sparte kuchen-stollen = 24, 4 mit Alkohol. R1 ❌ nur wegen fehlender Fotos (kommen mit 029A/B). Besitz ✓, gemergt. `test:daten`: **60 Rezepte**, 119 Zutaten, 24 Länder, 58 fehlend. Lead-Stichprobe (8 Rezepte): Panettone it gluten/milch/ei/sulfite, 728 min (Hefe-Gehzeiten), Bûche fr 200 °C/9 min (Biskuitrolle), Christmas Pudding gb vegan/Alkohol/gedämpft ohne Ofen, Black Cake jm Alkohol, 150 °C/120 min, GF-Schoko-Nusskuchen frei 4,9 g. Plausibel.
- **030** world (55f6eab6, `a50aa67`): echte 3D-Hütte (R1-Feuer, R2-Tanne, Ofen, Tisch, Rückfall `?huette=bild`), 60 FPS, 47 Calls auf 4 Formaten. **A/B gegen 2,5D 0/2** („In B wirken Texturen und Licht eher künstlich/CGI“). Spezialist empfiehlt, nicht zu übernehmen.
- Lead-Gegenprüfung Kaminausschnitt: 3D: „Flammen wie flache, stilisierte Ebenen … Holzscheite glatte Zylinder … Steine harte Kanten … fehlt AO“; 2,5D: „Feuer selbst überraschend echt … Overlay erkennbar an Partikeln, Lichterkette, scharfem Vordergrund“.
- **Entscheidung:** Der Auftraggeber verlangt mit N66 ausdrücklich die R1-3D-Technik, weil er das Overlay sieht. Die Modellnote „Bild > CGI“ entscheidet nicht gegen die Vorgabe des Auftraggebers (R-Keine-Noten-Gates). → **030b**: gezielte Behebung der fünf CGI-Mängel; Abnahme A/B 3D-vorher vs. 3D-nachher. Danach wird die 3D-Fassung übernommen, das Bild bleibt Rückfall. Lead hat main in den Branch gemergt (`fafed4c`).

## 025 · 2026-12-14 03:14–03:35 CET · Merge 032 (Buch und Bühne), Rundgang 4
- **032** engine (c85fa501, `334553c`): Buch 57,5 % breit, Hütte oben sichtbar, Nahansicht „Näher“, Bändchen-Navigation am Buchblock, Randelfen im Buch ausgeblendet (Kritzeleien bleiben), A/B 2/2 nach mobiler Nachbesserung, Lesbarkeit ≥ 16,2 px, 7,76:1. Besitz ✓, gemergt. **Gesamtlauf 16: 14/14 grün.**
- **Rundgang 4** (GPU, `_work/qa/r3-rundgang-4/`, analyze_image wörtlich gekürzt):
  - Desktop Panettone **7/10**: Hütte „sehr deutlich“ sichtbar, Flagge „gut erkennbar“, Lesbarkeit „gut“. Mängel: „Buch völlig flach (2D-Draufsicht) … Tisch … starke 3D-Perspektive … wirkt eher wie ein darübergelegtes UI-Fenster“; „nicht ausgefranst – Ränder … sehr glatt“; Stilbruch „knallgrüner ‚Ablauf starten‘-Button, weißer ‚Näher‘-Button“; Kleinkram: einsamer `↓`, Störpunkt im „5 min“-Knopf, weiße Linie über dem Fenster.
  - Handy Zubereitung **6,5/10**: „Logik … unklar: Wie hängen ‚Ablauf starten‘, das manuelle Abhaken und der ‚10 min‘-Button zusammen?“, „riesige leere Fläche unter Schritt 1, obwohl ‚weiter unten ↓‘“, „heller runder Fleck beim ‚10 min‘-Button“, Worttrennungen in schmaler Spalte.
- Weißen Linien „über dem Fenster“ bzw. „im Baum“: wahrscheinlich das Lichterkabel aus fx (#deko) bzw. die 2,5D-Hütte; 3D-Hütte (030b) kommt ohnehin.
- → **033** engine: Buchperspektive bzw. Liegen, Ränder sichtbar ausgefranst, Knöpfe im Buchstil, Leerfläche bzw. Scroll-Logik, Kleinkram. → **034** audio: Ablauf-Bedienung verständlich (eine klare Hierarchie), Knopf-Artefakt.

## 026 · 2026-12-14 03:23–03:35 CET · Merge 026 (Süßes)
- **026** npc (36e5a370): 21 Desserts, Sparte suesses = 22 aus 15 Ländern, 5 vegan, 13 GF, 3 mit ≤ 5 g freiem Zucker. Besitz ✓, gemergt. `test:daten`: **81 Rezepte**, 142 Zutaten, 31 Länder, 37 fehlend.
- Lead-Stichprobe 10: Turrón es Nüsse/Ei (Esspapier aus Kartoffelstärke, glutenfrei, Zuckersirup 150 °C mit Thermometer-Hinweis), Dominosteine Milch/Ei/Gluten/Nüsse/Soja, Mince Pies Sulfite + Alkohol, Kutia Gluten/Sulfite/Nüsse, Chia-Pudding vegan, 0 g freier Zucker. Fachlich plausibel.

## 027 · 2026-12-14 03:24–03:35 CET · Merge 027 (Festessen)
- **027** rezepte (936fe892): 19 Festessen, Sparte festessen = 24 (3 vegan, 12 GF). Besitz ✓, gemergt. `test:daten`: **100 Rezepte**, 183 Zutaten, 34 Länder, 18 fehlend (nur Getränke).
- Lead-Stichprobe 10: Gans 4 kg, 160 °C 2 h + 100 min + 210 °C 20 min, „mindestens 75 °C, Keule 80 °C“ ✓; Karpfen cz Fisch/Sulfite (Essig), Kern 70 °C; Beef Wellington Senf/Gluten/Milch/Ei, 63 °C; Bacalhau Fisch; Coq au vin Alkohol/Sulfite/Sellerie; Jollof Rice vegan, Sellerie (Brühe); Biryani Milch/Nüsse, 75 °C. Fachlich korrekt.

## 028 · 2026-12-14 03:29–03:50 CET · Merge 028 (Getränke) – Rezeptliste vollständig
- **028** rezepte (32ed33f1): 18 Getränke, `DATEN_VOLLSTAENDIG=1 npm run test:daten`: **118 Rezepte, 190 Zutaten, 35 Länder, fehlend 0** (28 vegan, 55 GF, 49 Diabetes, 15 mit Alkohol). Eggnog: optionaler Rum zählt vorsorglich als Alkohol (konservativ, gut).
- Lead-Stichprobe 10: Glühwein und Feuerzangenbowle Sulfite + Alkohol, vegan; Sbiten Honig → nicht vegan; Apfel-Zimt-Tee 0 g freier Zucker → Diabetes ✓; Hafer-Kakao Gluten (Hafer) ✓; Coquito Milch + Alkohol. Plausibel.
- Gesamtlauf 17: suche 1. `tests/suche.mjs:78` erwartete bei „hafer“ < 3 Treffer (galt bei 27 Rezepten). Sollzahl jetzt aus `suche()`+`passt()` mit dem tatsächlich aktiven Filter (vegan, ohne Nüsse) → suche 0. Alle anderen 14 Suiten grün.

## 029 · 2026-12-14 03:44–04:30 CET · Merge 029B (Fotos), 034 (Ablauf klar), 030/030b (3D-Hütte)
- **029B** realismus (c0e09241): 23 Fotos (Kuchen 15–24, Süßes 2–14), Mensch-Frage 23× NEIN, Großbilder nachkomprimiert. **034** audio (dfd359ad, `6d67ade`): ein Einstieg „▶ Ablauf starten“ mit Erklärsatz, aktueller Schritt hervorgehoben, „Erledigt“ nur dort, Fertig-Ansicht, Einzel-Uhr über „…“; Klassen `.ablauf-*` für engine. **030b** world (6435990e, `c1b4990`): Flammen gekreuzt, Glutbett, Scheite mit Rinde, gefaste Steine mit Ruß, Bohlen, mattes Gusseisen, AO/Dunst/Bloom; A/B 3D-vorher/nachher **2/2**; 60 FPS, 63 Calls; Schnee-Anker offline repariert.
- Besitz ✓ bei allen drei. Merges ok. **Die 3D-Hütte ist jetzt die Bühne**, `?huette=bild` bleibt Rückfall (automatisch bei < 24 FPS auf schwachen Geräten).
- Build: Warnung „Chunk > 500 kB“ für `szene-*.js` (Three.js + Hütte, 610 kB, gzip 158 kB). Wird bereits dynamisch nachgeladen, daher `chunkSizeWarningLimit: 700`. `dist/` 17 MB (Budget 30).
- Gesamtlauf 18: buch 1, rezept 1, suche-absicht 1. Ursachen, keine App-Fehler:
  - suche-absicht: Unter Last (Load 10) wurde vor der Entprellung gemessen → wartet jetzt auf die Sollzahl aus `suche()`. **0 falsche Treffer bestätigt.**
  - buch und rezept: Die 3D-Szene lädt asynchron. Unter SwiftShader (ohne GPU) fällt sie nach ≈ 5 s absichtlich auf die Bildfassung zurück und setzt `--buch-y` neu (gemessen 478,95 → 621,46 px). Tests warten jetzt, bis die Lage 2 s stabil ist. rezept: Seit 034 gibt es vor dem Start keine Einzel-Startknöpfe mehr; der Test prüft den einen Einstieg und den Start des Ablaufs.
  - rezept 3/3, buch 1/1 grün. **Gesamtlauf 19: 14/14 bis auf rezept (Kontrast 1,0, Lagewechsel), danach Fix → 3/3 grün.**
- Lead-Rundgang 5 (GPU, Hütte nach 5 s geladen): Desktop 6/10 („Feuer … stilisiert … beleuchtet aber Kaminrand und Tisch sichtbar“, **„Es schneit sichtbar *in* der Hütte“**, „Buch schwebt als flaches 2D-UI-Element“). Handy Zubereitung 6/10 („Grundprinzip ist klar“; Leerraum unter Schritt 1; **heller runder Fleck** = `buch-fleck spur-wasser` (19,525 116×101) liegt unter dem Text; Startknopf zu blass; „…“ unklar).
- → Nachreichung an engine (033 läuft: Perspektive, Ränder, Stempelknöpfe, Leerfläche) per Folgeauftrag nach dessen Bericht: Flecken nie unter Text, Startknopf als kräftiger Stempel. → Folgeauftrag an fx: **kein Schnee in der Hütte** (der Schnee gehört vor das Fenster bzw. nach draußen; im Raum höchstens Mehlstaub).

## 030 · 2026-12-14 04:27–05:25 CET · Merge 033 (Buch liegt), Folgeauftrag 037
- **033** engine (c5bdd04c, `ea79e4c`): stärkere Flucht, Seitenblock, Fasern und Eselsohren, Laschen und Stempel, Zeilen- statt Schrittmaske auf dem Handy. A/B 2/2 nach Nachbesserung (Desktop 1. Entwurf verlor). **Einschränkung:** Die A/B-Basis `e80ed91` hatte noch keine 3D-Hütte. Besitz ✓, Merge `082f733`.
- Gesamtlauf 20: deko 1 (`kopf()`: Randkritzel 30 px ragten 2 px in den Text, der jetzt höher beginnt). Lead-Fix `c6b2079`: Kritzel 22 px, `top:2px`. Lehre: Einzeltests mit `preview` nutzen das **alte dist** → vor Einzeltests bauen. **Gesamtlauf 21: 14/14 grün.**
- Rundgang 6 (GPU, Hütte geladen): Desktop 6/10, „Buch wirkt wie ein schwebendes UI-Overlay … steht zu steil/frontal“, kein Kontaktschatten, untere Lesezeichen abgeschnitten, moderne Reste. Handy 6/10, „Ablauf ist klar“, Knopf blass, Fleck unter Schritt 2, weiße Linie, Streifen.
- → 037 an engine (ee963eab): Sitz vor der 3D-Hütte, A/B **gegen `c6b2079` mit Hütte**. Läuft parallel zu 029C, 035, 036 (4/5).

## 031 · 2026-12-14 05:02–05:55 CET · Merge 029C und 035, S1-Lücke selbst geschlossen, 036 → 036b
- **029C** realismus (0bc9a57a): 23 Motive (8 Süßes, 15 Festessen) + Kleinversionen, Mensch-Frage 23× NEIN. Lead-Kontaktbogenprüfung: keine Menschen, kein Text, Serienstil JA. Bemängelt: pinnekjott „grau, trocken“, karpfen-blau „kaum bläulich“, coq-au-vin „Markenprägung“ → Neuerzeugung in Paket D. Merge `e882d40`.
- **035** fx (93fc851e, „unvollständig“): Deko-Schnee nur im Fensteranker, keine Hauben im Raum, Bildprüfung „Schneit es im Raum? NEIN“ (Desktop/Handy). Offener Rest (S1): „Schnee aus“ ließ die Fensterpartikel der Hütte weiterlaufen (world-Besitz). Merge `d93c203`.
  - **Lead-Fix `307619a`:** Deko setzt `html[data-schnee-aus]`, `stube/szene.ts` blendet die 110 Flocken aus (`flocken.visible`), `rueckfall/effekte.ts` zeichnet 0 Flocken. GPU-Messung der bewegten Fensterpixel: Desktop 1280 → 150 (Rest = Lichterkette bzw. Feuerschein), Handy 503 → 0. Damit ist **S1 erfüllt**.
- **036** world (ee5aac1d, „unvollständig“): R1-Flammenzungen, Feuerschatten, Eier 58 mm, Ofentür; 60 FPS, ≤ 68 Calls. A/B **1/2** (Desktop „überstrahlt … flach“), R1↔R3-Kritik: „kachelartig, grellweiß, Punkteraster, kein Rauch“. **Nicht gemergt** → 036b an world (94e6a825), gleicher Branch.
- **029D** an realismus (3e46c1ef): alle fehlenden IDs (Abgleich gegen 118) und drei Nachbesserungen.
- **Gesamtlauf 22: 14/14 grün.** Laufend: 036b, 037, 029D (3/5).

## 032 · 2026-12-14 05:27–06:20 CET · 037 teilweise übernommen (Lead-A/B 2/2)
- **037** engine (ee963eab, „unvollständig“): A/B gegen `c6b2079` **0/2**. Die Einzelprüfung fiel aus (OpenRouter 402 „in_flight_budget_exhausted“, durch parallele Bildanfragen; beim Lead kurz ebenfalls, danach wieder frei). Umgesetzt waren Auflagebrett mit Kontaktschatten und 13,7° Neigung (`8540bb5`), roter Stempel, Randflecken-Maske (15 px), Laschen und Papierlagen, Randabstand 13 px, Papier-Suche.
- **Lead-Entscheidung:** Die Modellbegründungen loben am alten Stand „Schatten und Verankerung“. Vermutete Ursache für 0/2 ist die Auflage-Geometrie. Prüfzweig `r3/lead/sitz` = engine-Branch + main, nur die Teile aus `8540bb5` zurückgenommen (Perspektive 11,5°, Breite, alter `box-shadow`, `::before`/`::after`-Brett). Die Laschen-Lage bleibt (`830b765`).
- **Lead-A/B gegen `c6b2079`** (engine-Vorher-Bilder, gleiche GPU-Hütte; `tests/tools/ab-paar.py`, `ab-3`):
  - Desktop Inhalt, Seed 1129696700, nachher = B → Wahl **B** ✅: „Das Buch liegt vollständig und mit sichtbarem Abstand sowie Schatten auf dem Tisch, ohne dass die unteren Navigationslaschen am Bildrand abgeschnitten werden oder eine überstehende Linie neben den oberen Reitern stört …“
  - Handy Zubereitung, Seed 14081821, nachher = A → Wahl **A** ✅: „… die unteren Buchseiten [zeigen] eine glatte, plastische Rundung mit Schatten (statt der weißen Linie oben und der gestreiften Grafikfehler unten in B), und die Bedienung wirkt durch den kontraststarken roten ‚Ablauf starten‘-Button stimmiger.“
  - **2/2.** Weiße Linie und Streifen damit indirekt als behoben bestätigt.
- Suche-Einzelprüfung: 7/10, Suchfeld und Filter „fügen sich gut ins Papierdesign ein“, keine abgeschnittenen Elemente. **„Liegt das Buch auf dem Tisch? NEIN – schwebt frontal als flaches Overlay.“** Bleibt Restmangel B1: Ein CSS-Buch vor einer 3D-Szene erreicht die Tischflucht nicht ohne Lesbarkeitsverlust. Optionen für später: Buch als Three.js-Ebene oder echter 3D-Buchständer (world). Wird nach 036b entschieden.
- Gesamtlauf 23 (Prüfzweig): **14/14 grün.** Merge auf main.

## 033 · 2026-12-14 05:43–07:00 CET · Merge 029D, Ofentür aus 036, Feuer bleibt, 038 Lesepult
- **029D** realismus (3e46c1ef): 22 fehlende IDs (4 Festessen, 18 Getränke) und 3 Ersatzfotos → **118/118 Fotos**, Mensch 25× NEIN. Lead-Kontaktbogen D: keine Menschen und kein Text, Serienstil durchgehend; „karpfen-blau … deutlicher Blauschimmer“, „pinnekjott … wirken saftig“. Kleinigkeiten (Eggnog dampft, Feuerzangenbowle ohne brennenden Zuckerhut) **bewusst hingenommen**: Warmer Eggnog ist üblich; der Zuckerhut ist eine Detailfrage vor dem Freeze. Merge `fc0c5cc`.
- **036b** world (94e6a825): Feuer-A/B gegen main in zwei Läufen **0/2**, world empfiehlt selbst, nicht zu übernehmen. **Das Feuer bleibt main.** Die R1↔R3-Kritik nach 036b-Lauf 1 hält das R3-Feuer sogar für „glaubwürdiger“ als R1. Ich werte das als Zeichen, dass der main-Stand trägt. N66 wird dem Auftraggeber mit diesem Beleg gemeldet.
- Lead-A/B für die unabhängigen 036-Teile (Ausschnitte aus Desktop-Einband, GPU, `ab-paar.py`, Seed im Schlüssel):
  - Ofen-Ausschnitt nachher = B → Wahl **B** ✅ „feiner ausgearbeitete Ofentür … deutlich plastischer“ → `ced6480` übernommen.
  - Tisch-Ausschnitt nachher = B → Wahl **A** ❌ „Schüssel samt Eiern in B viel zu klein und wie eine Miniatur“ → Eier zurückgenommen (`9ca9631`).
  - Merge `ebce9b0`. Worktrees und Branches von `world-feuer`, `realismus-fotos`, `lead-ofen` entfernt (`r3/world/feuer` bleibt als Nachweis).
- **Gesamtlauf 24: 14/14 grün.**
- **038** an world (ed063c5c): 3D-Lesepult unter dem CSS-Buch, gegen das „schwebt frontal als Overlay“.

## 034 · 2026-12-14 06:17–06:55 CET · 038 Lesepult (Timeout, Lead-Abnahme) gemergt
- **038** world (ed063c5c) pausiert nach 1800 s. Commits waren vorhanden: `2249cd0` Pult aus DOM-Buchrechteck projiziert, `4a5df6c`, `a5afb87` eigener Kaminreflex, `210c722`, `711f862`, `8c079a3` Handy nur Leiste. Laut world-Zwischenmeldung Desktop-A/B 1/1 und Handy-A/B 1/1, Handy-Einzelprüfung „NEIN“.
- **Lead-Abnahme statt Fortsetzung** (Lehre: zuerst die vorhandenen Artefakte prüfen): main in den Branch gemergt, Vorher/Nachher selbst auf GPU aufgenommen (`_wt/r3-world-pult/_work/qa/r3-lead-pult`).
  - A/B Desktop Inhalt, nachher = B → **B** ✅ „ruht das Buch auf einem hölzernen Buchständer mit sichtbarer Ablageleiste …, wodurch es räumlich auf dem Tisch verankert wirkt“.
  - A/B Handy Zubereitung, nachher = B → **B** ✅ „sichtbare, warm beleuchtete Tischkante … als läge das Buch physisch auf dem Backtisch“. **2/2.**
  - Einzelprüfung Desktop: **„JA. Das Buch steht auf einem hölzernen Buchständer“**, 6/10, Rest „Kontaktschatten fehlt, Buch etwas flach“.
  - Einzelprüfung Handy: **„NEIN … flaches 2D-Overlay“**. Das Hochformat zeigt das Pult nur als Leiste.
- Gesamtlauf 25: 14/14 grün. Merge. Rest Handy → 039 (engine, CSS: Buch auf dem Handy unten auf der Leiste aufsetzen, Schatten).

## 035 · 2026-12-14 06:57–07:25 CET · 039 verworfen, OpenRouter-Guthaben erschöpft
- **039** engine (99311fe6, „unvollständig“): `707e66d`, `e609243`. Ursache sauber gemessen: Das Pult folgt den Bändern unter dem Buch (`pult.ts:70–71`), daher eine Lücke von 76 px auf dem Handy. Lösung von engine: Bänder ins Fußfeld des Blatts, Seitenblock bis zur Leiste. A/B fehlte, Einzelprüfung „JA“ nur für einen Zwischenstand.
- **Lead-A/B** (GPU, main `d132ba3` vs. `e609243`, `_work/qa/r3-lead-pult2`): Handy Zubereitung, nachher = **A** → Wahl **B** ❌, wörtlich: „In Variante B ruht das Buch mit einer plastischen, leicht schattierten Buchunterkante glaubwürdig auf der Holzleiste, während die Navigations-Tabs als physische Lesezeichen unter den Seiten heraushängen, statt wie in A als flaches UI-Overlay den Seitentext zu verdecken.“ → In der neuen Fassung **verdecken die Bänder Text**, das ist eine Regression. **Nicht gemergt**, Branch `r3/engine/pult` bleibt als Nachweis.
- Desktop-A/B nicht mehr möglich: **OpenRouter HTTP 402 „weight_exceeds_budget … Add credits“**, das Guthaben ist erschöpft. Pixelvergleich Desktop vorher/nachher nur 0,15 % (weicher Schatten), ohne Bewertung nicht übernommen.
- **Folgen:** Keine Bildprüfung und keine Bilderzeugung mehr, bis Guthaben aufgeladen ist. Aufladen ist eine Kostenentscheidung des Auftraggebers und wird gemeldet. Bis dahin nur Arbeit ohne OpenRouter: Doku, Post-Text, Screenshots über Playwright, Tests.
- Bekannter Restmangel: Handy-Einzelprüfung „Buch schwebt“ (B1 nur auf dem Desktop erfüllt). Wird im Post nicht beschönigt.

## 036 · 2026-12-14 09:30–09:40 CET · N67 „alles ins Git“, N68 „OpenRouter leer“ → Gestaltungs-Freeze
- N67: `main` = `origin/main` (`819c894`). Verworfene Fassungen `r3/world/feuer` und `r3/engine/pult` als Branches gepusht (Nachweis), nicht gemergt.
- N68: OpenRouter bleibt vorerst leer. **Gestaltungs-Freeze vorgezogen**: Ohne Bildprüfung gibt es keine Abnahme nach R019, also keine weiteren Design-Aufträge. Bekannter Restmangel bleibt offen und ist dokumentiert: Handy „Buch schwebt“.
- Weiter ohne OpenRouter: Abgabe-Vorbereitung (POST.md-Freigabe, CHANGELOG, Release-Tag), Stabilität (Gesamtlauf vor dem Tag).
