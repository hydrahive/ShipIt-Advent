# Auftrag 044 → schneekugel-engine · Shader-Linkfehler auf echter GPU (NVIDIA/ANGLE-Vulkan) beheben

Abnahme: T3 R5

**Lage (Lead #048):**
- Neues Werkzeug `tests/tools/fps-gpu.mjs`: Chromium mit `--use-angle=vulkan` auf der lokalen **NVIDIA GeForce RTX 5060 Ti**, 1920×1080.
- **FPS** (Mittel): Schreibtisch, Dorf und Finale je ca. **166–172**, p95 6,4–6,9 ms. Auf Hoch ca. 150, auf Niedrig ca. 208. T2 (60 FPS auf Mittel) ist auf dieser GPU erfüllt.
- **Aber:** Auf der echten GPU melden **zwei Programme** `THREE.WebGLProgram: Shader Error … VALIDATE_STATUS false, Material Type: MeshDepthMaterial`. Das sind Konsolenfehler und verstößt gegen „keine Konsolenfehler“. Unter SwiftShader tritt das nicht auf, deshalb sind die Testsuiten grün.
- Diagnose-Hook im Werkzeug (Ausgabe `LINKFAIL {…}`):
  - beide Programme sind **Depth-Materialien** mit `#define DOUBLE_SIDED`, `USE_SHADOWMAP`, `SHADOWMAP_TYPE_PCF`, `DEPTH_PACKING 3200` (RGBADepthPacking)
  - eines davon zusätzlich mit `USE_INSTANCING`
  - kein `FIGURE_PROFILE`, also nicht die Figuren-Depth aus `figure-motion.ts`
  - `getShaderParameter` liefert für beide Shader false/leer, `getError` danach 1282
  - Belege in `_work/qa/fps-gpu/fps3.log` und `fps-final.log`
- Kandidaten: doppelseitige Materialien, die Schatten werfen, also Three.js erzeugt ein Depth-Material mit DOUBLE_SIDED:
  - `src/world/spruce.ts:25` foliage `DoubleSide` (instanziert → das USE_INSTANCING-Programm?)
  - Weihnachtsbaum bzw. nicht instanzierte Tannen
  - `desk.ts:229` Lampenschirm
  - `fx/snow.ts:22–23` (InstancedMesh, DoubleSide)
  - eventuell eigene `onBeforeCompile`-Patches, die auch auf das automatisch erzeugte Depth-Material wirken. Prüfen, ob `customProgramCacheKey` oder `onBeforeCompile` eines Materials über `material.clone()` in fremde Depth-Programme gerät.
- Möglicher Mechanismus: RGBADepthPacking mit DOUBLE_SIDED auf ANGLE/Vulkan-NVIDIA, oder ein Patch, der `vMapUv`/`map` in den Depth-Fragment-Shader zieht, der dort nicht existiert.

**goal:** Auf Branch `r1/engine/gpu-shader` (von main):
- `node tests/tools/fps-gpu.mjs` zeigt **keine** `LINKFAIL`-Ausgabe und **keine** Konsolenfehler mehr
- Schatten der betroffenen Objekte sind auf der GPU weiterhin vorhanden. Beleg: Screenshot Dorf auf der GPU, vorher und nachher.
- FPS auf Mittel bleiben ≥ 150
- Alle Testsuiten bleiben grün (e2e, npc, gameplay-m2, fx, audio-ingame, sleigh), keine optische Änderung unter SwiftShader

**task:**
1. Skill `bereich-schneekugel` laden. Trailer `Agent: schneekugel-engine / Gameplay`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/02-gameplay.md`.
2. Das verantwortliche Objekt eingrenzen: im Werkzeug per `?ff=` Features abschalten oder über `scene.traverse` probeweise `castShadow=false` setzen (Debug-Hook). Den Hook bei `LINKFAIL` um `renderer.info.programs` und Objektnamen ergänzen. **Höchstens 6 Eingrenzungsläufe.** Bis zur Fundstelle beim Werkzeug bleiben, nicht raten.
3. Gezielter Fix, Möglichkeiten:
   - eigenes `customDepthMaterial` mit `side: FrontSide` bzw. `shadowSide` am Material (`material.shadowSide = T.FrontSide` oder `BackSide`)
   - Patch so begrenzen, dass er nur in Programme mit `map` greift
   - Depth-Packing angleichen
4. Nachweis: `fps-gpu.mjs` vor und nach dem Fix (Logs nach `_work/qa/fps-gpu/`), GPU-Screenshot Dorf vorher und nachher (Schattenvergleich), alle 6 Suiten nacheinander bei Last < 12.

**Nicht anfassen:** Optik bzw. Realismus-Parameter außer dem Nötigsten für den Fix. Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Ursache mit Datei:Zeile
- Commit(s)
- `fps-gpu`-Ausgabe vorher und nachher
- Screenshots
- Testausgaben
- T3 ✅/❌
