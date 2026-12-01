# Auftrag 046 → schneekugel-fx · Weihnachtskarten-Schriftzug in Gold und Ship-It-Logo (G7, G6)

Abnahme: G7 G6

**Wunsch des Auftraggebers (N12, wörtlich):** „villeicht können wir noch "shit-ip" mit einfliessen lassen das logo, und in der schreibtisch übersicht noch einen schonen schriftzug, wie auf einer weihnachtskarte, aufschrifft oben wir wünschen eine frohe weihnachtszeit und unten till und hydra, das ganze in einer schönen schreibschrifft in gold glänzend.“
(„shit-ip“ ist ein Tippfehler für **Ship It**, das Logo des Wettbewerbs „Ship It Adventure“.)

**goal:** Auf Branch `r1/fx/schriftzug` (Worktree `_wt/r1-fx-schriftzug`, vom Lead angelegt):
1. **G7 Schriftzug:**
   - In der **Schreibtisch-Ansicht** steht oben „Wir wünschen eine frohe Weihnachtszeit“ und unten „Till und Hydra“, in eleganter Schreibschrift, **goldglänzend**, wie auf einer edlen Weihnachtskarte. Der Text rahmt die Kugel, überdeckt sie aber nicht.
   - Schrift: frei lizenziert (OFL), lokal gebündelt, zum Beispiel `@fontsource/great-vibes` oder `@fontsource/pinyon-script` (beide 5.3.0, OFL-1.1).
   - Installation projektlokal: `npm_config_cache=/tmp/npmcache npm i @fontsource/great-vibes`. Der globale npm-Cache ist schreibgeschützt.
   - Gold: Metall-Verlauf (dunkles Altgold → helles Gold → Altgold), feiner, langsam wandernder Glanz-Sweep, dezente Prägung bzw. Schatten für Tiefe auf dem dunklen Hintergrund.
   - Weiche Einblendung am Schreibtisch, Ausblendung beim Start bzw. Einflug, wieder sichtbar bei „Zurück zum Schreibtisch“.
   - Lesbar auf 1920×1080, 1280×720 und 900×600, auf allen drei Qualitätsstufen.
   - Umsetzung: Ein HTML/CSS-Overlay ist erste Wahl (scharf, keine Draw Calls). Wenn du eine 3D-Variante vorschlägst, nur zusätzlich und mit Begründung.
   - Bestehende Startmenü-Texte („✧ Eine Weihnachtsminiatur ✧“, „Die Schneekugel“, Untertitel) so anordnen, dass es nicht überladen wirkt. Eventuell wandert der Titel zu den Buttons. Du entscheidest und begründest das.
2. **G6 Logo:**
   - Das Ship-It-Adventure-Logo steht oben links in `docs/wettbewerb-aufgabe1.png` (1400×1570, Bereich etwa x 0–800, y 0–160, prüfen, ob oben etwas abgeschnitten ist).
   - Sauber freistellen: heller Hintergrund mit Schneeflocken, PIL bzw. Farbabstand und Alpha.
   - Als PNG mit Alpha nach `public/brand/shipit-adventure.png` (≤ 200 KB), dezent im Startbildschirm platzieren, zum Beispiel als Siegel bzw. Sticker der Karte oder unten neben „Till und Hydra“.
   - Logo nicht verändern, nur freistellen und skalieren.
   - Optional, wenn Zeit bleibt: kleiner Hinweis im Pausemenü bzw. Abspann. **Nicht** auf die Sockel-Plakette in `world/desk.ts`, weil schneekugel-engine dort parallel arbeitet.
3. Assets registrieren (`ai-log/assets.jsonl`: Schrift mit Lizenz OFL-1.1 und Quelle, Logo mit Quelle Wettbewerbs-Infografik), danach `python3 scripts/credits.py runde-1-diorama`.
4. `tests/tools/media-capture.mjs` prüfen: Die Screenshots bzw. Trailer-Frames vom Schreibtisch müssen das Overlay enthalten. Wenn Frames nur den Canvas lesen, Overlay im Capture-Pfad einblenden oder dokumentieren.

**Nachweis:**
- Screenshots Schreibtisch in 1920×1080, 1280×720 und 900×600 → `_work/schriftzug/`
- Bildanalyse gpt-4o „Wirkt das wie eine edle Weihnachtskarte? Ist die Schrift gut lesbar und wirkt das Gold glänzend? Note 1–10, was stört?“, wörtlich loggen
- e2e, fx, audio-ingame grün (Startmenü-Selektoren dürfen sich nicht ändern: `#start`, `#quality` usw.)
- dist-Größe

**Regeln:**
- Trailer `Agent: schneekugel-fx / UI-FX`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/05-uifx.md`.
- Nicht anfassen: `src/config/layout.ts`, `src/world/*`, `src/gameplay/*`, `src/core/app.ts` (schneekugel-engine baut parallel den Maßstab um)
- Keine Abfrageschleifen. Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Commits
- Screenshots
- Bildanalyse wörtlich
- Testausgaben
- Liste der Assets mit Lizenzen
- G6 und G7 ✅/❌
