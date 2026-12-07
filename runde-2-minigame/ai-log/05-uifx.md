# KI-Log: UI/FX (Runde 2)

Format und Regeln: `ai-log/README.md`. Noch keine Einträge.

### 001 · 2026-12-07 11:51 CET · Post-FX für Auspacken
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/004-uifx-uebergang.md
- **Ergebnis:** Composer mit dezentem HDR-Bloom, separierbarem Gauß-Blur und ACES/sRGB-Ausgabe; Low behält den nativen Renderpfad.
- **Belege:** src/fx/post.ts; Verdrahtung und GPU-Test folgen.

### 002 · 2026-12-07 11:54 CET · Auspacken und Rückkehr
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/004-uifx-uebergang.md
- **Ergebnis:** Reversible Auspack-Zeitleiste (1220 ms), Lichteffekt, projiziertes Papier-Panel mit Spieltitel und Hinweis sowie Schließgesten.
- **Belege:** src/transition/index.ts; src/transition/unpack-light.ts; src/ui/panel.css; Browser-Belege folgen.

### 003 · 2026-12-07 12:01 CET · GPU-Echtzeit und Touch abgenommen
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen); openai/gpt-5 (Bildprüfung)
- **Prompt/Auftrag:** prompts/004-uifx-uebergang.md
- **Ergebnis:** Build (mit tsc und GLSL-Check) sowie Touch-e2e grün. Echtzeit auf RTX 5060 Ti: Desktop High 1224/1227 ms; Handy-Format Medium 1231/1229 ms; jeweils 60 FPS, P95-Framezeit 17 ms. X, Esc, Touch-Wisch und Tap daneben geprüft. Zweite Eingabe während opening öffnet kein zweites Panel. Blur und Low-Fallback getrennt geprüft. World-Update lief 36-mal/46-mal während game; der statische Graybox-Hintergrund zeigt aber noch keine Weltanimation (Kachel-Maximum offen zu offen 0,0). T7 vollständig erst mit allen echten Spielen.
- **Belege:** Workspace _work/qa/r2-uifx-uebergang/{desktop-*.jpg,handy-*.jpg,echtzeit.mjs,echtzeit.json,kaltstart.json,kaltstart/}; 9+9 GPU-Echtzeitbilder, ohne manualClock. Kaltstart vs. Rückkehr: Kachel-Maximum Desktop/Handy 0,0/255. Einzelbewertung desktop-04-licht.jpg: „8 – Das geöffnete Päckchen mit warmem, ausströmendem Licht ist gut erkennbar; klare zentrale Platzierung und Lichtstrahl, nur leichte Überstrahlung nimmt etwas Detail.“ Handy-Panel Medium: 8/10 (klarer Titel und gute Abhebung); Handy-Low: 9/10 (klar, dunkel statt unscharf, nichts abgeschnitten).

### 004 · 2026-12-07 14:17 CET · Titelkarte und Nikolaus-Gruß
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/021-uifx-titel.md
- **Ergebnis:** CC0-Kataloge per Websuche geprüft; Grab3D Santa Claus ist eine 3D-Figur mit Zipfelmütze. Für die verlangte selbst gezeichnete 2D-Silhouette mit Bischofsmitra keine Fremdasset-Übernahme. Karten mit eigenem, lokal eingebettetem SVG und Systemschrift.
- **Belege:** src/ui/{cards.ts,cards.css,nikolaus.svg}; GPU-Belege folgen.

### 005 · 2026-12-07 14:19 CET · Qualitätsregler
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/021-uifx-titel.md
- **Ergebnis:** 44-px-Schalter links neben Audio, Auswahlmenü mit drei deutschen Stufen, Speicherung und URL-Priorität; im Spiel ausgeblendet. Nutzt bestehende Qualitätsprofile, Partikel und Post-FX.
- **Belege:** src/ui/quality-control.{ts,css}; GPU-Belege folgen.

### 006 · 2026-12-07 14:21 CET · GPU-Abnahme vorbereitet
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/021-uifx-titel.md
- **Ergebnis:** Echtzeitprüfung von Auto-Wahl, Grafikstufen, Karten, echtem Finale nach letztem Spiel und Bilddifferenzen.
- **Belege:** tests/quality.mjs; Lauf folgt unter Browser-Sperre auf Port 18261.

