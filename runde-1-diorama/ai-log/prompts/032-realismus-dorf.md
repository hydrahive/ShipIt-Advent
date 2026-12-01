# Auftrag 032 · Realismus Etappe 3: Das Dorf fotorealistisch

Abnahme: R3 R5 R9 T5

**goal:** Auf Branch `r1/realismus/dorf`:
- Häuser, Boden, Bäume und Dorfplatz verwenden PBR-Materialien mit generierten, kachelbaren Texturen: Fachwerk, verschneite Schindeldächer, Kopfstein, Schnee, Rinde.
- Detailgeometrie: Fensterrahmen mit Sprossen, warmes Fensterlicht, Dachüberstände mit Schneekante, Schornsteine, Tannen mit echten Zweig-Ebenen statt Kegeln.
- Schnee mit Glitzer-Specular, Verwehungen, Kontakt-AO.

Bildanalyse „Dorf auf Augenhöhe“ ≥ 7/10, < 300 Draw Calls in jeder Station, Build < 40 MB, alle Testsuiten grün.

**task:**
1. Skill `bereich-schneekugel` und `docs/STIL.md` lesen. Branch `r1/realismus/dorf` von main, Worktree `_wt/r1-realismus-dorf`. Log `ai-log/01-world.md`, Präfix „Realismus:“.
2. **Vorarbeit des Lead (Log #031):**
   - Kachelbare Albedo-Texturen 1024² WebP in `$W/shipitgithub/_work/assets/dorf-pbr/`: `fachwerk-albedo.webp`, `schindeldach-schnee-albedo.webp`, `kopfstein-schnee-albedo.webp`, `fichtenrinde-albedo.webp`, `schnee-albedo.webp`
   - Rohdateien (PNG) und Prompts in `ai-log/prompts/031-dorf-pbr-texturen-probe.txt`
   - Nach `public/textures/dorf/` übernehmen und registrieren (Tool `generate_image`, Modell `google/gemini-3-pro-image`, Prompt aus 031, Nachbearbeitung `scripts/seamless.py`)
   - Weitere Texturen bei Bedarf selbst erzeugen (Fensterläden, Holzbretter, Tannenzweige als Alpha-Karte) und mit `python3 scripts/seamless.py <in> <out.webp>` kachelbar machen
   - Normal- und Roughness-Maps aus der Albedo ableiten: Graustufe → Height → Sobel → Normal, per kleinem PIL-Skript, ohne numpy
3. **Häuser** (`src/world/houses.ts`, `village.ts`):
   - Fachwerk-Wände mit Welt-UV (Textur ca. 3 m Kachel)
   - Steinsockel
   - Fensterrahmen mit Sprossen als Geometrie, Glas `emissive` warm mit leichtem Innenraum-Fake (Parallax oder Gradient)
   - Fensterläden, Türen aus Holzbrettern
   - Dächer: Schindeln mit Schneeauflage oben, Schneekante (geformte Wulst) an Traufe und First, Eiszapfen (instanziert)
   - Schornstein mit Rauch (FX hat Partikel, nur Anker `chimney:<id>` behalten)
   - Häuser pro Typ zusammenführen (`mergeGeometries`), Ziel ≤ 4 Draw Calls je Haus
4. **Boden:**
   - Dorfplatz Kopfstein mit Schneeübergang (Blend per Vertex-Farbe oder Maske), sonst Schnee-PBR
   - Glitzer: Specular-Rauschen bzw. `sheen`, Fußspur-tauglich
   - Verwehungen an Hauswänden (`groundHeight` nicht ändern, nur Optik)
5. **Bäume:**
   - Tannen aus mehreren Zweig-Ebenen (gekreuzte Alpha-Karten oder abgestufte Kegel mit Zweig-Normalen) und Schnee auf den Ästen, Instancing behalten
   - Großer Weihnachtsbaum entsprechend, Lichterkette und Kugeln bleiben (FX-Finale greift darauf zu, Namen beibehalten: `village-tree`, `plaza-lanterns`, `village-bell` usw. vorher per grep prüfen)
6. **Licht:**
   - Mondlicht-Schatten mit sauberem Bias, Kontakt-AO (z. B. `GTAOPass` nur auf „Hoch“ oder gebackene AO-Decals unter Häusern und Bäumen)
   - Laternen mit Lichtkegel (Fake-Volumen-Sprite)
7. **Budget:** Draw Calls messen (`tests/fx.mjs` je Station, `tests/tools/drawcall-breakdown.mjs`). Dorf heute 78/110/110, Finale 131/163/163, Ziel weiter < 300.
8. **Prüfen:**
   - Screenshots Dorf Augenhöhe, Dorfplatz, Haus nah, Wald, von oben → `$W/shipitgithub/_work/realismus/dorf/`
   - Bildanalyse-Note, Ziel ≥ 7
   - alle Testsuiten **nacheinander**: e2e, gameplay-m2, npc, fx, audio-ingame

**Nicht tun:** `character.ts`, `santa.ts`, `sleigh.ts`, `models.ts` (Figuren), `globe.ts`, `desk.ts`, `studyEnvironment.ts`, `foundation.ts` (Kugel) nur lesen.
Nicht anfassen: `src/gameplay`, `src/npc`, `src/audio`, `src/fx`, `src/core/types.ts`, `src/config/layout.ts`. Anker- und Objektnamen nicht ändern. Nicht mergen, nicht pushen.

**known:**
- Kollision bzw. Collider kommen aus `buildVillage().colliders`. Hausgrundrisse dürfen leicht wachsen, die Türen müssen erreichbar bleiben (`door:<id>`-Anker).
- Gameplay greift per Name auf `village-bell`, `plaza-lanterns`, Laternen-Material und Altarkerzen zu (Log #028). Vor dem Umbau per `grep -rn "getObjectByName" src` prüfen.
- Vite 8 preview nur mit `--bypass-lock`, Testserver als Prozessgruppe, nie `pkill -f`, Port ≥ 18200. Abnahme-Läufe nacheinander.

**deliverable:**
- Branch und Commit-Hashes
- je Abnahme-ID ✅/❌ mit Beleg
- Screenshots mit Noten vorher/nachher
- Draw Calls je Station
- Liste der Texturen (Datei, KB, Herkunft)
- Log-Einträge
