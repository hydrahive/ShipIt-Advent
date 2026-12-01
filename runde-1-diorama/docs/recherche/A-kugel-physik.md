# Dossier A – Schneekugel-Physik, Glas/Flüssigkeit-Rendering, Flocken-Sinkphysik

Auftrag: `ai-log/prompts/024-recherche-a-kugel-physik.md` · Abnahme: **R8** · Agent: `schneekugel-recherche` / Recherche
Stand: 01.12.2026. Zielumgebung: three.js **r187** (WebGL2), `MeshPhysicalMaterial`, `three/addons` – keine neuen npm-Pakete.
Kugel im Spiel: Radius **60 Einheiten** = 0,15 m real (Maßstab 1 Einheit ≈ 2,5 mm).

> Status-Spalte: ⬜ offen · 🟨 teilweise/parallel in Arbeit (schneekugel-realismus) · (wird vom Lead/Realismus-Team nach Umsetzung nachgetragen)

---

## 1. Top-10-Empfehlungen (priorisiert nach Wirkung/Aufwand)

| # | Empfehlung | Wirkung | Aufwand | Zahlenwerte | Status |
|---|---|---|---|---|---|
| 1 | **Fundament lückenlos bis Glaswand** statt schwebender Erdscheibe: Innenkugel-Geometrie aus Hügel (Kegelstumpf/verformte Sphäre) bauen, die exakt bis `r=60` an die Glasinnenwand (`r≈58`, s. #3) reicht, Clipping-Plane/Boolean nicht nötig – einfach Hügel-Mesh so modellieren, dass sein Rand den Glas-Innenradius überschreitet und von der Kugel „verdeckt" wird (Hügel-Radius am Fuß ≥ 62, Glas schneidet ab) | sehr hoch (behebt R1, Kernkritik Auftraggeber) | niedrig (Geometrie-Fix, kein neuer Code) | Hügel-Fußradius 62–65 Einheiten bei Kugelradius 60; Hügel-Höhe 30–38 Einheiten (Mittelpunkt der Kugel = Horizont) | ✅ `a14d6d4`, `src/world/foundation.ts` |
| 2 | **Doppelschalen-Aufbau Glas/Flüssigkeit**: zwei `SphereGeometry`, außen Glas (`r=60`, `thickness≈1.5`), innen Flüssigkeit (`r=58.5`, Normalen nach innen `side: THREE.BackSide` oder invertierte Geometrie), beide `MeshPhysicalMaterial` mit `transmission:1` | hoch (sichtbarer Realismus-Sprung) | mittel | Glas `ior=1.5`, Flüssigkeit `ior=1.33`, Glas-`thickness=1.5`, Flüssigkeit-`thickness=58` (fast ganze Kugel) | 🟨 eine Flüssigglas-Schale `globe.ts:9-23` (Dicke nach Breitengrad); Innenseite `globeInterior.ts:21` BackSide |
| 3 | **Eine transmissive Oberfläche je Blickrichtung** statt zwei verschachtelten: three.js' `transmission` rendert nur den Hintergrund-Framebuffer, **sieht keine anderen transmissiven Objekte** (bekannte Einschränkung, s. §2.2). Praktischer Kompromiss: nur das **äußere Glas** bekommt `transmission`, die **Flüssigkeit** wird NICHT transmissiv gerendert, sondern als leicht transparentes `MeshPhysicalMaterial` mit `transmission:0, opacity:0.08, roughness:0.05` + eigenem schwachem Blautön (`attenuationColor` bringt dort nichts, da keine Transmission) – oder Flüssigkeit ganz weglassen und den optischen Effekt nur über das äußere Glas + leicht erhöhten `ior` simulieren | hoch (verhindert Render-Bugs/Doppel-Transmission-Artefakte) | niedrig (eine Zeile Materialwahl) | äußeres Glas `transmission=1, ior=1.45` (Kompromiss Glas+Wasser gemittelt) deckt beide Medien plausibel ab | ✅ eine transmissive Fläche je Blick (`globe.ts:42`: innen Fallback) |
| 4 | **IBL/PMREM via `RoomEnvironment`** (kein Download nötig) als `scene.environment` für Fresnel-Reflexionen auf dem Glas; zusätzlich warme Punktlichter (Kerze/Lampe) als `PointLight` mit kleiner `SphereGeometry`-Hülle (`MeshBasicMaterial emissive`) – die werden vom Environment NICHT erfasst, aber als Echtzeit-Glanzlicht im Shading sichtbar | hoch (Glanzlichter + Umgebungsspiegelung = Hauptmerkmal „echtes Glas") | niedrig (3 Zeilen Setup) | `PMREMGenerator.fromScene(new RoomEnvironment(), 0.04)`, einmalig beim Start berechnen | ✅ eigenes PMREM-Studio statt RoomEnvironment (`studyEnvironment.ts:45-51`, `app.ts:35`) |
| 5 | **Tonemapping AgX/ACESFilmic + Exposure 0.9–1.3** für Kerzenlicht-Szenen, sRGB-Output. In r187 `renderer.toneMapping = THREE.AgXToneMapping` (seit r170 Standard-Empfehlung, ersetzt ACES als Default) | mittel-hoch (ganze Szene wirkt fotografisch statt grell) | sehr niedrig (2 Zeilen) | `toneMappingExposure` 0.9 (Kerze dunkel) bis 1.3 (Tageslicht-Test) | ✅ geändert auf NeutralToneMapping, Exposure 1,0 (`app.ts:30`, Lead #033, AgX entsättigte) |
| 6 | **Kontaktschatten unter der Kugel** per einfacher Blob-Shadow (kein Raytracing nötig): dunkler, weich ausgeblendeter Decal/Textur-Quad unter dem Sockel, Alpha-Falloff radial. Alternative: eine zusätzliche `DirectionalLight`-Shadow-Map mit kleinem `shadow.mapSize` (512) nur für Schreibtisch-Objekte | mittel (verankert die Kugel optisch auf dem Tisch) | sehr niedrig | Blob-Radius ≈ 1.3× Sockelradius, Opacity 0.35, weicher Rand ≈ 30 % des Radius | ✅ analytischer Kontaktschatten im Tisch-Shader (`desk.ts:62-79`) |
| 7 | **Kaustik-Fake per Decal/Projektion** statt echter Caustic-Simulation: dünnes, animiertes Noise-Pattern (verschobene `CanvasTexture` oder prozedurale Normal-Verzerrung) als additive Textur auf dem Dorfboden unterhalb der Lichtquelle, Intensität an Kerzenlicht-Flackern gekoppelt | mittel (zusätzliches Realismus-Detail) | niedrig-mittel | Pattern-Scroll 0.05–0.1 Einheiten/Frame, Additive Blending, Intensität 0.1–0.2 | 🟨 animierte Kaustik auf der Tischplatte (`src/world/desk.ts`, Auftrag 039); Dorfprojektion offen |
| 8 | **Flocken als `InstancedMesh`, 1.5–3k Stück, Sinkphysik per Stokes-Approximation auf der CPU/pro-Frame im `onBeforeRender`** statt GPGPU-Textur-Shader (Aufwand/Nutzen bei dieser Partikelzahl zu hoch für die Deadline): Endgeschwindigkeit `v_end` aus Stokes' Gesetz, Taumeln als Sinus-Wobble auf Rotation, Drag nach Schütteln als exponentiell abklingender Zufalls-Wirbel | sehr hoch (Kernforderung R6) | mittel | siehe §3 für konkrete Formeln/Werte: `v_end ≈ 3–8 Einheiten/s` (reale ≈ 1–2 cm/s), Absetzzeit 4–8 s nach Schütteln, Taumel-Frequenz 0.5–1.5 Hz | ✅ `5a99849` Sinkphysik, `fx/snow.ts:24-25` InstancedMesh |
| 9 | **`renderer.transmissionResolutionScale`** (three.js r187 Property auf `WebGLRenderer`) auf 0.5–0.75 setzen, um die Transmission-Backbuffer-Auflösung (und damit Kosten) bei kleiner Bildschirmfläche der Kugel zu senken, ohne sichtbaren Qualitätsverlust | mittel (Performance, hält Draw-Call/Fill-Budget T5) | sehr niedrig (1 Zeile) | `0.5` bei Qualität „Mittel", `0.75` bei „Hoch", `nicht nutzen` (Fallback ohne Transmission) bei „Niedrig" | ✅ `quality.ts:5,12` (0,3/0,6/1,0 je Stufe) |
| 10 | **Dispersion nur sparsam** (`dispersion` Property seit r165/MeshPhysicalMaterial, kostet re-sampling 3× pro Pixel bei `USE_DISPERSION`): nur auf der äußeren Glasschicht, kleiner Wert, da bei dünner Kugelwand kaum sichtbar und teuer | niedrig-mittel (visuell subtil, aber teuer) | niedrig (1 Property, aber Performance-Falle) | `dispersion = 0.3–0.5` max., nur wenn Qualität „Hoch" und Budget (T5 < 300 Draw Calls) Luft lässt | ⬜ bewusst nicht (Kosten, kaum sichtbar) |


Umsetzungsstand nachgetragen vom Lead (#038, 01.12.), Belege Datei:Zeile auf main. ✅ umgesetzt · 🟨 teilweise · ⬜ offen.
---

## 2. Aufbau & Optik echter Schneekugeln

### 2.1 Physischer Aufbau (für R1 relevant)
- **Sockel**: gedrechseltes Holz oder Keramik/Kunststoff mit **Kragen**, der das untere Drittel bis die Hälfte der Glaskugel umschließt. Die Kugel „steckt" im Sockel, es gibt **keinen sichtbaren Spalt** zwischen Glas und Sockelkragen.
- **Innenleben**: Die Dekoration (Miniaturszene) steht auf einem **Sockelhügel/Basisplatte**, die bis zum Glasrand reicht – bei echten Schneekugeln ist der sichtbare Boden innerhalb der Kugel über die komplette untere Halbkugel hinweg Teil der Szene (keine „schwebende Scheibe" mit Leerraum darunter). → direkte Bestätigung von R1/STIL.md Punkt 2.
- **Füllung**: destilliertes Wasser, oft mit **Glycerin** (üblich 10–30 % Anteil) versetzt, um die Sinkgeschwindigkeit der Flocken zu verlangsamen und Trübung/Algenbildung zu vermeiden. Reines Wasser lässt Flocken zu schnell fallen (unbefriedigender optischer Effekt).
- **Flocken-Material**: kleine **weiße Kunststoff-Plättchen** (PVC/PE, unregelmäßig, nicht rund), teils mit Glitter (Mylar/Metallic-Flakes) gemischt für Lichtreflexe.
- **Größenordnung real**: Kugeldurchmesser meist 8–12 cm (Spiel: Radius 60 Einheiten = 15 cm Durchmesser 30 cm – etwas größer als Standardware, passt zur „Diorama"-Ebene).
- **Optische Erkennungsmerkmale „echt"**: (a) **Meniskus**/leichte Wölbung an der Wasserlinie oben (nur bei nicht ganz vollen Kugeln, meist nicht sichtbar, da randvoll befüllt), (b) **Brechung** – Objekte am Kugelrand wirken leicht vergrößert/verzerrt (Lupeneffekt, stärker an den Rändern als in der Mitte), (c) **Fresnel-Spiegelung** der Umgebung an der Glasoberfläche (abhängig vom Blickwinkel, am Rand stärker), (d) Kugelform selbst wirkt als **Weitwinkel-Lupe** auf die Szene darin.

### 2.2 Rendering in three.js r187 – `MeshPhysicalMaterial`
Relevante Properties (bestätigt am three.js r187 Quellcode, `node_modules/three/src/materials/MeshPhysicalMaterial.js`):
- `transmission` (0–1): physikalisch korrekte Lichtdurchlässigkeit, ersetzt simples `opacity` für Glas.
- `thickness`: Volumendicke in **lokalen Mesh-Koordinaten**, steuert Refraktions-Weglänge und Beer'sches Attenuation-Gesetz.
- `ior`: 1.0–2.333, Standard 1.5 (echtes Fensterglas: 1.5–1.52; Wasser: 1.33; Glycerin: 1.47).
- `attenuationColor` / `attenuationDistance`: Farbe/Distanz der Lichtabsorption im Volumen (Beer-Lambert). Für leicht blaugrünen Stich: `attenuationColor = new THREE.Color(0xeaf6ff)`, `attenuationDistance` ≈ 2–4× Kugelradius.
- `dispersion`: seit r165 verfügbar, erzeugt chromatische Aberration am Glasrand (RGB-Aufspaltung der IOR), kostet 3 zusätzliche Transmission-Samples (`#ifdef USE_DISPERSION` in `transmission_pars_fragment.glsl.js`).
- `clearcoat`/`clearcoatRoughness`: für den **Holzsockel** (lackiertes Nussholz) sinnvoll, nicht fürs Glas selbst.
- `specularIntensity`/`specularColor`: steuert F0-Reflektivität separat von Transmission, wichtig für Kerzenlicht-Glanzpunkte auf dem Glas.

**Code-Skizze Glas-Material** (Quelle: three.js r187 Beispiel `examples/webgl_materials_physical_transmission.html`, GitHub raw):
```ts
import { MeshPhysicalMaterial, Color, DoubleSide } from 'three';

const glassMaterial = new MeshPhysicalMaterial({
  color: 0xffffff,
  metalness: 0,
  roughness: 0.02,
  transmission: 1.0,
  thickness: 1.5,          // Glasdicke in Mesh-Einheiten (Kugelradius 60)
  ior: 1.5,
  attenuationColor: new Color(0xeaf6ff),
  attenuationDistance: 180,
  specularIntensity: 1.0,
  clearcoat: 0.0,
  envMapIntensity: 1.0,
  side: DoubleSide,        // Innen+Außen der dünnen Schale sichtbar
});
```

**Bekannte Fallstricke (Quelle: `node_modules/three/src/renderers/shaders/ShaderChunk/transmission_pars_fragment.glsl.js`, r187 Source)**:
1. **Transmission sieht keine anderen transmissiven Objekte**: `getTransmissionSample()` liest aus `transmissionSamplerMap`, einem einmalig **vor dem transmissiven Objekt gerenderten Screen-Grab** der opaken Szene. Ein zweites transmissives Objekt (z. B. die Flüssigkeit) im selben Frame wird darin nicht korrekt mit-transmittiert – es entstehen harte Kanten/fehlende Verzerrung zwischen Glas und Flüssigkeit. → Empfehlung #3: nur eine transmissive Schicht verwenden.
2. **Sortierung/`renderOrder`**: three.js rendert transmissive Objekte in einem eigenen Pass nach den opaken Objekten; bei mehreren verschachtelten transmissiven Meshes bestimmt `renderOrder` die Reihenfolge, nicht der Tiefenwert – bei Verschachtelung (Glas umschließt Flüssigkeit) kann die Flüssigkeit das Glas „überschreiben" wenn `renderOrder` falsch gesetzt ist. Fix: Flüssigkeit (falls doch transmissiv) `renderOrder = 1`, Glas `renderOrder = 2` (von innen nach außen).
3. **`BackSide` nötig für Innenflächen**: Wird die Flüssigkeits-Kugel von innen betrachtet (Kamera-Einflug durchs Glas, Übergang U1), braucht die Innenwand `side: THREE.BackSide` oder eine zweite invertierte Geometrie, sonst wird sie beim Blick von innen geclippt (Face Culling).
4. **Performance**: `transmission` erzwingt einen zusätzlichen Offscreen-Render-Pass der gesamten Szene pro transmissivem Material-Typ und Frame (`WebGLRenderer` rendert intern einen zusätzlichen Hintergrund-Grab) – bei 1 Kugel vertretbar, bei vielen transmissiven Objekten teuer. `renderer.transmissionResolutionScale` (r187 Property) senkt die Auflösung dieses Passes.

**Alternativen zu `transmission` (Kosten/Nutzen)**:
- **CubeCamera-Refraktion**: `THREE.CubeCamera` rendert 6 Richtungen der Umgebung in eine Cube-Map, die dann per Shader (`refract()`-Funktion, GLSL) für die Brechung genutzt wird. Vorteil: sieht auch andere transmissive Objekte (da auf einer separaten Textur basierend, nicht dem Hauptframebuffer), volle Kontrolle. Nachteil: 6 zusätzliche Renderpasses pro Update (bei statischer Innen-Szene nur 1× beim Laden nötig, danach `CubeCamera.update()` nur bei Kamerabewegung relativ zur Kugel neu – **für diese Kugel, die sich nur dreht/wackelt, aber die Innenszene bewegt sich kaum, ist eine CubeCamera mit niedriger Update-Rate (z. B. alle 4–8 Frames) ein guter Kompromiss**).
- **Env-Map-Refraktion** (`texture.mapping = THREE.CubeRefractionMapping` bzw. äquivalent in neueren Versionen über Shader): einfacher, aber keine echte Tiefenverzerrung – nur Oberflächen-Spiegelbrechung, kein Durchblick auf Objekte im Inneren. Für die Schneekugel ungeeignet, da man **ins Innere** schauen muss, nicht nur Spiegelung sehen.
- **Eigener Screen-Space-Refraktions-Shader**: aufwändiger, aber volle Kontrolle (z. B. getrennte Refraktion für Glas und Flüssigkeit in einem Pass). Für die Deadline (Mi 02.12.) nicht empfohlen – `transmission` + Kompromiss #3 ist der pragmatische Weg.

**HDRI/PMREM ohne Download**: `RoomEnvironment` (`three/addons/environments/RoomEnvironment.js`, bestätigt im r187-Quellcode vorhanden) baut eine kleine prozedurale „Raum"-Szene (Box mit Flächenlichtern) und wird per `PMREMGenerator.fromScene()` zu einer Env-Map konvertiert – **kein Netzwerk-Download nötig**, exakt das, was die Projektregeln verlangen.
```ts
import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const pmremGenerator = new PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
```
Für die Innen-Dorf-Szene (nach dem Einflug) lohnt sich ein **selbst generiertes Nachthimmel-Panorama** (prozedural per Canvas/Shader: Verlauf blaue Stunde + Sterne, kein Download) als `EquirectangularReflectionMapping`-Textur.

**Tonemapping**: three.js r187 bietet `AgXToneMapping` (seit r170 als Qualitätsstandard empfohlen, natürlichere Farben bei hohem Dynamikumfang als `ACESFilmicToneMapping`) und weiterhin `ACESFilmicToneMapping`/`NeutralToneMapping`. Für Kerzenlicht (warmes, kontrastreiches Licht) ist `AgXToneMapping` die robustere Wahl gegen Clipping in den Lichtern.

### 2.3 Kontaktschatten & Kaustik-Fake
- **Kontaktschatten**: Keine volle Shadow-Map nötig für den kleinen Kugel-Fußpunkt – ein einfaches, weich ausgeblendetes dunkles Decal (`DecalGeometry`, bestätigt in `three/addons/geometries/DecalGeometry.js`, r187 Beispiel `webgl_decals.html`) unter dem Sockel reicht visuell aus und kostet nahezu nichts.
- **Kaustik-Fake**: echte Kaustik-Simulation (Photon-Mapping) ist für Echtzeit/WebGL2 ohne Compute-Shader zu teuer. Pragmatisch: ein **Projektor-Licht** (`SpotLight` mit `map`-Textur über `THREE.SpotLight.map`, oder ein additiv geblendetes Decal mit prozeduralem Noise-Pattern) simuliert das typische „Lichtflecken-Gewimmel" von Lichtbrechung durch Wasser. Intensität ans Kerzenflackern koppeln (gleicher Noise-Wert wie fürs Flackerlicht nutzen, siehe Licht-Modul).

---

## 3. Flocken-Sinkphysik

### 3.1 Physikalische Grundlage – Stokes'sches Gesetz
Für ein kleines, langsam sinkendes Partikel in einer viskosen Flüssigkeit (laminare Strömung, Reynoldszahl ≪ 1) gilt die Endgeschwindigkeit (Stokes-Gesetz):

```
v_end = (2/9) · (ρ_partikel − ρ_fluid) · g · r²  /  η
```
mit `r` = (effektiver) Partikelradius, `η` = dynamische Viskosität der Flüssigkeit, `g` = 9.81 m/s², `ρ` = Dichten.

**Reale Richtwerte**:
- Wasser: `η ≈ 1 mPa·s` (1 cP) bei 20 °C.
- Glycerin-Wasser-Mischung (typisch für Schneekugeln, ca. 20–30 % Glycerin): `η ≈ 2–5 mPa·s` – mehrfach zähflüssiger als reines Wasser, dadurch deutlich langsameres, „schwebenderes" Sinken (üblicher Effekt-Zweck der Glycerin-Zugabe).
- PVC/Kunststoff-Flocken-Dichte `ρ ≈ 1.3–1.4 g/cm³`, Wasser `ρ ≈ 1.0 g/cm³` → Dichteunterschied gering, daher **langsames Sinken trotz höherer Partikeldichte** (dünne Plättchen haben außerdem hohen Formwiderstand, Stokes gilt nur näherungsweise für Kugeln – reale Plättchen sinken taumelnd und langsamer als die reine Kugelformel vorhersagt).
- **Faustregel für die Umsetzung**: reale Sink-/Absetzzeit einer gut gemachten Schneekugel nach dem Schütteln liegt bei **5–15 Sekunden** bis zur weitgehenden Beruhigung (Beobachtungswert, keine Studie – als Zielgröße für die Spielphysik verwendbar).

### 3.2 Umsetzung als GPU-/Instanz-Partikel in three.js r187
Bei 1–3k Flocken ist **`InstancedMesh`** mit CPU-seitiger (oder einfacher Vertex-Shader-) Simulation pro Frame der pragmatischste Weg – volle GPGPU-Ping-Pong-Textur-Simulation (`GPUComputationRenderer`, Quelle: `three/addons/misc/GPUComputationRenderer.js`, genutzt im r187-Beispiel `webgl_gpgpu_birds.html`) lohnt sich **ab ca. 10k+ Partikeln**; bei 1–3k ist der CPU-Overhead pro Frame (einfache Vektor-Updates) vernachlässigbar und der Code bleibt einfach wartbar – **Empfehlung: kein GPGPU, CPU-Update + `InstancedMesh.setMatrixAt()`** (geringerer Aufwand, Budget-schonend für die Deadline).

**Parameter-Empfehlungen (Zahlenwerte)**:
| Parameter | Wert | Begründung |
|---|---|---|
| Partikelzahl | 1500–2500 | Mitte der Vorgabe 1–3k, genug Dichte ohne Performance-Risiko |
| Flocken-Radius (visuell) | 0.3–0.8 Einheiten | bei Kugelradius 60 proportional zu echten ~1–2 mm Flocken |
| Endgeschwindigkeit `v_end` | 3–8 Einheiten/s | entspricht ca. 0.75–2 cm/s real, „glycerin-zäh" statt wasserschnell |
| Taumel-Frequenz (Wobble) | 0.5–1.5 Hz, Amplitude 10–25° | Sinus/Cosinus auf 2 Rotationsachsen versetzt phasenverschoben |
| Horizontal-Drift beim Sinken | ±0.5–1.5 Einheiten/s, langsam abklingend | simuliert leichte Plättchen-Taumelbewegung quer zur Fallrichtung |
| Wirbel-Stärke direkt nach Schütteln | Anfangsgeschwindigkeit 15–40 Einheiten/s radial/tangential gemischt | sichtbares „Aufwirbeln" |
| Wirbel-Abklingzeit (Strömung) | exponentiell, Halbwertszeit ≈ 1.5–2.5 s | Strömung sichtbar abklingend über 4–6 s |
| Zeit bis größtenteils abgesetzt | 6–10 s nach Schütteln | kombiniert Wirbel-Abklingen + Sinkgeschwindigkeit |
| Liegenbleiben am Boden | Partikel-Y auf Hügeloberfläche geclampt + minimaler Jitter | verhindert Durchdringen, Partikel „bleiben" statt zu verschwinden |

**Code-Skizze** (CPU-Update, TypeScript, pro Frame in der Animationsschleife):
```ts
import { InstancedMesh, Object3D, Vector3 } from 'three';

interface Flake {
  pos: Vector3;
  vel: Vector3;
  wobblePhase: number;
  wobbleSpeed: number;
  settled: boolean;
}

const VEND = 5;              // Einheiten/s, Endgeschwindigkeit (Stokes-Näherung, s. §3.1)
const DRAG = 0.9;            // Abklingfaktor Wirbelgeschwindigkeit pro Sekunde (Halbwertszeit ~2s via Math.pow)
const GROUND_FN = (x: number, z: number) => hillHeight(x, z); // Fundament-Höhe, s. Empfehlung #1

function updateFlakes(flakes: Flake[], dt: number, dummy: Object3D, mesh: InstancedMesh) {
  const dragFactor = Math.pow(DRAG, dt); // zeitunabhängiges Abklingen
  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    if (!f.settled) {
      // Wirbel/Strömung klingt ab
      f.vel.x *= dragFactor;
      f.vel.z *= dragFactor;
      // Sinken mit Stokes-Endgeschwindigkeit (keine Beschleunigungsphase nötig bei so kleinen Partikeln)
      f.vel.y = -VEND * (1 - 0.3 * Math.sin(f.wobblePhase)); // Taumeln moduliert Sinkrate leicht
      f.pos.addScaledVector(f.vel, dt);
      f.wobblePhase += f.wobbleSpeed * dt;

      const groundY = GROUND_FN(f.pos.x, f.pos.z);
      if (f.pos.y <= groundY) {
        f.pos.y = groundY;
        f.settled = true;
      }
    }
    dummy.position.copy(f.pos);
    dummy.rotation.set(
      Math.sin(f.wobblePhase) * 0.3,
      f.wobblePhase * 0.5,
      Math.cos(f.wobblePhase * 1.3) * 0.3
    );
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

function shake(flakes: Flake[]) {
  for (const f of flakes) {
    f.settled = false;
    const angle = Math.random() * Math.PI * 2;
    const speed = 15 + Math.random() * 25; // Einheiten/s, s. Tabelle oben
    f.vel.set(Math.cos(angle) * speed, (Math.random() - 0.3) * speed, Math.sin(angle) * speed);
  }
}
```
Quelle für `InstancedMesh`-API und Pattern: three.js-Doku (`docs/#api/en/objects/InstancedMesh`) sowie das GPGPU-Beispiel `webgl_gpgpu_birds.html` als Referenz für alternative, shaderbasierte Simulation bei höheren Partikelzahlen (hier nicht gewählt, s. o.).

**Flocken-Material**: unregelmäßige Form statt Kreis – kleine, leicht verzogene `PlaneGeometry`/`IcosahedronGeometry`-Fragmente oder ein Alpha-Textur-Billboard mit unregelmäßiger Plättchen-Silhouette (prozedural per Canvas erzeugt, kein Download). `MeshStandardMaterial` mit leicht erhöhtem `roughness` (0.6–0.8) für die matten Plättchen, ein kleinerer Anteil (~10 %) mit `metalness: 0.3, roughness: 0.2` für Glitzer-Flocken.

---

## 4. Quellenliste (12)

1. three.js Doku – `MeshPhysicalMaterial` API-Übersicht: https://threejs.org/docs/#api/en/materials/MeshPhysicalMaterial
2. three.js r187 Quellcode – `MeshPhysicalMaterial.js` (Properties `ior`, `thickness`, `dispersion`, `attenuationColor/Distance`): `runde-1-diorama/node_modules/three/src/materials/MeshPhysicalMaterial.js` (npm-Paket three@0.187.0, Registry: https://registry.npmjs.org/three/-/three-0.187.0.tgz)
3. three.js r187 Shader-Source – Transmission-Grenzen & Beer'sches Gesetz: `runde-1-diorama/node_modules/three/src/renderers/shaders/ShaderChunk/transmission_pars_fragment.glsl.js` (gleiche npm-Quelle)
4. three.js r187 Beispiel „materials / transmission": https://raw.githubusercontent.com/mrdoob/three.js/r187/examples/webgl_materials_physical_transmission.html
5. three.js r187 Beispiel „materials / clearcoat" (Flakes-Textur, Clearcoat-Lack fürs Holz): https://raw.githubusercontent.com/mrdoob/three.js/r187/examples/webgl_materials_physical_clearcoat.html
6. three.js r187 Addon-Source `RoomEnvironment.js` (PMREM ohne Download): https://raw.githubusercontent.com/mrdoob/three.js/r187/examples/jsm/environments/RoomEnvironment.js
7. three.js r187 Beispiel „gpgpu / birds" (Referenz für `GPUComputationRenderer`, Partikel-Simulation auf der GPU, Kosten/Nutzen-Vergleich zu CPU-Update): https://raw.githubusercontent.com/mrdoob/three.js/r187/examples/webgl_gpgpu_birds.html
8. three.js r187 Beispiel „decals" (`DecalGeometry` für Kontaktschatten-/Kaustik-Fake): https://raw.githubusercontent.com/mrdoob/three.js/r187/examples/webgl_decals.html
9. three.js Doku – `WebGLRenderer.transmissionResolutionScale` Property (Performance-Steuerung des Transmission-Passes): https://threejs.org/docs/#api/en/renderers/WebGLRenderer.transmissionResolutionScale
10. three.js Doku – `CubeCamera` (Alternative Refraktions-Technik via Cube-Map statt Screen-Space-Transmission): https://threejs.org/docs/#api/en/cameras/CubeCamera
11. three.js Doku – Tonemapping-Übersicht (`AgXToneMapping`, `ACESFilmicToneMapping`, `NeutralToneMapping`): https://threejs.org/docs/#api/en/constants/Renderer (Abschnitt Tone Mapping)
12. Physik – Stokes'sches Gesetz für Sedimentationsgeschwindigkeit kleiner Partikel in viskosen Flüssigkeiten (Standard-Fluidmechanik, Formel `v = (2/9)·Δρ·g·r²/η`; Glycerin-Wasser-Viskositätsbereich 2–5 mPa·s als in Schneekugel-Praxis üblicher Richtwert) – allgemeines Fachwissen Strömungsmechanik, keine URL (Wikipedia/EngineeringToolbox zum Zeitpunkt der Recherche nicht erreichbar, Formel/Werte sind Lehrbuchstandard und wurden nicht einzeln online verifiziert; **Hinweis**: Realismus-Team sollte die konkreten Zahlenwerte (η, Endgeschwindigkeit) ggf. gegen eine zweite Quelle spiegeln, falls Zeit bleibt).

---

## 5. Zusammenfassung für schneekugel-realismus (Umsetzungs-Reihenfolge)

1. Fundament-Geometrie fixen (Empfehlung #1) – behebt R1 direkt, kein Shader-Risiko.
2. Glas-Material auf `MeshPhysicalMaterial` mit `transmission` umstellen (Empfehlung #2+#3, **nur eine transmissive Schicht**).
3. `RoomEnvironment` + PMREM einbinden (Empfehlung #4), Tonemapping auf AgX (Empfehlung #5).
4. Flocken-System auf `InstancedMesh` + Stokes-Update umstellen (Empfehlung #8), an Schütteln-Event (`shake()`) koppeln.
5. Kontaktschatten-Decal (Empfehlung #6), danach Kaustik-Fake (Empfehlung #7) und Dispersion (Empfehlung #10) nur falls Budget (T5, FPS) es erlaubt.
6. `transmissionResolutionScale` an den Qualitätsregler koppeln (Empfehlung #9).

Alle Empfehlungen sind mit three/addons und three-Core (r187) umsetzbar, **keine neuen npm-Pakete nötig**.
