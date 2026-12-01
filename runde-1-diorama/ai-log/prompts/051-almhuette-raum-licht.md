# Auftrag 051 → schneekugel-realismus · Almhütte: Raum, Materialien, Licht (R2-LOOK Phase 1, K1 K4 K5)

Abnahme: K1 K4 K5

**Auftrag des Auftraggebers (wörtlich, Auszug aus `docs/AUFTRAG-R2-LOOK.md`):**
> Ersetze das Arbeitszimmer durch eine kuschelige Almhütte: Blockbohlenwände, Balkendecke, Dielenboden, Steinkamin mit Feuer, Sessel mit Wolldecke, Teppich, geschmückter kleiner Baum, Lichterkette, Tannengirlande, Strümpfe am Kaminsims, Bücher, Schreibtisch mit Kugel, Kerze, Kakao. […] Fenster zeigt eine echte 3D-Außenszene (verschneiter Hang, Tannen, fallender Schnee, Mond) mit Parallaxe, kein flaches Bild. Eisblumen am Scheibenrand. Licht physikalisch begründet: jede Helligkeit hat eine sichtbare Quelle (Feuer, Kerze, Lampe, Mond). Echte Schatten oder gebackene Lightmaps statt der fest in den Tisch-Shader geschriebenen Schatten und Kaustik; alles muss aus jedem Blickwinkel stimmen.

Ziel ist ein **Standbild aus einem Weihnachtsfilm**. Nichts darf nach Box, Zylinder oder Kachel-Textur aussehen.

**Lage (main `05aef74`):**
- Heute baut `src/world/desk.ts` (326 Zeilen) ein Arbeitszimmer in echten Metern, skaliert ×800 (`DESK_SCALE`). Die Kugel sitzt auf dem Tisch, `anchors.globeCenter` ist lokal (0, TABLE+BASE+RADIUS, 0) mit `RADIUS = GLOBE_RADIUS/DESK_SCALE` = 0,15 m.
- Tischschatten und Kaustik sind analytisch in den Tisch-Shader geschrieben (`desk.ts:62–79`, `contact()`), das Umgebungslicht kommt aus `studyEnvironment.ts` (PMREM eines prozeduralen Studios).
- Der Kuppelblick aus dem Dorf (`globeInterior.ts`) fotografiert `deskRoot` einmalig in eine Cubemap, muss also mit der Hütte weiter funktionieren.

**goal:** Neues Modul `src/world/cabin/` (Hütte) hinter Feature-Flag `cabin` (Standard **an**, sobald abnahmefähig, vorher aus) im Branch `r1/realismus/almhuette` (Worktree `_wt/r1-realismus-almhuette`, vom Lead angelegt):
1. **Raum** ca. 5 × 4 m, Höhe 2,4 m (echte Meter, selbe Konvention wie `desk.ts`, gleiche `globeCenter`-Schnittstelle in `buildCabin(q): Built`, Export aus `world/index.ts`):
   - Blockbohlenwände (runde bzw. gehauene Balken mit Fugen, **Geometrie**, nicht nur Textur), Balkendecke, Dielenboden
   - Steinkamin mit Feuerstelle, Sims, Strümpfe
   - Sessel mit Wolldecke, Teppich, Bücherregal bzw. Bücher, Bäumchen mit Schmuck, Lichterkette, Girlande
   - Schreibtisch mit Kugel (vorhandener Walnuss-Sockel und Glas bleiben), Kerze, Kakao, Lampe
   - Texturen: selbst erzeugt (`generate_image`, Pipeline wie `dorfPbr.ts`/`interiorPbr.ts` mit `seamless.py`), **UV passend zur Geometrie, keine sichtbare Kachelung**
   - Für organische Möbel (Sessel, Bäumchen) ist ein `image_to_3d` erlaubt: höchstens 2 Jobs, Regeln wie in 047, keine Abfrageschleifen