### 007 · 2026-12-07 14:34 CET · GPU-Abnahme N4, T4 und G7
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen); analyze_image openai/gpt-5; Chromium/Vulkan RTX 5060 Ti
- **Prompt/Auftrag:** prompts/021-uifx-titel.md. Titelbilder: „Welches Fest bzw. welche Figur ist das Thema dieses Bildes? Antworte kurz.“ Finale: „Was steht auf der Karte, und ist der Baum sichtbar?“
- **Ergebnis:** Titel passt bei 360×640, 390×844 und 1280×720. Enter und Touch starten Audio; gemessen 380 ms Fade / 421 ms bis Dialog entfernt. Auf beiden Formaten je Niedrig/Mittel/Hoch: Pixelratio 1/1,5/2, Schatten aus/an/an, 77/122/174 Fensterflocken, Post-FX aus/an/an. Auto Handy low, Desktop high. Echter Finale-Pfad: vier Spiele als erledigt vorbereitet, Puzzle gelöst und geschlossen, genau ein Event in room, Stern-Emission 0→5,92 und 100 statt 0 Finale-Flocken. Karten-Tap und Ablauf nach 8 s geprüft.
- **Belege:** `shipitgithub/_work/qa/r2-uifx-titel/`: GPU-Bilder im Basisordner, `quality.log`, `nachmessung.log`, `build.log`, `regression.log`, `kaltstart/`. GPU-Stufen Kachel-Maxima in Nachmessung: 84,7 / 33,1 / 68,1 von 255 (Low↔Medium / Medium↔High / Low↔High); Echtzeit, Szenenanimation trägt zur Differenz bei. Desktop maximal 171 Draw Calls. Build, E2E (1640 ms, Stern, errors:[]) und Puzzle (200/200) grün. Kaltstart/Rückkehr: Desktop 32,5 ≤ 34,9, Handy 6,8 ≤ 20,0; keine Anwendungsfehler.
- **gpt-5 wörtlich, Desktop und Handy mit Text:** „Nikolausabend – Sankt Nikolaus.“
- **gpt-5 wörtlich, Desktop und Handy ohne Text:** „Sankt Nikolaus (Nikolaustag).“
- **gpt-5 wörtlich, Handy-Finale:**

  > Auf der Karte steht:
  > "Frohen Nikolausabend! – Dein Nikolaus
  > Alle fünf Päckchen geschafft"
  >
  > Ja, der Weihnachtsbaum ist klar sichtbar – geschmückt, mit Geschenken darunter.

### 008 · 2026-12-07 14:53 CET · T6-Gerätematrix als GPU-Test
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/027-fx-matrix.md
- **Ergebnis:** Fünf frische Chromium-Kontexte mit echter Eingabe, HUD-/Päckchenprojektion, Kachel-Rückkehr, Framezählung und reproduzierbarer Markdown-Tabelle. Keine App-Änderung.
- **Belege:** tests/t6-matrix.mjs; Lauf auf Code b429f6c folgt.

### 009 · 2026-12-07 14:57 CET · T6-Gerätematrix auf Main-Code b429f6c bestanden
- **Agent/Rolle:** schneekugel-fx / UI-FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen); Chromium/Vulkan RTX 5060 Ti; analyze_image openai/gpt-5
- **Prompt/Auftrag:** prompts/027-fx-matrix.md; GPU-Bildfrage: „Ist etwas abgeschnitten oder fehlerhaft, und ist der Weihnachtsbaum mit Päckchen gut im Bild?“
- **Ergebnis:** Alle fünf Formate OK, 107,2 s, Exit 0. Desktop high, Touch inkl. beider Tabletlagen low (pointer coarse); 60,1–60,2 FPS, max. 183 Draw Calls, keine Fehler nach GPU-Bereitschaft. HUD ohne Überlappungen; Puzzle in allen Formaten per Klick/Tap ohne Fallback geöffnet, ohne Scrollen. Alle Rückkehr-Kacheln unter der Grenze. Build, E2E und Puzzle bestanden. Firefox/Safari-WebKit gemäß 026 nicht vorhanden. Keine App-Datei geändert.
- **Belege:** `shipitgithub/_work/qa/r2-t6-matrix/b429f6c/{matrix.md,run.log,*-titel.png,*-start.png,*-offen.png,*-rueckkehr.png}`. GPT-5 `handy-quer-start.png` wörtlich:

