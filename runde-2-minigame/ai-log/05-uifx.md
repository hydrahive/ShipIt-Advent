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
