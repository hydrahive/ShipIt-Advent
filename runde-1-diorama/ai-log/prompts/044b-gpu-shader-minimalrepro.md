# Auftrag 044b → schneekugel-engine · GPU-Linkfehler: Minimal-Repro und Workaround

Abnahme: T3

**Lage (Lead #049):**
- 044 hat sauber zugeordnet: Kronen-Material `foliage` (`spruce.ts:25`, `DoubleSide`) im Depth-Pass von `village-tree` (27 360 Vertices, ohne Index, 1,15 MB) und `forest-instances` (15 000 Vertices × 35 Instanzen).
- Ohne Wirkung waren bisher: FrontSide, RGBA-Packing, Post-FX aus, Warmup, GPU-Sync.
- Lead-Gegenproben:
  - Chrome-Flags (ParallelShaderCompile aus, Shader-Cache aus, VulkanFromANGLE): Fehler bleibt
  - NPCs aus: Fehler bleibt
  - Es sind immer genau die Link-Aufrufe Nr. 45 und 46 von 89
  - SwiftShader: kein Fehler
- Beide Shader melden `COMPILE_STATUS false` mit **leerem** Info-Log. Das spricht für einen Fehler in ANGLE/Vulkan bzw. im NVIDIA-Treiber, nicht für fehlerhaftes GLSL.
- Wichtig für die Bewertung: Echte Nutzer laufen mit Chrome auf Windows mit ANGLE/**D3D11**, auf macOS mit **Metal**. Headless Linux mit ANGLE/**Vulkan** ist ein Sonderfall. Gerade deshalb muss das belegt werden, nicht vermutet.

**goal:** Auf Branch `r1/engine/gpu-shader` (vorhanden, `ce6239d`) eine von zwei belegten Aussagen:
- **(A)** `fps-gpu.mjs` ohne LINKFAIL, durch einen Workaround mit gleichwertigen Baumschatten, **oder**
- **(B)** belegter Umgebungsfehler: Ein Minimal-Repro mit reinem Three.js (eine Szene, ein `DoubleSide`-Mesh mit `castShadow`, PCF) zeigt denselben Fehler auf ANGLE/Vulkan-NVIDIA und **nicht** auf SwiftShader. Dann ist ein Workaround trotzdem anzustreben, wenn er billig ist.

**Schritte:**
1. **Quelltext sichern:** Im `LINKFAIL`-Hook den vollständigen Vertex- und Fragment-Quelltext des fehlschlagenden Programms in Dateien schreiben (`_work/qa/fps-gpu/044b/fail-{v,f}.glsl`, per `page.exposeFunction`).
2. **Minimal-Repro** `tests/tools/gpu-repro.mjs`: leere Seite, die `three` aus `node_modules` über den Vite-Dev-Server lädt. Ein `PlaneGeometry`/`BufferGeometry` mit `DoubleSide` + `castShadow` + DirectionalLight PCF, rendern, Konsolenfehler zählen. Varianten:
   a) DoubleSide
   b) FrontSide
   c) DoubleSide mit `shadowSide = FrontSide`
   d) dieselbe Geometrie wie die Krone (Export der Positions-Arrays als JSON)
   e) Instancing an/aus

   Auf `--use-angle=vulkan` und auf SwiftShader laufen lassen, Ergebnis als Tabelle.
3. **Workaround je nach Repro**, Beispiele:
   - `foliage.shadowSide = T.FrontSide` bzw. `BackSide` explizit setzen
   - eigenes `customDepthMaterial` (`new MeshDepthMaterial({ side: FrontSide })`) für Krone und Wald
   - Krone-Geometrie für den Schatten als eigene FrontSide-Kopie mit beidseitig duplizierten Dreiecken (`castShadow` nur dort, sichtbare Krone `castShadow=false`), ohne neue Draw Calls im Farb-Pass
   - Index-Buffer erzeugen (`mergeVertices`)

   Jede Variante mit `fps-gpu.mjs` prüfen, **höchstens 6 Läufe**.
4. Nachweis:
   - GPU-Screenshot Dorf vorher und nachher, Baumschatten sichtbar
   - `fps-gpu.mjs`-Log
   - alle 6 Suiten nacheinander bei Last < 12

**Regeln:** Optik unverändert außer dem Nötigsten. Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Repro-Tabelle (Variante × Backend)
- Ursache bzw. Einordnung
- Commit(s)
- `fps-gpu` vorher und nachher
- Screenshots
- Testausgaben
- T3 ✅/❌
