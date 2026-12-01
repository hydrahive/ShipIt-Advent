# Auftrag 039 → schneekugel-realismus · Einheitliche R9-Bewertung auf main und Schreibtisch auf ≥ 7

Abnahme: R9

**Lage (Lead #042):**
- main `251b6a3`: Dorf-Schnee 032c, Figuren-Look 038, alle 6 Testsuiten grün
- Bisherige Noten sind uneinheitlich: verschiedene Kameras, Modelle und Skalen (Gemini mit Foto-Maßstab, gpt-4o mit Echtzeit-Maßstab)
  - Kugel frontal 7 (Gemini)
  - Schreibtisch 6 (Gemini)
  - Dorf 2 (Gemini) bzw. 6 (gpt-4o)
  - Nikolaus nah 6 (Modell aus dem Bericht von world)

**goal:**
1. **Ein reproduzierbares Bewertungs-Skript** `tests/tools/r9-shots.mjs` (Branch `r1/realismus/r9`, von main). Es nimmt mit festen Kameras 4 Bilder auf, 1280×720, Qualität Mittel:
   - `r9-schreibtisch` (Totale)
   - `r9-kugel-nah`
   - `r9-dorf` (Augenhöhe wie `_work/realismus/dorf-c`)
   - `r9-nikolaus` (Third-Person nah, Figur ≥ 40 % Bildhöhe)

   Ausgabe nach `_work/r9/<datum-uhrzeit>/`. Port-Wächter verwenden, Server als Prozessgruppe.
2. Je Bild **zwei** Bildanalysen mit festem Wortlaut:
   - A, `google/gemini-2.5-flash`: „Bewerte den Fotorealismus dieses Bildes von 1–10 (10 = nicht von einem Foto zu unterscheiden). Antworte mit ‚Note: X' und einem Satz Begründung.“
   - B, `openai/gpt-4o`: „Bewerte die Realismus-Qualität dieser Echtzeit-Browsergrafik (WebGL) von 1–10, Maßstab: 10 = AAA-Spielgrafik wie Red Dead Redemption 2, 5 = solides modernes Indie-Spiel. Antworte mit ‚Note: X' und einem Satz Begründung.“

   Wörtlich in `_work/r9/<lauf>/bewertung.md` als Tabelle Bild | Gemini | gpt-4o | Begründungen.
3. **Schreibtisch auf ≥ 7** (beide Skalen, zumindest gpt-4o):
   - Die Szene hat das beste Ausgangsniveau (6), ist der erste Eindruck der Jury und braucht wahrscheinlich nur Feinschliff.
   - Hebel aus Dossier A, Nr. 7: Kaustik-Fake, ein animiertes Lichtmuster der Kugel auf dem Tisch. Dazu Holzmaserung und Detail-Normal am Tisch, Kerzenlicht-Flackern auf dem Glas, Staub- und Lichtpartikel im Kerzenschein.
   - Draw Calls am Schreibtisch auf Mittel sind heute schon 171, **Grenze 200**. Keine neuen Einzelobjekte, sondern bestehende Materialien und Shader erweitern.
   - Commit je Schritt, nach jedem Schritt `r9-shots` für den Schreibtisch und beide Noten.
4. Am Ende ein vollständiger `r9-shots`-Lauf mit allen 4 Bildern und beiden Modellen → finale Tabelle.

**Regeln:**
- Tests e2e und fx nacheinander, nur bei Last < 12. Bei einem Timeout unter Last einmal wiederholen und das loggen.
- Nicht anfassen: `src/world/models.ts`, `character.ts`, `figure-motion.ts`, `figure-contact.ts`, `src/npc`, `src/gameplay`
- Keine DOF. Trägt ein Ansatz nach 2 Versuchen nicht, wechseln.
- Gemini liefert 429: 60 s warten, höchstens 3 Wiederholungen, dann „n/a (429)“ eintragen.
- Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Commits
- Pfad des Skripts
- finale R9-Tabelle (4 Bilder × 2 Modelle, wörtlich)
- Schreibtisch-Noten vorher und nachher
- Draw Calls je Station
- dist-Größe
- Testausgaben
- R9 ✅/❌ je Bild
