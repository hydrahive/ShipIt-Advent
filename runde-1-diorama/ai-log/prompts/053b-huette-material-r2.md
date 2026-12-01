# Auftrag 053b → schneekugel-world · Hütte Runde 2: Materialien und Requisiten (K1, Kritik-Mängel)

Abnahme: K1 K11

**Kritik Runde 1** (unabhängig, `schneekugel-kritik`, wörtlich in `_work/kritik/phase1-runde1/bewertung.md`): Totale **4**, Kamin an **3**, Fenster **3**, Kamin aus/Mond **2**. Ziel ≥ 8.
**Deine Aufgabe ist der MATERIAL- und GEOMETRIE-Teil.** Licht, Feuer und Fenster-Außenszene bearbeitet schneekugel-realismus parallel (053a).

**Die Material- und Geometrie-Mängel der Kritik (in dieser Reihenfolge):**
1. **Kamin-Mauerwerk** („gleich große, weiche, kissenartige Wülste ohne Fugen/Kanten/Mörtel … Schaumstoff/Modellbau“, „Kieselscheiben gleich groß, gleichmäßig gereiht“):
   - Naturstein mit **unregelmäßigen** Größen und Formen, kantig gebrochen (z. B. Voronoi-Platten mit Fase), tiefe dunkle Mörtelfugen, Farbvariation pro Stein, Ruß über der Öffnung
   - Feuerraum innen mit Schamotte bzw. Ruß, schwerer Holzbalken als Sims
   - Material: PBR-Naturstein (vorhandene `stein`-Textur aus `interiorPbr` nutzen oder neu erzeugen) mit Normal und Roughness, UV pro Stein (keine Kachelung)
2. **Holz** („Rundholz-/Bohlentextur wiederholt sich sichtbar, gleichförmig, keine Abnutzung“, „Tisch wie Laminat“):
   - Blockbohlen mit Variation pro Balken (Farbton, Maserungs-Offset, Risse), sichtbare Balkenköpfe in den Ecken, Fugen mit Moos bzw. Lehm
   - Dielen unterschiedlich breit und lang mit Abnutzungspfad
   - Tisch: massives Holz mit gefasten Kanten, Maserung entlang der Platte, Gebrauchsspuren
3. **Weihnachtsbaum** („gestufte, kantige Low-Poly-Etagen, Kugeln matt“): `spruce.ts`-Technik (Zweig-Etagen) in Zimmergröße, Kugeln mit glänzendem bzw. metallischem Material und Lichterkette im Baum (Emissive-Punkte), Ständer oder Topf, Geschenke darunter
4. **Requisiten** („Lampe, Kerze, Tasse als Zylinder ablesbar, ohne Kontaktschatten“, „Dampf aus Kugeln wie Testpartikel“, „Bücher gleichförmige Quader in Wiederholfarben“, „Sessel vereinfacht rundgeformt, Bezug kein Stoff“):
   - Lathe-Geometrie mit Profil statt Zylinder (Tasse mit Henkel und Lippe, Kerze mit abgeschmolzenem Rand und Wachsläufen, Lampenfuß und Schirm mit Stoff)
   - Tasse glasiert mit Glanz, Kakao-Oberfläche
   - Dampf als weiche, transparente, gewundene Bänder bzw. Sprite mit Noise-Shader statt Kugeln
   - Bücher: variierende Höhe, Dicke und Neigung, Rücken mit Farbvarianten und Prägung, einige liegend
   - Sessel: Ohrensessel mit Polsterfalten, Wollstoff mit Normal und Sheen, Wolldecke mit Faltenwurf (Vertex-Displacement)
   - **Kontaktschatten:** kleine weiche Schatten-Decals unter allen Tisch- und Bodenobjekten (wie `figure-contact.ts`), damit nichts schwebt
5. **Girlande und Strümpfe:** Tannengirlande mit Zweigvolumen, Strümpfe aus Strick (Normal), Kaminsims-Deko

**Rahmen:**
- Für organische Objekte (Sessel, Baum) ist `image_to_3d` erlaubt: **höchstens 2 Jobs**, Regeln wie in 047, keine Abfrageschleifen. Wenn das Ergebnis schlecht ist, bei prozeduraler Geometrie bleiben.
- Texturen selbst erzeugt (`generate_image` mit Modell `google/gemini-3-pro-image-preview` oder `openai/gpt-5-image`, plus `seamless.py`), in `assets.jsonl`, CREDITS
- Draw Calls: Requisiten batchen (`mergeGeometries` bzw. `Cutouts`). Ziel Schreibtisch ≤ 240 auf Mittel.
- Leistung: `FPS_FLAGS=cabin:1 node tests/tools/fps-gpu.mjs` mit Mittel ≥ 100

**Nachweis:**
- `node tests/tools/r9-shots.mjs` (k1-totale, k1-kamin, k1-fenster), Ausgabe `_work/huette-r2/material/`
- Nahaufnahmen Kamin, Tisch und Baum
- Selbstprüfung mit gpt-5 erlaubt, die Abnahme macht die Kritik.
- Tests: `node tests/cabin.mjs`, e2e, fx

**Regeln:**
- Branch `r1/realismus/huette-material` (Worktree `_wt/r1-realismus-huette-material`, vom Lead angelegt). Commit je Schritt (1–5).
- Deine Dateien: `src/world/cabin/room.ts`, `materials.ts`, neue Dateien `src/world/cabin/props*.ts`, `src/world/desk.ts` (nur `buildCabinDesk`, Tisch und Requisiten)
- **Nicht anfassen:** `src/world/cabin/lights.ts`, `window.ts`, `environment.ts`, `tests/tools/r9-shots.mjs` (053a)
- Anker und Trefferobjekte (`firePose`, `windowPose`, `interactables`, `anchors`) behalten, sonst bricht die Interaktion
- Trailer `Agent: schneekugel-world / World`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/01-world.md`.
- Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Commits je Schritt
- Liste der Objekte und Materialien mit Draw-Call-Kosten
- Screenshots und Nahaufnahmen
- fps-gpu
- Testausgaben
- offene Punkte
