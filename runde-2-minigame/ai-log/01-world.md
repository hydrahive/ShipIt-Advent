# KI-Log: World-Builder (3D) (Runde 2)

Format und Regeln: `ai-log/README.md`. Noch keine Einträge.

### 001 · 2026-12-07 11:51 CET · PBR-Oberflächen und Quellenprüfung
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Python/Pillow
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** Eiche, Kalkputz, Ziegel und Wollteppich. Vor Eigenbau CC0 geprüft: Grab3D Cozy Christmas & Winter Kit (https://grab3d.com/kits/cozy-christmas-winter; https://grab3d.com/license/), Treffer für Geschenk, Kamin und Strumpf; Suche nach Kenney, Quaternius und Poly Pizza ohne passenden verifizierten Treffer. Kein lokaler Import, keine Downloads; wegen Pivot-/Material-/Zeichenbudget lokale Geometrie.
- **Belege:** src/world/art/make-surfaces.py; assets.jsonl + CREDITS.md (7 WebP)

### 002 · 2026-12-07 11:53 CET · Stube und Kamin
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Three.js
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** Texturierte Stube mit Teppich, Wandtäfelung, Fensteröffnung, warmem Licht und Backsteinkamin in der rechten hinteren Ecke statt außerhalb des Kamerabilds an der Seitenwand; ein Schattenlicht, ein unbeschattetes flackerndes Kaminlicht.
- **Belege:** src/world/index.ts; src/world/fireplace.ts; Belege nach Fertigstellung

### 003 · 2026-12-07 11:55 CET · Winterfenster und Nikolausstiefel
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Three.js
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** Echte Wandöffnung mit Holzlaibung und Bank; prozeduraler Mondhimmel, getrennte Tannen-/Schneehügel-Ebenen, animierte Flocken in drei Qualitätsstufen, zwei rote Nikolausstiefel mit gerolltem Fellrand.
- **Belege:** src/world/window.ts; externe Modelle nicht verwendet

### 004 · 2026-12-07 11:56 CET · Fünf Nikolauspäckchen
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Three.js / Canvas 2D
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** Fünf bedruckte Schachteln in gestaffelter Position (±0,15 m), getrennte Deckel mit hinterem Pivot und daran befestigter Satinschleife und Anhänger; Hover-/Touch-Glühen, ausblendbarer goldener Fünfzack. Der Lead-Picker und Feature-Flags bleiben unverändert.
- **Belege:** src/world/presents.ts; Canvas-Quelle src/world/art/gift-print.ts mit sha256 registriert

### 005 · 2026-12-07 12:02 CET · GPU-Korrekturen am Startbild
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Three.js
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** Mond vom verdeckten oberen Wandbereich in den Durchblick verlegt; Päckchen entzerrt und Papiermuster in Schatten angehoben; Kaminflamme weniger grell, Rahmen und Täfelung je Material gebündelt.
- **Belege:** Vorlauf: GPU-Entwurf unter _work/qa/r2-world-stube/entwurf; Desktop 138 und Handy 57 Calls; neue Messung folgt

### 006 · 2026-12-07 12:07 CET · Vulkan-Kaltstart: Leinwandtexturen erhalten
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Canvas 2D
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** GPU-Probe zeigte nach WebGL-Kontextwiederherstellung transparente Pixel in allen Papier-Canvas-Quellen; CPU-Canvas per willReadFrequently, Flammenbewegung für Kleinbildvergleich etwas beruhigt.
- **Belege:** GPU-Vorlauf world-probe.log: fünf RGBA [0,0,0,0] auf Desktop, fünf gesättigte Farben auf Handy.

### 007 · 2026-12-07 12:09 CET · Build, GPU-Rundgang und offene Integrationspunkte
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Playwright / Vulkan
- **Prompt/Auftrag:** prompts/002-world-stube.md
- **Ergebnis:** Branch-Build grün; Touch-E2E 537 ms, 46 Calls, Stern gesetzt, keine Fehler. Kaltstart RTX 5060 Ti: 119 Desktop / 46 Handy, 32er-Kachelmaximum 19,0 / 0,2. Zusatzprobe ohne Merge (main b92f5d4 plus World-Dateien): 117 / 45 Stube ohne Baum, 147 / 65 mit Baum direkt gerendert vor Post-FX; emissive Farben und alle fünf Anhänger nach Recovery vorhanden, Puzzle-Hover und Touch-Down aktiv. Integration mit Bloom im Kaltstart: letzte Pass-Zahl 1 ist nicht Szenenbudget; Desktop-Abweichung am bewegten Feuer 22,0 statt 20, Handy 1,2. Nur Puzzle aktiv (Register beim Lead); Hochkant sind Simon und Memory außerhalb des Ausschnitts, Boots teilweise abgeschnitten. Lead: responsiver Kameraausschnitt und restliche Spielregistrierung.
- **Belege:** _work/qa/r2-world-stube/{branch,integration-final}/{desktop-start,handy-start}.png in shipitgithub; e2e.log, kaltstart.log, integration.log und world-probe.log dort

### 008 · 2026-12-07 13:07 CET · Kamin und Nikolausstiefel beleben
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Three.js
- **Prompt/Auftrag:** prompts/014-world-leben.md
- **Ergebnis:** Funken und Rauch in einem Points-Batch, wiederverwendbares Scheit, zwei federnde Stiefel mit prozeduraler Mandarine; Hover und Touch-Puls. Vor Eigenbau CC0-Kataloge per Websuche geprüft; keine geeignete Mandarine belegt, keine Fremdassets geladen.
- **Belege:** src/world/{fireplace,window,index}.ts; Tests folgen

### 009 · 2026-12-07 13:26 CET · Raumleben: SwiftShader- und Vulkan-Abnahme
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** OpenAI GPT / Playwright / Vulkan / gpt-5-Bildanalyse
- **Prompt/Auftrag:** prompts/014-world-leben.md
- **Ergebnis:** Kamin- und Stiefel-Touch-Taps, nähere Kamin-Geometrie verliert gegen Päckchen, Hover und Hochkant-Ruhepuls nach 8,097 s: 0 Fehler. Unveröffentlichter Archiv-Build 1c06ba2 mit den World-Dateien: fire 6, pop 1 gestartete Web-Audio-Quellen nach echten Taps. Keine Fremdassets, kein Merge/Push.
- **Belege:** Projektpfad _work/qa/r2-world-leben/: raum-leben-abnahme.log; laeufe.log + kaltstart/ (Vulkan RTX 5060 Ti; Motivstand vor abschließender Puls-Korrektur). Basis 161/95 Calls, Feature 164/97, Desktop nach Tap 165. Kaltstart/Rückkehr 27,9/34,3 und 0,9/20 (Kachel/Limit). Bildbewertung Desktop: „Die zwei roten Nikolaus-Stiefel auf dem Fensterbrett sind ein klarer Hinweis“, 9/10; Mandarine im Ausschnitt 8/10: „klare Farben und Formen lassen Stiefel und Frucht gut erkennen“; Funken 7/10: „gut erkennbar durch den Kontrast, aber wenige Punkte und leicht weich/unscharf“. Funkenpaar Kachel-Maximum 18,6; Stiefelpaar 17,4; Basis/Feature 8,3/4,2.

### 010 · 2026-12-07 14:19 CET · Versuch 1: Kalkputz und Lichttiefe im Hochformat
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Three.js
- **Prompt/Auftrag:** prompts/020-world-handylook.md
- **Ergebnis:** Aperiodische Kalkfarbe an der Innenhülle; separate glatte Decke; breit gestreute Farbverläufe und vorhandenes Keylight mit 512er-Schatten auf low. Basis vorab gemessen: Handy 7, Desktop 8.
- **Belege:** Basis: _work/qa/020-world-handylook/vorher/; GPU-Bewertung des Versuchs folgt.

### 011 · 2026-12-07 14:24 CET · Versuch 2: Putzlasur und längs gemaserte Sockelbohlen
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Three.js
- **Prompt/Auftrag:** prompts/020-world-handylook.md
- **Ergebnis:** Versuch 1: Handy 8/8/8; Muster 0 ja, Licht flach 1 ja. Desktop 8, ungültige Doppelnote 6/9, 7: Übernahme noch nicht belegt. Versuch 2 setzt stärker ortsgebundene Wärme und sichtbar unregelmäßige Putzlasur ein und bricht mit Längsmaserung das Kacheln der Sockelbohlen.
- **Belege:** GPU Versuch 1: _work/qa/020-world-handylook/versuch-1/ (Kaltstart Exit 0, 171/127 Calls); Messung Versuch 2 folgt.

### 012 · 2026-12-07 14:35 CET · GPU-Abnahme: Versuch 2 nicht zur Übernahme empfohlen
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright / Vulkan / openai/gpt-5
- **Prompt/Auftrag:** prompts/020-world-handylook.md
- **Ergebnis:** Basis: Median Handy 7, Desktop 8. Versuch 1: Handy 8, Desktop-Dreiermedian wegen Doppelnote 6/9 nicht bestimmbar. Versuch 2: Handy 7, Desktop 8, am Handy 0/3 Muster-ja und 0/3 Licht-flach-ja. Beste belastbare Variante bleibt committet, nicht übernehmen: Handy-Mindestmedian 8 nicht erreicht.
- **Belege:** shipitgithub/_work/qa/020-world-handylook/: Versuch 2 Kaltstart Exit 0, Calls Desktop/Handy 171/127; Handy 60 FPS im Raum, 57,96 FPS beim Öffnen, 1251 ms bis zum Spiel. Build, e2e, Puzzle Exit 0. Start/Rückkehr Handy Kachel 7,3/20, Desktop 30,9/35; Handy A/B Kachel 43,0 nur informativ. Chromium: Desktop, Handy, Tablet; kein Firefox-/Safari-Beleg. S1 visuell nicht abgenommen, S5 Kaltstart belegt.

### 013 · 2026-12-07 14:54 CET · Versuch A erfüllt die Realismus-Regel 025
- **Agent/Rolle:** schneekugel-world / 3D
- **Modell/Tool:** openai-codex/gpt-6.2-sol / Playwright / Vulkan / openai/gpt-5
- **Prompt/Auftrag:** prompts/025-world-realismus.md; P-E wörtlich aus prompts/020-world-handylook.md
- **Ergebnis:** A (efa9199) besteht die Vorab-Regel gegen 46430ff; kein B. Offizielle Bilder erst nach beobachtetem Ende des natürlichen Schlittenflugs, WebDriver/Titel aus, Handy 390×844 low und Desktop 1280×720 high. Die vorherigen Kaltstartbilder sind nur Sicht-/Rückkehrbelege, keine Entscheidungsbilder. Je Bild fünf Einzelaufrufe mit unverändertem P-E.

| Bild | Wörtliche Noten (Präfix „Note:“) | Muster W1–W5 | Flach W1–W5 | Median |
|---|---|---|---|---:|
| baseline/handy-bewertung.png | 7; Realitätsnähe 5/10, Gemütlichkeit 9/10; 7; 8; 7 | ja/ja/ja/ja/ja | ja/ja/ja/ja/ja | 7 |
| baseline/desktop-bewertung.png | 7; 7; 8; 7; 7 | ja/ja/ja/ja/ja | nein/nein/nein/nein/nein | 7 |
| a/handy-bewertung.png | 8; 8; 8; 8; 8 | nein/nein/nein/nein/nein | nein/nein/ja/ja/nein | 8 |
| a/desktop-bewertung.png | 8; 8; 8; 8; 8 | ja/ja/nein/ja/ja | nein/nein/nein/nein/nein | 8 |

Die Baseline-Doppelnote ist keine gültige Einzelnote. Nicht ersetzt: Der Median ist unabhängig vom fünften numerischen Wert 7, da drei Antworten exakt 7 lauten.

Wörtliche Begründungen (jeweils Lauf 1):

- Baseline Handy: „Die Szene wirkt sehr gemütlich durch warmes Holz, den geschmückten Baum, Geschenke und die schlafende Katze. Die Realitätsnähe leidet jedoch unter klar erkennbaren Texturwiederholungen und teils glatten, wenig differenzierten Materialien. Außerdem ist das Licht recht gleichmäßig, wodurch Tiefe und Kontrast fehlen.“
- Baseline Desktop: „Die Szene wirkt stimmungsvoll und sehr gemütlich durch Kaminfeuer, Lichterbaum und die schlafende Katze. Für Realitätsnähe mindern wiederholende Texturen an Wand/Decke, etwas saubere Kanten und das etwas künstliche Feuer den Eindruck. Das Licht ist angenehm warm und setzt Schatten, könnte aber mit mehr Variation und Materialreaktionen noch glaubwürdiger sein.“
- A Handy: „Sehr gemütlich dank warmem Licht, geschmücktem Baum, Geschenken und schlafender Katze. Die Realitätsnähe ist ordentlich durch stimmige Schatten und Proportionen, aber Materialien (Baumnadeln, Kerzen, Geschenkpapiere) wirken etwas glatt und videogamehaft. Insgesamt eine harmonische Komposition mit kleiner Künstlichkeit, die die Photorealität begrenzt.“
- A Desktop: „Sehr gemütlich dank warmem Kaminlicht, geschmücktem Baum, Geschenken und schlafender Katze. Realismus mittel – klar erkennbare 3D-Optik durch vereinfachte Geometrie und saubere Kanten. Einige Texturen wirken gekachelt; die deutliche Lichtquelle vom Kamin verhindert jedoch völlige Flachheit.“
- **Belege:** shipitgithub/_work/qa/025-world-realismus/; Build, e2e, Puzzle Exit 0; GPU NVIDIA GeForce RTX 5060 Ti/Vulkan, Kaltstart Exit 0 beidseitig, Desktop/Handy 183/116 (Baseline) und 183/139 (A), Handy 60,00 FPS in beiden Ständen. A Rückkehr Kachel-Maximum Desktop 29,4/35,4, Handy 7,0/20; Baseline→A Kachel-Maximum Handy 43,0, Desktop 42,6 (informativ). S1: src/world/index.ts:44–57, src/core/app.ts:23–26, src/fx/post.ts:43–47 und :73, src/core/rig.ts:6–16; a/*-bewertung.png. S5: a/{desktop,handy}-{start,offen,rueckkehr}.png und a-kaltstart.log; keine eindeutigen Renderfehler in der Sichtprüfung. Kamin-Glow und vereinfachte Materialien bleiben, Tischbein nicht geändert.

### 014 · 2026-12-07 15:32 CET · Versuch 1: Kontakt-AO und gedämpfter Kaminsockel
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/029-world-feinschliff.md
- **Ergebnis:** Elf weiche Auflageflächen in einem InstancedMesh; direktes Kaminlicht und Sockel-Albedo reduziert, animierte Flamme unverändert.
- **Belege:** GPU-Rundgang und Bewertung nach Commit; Baseline 467e867: Median Handy/Desktop 8/8, 139/183 Calls.

### 015 · 2026-12-07 15:46 CET · Versuch 2: wärmerer Raum bei mattem Sockel
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai-codex/gpt-6.2-sol
- **Prompt/Auftrag:** prompts/029-world-feinschliff.md
- **Ergebnis:** Versuch 1: Handy 6/9 (keine Gesamtnote), 7, 7; Desktop 8, 8, 7; 184/140 Calls, Kaltstart 0, 60 FPS. Zweiter Versuch: stärkeres, höheres Fülllicht und sichtbarere Auflage-AO.
- **Belege:** shipitgithub/_work/qa/r2-world-fein/{baseline,v1,v2}/

### 016 · 2026-12-07 15:47 CET · GPU-Teilabnahme: nicht übernehmen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Playwright Vulkan; analyze_image openai/gpt-5
- **Prompt/Auftrag:** prompts/029-world-feinschliff.md, P-E wörtlich aus 020, pro Format drei Aufrufe
- **Ergebnis:** Baseline Handy 8/7/8, Desktop 8/8/8; V1 Handy keine Einzelnote (6/10 + 9/10), 7, 7; Desktop 8/8/7. Zusatzfrage V1 bestätigt Kontaktschatten und nicht überstrahlten Sockel. V2 nur gebaut; Sperre/Zeitfenster lassen Abnahme und Logiksuiten offen.
- **Belege:** shipitgithub/_work/qa/r2-world-fein/{baseline,v1}/{handy-bewertung.png,desktop-bewertung.png,bewertung.txt,messtest.log,kaltstart.log}. Baseline/V1 Calls Desktop 183/184, Handy 139/140; je 60 FPS und Kaltstart 0.

### 017 · 2026-12-07 15:49 CET · Vorab-Regel für den GPU-Folgeauftrag 029, Versuch 2
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Playwright Vulkan; analyze_image openai/gpt-5
- **Prompt/Auftrag:** 029-world-feinschliff.md; P-E unverändert aus 020-world-handylook.md
- **Ergebnis:** Vor der Messung festgelegt: Ein Lauf ohne EINE Gesamtnote „Note: X“ wird genau einmal wiederholt; die Wiederholung zählt, das Original wird wörtlich mitprotokolliert. Ist auch die Wiederholung ungültig, fehlt eine gültige Dreierserie. V1 bleibt wegen der zwei Handy-Noten 7 abgelehnt; kein Versuch 3.
- **Belege:** V2 ed3305e. Handy 390×844 low / Desktop 1280×720 high, nach Schlittenflug, Titel aus, je 3 P-E. Beide Mediane ≥ 8 und ≥ Baseline (8/8); Handy Muster-nein ≥ 2/3; Kaltstart 0; Desktop ≤ 200 Calls (T5 strikt < 200); Handy ≥ 30 GPU-FPS. Danach e2e + Puzzle. SHIPIT_LOCK_WAIT=2400, Bewertungsscreenshots geteilt, Kaltstart/FPS exklusiv, Logiksuiten nach Standard exklusiv.

### 018 · 2026-12-07 15:56 CET · GPU-Folgeauftrag 029: Versuch 2 übernehmen
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Playwright Vulkan auf NVIDIA GeForce RTX 5060 Ti; analyze_image openai/gpt-5; SwiftShader für Logik
- **Prompt/Auftrag:** prompts/029-world-feinschliff.md (Lead-Repo); unverändertes P-E aus 020, Zusatzfrage aus 029; Wiederholungsregel siehe 017
- **Ergebnis:** JA: ed3305eb34dfa00b83e2a229029a82d4fd362646 (gemessener Code; bis zum Ergebnis-Commit nur Logänderungen). Handy „Note: 8“, „Note: 7“, „Note: 8“ → Median 8, Muster-nein 3/3, Licht flach ja/nein/nein. Desktop „Note: 8“, „Note: 8“, „Note: 8“ → Median 8, Muster-ja 3/3, Licht flach nein/nein/nein. Keine Wiederholung: sechs gültige Gesamtnoten; Desktop 2 nennt zusätzlich Teilaspekte in der Begründung. Baseline 467e867: 8/7/8 und 8/8/8, Mediane 8/8. V1 bleibt abgelehnt; kein Versuch 3.
- **Belege:** shipitgithub/_work/qa/r2-world-fein/v2/: bilder.log (geteilter Lauf nach 138 s Sperrwartezeit), {desktop,handy}-bewertung.png, bewertung.txt (alle Antworten wörtlich), kaltstart.log (Desktop/Handy 184/140 Calls, Rückkehr-Kachel 40,9/53,4 bzw. 7,2/20, keine Konsolenfehler), fps.log (Handy Raum, 301 Frames in 5016,4 ms = 60,00 FPS), exits (Build, Kaltstart, FPS, e2e, Puzzle je 0). e2e: 2237 ms, Stern sichtbar; Puzzle: 200/200 Mischungen, Touch, Motivwechsel und Persistenz; je 0 Konsolenfehler. R-Kachel Baseline→V2 informativ: Desktop 113,9/255, Handy 3,8/255 (ab-kachel.log).

Desktop-Zusatzfrage, wörtliche Antwort:

> - Beistelltisch, Stiefel und Päckchen haben sichtbare Kontaktschatten und stehen glaubhaft auf ihrem Untergrund – sie wirken nicht schwebend.
> - Der Kaminsockel ist stark aufgehellt, aber nicht überstrahlt; Struktur/Details bleiben erkennbar.

S1: GPU-Bewertungsbilder, beide Mediane 8; `src/world/index.ts:24–29,45–59,100` (weiche Schatten, PBR-Texturen, Kontakt-AO), `src/core/app.ts:23–26` (ACES/PCF), `src/fx/post.ts:41–50,72–75` (Bloom ab Medium, auf Low absichtlich aus), `src/core/rig.ts:6–31` (Kamerastandpunkt, Maus/Kipp-Parallax). T5: GPU-`renderer.info.render.calls` auf beiden Formaten <200.

### 019 · 2026-12-07 16:51 CET · 033 · Vorab-Regel Paket A und Quellenprüfung
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** OpenAI GPT-5; Three.js; CanvasTexture
- **Prompt/Auftrag:** Lead-Briefing prompts/033-world-raum-bewohnt.md; neutrale Frage unverändert
- **Ergebnis:** Basis d257162 (Realismus 6, Stimmung 9, Desktop 184 Calls, Handy 60,07 FPS). Übernahme nur ab Realismus 7/Stimmung 8, +≤10 und ≤200 Calls (T5 <200), ≥55 FPS, errors: [], Build/e2e/Puzzle grün. Maximal zwei Versuche. CC0-Suche (Grab3D, Kenney, Quaternius, Poly Pizza) lieferte kein einheitliches Set für diese Stube; keine externen Dateien. Geometrien und Canvas-Motive prozedural, vorhandene Eichenmaps wiederverwendet.
- **Belege:** shipitgithub/_work/qa/r2-real/baseline/{messung.json,bewertung.txt}; eigener Port 18281

### 020 · 2026-12-07 16:56 CET · 033 · Versuch 1: möbliert, Realismus-Median unverändert
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai/gpt-5; neutral-shot.mjs / Vulkan
- **Prompt/Auftrag:** 033, neutrale Frage wörtlich
- **Ergebnis:** Nicht übernehmen: Realismus 6/6/6 → 6, Stimmung 9/9/9 → 9. Desktop 194 (+10), Handy 60,09 FPS, errors: [].
- **Belege:** shipitgithub/_work/qa/r2-real/a/v1/{desktop-neutral.png,handy-neutral.png,messung.json,bewertung.txt}

1. „Realismus: 6“, „Stimmung: 9“ — „Es wirkt wie eine gut gemachte 3D-Render-Szene: Materialien sind sauber, aber Oberflächen (Holzboden, Kaminziegel) sind zu gleichmäßig und Schatten teils zu weich.“
2. „Realismus: 6“, „Stimmung: 9“ — „Die Szene ist klar als 3D-Render erkennbar: saubere Kanten, gleichmäßige Materialien und wenig feine Texturdetails (z. B. Holz und Katzenfell) mindern den Realismus.“
3. „Realismus: 6“, „Stimmung: 9“ — „Die Szene wirkt klar als 3D-Render mit wiederholten Holztexturen, sehr sauberen Kanten und etwas zu gleichmäßigen Licht- und Schattenwürfen.“

### 021 · 2026-12-07 17:04 CET · 033 · Versuch 2: Realismus-Schwelle nicht erreicht
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** openai/gpt-5; neutral-shot.mjs / Vulkan
- **Prompt/Auftrag:** 033, neutrale Frage wörtlich
- **Ergebnis:** Nicht übernehmen: Realismus 6/5/6 → 6, Stimmung 9/9/9 → 9. Desktop 194 (+10), Handy 60,11 FPS, errors: []. Beide Versuche verfehlen Realismus ≥7; V1 bleibt als bester Messstand auf dem Zweig, da bei gleichen Medianen keine 5. Kein Versuch 3.
- **Belege:** shipitgithub/_work/qa/r2-real/a/v2/: messung.json, bewertung.txt, neutral PNGs, paket-ausschnitt.png (6/10), Kaltstart/e2e/Puzzle/Ausschnitt Exit 0. Bilddiagnose: leichte Shading-Unsauberkeiten am Sessel laut Sichtprüfung. Rückkehr-Kachel Desktop 26,7/40,9 und Handy 7,4/20.

1. „Realismus: 6“, „Stimmung: 9“ — „Glaubwürdige, aber klar stilisierte 3D-Szene; Materialien wirken glatt, Kanten zu perfekt und Schatten sehr weich.“
2. „Realismus: 5“, „Stimmung: 9“ — „Die Szene wirkt klar als 3D‑Render: glatte Materialien, wenig feine Oberflächenstruktur und stilisierte Flammen am Kamin und an den Baumkerzen.“
3. „Realismus: 6“, „Stimmung: 9“ — „Die Szene ist klar eine stilisierte 3D-Render: Materialien wie Holz, Geschenke und Tannennadeln sind zu glatt und gleichmäßig.“

### 022 · 2026-12-07 17:07 CET · 033 · Abschlussprüfung des bewahrten Messstands
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Playwright Vulkan/SwiftShader; Sichtprüfung
- **Prompt/Auftrag:** 033, S1/S5/T5
- **Ergebnis:** Nicht übernehmen. Der Quellstand entspricht V1 (67f3922). S1: 6 statt 7; S5: Stimmung 9 und Kaltstart technisch grün, aber Sichtprüfung meldet leichtes Clipping an der Sesseldecke im Desktopbild; T5: 194/162 Calls im Neutraltest.
- **Belege:** shipitgithub/_work/qa/r2-real/a/v1/: build.log, exits (kaltstart/e2e/puzzle/ausschnitt je 0), kaltstart.log (Kachel 26,9/42,4 Desktop und 7,3/20 Handy; errors: []), desktop-start.png und handy-start.png.

### 023 · 2026-12-07 17:19 CET · 039 · R019 vor der Messung verbindlich
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Three.js; Playwright Vulkan; openai/gpt-5
- **Prompt/Auftrag:** 039-world-a-r019.md und 00-lead.md#019
- **Ergebnis:** Kein Noten-Gate. Alle acht Bildpunkte ja, Nachher ≥2/3 verblindete A/B-Läufe, Desktop ≤200 Calls, Handy ≥58 FPS, errors: [], Build und Paketsuiten grün. V1 vorab nur mit Deckenreparatur und zweitem Rahmen, V2 nur bei Fehlschlag.
- **Belege:** Vorher: _work/qa/r2-real/main-d19cd1d/desktop-neutral.png; Port 18281. Zweites Motiv ist prozedural und übernimmt Gestaltung und Technik des für 033 recherchierten Rahmens.

### 024 · 2026-12-07 17:30 CET · 039 · Paket A besteht R019 in Versuch 1
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Playwright Vulkan; openai/gpt-5; ab-paar.py
- **Prompt/Auftrag:** 039-world-a-r019.md, unveränderte A/B-Frage; siehe Vorab-Log 023
- **Ergebnis:** Übernehmen. Zweiter prozeduraler Rahmen an der linken Seitenwand; Deckenbahn um die Polsteraußenkante geführt. 8/8 Checkpunkte ja, Nachher 3/3 (A/B/B), Desktop 195 Calls, Handy 162 Calls und 60,13 FPS, errors: []. Build, Kaltstart, e2e, Puzzle und Ausschnitt Exit 0. Kein Versuch 2.
- **Belege:** shipitgithub/_work/qa/r2-r019/a/v1/{messung.json,checkliste.tsv,ab/antworten.tsv,ab/schluessel.json,exits,kaltstart.log}. Kaltstart-Kachelmaximum 27,6/42,1 Desktop und 7,0/20 Handy; Sichtprüfung beider Startbilder ohne offensichtlichen Renderfehler. Referenz: main d19cd1d, 184 Calls / 60,06 FPS; 862a75b ergänzt gegenüber d19cd1d nur Briefings.

### 025 · 2026-12-07 17:35 CET · 043 · GPU-Draw-Calls pro Renderpass aufschlüsseln
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Three.js / Playwright Vulkan
- **Prompt/Auftrag:** Lead-Briefing 043
- **Ergebnis:** R1-Vorlage 1713cee nach R2 kopiert und abweichenden Renderer-/Szenenzugang angepasst. Zählt tatsächlich ausgeführte Calls statt sichtbare Meshes zu schätzen.
- **Belege:** Basis 0d839b3. Freigabekriterien: Desktop ≤188 bei Kachel-Max ≤Rauschboden +5; Kaltstart/e2e/Puzzle/raum-leben/baum-leben grün.

### 026 · 2026-12-07 17:42 CET · 043 · 17 Draw Calls ohne sichtbare Bildänderung eingespart
- **Agent/Rolle:** schneekugel-world / World
- **Modell/Tool:** Three.js / Playwright Vulkan / kachel.py
- **Prompt/Auftrag:** Lead-Briefing 043; Basis 0d839b3
- **Ergebnis:** Desktop 199 → 182 (Ziel ≤188), Handy 164 → 160 und 60,09 → 60,11 FPS. Stuben-Meshes 11 → 6, Kamin 28 → 16, übrige Gruppen unverändert; Szenenpass 160 → 143, Schatten 25 und Post-FX 14 unverändert. Identische Material- und Flächendaten innerhalb der jeweiligen Gruppen gebündelt; animiertes Nachlege-Scheit, Picking, Raumdekoration und Fenster nicht umgebaut.
- **Belege:** shipitgithub/_work/qa/r2-043-calls/{vorher,nachher}/{messung.json,breakdown.json,desktop-neutral.png}; rauschen/desktop-neutral.png. Kachel 32: Rauschboden 0,7/255, Grenze 5,7/255, vorher/nachher 2,5/255 (Exit 0). Build, kaltstart, e2e, puzzle, raum-leben und baum-leben jeweils Exit 0; Kaltstart-Kachel Desktop 27,0/40,5 und Handy 11,5/20, beide Starts ohne offensichtlichen Renderfehler. Getestet auf Auftragsbasis A+D, nicht auf inzwischen fortgeschrittenem main.