2. **Licht (K5)**, jede Helligkeit hat eine sichtbare Quelle:
   - Kaminfeuer: warmes Punktlicht (~1900 K) mit Flackern, **Schatten** (PointLight-Shadow nur auf Mittel und Hoch, mapSize 512/1024)
   - Kerze, Lampe (Spot/Point, Schatten nur Hoch), Lichterkette (emissive plus ein schwaches Sammellicht)
   - Mond durchs Fenster: DirectionalLight, kalt, mit Schatten durch das Fensterkreuz
   - Die analytischen Tischschatten und die Kaustik (`desk.ts:62–79`) werden für die Hütte **nicht** übernommen, sondern ersetzt durch echte Schatten bzw. eine gebackene Lightmap. Wenn gebacken wird, dann mit dem Three-eigenen `ProgressiveLightMap` aus `examples/jsm/misc/`, einmalig beim Laden, Kosten messen.
   - Umgebung: PMREM aus der **Hütte selbst** statt aus dem Studio, damit die Glasreflexe der Kugel Feuer und Fenster zeigen
   - **Schalt-Schnittstelle** (für 052, wichtig): `buildCabin()` gibt zusätzlich `controls: { setFire(on), setCandle(on), setLamp(on), fireLevel(): number }` zurück. Wechsel weich über ca. 1,5 s (Lichtfarbe, -stärke, Schatten). Bei Kamin aus dominiert kaltes Mondlicht.
3. **Fenster (K4):** echte kleine 3D-Außenszene hinter dem Fenster mit verschneitem Hang, 20–40 Tannen (Instancing, vorhandene `spruce.ts`), fallendem Schnee (Points) und Mond. Parallaxe stimmt bei Kopfbewegung, Eisblumen als Alpha-Maske am Scheibenrand.
4. **Anker** für die Interaktion (052): `anchors` um `fireplace`, `window`, `candle`, `lamp`, `globe` ergänzen (lokal, echte Meter), dazu `interactables: Object3D[]` mit `userData.interact = 'fire' | 'window' | 'candle' | 'lamp' | 'globe'` für das Raycasting
5. Integration in `app.ts` minimal: Wenn `FEATURES.cabin`, dann `buildCabin` statt `buildDesk` (gleiche Skalierung und Verschiebung). `globeInterior.ts` muss die Hütte statt des Zimmers fotografieren. Kugel bleibt am selben Ort relativ zu `GLOBE_CENTER`.

**Leistung:** Mittel ≥ 60 FPS (`fps-gpu.mjs` ≥ 100 als Sicherheitsabstand, weil die RTX schneller als ein Laptop ist), Draw Calls Schreibtisch-Station ≤ 230, Build < 40 MB.

**Nachweis (K11):**
- 3 feste Kamerapunkte (in `tests/tools/r9-shots.mjs` als `k1-totale`, `k1-kamin`, `k1-fenster` ergänzen): vorher (Zimmer) und nachher (Hütte, Kamin an), zusätzlich `k1-kamin` mit Kamin aus
- Selbstprüfung mit `analyze_image` (gpt-5 oder gpt-4o) erlaubt. Die **Abnahme macht der Lead mit der unabhängigen Kritik-Agentin**.
- Alle 6 Suiten nacheinander bei Last < 12, `fps-gpu.mjs` (0 LINKFAIL)

**Regeln:**
- Commit je Schritt (Raum, Materialien, Licht, Fenster, Integration). Wenn die Zeit knapp wird, den letzten fertigen Schritt sichern (Flag aus, Spiel unverändert) und den Rest als offen melden.
- Nicht anfassen: `src/gameplay/desk.ts`, `src/core/input.ts`, `src/ui/*` (052 arbeitet parallel an Kamera und Interaktion), `src/world/village.ts`, Dorf-Dateien
- Trailer `Agent: schneekugel-realismus / World-Realismus`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/01-world.md`. Assets in `assets.jsonl`, danach `python3 scripts/credits.py runde-1-diorama`.
- Eigene Server per PID beenden. Nicht mergen, nicht pushen. Keine Abfrageschleifen.

**deliverable:**
- Commits je Schritt
- Liste der Objekte, Texturen und Lichter mit Kosten
- Screenshots vorher und nachher (3 Kamerapunkte, Kamin an/aus)
- Draw Calls je Station
- fps-gpu
- Testausgaben
- K1, K4 und K5 ✅/❌
