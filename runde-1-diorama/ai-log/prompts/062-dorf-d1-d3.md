# Auftrag 062 → schneekugel-engine · Phase 3 Dorf: D1 Schnee und Dunst, danach D3 Laternenlicht

Abnahme: K7 K8 K12

**Konzept:** `docs/konzept/phase3-dorf.md` (schneekugel-endabnahme, 061), Maßnahmen 1, 3 und Dunst aus 5. Alles hinter Flag **`dorfLook`** (auf main angelegt, Standard aus, `?ff=dorfLook:1`). **Flag aus = Bild und Draw Calls identisch zu heute.**

**Mängel** (Lead-Bildurteil gpt-5, `r9-dorf` 6/5/5/4/4):
- Schnee wie Eisbahn: zu glänzend bzw. blau, gleichförmige Spekulare, am rechten Hang Kachel- bzw. Spurwiederholung
- Laternen ohne Glow bzw. Volumen, winziger Abfall
- kein Dunst in der Tiefe

**D1, Schnee und Dunst:**
- Terrain-Shader `src/world/village.ts:34–142` (eigener `onBeforeCompile` ab ca. 84–104: `snowRelief`, `snowTracks`, `snowNoise`, `packedSnow`). Klären, wo Glanz und Kachelung entstehen (auch `dorfPbr.ts`, `snowRelief.ts`, `snowTracks.ts`, `outerTerrain.ts`).
- Rauheit hoch, Glitzer nur als seltene Einzelpunkte, Grundfarbe neutraler (weniger blau)
- Detailmuster in zwei Maßstäben gegen die Wiederholung, Spurmuster nicht periodisch
- Dunst: nur die Bodenschicht unter ca. 3 m dichter (`villageAtmosphere.ts:36–37`). **`tests/fog-ab.mjs` ist Pflicht** (N8-Schleier); der Schwarzwert im Dorf steigt um höchstens 4 Stufen.

**D3, Laternenlicht:**
- Neue Datei `src/fx/lanternGlow.ts`, eingehängt in `src/fx/index.ts`
- Zwei additive `InstancedMesh`: warmer Lichtfleck auf dem Schnee (3–4 m), verblassender Lichtkegel bzw. Halo um die Laterne. **Keine echten PointLights.**
- Folgt dem Schalter „Laternen aus/an“ (Suite `gameplay-m2`)
- Am Schreibtisch bzw. in der Hütte (Miniatur in der Kugel) ausblenden wie die Figuren in `app.ts:149–152`, sonst steigen die Hütten-Draw-Calls (231/240)
- Instanzen so anlegen, dass world später den Fenster-Schein (D4) als weitere Instanzen anhängen kann (Export einer `addGlow(pos, color, radius)`-API)

**Abnahme je Paket:**
- `r9-dorf`, `h5-kuppelblick`, `r9-nikolaus` mit `dorfLook:0` und `:1` nach `_work/dorf/d1|d3/`
- Paarvergleich mit Gegenprobe (gpt-5 und Sonnet), Frage: „Welches Bild wirkt mehr wie ein Weihnachtsfilm, mit glaubwürdigerem Schnee bzw. Licht?“
- Suiten e2e, fx, gameplay-m2, sleigh, npc grün, fog-ab grün
- Dorf ≤ 160 Draw Calls, Hütten-Totale ≤ 240 (`cabin:1`)
- GPU A/B (`dorfLook` 0/1) direkt hintereinander, p95 höchstens +0,5 ms, 0 LINKFAIL, Last angeben

**Lastregel (Lead #081):** Vergleichsmessungen A/B direkt hintereinander unter gleicher Last. Suiten bei Last < 16 mit Last-Angabe. Höchstens 2× 5 min auf ein ruhigeres Fenster warten.

**Regeln:**
- Branch `r1/engine/dorf-licht` (Worktree `_wt/r1-engine-dorf-licht`, von main)
- **Nicht anfassen:** `src/world/spruce.ts` sowie die Baumaufrufe in `village.ts` (Tannen-Branch), `plaza()`/`scenery()`-Maßstab (D2, world), `houses.ts` (D4), `finish.ts`/`post.ts` (fx), `cabin/*`
- Commit je Schritt, Trailer `Agent: schneekugel-engine / Gameplay`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/02-gameplay.md`
- Port 18104 nicht anfassen. Nicht mergen, nicht pushen.
