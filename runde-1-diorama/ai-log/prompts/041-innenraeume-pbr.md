# Auftrag 041 → schneekugel-world · Innenräume fotorealistischer (Wohnstube zuerst)

Abnahme: R3 R9

**Lage (Lead #043):**
- 040 ist gemergt (`d8768d6`): Nikolaus nah Gemini 7/10, gpt-4o 4/10.
- Lead-Analyse (gpt-4o) von `Final-Nikolaus-nah.png`: Die Figur nimmt nur etwa ⅓ des Bildes ein. Die Note drücken die **Umgebung**: „1. Kamin blockhaft, wenig detailliert; 2. Weihnachtsbaum einfach, stilisiert; 3. Nachthimmel im Fenster sehr einfach“, außerdem „Beleuchtung gleichmäßig, keine Schatten“.
- Code: `src/world/interiors.ts` (352 Zeilen) baut alle vier Räume nur mit `vertexColors`-Materialien, ohne Texturen. Das Fenster ist eine `MeshBasicMaterial`-Karte (`windowCard`). R3 („keine glatten Einfarbflächen“) ist dort also offen.
- Es gibt die PBR-Pipeline des Dorfs: `src/world/dorfPbr.ts` mit `surface()`/`overlay()`, Texturen unter `public/textures/dorf/`, Herleitung von Normal/Roughness per PIL wie in 032a.

**goal:** Auf Branch `r1/realismus/innen` (von main):
- Wohnstube: Holzdielen, Wandputz bzw. Holzvertäfelung, Kamin aus Naturstein mit PBR, ein Baum mit Zweig-Etagen (`spruce.ts`-Technik wiederverwenden), Fenster mit echtem Blick nach draußen (Dorf-Nachthimmel-Textur oder Sternenfeld) und Kaminfeuer als warmes Punktlicht mit Schatten **nur auf „Hoch“**, auf Mittel als Fake-Lichtfleck
- Danach Bäckerei, Werkstatt und Kapelle mit denselben Materialien (Holz, Putz, Stein), wenn Zeit bleibt
- „Nikolaus nah“ (gleiche Kamera, `_work/realismus/nikolaus-fein/capture.mjs`) bei gpt-4o ≥ 6, Ziel 7, Wortlaut wie in 040
- Draw Calls Bäckerei/Wohnstube auf Mittel ≤ 60 (heute ca. 23), Gesamt-Build ≤ 12 MB (heute 9,4)
- e2e, npc, gameplay-m2, fx grün

**Schritte, Commit je Schritt:**
1. Texturen erzeugen mit `generate_image` (Modell `google/gemini-3-pro-image-preview`, fotorealistisch, kachelbar, Draufsicht): Eichendielen, Kalkputz, Naturstein-Kamin, dunkles Holz-Paneel.
   Mit `python3 scripts/seamless.py` nahtlos machen, Normal/Roughness per PIL ableiten, WebP q85, 1024² bzw. Roughness 512².
   In `ai-log/assets.jsonl` eintragen, danach `python3 scripts/credits.py runde-1-diorama`. Prompts wörtlich nach `ai-log/prompts/041-innen-texturen.txt`.
2. Wohnstube: Materialien auf Boden, Wand und Kamin mit Welt-UV; Fenster mit Nachtblick; Baum als Zweig-Etagen. Screenshot und beide Noten.
3. Licht Wohnstube: warmes Kaminlicht (flackernd), Kontakt-AO an den Wandkanten (Vertex-Farbe), leichtes Rim bleibt. Screenshot und beide Noten.
4. Andere Räume, wenn Zeit bleibt.

**Nicht anfassen:**
- `desk.ts`, `globe*.ts`, `village.ts`, `houses.ts` (Dorf-Außen), `app.ts`
- `tests/tools/r9-shots.mjs` (schneekugel-realismus arbeitet parallel an 039)
- Objekt- und Ankernamen in `interiors.ts` (z. B. `room:livingroom`, Feuer und Kerzen werden von `gameplay/houses.ts` geschaltet) per grep prüfen und behalten
- Kollider nicht ändern

Keine neuen `image_to_3d`-Jobs. Gemini liefert 429: 60 s warten, höchstens 3 Versuche. Trägt ein Ansatz nach 2 Versuchen nicht, wechseln. Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Commits je Schritt
- Liste der Texturen (Datei, KB, Prompt)
- Noten vorher und nachher (beide Modelle, wörtlich, mit Pfaden)
- Draw Calls je Station
- dist-Größe
- Testausgaben
- R3 (Innenräume) ✅/❌
