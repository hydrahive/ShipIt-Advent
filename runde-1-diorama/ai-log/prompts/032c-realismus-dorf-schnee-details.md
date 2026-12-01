# Auftrag 032c → schneekugel-realismus · Dorf Etappe C: Schnee-Boden und Detaildichte

Abnahme: R3 R5

**Lage (Lead #041):**
- 032b ist gemergt (`ae93e00`): Mondschatten, Zweig-Tannen, Sterne, dist 9,4 MB.
- Gemini 2.5 Flash bewertet weiter mit 3/10. Der Lead hat zusätzlich mit **openai/gpt-4o** auf der Skala „Echtzeit-WebGL, 10 = AAA“ geprüft: Vorher-Augenhöhe **4/10**, Final-Augenhöhe **5/10**.
- Beide Modelle nennen als **auffälligsten Fehler** denselben Punkt: „Schnee im Vordergrund zu glatt und gleichmäßig, keine Unebenheiten, keine variierenden Farbtöne“.
- Messung im Vordergrund-Drittel von `Final-Augenhoehe.png`: Mittelwert RGB (115,135,169), Helligkeits-Streuung nur **19** (Mitte 51). Der Schnee ist eine fast homogene blaugraue Fläche.
- Code: Der Boden ist `surface('schnee', 1.23)` mit UV-Kachel 3,6 m (`village.ts:62,71`). Die Glitzer-Kristalle sind auf 1360/UV gerastert und bei Augenhöhe meist unter der Pixelgröße, werden also durch `fwidth` ausgeblendet.

**goal:** Auf Branch `r1/realismus/dorf-c` (von main):
- Helligkeits-Streuung des Vordergrund-Schnees ≥ 35 bei gleicher Kamera (`capture.mjs` aus dorf-b)
- Bildanalyse Augenhöhe ≥ 5 bei Gemini, ≥ 6 bei gpt-4o (beide Modelle loggen, gleiche Fragen wie in `_work/realismus/dorf-b/bildanalyse.md` bzw. Lead #041)
- Draw Calls Mittel ≤ 200, dist ≤ 12 MB, e2e/gameplay-m2/npc/fx grün, Schleier-A/B (`tests/tools/fog-ab.mjs`) ohne Rückfall

**Schritte, Commit je Schritt:**
1. **Schnee-Makrostruktur:**
   - Zweite, große Skala im Boden-Shader: Rauschen mit ca. 8–20 m Periode moduliert Albedo (±6 % mit leichtem Blau/Weiß-Wechsel) und Normale (weiche Dünen/Wellen, Sastrugi-Rillen in Windrichtung)
   - Dazu eine dritte, feine Skala aus der vorhandenen Normal-Map, in zwei Kachelgrößen mit Rotation gemischt gegen Kachelwiederholung
   - Geometrie bleibt unverändert, `groundHeight` nicht ändern
2. **Glitzer, der wirklich sichtbar ist:**
   - Kristalle in Bildschirm-Raster oder in Welt-Mikrozellen mit LOD statt fester UV-Rasterung
   - Funkeln abhängig von Blickwinkel und Mondrichtung (Half-Vector), sparsam, nur im Vordergrund bis ca. 15 m
3. **Gebrauchsspuren:**
   - Statische, ausgetretene Wege (dunklere, verdichtete Bahnen mit eigener Normale) zwischen Platz und Türen, Schlittenkufen-Spuren zum Stall, Schneehaufen an Wegrändern
   - Als Vertex-Farbe bzw. Maske im selben Material, **ohne zusätzliche Draw Calls**
4. **Detaildichte, wenn Zeit bleibt:** Holzstapel, Zäune und Fässer als **ein** zusammengeführtes Mesh, Lichtkegel der Laternen auf dem Schnee (warme Flecken per Decal oder im Boden-Shader), Variation der Haus-Kacheln (032b, Schritt 5)

**Nachweis:**
- Screenshots Augenhöhe, Platz, Haus mit gleicher Kamera → `_work/realismus/dorf-c/`
- Streuungs-Messung (PIL, Vordergrund-Drittel)
- Noten von beiden Modellen
- Tests nacheinander, nur bei Last < 12

**Nicht anfassen:** `models.ts`, `character.ts`, `figure-motion.ts`, `src/npc`, `src/gameplay` (schneekugel-world arbeitet parallel an 038). Keine DOF. Trägt ein Ansatz nach 2 Versuchen nicht, Ansatz wechseln. Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Commits je Schritt
- Streuung vorher und nachher
- Noten beider Modelle mit Pfaden
- Draw Calls je Station
- dist-Größe
- Testausgaben
- R3 und R5 ✅/❌ mit Beleg
- offene Punkte