> Kurzcheck:
> - Nichts Wichtiges ist abgeschnitten. Baum inkl. Stern und alle Päckchen sind komplett und klar im Bild.
> - Keine offensichtlichen Fehler/Artefakte; Belichtung und Schärfe wirken stimmig.
>
> Kleine Optimierungsideen (optional):
> - Unten rechts die UI‑Symbole wegschneiden.
> - Etwas vom leeren linken Rand beschneiden oder die Kamera minimal nach rechts/oben, damit der Baum noch zentraler wirkt und der Stern etwas mehr „Luft“ nach oben hat.
>
> Fazit: Ja, der Weihnachtsbaum mit den Päckchen ist gut im Bild.

GPT-5 `tablet-start.png` wörtlich:

> Nichts Wichtiges ist abgeschnitten oder fehlerhaft. Der Weihnachtsbaum samt Päckchen ist vollständig und gut sichtbar im Bild.
>
> Wenn du noch optimieren willst:
> - Kamera etwas tiefer oder näher heran, damit weniger Decke und mehr Baum/Päckchen im Bild sind.
> - Leicht nach rechts schwenken oder enger zuschneiden, um den Baum zentraler zu platzieren.

### 010 · 2026-12-07 15:23 CET · Runde 2 für GitHub Pages vorbereiten
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/032-fx-pages.md
- **Ergebnis:** Workflow baut beide Runden; Übersichtsseite verlinkt auf Nikolausabend. Zusammenstellung ist mit dem lokalen Test teilbar.
- **Belege:** .github/workflows/pages.yml, .github/pages-index.html, .github/pages-assemble.sh; kein Push/Deploy.

### 011 · 2026-12-07 15:25 CET · Pages-Unterpfad als Browsersuite abdecken
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/032-fx-pages.md
- **Ergebnis:** Lokaler Node-Server mit Pages-Präfix; Browser prüft Navigation, Rendering und die echte Puzzlebild-Anfrage.
- **Belege:** runde-2-minigame/tests/pages-base.mjs; SwiftShader-Logiklauf und Vulkan-Bildmodus.

### 012 · 2026-12-07 15:28 CET · Runde-2-Zahlen aus Quellen ableiten
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/032-fx-pages.md
- **Ergebnis:** Markdown-Snapshot mit Befehlen. Lead-Log unterscheidet nummerierte Einträge und Zusatzabschnitte; Commit-Anteil zählt beide Trailer pro Commit.
- **Belege:** scripts/r2-zahlen.sh; AI_PROCESS.md liegt bei der Abgaberolle.

### 013 · 2026-12-07 15:44 CET · Automatischen Favicon-404 verhindern
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/032-fx-pages.md
- **Ergebnis:** Die Übersicht verwendet wie Runde 2 ein leeres Data-URI-Favicon. HTTP-Fehler werden zusätzlich serverseitig beobachtet.
- **Belege:** .github/pages-index.html; tests/pages-base.mjs

### 014 · 2026-12-07 15:54 CET · Pages-Unterpfad und Regressionstests bestanden
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen); Chromium/Vulkan RTX 5060 Ti; analyze_image openai/gpt-5
- **Prompt/Auftrag:** prompts/032-fx-pages.md
- **Ergebnis:** Beide lokalen Builds, pages-base (SwiftShader + Vulkan), E2E und Puzzle bestanden. Pages: 183 Draw Calls, dorf.webp HTTP 200 image/webp (768 px), 0 Konsolen-/Seiten-/HTTP-Fehler. 12 aktive Assets gegen Dateihashes und Credits geprüft; AI_PROCESS.md nicht im Worktree (Abgaberolle).
- **Belege:** shipitgithub/_work/qa/r2-pages/final/pages-base-puzzle.png. GPT-5: „Das Puzzlebild ist vollständig sichtbar, füllt die Fläche und die Bildränder sind sauber. Alle Texturen wirken korrekt geladen; keine lila/fehlenden Texturen. Keine abgeschnittenen Bedienelemente (der Lautsprecher-Button unten rechts ist vollständig sichtbar) und keine sonstigen sichtbaren Fehler.“

