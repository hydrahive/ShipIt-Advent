# Auftrag 076 → schneekugel-fx · X4: Kerzenflamme schöner (N33)
Abnahme: W1

**Nutzerwunsch N33 (wörtlich):** „und eventuell die kerzenflamme noch ein wenig schöner.“

**Ist-Stand:**
- Flamme `src/world/desk.ts:327` = `ball(.010)` mit `MeshBasicMaterial` 0xffab45 (eine orange Kugel), Kern `core`, Flackern `desk.ts:343–347` (Skalierung und Drehung)
- Licht bzw. Sichtbarkeit in `src/world/cabin/lights.ts:150–151` (Fade beim An- und Auspusten)
- Klickziel `candle` hängt an der Flamme (`desk.ts:329`): muss erhalten bleiben

**Ziel (kleiner Zuschnitt, max. ca. 20 min Umsetzung):**
1. Echte Kerzenflamme: Tropfenform, Billboard oder Shader-Karte mit Farbverlauf (bläulicher Fuß, fast weißer heller Kern, gelb-orange Mantel, weiche transparente Ränder), additiv bzw. leuchtend, damit der Bloom sie hübsch erfasst. Feiner Docht (dunkel, leicht glühende Spitze).
2. Lebendiges, ruhiges Flackern (Noise statt Sinus), leichtes Neigen; Auspusten bzw. Anzünden blendet weiter weich (lights.ts:150).
3. Keine NaN-Gefahr (siehe f167f1d), keine reservierten GLSL-Namen (`npm run check:glsl`), ≤ +1 Draw Call, Hütte ≤ 240.
4. **Bildbeleg auf echter GPU (Vulkan)**: Startargumente wie `tests/start-texturen.mjs` auf Branch r1/engine/start-texturen bzw. `_work/lead-tests/123-maus/flug.mjs` Zeile 8. Nahaufnahme Kerze vorher und nachher, gpt-5-Einzelbewertung „How realistic and beautiful is this candle flame? 1–10“, Ziel ≥ 7, wörtlich.
5. cabin grün. Commits auf `r1/fx/kerze` von main (143a1ae oder neuer), nicht mergen.

Wenn die Zeit knapp wird: zuerst committen, dann Belege. Teilstand mit Commit ist besser als ein Timeout ohne Commit.