### 015 · 2026-12-07 16:52 CET · Kamin, Dielen und Wollteppich
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/035-fx-materialien.md
- **Ergebnis:** Kamin-UV nach Bauteilmaßen, einzelner Dielenatlas mit grünem Rauheitskanal, Wollfasern als Tangentennormalmap; rein prozedural, keine neuen Draw Calls vorgesehen.
- **Belege:** src/world/art/surfaces.ts; GPU-Messung folgt.

### 016 · 2026-12-07 16:53 CET · Etiketten und Geschenkpapier
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/035-fx-materialien.md
- **Ergebnis:** Empfänger nach Spiel-ID, Signatur überall, fünf vorhandene Motive in eigenen Rapporten und fünf individuelle Knitter-/Rauheitskarten. Stern und Klickglühen unverändert.
- **Belege:** src/world/art/gift-print.ts und src/world/presents.ts; GPU-Messung folgt.

### 017 · 2026-12-07 16:56 CET · Realismus C – Versuch 1 nicht bestanden
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** Chromium/Vulkan und analyze_image openai/gpt-5
- **Prompt/Auftrag:** prompts/035-fx-materialien.md
- **Ergebnis:** Baseline 5/6/6 → 6, Versuch 1: 4/5/5 → 5, Stimmung 9/9/9 → 9. Build, E2E und Puzzle grün, keine Fehler, RTX 5060 Ti: 184 Calls / 60,19 FPS. Nicht übernehmen. Kachelmaximum 26,93/255 bei (1312, 960), animierte Szene.
- **Belege:** _work/qa/r2-real/c/versuch-1/ (Gesamtbild, Ausschnitt, messung.json, suiten.log).

Neutral, drei getrennte Bewertungen (wörtlicher Auszug):

1. „Realismus: 4 · Stimmung: 9“ — „Deutlich als 3D-Render erkennbar: einfache Geometrie und glatte, gleichmäßig glänzende Materialien (Boden, Ziegel, Geschenke) sowie die sehr glatte Katze.“
2. „Realismus: 5 · Stimmung: 9“ — „Kerzen am Baum ohne Ruß, Wachstropfen oder Rauch sowie sehr gleichmäßige Oberflächen (Teppich, Holz) verraten die 3D‑Szene.“
3. „Realismus: 5 · Stimmung: 9“ — „Man erkennt deutlich einen 3D‑Render: sehr saubere Kanten und wiederholte, glatte Materialien, vor allem an Kamin, Boden und Geschenken.“

Ausschnitt: „Realismus: 3/10 – klar computergeneriert/stylisiert (3D-Render), einfache Texturen und Flammen.“

### 018 · 2026-12-07 16:57 CET · Materialversuch 2: Brennspuren und Papierfasern
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT (Modell-ID nicht ausgewiesen)
- **Prompt/Auftrag:** prompts/035-fx-materialien.md
- **Ergebnis:** Kaminatlas mit individuellen Steinen, Mörtelrelief und Rauheit; variierende Dielenbreiten, kontraststärkere Maserung, Papierfasern und besser lesbare Signatur.
- **Belege:** src/world/art/{surfaces,gift-print}.ts und src/world/presents.ts; GPU-Messung folgt.

### 019 · 2026-12-07 17:04 CET · Realismus C – Versuch 2 und Entscheidung
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** Chromium/Vulkan und analyze_image openai/gpt-5
- **Prompt/Auftrag:** prompts/035-fx-materialien.md
- **Ergebnis:** Baseline 5/6/6 → 6, Versuch 2: 5/6/6 → 6, Stimmung 9/9/9 → 9. Build, E2E und Puzzle grün, keine Fehler, RTX 5060 Ti: 184 Calls / 60,12 FPS. Bester Stand 8c7f75e bleibt auf dem Branch: nicht übernehmen (Median 6 statt ≥7; zwei Versuche ausgeschöpft). Kachelmaximum 38,30/255 bei (1568, 640), animierte Szene.
- **Belege:** _work/qa/r2-real/c/versuch-2/ (Gesamtbild, Ausschnitt, messung.json, suiten.log).

Neutral, drei getrennte Bewertungen (wörtlicher Auszug):

1. „Realismus: 5 · Stimmung: 9“ — „Deutlich stilisierter 3D-Look: gleichmäßige Oberflächen und simple Flammen, kaum Mikrodetails und realistische Materialreflexe.“
2. „Realismus: 6 · Stimmung: 9“ — „Der Stil wirkt klar gerendert: gleichförmige Tannennadeln, sehr glatte Materialien und fehlende Fensterreflexionen mindern die Glaubwürdigkeit.“
3. „Realismus: 6 · Stimmung: 9“ — „Gleichmäßige Holztexturen, harte Kanten am Kamin und sehr „saubere“ Geschenke verraten das Render; auch der Schnee draußen und der schlafende Kater sind etwas zu simpel modelliert.“

Ausschnitt: „Realismus: 3/10 – deutlich als 3D/CGI erkennbar (vereinfachte Geometrie, gleichmäßige Texturen, stilisierte Flammen, wenig feine Details).“

### 020 · 2026-12-07 17:07 CET · GPU-Laufzeitbeleg für alle fünf Päckchen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** Chromium/Vulkan und Canvas-2D-Instrumentierung
- **Prompt/Auftrag:** prompts/035-fx-materialien.md
- **Ergebnis:** Die fünf gerenderten Päckchen nutzen fünf separate Anhänger-Canvases, Papierdrucke und Knitterkarten. Je Anhänger wurden Soll-Empfänger und die Zeile „Von: Nikolaus“ in fillText nachgewiesen; der Glühzustand lässt sich bei allen fünf setzen. Nikolausstiefel und Seitentitel vorhanden.
- **Belege:** _work/qa/r2-real/c/versuch-2/anhaenger-check.log; Entscheidung unverändert.

### 021 · 2026-12-07 17:19 CET · R019: vorhandenen Materialstand zuerst messen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT; Chromium/Vulkan; openai/gpt-5
- **Prompt/Auftrag:** prompts/041-fx-c-r019.md
- **Ergebnis:** Versuch 1 misst unverändertes V2 auf Zweig 1b4e684 gegen das Lead-Bild d19cd1d, ohne Noten-Gate.
- **Belege:** _work/qa/r2-r019/c/v1/

### 022 · 2026-12-07 17:24 CET · R019: Checkliste und verblindeter Vergleich bestanden
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** Chromium/Vulkan und analyze_image openai/gpt-5
- **Prompt/Auftrag:** prompts/041-fx-c-r019.md
- **Ergebnis:** Versuch 1: Checkliste 4/4; Nachher 2/3 (B in allen drei Durchgängen, daher möglicher Seitenbias); 184 Calls, 60,02 FPS, errors []. Build, E2E und Puzzle grün. Unverändertes V2, kein zweiter Versuch.
- **Belege:** _work/qa/r2-r019/c/v1/ (Neutralbilder, fünf GPU-Nahaufnahmen, ab/schluessel.json, messung.json, build.log, suiten.log)

Checkliste, gpt-5 wörtlich:
- `anhaenger.png` (Collage aus fünf GPU-Aufnahmen, QA-Kamerafahrt): „Ja: Für Till / Von: Nikolaus; Für Bibi / Von: Nikolaus; Für Hydra / Von: Nikolaus; Für alle / Von: Nikolaus; Von: Nikolaus / Von: Nikolaus.“
- `desktop-neutral.png`, Ziegel: „Ja. Die Ziegel wirken gleichmäßig skaliert, ohne auffällige Musterwiederholung oder Verzerrung.“
- `desktop-neutral.png`, Dielen/Teppich: „Ja – sowohl die Holzdielen variieren in Farbe/Maserung und Stößen als auch der Teppich im Muster und in der Beleuchtung, ohne offensichtliche gleichförmig gekachelte Wiederholung.“
- `desktop-neutral.png`, Papiere: „Ja, die Geschenke haben unterschiedlich farbiges und gemustertes Papier (z.B. blau gepunktet, rot gepunktet, grün), sodass man sie gut unterscheiden kann.“

Verblindet, „Welches Bild ist realistischer, gemütlicher und bewohnter? Antworte nur mit ‚A‘ oder ‚B‘ und einem Satz.“:
1. „B – das wärmere Kaminlicht mit stärkerem Lichtabfall, stimmigere Schatten und die Katze auf dem Teppich machen die Szene realistischer, gemütlicher und bewohnter.“ (Vorher)
2. „B – durch realistischere Materialien und wärmeres, stimmigeres Licht wirkt der Raum gemütlicher und bewohnter.“ (Nachher)
3. „B – wärmeres Licht, glaubhaftere Materialien und die Katze am Kamin lassen den Raum realistischer, gemütlicher und bewohnter wirken.“ (Nachher)

### 023 · 2026-12-07 17:33 CET · R019: GPU-Kaltstart und Kamera-Parallax belegen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** Chromium/Vulkan (RTX 5060 Ti)
- **Prompt/Auftrag:** prompts/041-fx-c-r019.md
- **Ergebnis:** Kaltstart und Rückkehr aus Puzzle ohne Konsolenfehler. Kachel-Maxima Desktop 45,1/53,0 und Handy 4,4/20,0 (Messwert/Grenze). GPU-Kamera reagiert auf Maus und simulierte Geräteorientierung: x 0,200 → 0,325 → 0,204 → 0,075 m, z konstant 2,300 m. Vorher/Nachher Kachel-Maximum 37,3/255 (32 × 32; animierte Szene).
- **Belege:** _work/qa/r2-r019/c/v1/{kaltstart/lauf.log,parallax.log,kachel-vorher-nachher.log}

### 024 · 2026-12-07 18:11 CET · 045: Regression der beiden Suiten eingrenzen
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** OpenAI ChatGPT; Playwright
- **Prompt/Auftrag:** Lead-Briefing 045
- **Ergebnis:** Unveränderte Suiten auf Basis 94e8751 und den benannten Zwischenständen; Assertions bleiben erhalten.
- **Belege:** _work/qa/r2-fix045/

### 025 · 2026-12-07 18:24 CET · 045: Erste Bisektionsgrenze und Start-Trace
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** Playwright/SwiftShader
- **Prompt/Auftrag:** Lead-Briefing 045
- **Ergebnis:** Fangen: 409bfea Exit 0, ab 854bb6c (A) reproduzierbarer Desktop-load-Timeout; C zeigte in diesem Lauf einen früheren Drag-Fehler. Netzwerk-Trace auf 94e8751: alle Requests beendet, DOMContentLoaded erreicht, erster Schattenpass begonnen, load fehlt. Raum-Leben auf D/A später beim Puzzle hängen geblieben, Calls-Basis bei automatischer Schließung; kein eindeutiger Merge für diese Suite.
- **Belege:** _work/qa/r2-fix045/{bisekt.log,fangen-probe.log}

### 026 · 2026-12-07 18:34 CET · 045: Produktfix und Abnahme der vier Suiten
- **Agent/Rolle:** schneekugel-fx / UI/FX
- **Modell/Tool:** Playwright/SwiftShader; Chromium/Vulkan; openai/gpt-5
- **Prompt/Auftrag:** Lead-Briefing 045
- **Ergebnis:** Produktfix 1753403 + f97f382: Start des ersten Renderpasses erst nach load, Low-Profil wartet nichtblockierend auf den vorigen Frame; Szenentakt bleibt unabhängig. Unveränderte fangen, raum-leben2, e2e, puzzle je Exit 0; Spieluhr schließt in beiden Formaten mit 18 Tönen. Fangen-Bisektionsgrenze A (D grün), Auto-Schließfehler erstmals auf C beobachtet, D/A brechen später ab: keine eindeutige Bisektionsgrenze für die ganze Suite. Unabhängige neutral-shot-Aufnahmen Kachel 37,4/255, Kontrolle gleicher Basis 8,2/255; mit gleichem Animationszustand und Seed exakt 0,0/255. Kaltstart Desktop/Handy ohne Konsolenfehler und ohne sichtbare Raumfehler laut gpt-5; 182 Calls, 60,17 FPS Handyformat.
- **Belege:** _work/qa/r2-fix045/{bisekt.log,bisekt-rest.log,fangen-probe.log,fix.suiten.log,gpu.log,kachel.log,kachel-kontrolle.log,kachel-phase.log,kaltstart/}
