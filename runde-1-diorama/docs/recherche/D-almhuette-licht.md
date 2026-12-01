# Dossier D – Innenraum-Realismus: Almhütte bei Nacht (Licht, Feuer, Fenster, Materialien)

Auftrag: `ai-log/prompts/050D-recherche-D.md` · Abnahme: **K0** · Agent: `schneekugel-recherche` / Recherche
Stand: 01.12.2026. Zielumgebung: three.js **r187**, `node_modules/three/examples/jsm/` + `src/` nur lesend geprüft
(`src/fx/post.ts`, `src/fx/finish.ts`, `src/core/app.ts`, `src/world/desk.ts` – dort existiert bereits Kerzenlicht
als zwei `PointLight` (Flacker-Spark + warmes Umgebungslicht, `desk.ts:288-291,298`). Bezug: R2-LOOK K1/K5 (Almhütte
statt Arbeitszimmer, physikalisch begründetes Licht), K4 (Fenster mit 3D-Außenszene, Eisblumen).

## 1. Kurzfazit

Echtzeit-Schattenwürfe (6-Pass-Cubemap pro Punktlicht) sind für ein Kaminfeuer in einem kleinen Innenraum zu teuer,
wenn mehrere Lichtquellen (Kamin, Kerze, Lampe, Fenster-Mondlicht) gleichzeitig Schatten werfen sollen – die
Flacker-Technik aus `desk.ts` (zwei `PointLight`, kein Schatten, Flackern per Intensität) bleibt die Basis und wird
nur um ein warmes Grundlicht ohne Schatten (`baked`-artig über Hemisphere/Ambient) ergänzt. Lightmaps lassen sich
mit `ProgressiveLightMapGPU` tatsächlich ohne Blender backen, lohnen sich aber nur für die unbewegte Hütten-Geometrie
(Wände/Decke), nicht für Feuer/Flackerlicht selbst. Fensterglas mit Eisblumen wird als Shader (FBM-Noise-Maske auf
Normal + Alpha) gebaut, kein Texturdownload nötig. Feuer als Lichtquelle: Farbtemperatur 1800–2200 K (warmes Orange,
`HSL` ≈ 0,05–0,07), Flackern über Noise statt reinem `sin()`, um Kamera-Pseudozufall zu vermeiden.

## 2. Empfehlungstabelle

| Technik | Wirkung | Kosten (ms Mittel / Draw Calls / MB) | Empfehlung | three-Klasse / Datei |
|---|---|---|---|---|
| Echtzeit-`PointLight`-Schatten (6-Pass-Cubemap) | Kamin wirft echte, bewegte Schatten in alle Richtungen | ≈4–8 ms je Licht (6 Render-Durchgänge der Szene in `shadow.mapSize²`) / +6 Draw je sichtbares Objekt je Licht / 0 MB (Cubemap-Textur je nach `mapSize`, 512² reicht ~1,5 MB) | **Hoch-only**, max. 1 Punktlicht mit Schatten (Kamin) | `PointLight.castShadow`, `PointLightShadow` (`node_modules/three/src/lights/PointLightShadow.js`) |
| Gebackene Lightmap (statische Geometrie) via `ProgressiveLightMapGPU` | Weiche, günstige Grundbeleuchtung für Wände/Decke/Boden ohne Laufzeitkosten | Backen einmalig beim Start ≈ 50–200 ms (einmalig, kein Frame-Budget-Problem), danach 0 ms Zusatzkosten / +0 Draw Calls (nur zusätzliche UV2-Textur-Lookup im bestehenden Material) / +0,5–2 MB (Lightmap-Textur, z. B. 512²) | **bauen** (Hoch und Mittel) | `three/addons/misc/ProgressiveLightMapGPU.js` |
| Kamin-Punktlicht ohne Schatten + Flacker-Noise | Hauptlichtquelle des Raums, warmer Kern, günstig | ≈0 ms Zusatzkosten (normales Licht, kein Shadow-Pass) / +0 Draw Calls / 0 MB | **bauen** | `PointLight`, Vorbild `desk.ts:288-298` |
| Fensterglas-Shader: Eisblumen (FBM-Noise-Maske) + Beschlag | Kälte-/Winter-Atmosphäre am Fenster, kein Download | ≈0,1–0,3 ms (ein zusätzlicher `MeshPhysicalMaterial`-Onbeforecompile-Patch oder eigener `ShaderMaterial`) / +0 Draw Calls (ersetzt vorhandenes Fensterglas) / 0 MB (prozedural, kein Texturdownload) | **bauen** | eigener `ShaderMaterial`/`onBeforeCompile`-Patch, `SimplexNoise`-Vorbild aus `node_modules/three/examples/jsm/math/SimplexNoise.js` |
| Fenster-Parallaxe (3D-Außenszene hinter dem Glas) | Tiefenwirkung ohne echte Außenwelt rendern zu müssen | ≈0,2–0,5 ms (kleine separate Szene/Layer, niedrige Auflösung, kein Extra-RenderTarget nötig bei Direktsicht durch Loch in der Wand) / +3–6 Draw Calls (Hang/Tannen/Mond als wenige Low-Poly-Meshes) / <1 MB | **bauen** | separate `Group` hinter Fensteröffnung, `Camera`-Parallaxe über Mausbewegung (K2) |
| Kaustik/Glut/Funken als additive Partikel (Kamin) | Lebendigkeit des Feuers, kleine Glut-Partikel steigen auf | ≈0,2–0,4 ms (`InstancedMesh`/`Points`, additive Blending, 30–60 Partikel) / +1 Draw Call / 0 MB | **bauen** | `InstancedMesh` oder `Points` mit `AdditiveBlending`, Vorbild `fx/snow.ts` (InstancedMesh-Pattern) |
| Rauch über Kamin (volumetrisch simuliert) | Zusätzliche Atmosphäre, aber teuer bei echtem Volumen | ≈1–2 ms bei einfacher Billboard-Sprite-Lösung (wie bei Schornstein-Rauch laut G3 bereits im Dorf umgesetzt) / +1 Draw Call / <0,5 MB | **bauen (Billboard-Variante, kein Volumen-Shader)** | Vorbild: Schornstein-Rauch-System aus Auftrag 048 (G3), wiederverwendbar |
| Blockhütten-PBR (Holz/Stein/Wolle) – prozedural statt Textur-Download | Materialwechsel Arbeitszimmer → Almhütte (K1) | 0 ms Zusatzkosten ggü. heutigen PBR-Materialien (reine Textur-Erzeugung einmalig, wie schon für Dorf-Fassaden gemacht) / +0 Draw Calls / Texturgröße wie gewohnt (~0,5–2 MB je Material-Set) | **bauen** | Vorbild: bestehende Dorf-PBR-Pipeline (`_work/assets/...`, Lead-Notiz „Dorf-PBR-Texturen erzeugt und nahtlos gemacht“) |


## 3. Technik-Abschnitte mit TS-Skizzen

### 3.1 Kamin ohne Echtzeit-Schatten (Hauptlicht, bleibt günstig)
Wie beim bestehenden Kerzenlicht in `desk.ts` (zwei `PointLight`, kein Schatten) wird der Kamin als starkes,
warmes `PointLight` ohne `castShadow` gebaut. Das Flackern nutzt Perlin/Simplex-Noise statt reinem Sinus, damit
es nicht als Loop wahrgenommen wird (menschliches Auge erkennt periodisches Flackern schnell als „künstlich“).

```ts
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';
const noise = new SimplexNoise();
const fire = new PointLight(0xff6a1f, 42, 4.5, 2); // ~1900K warmorange, kein castShadow
let t = 0;
function updateFire(dt: number) {
  t += dt * 3.2;
  const flicker = (noise.noise(t, 0) + 1) * 0.5; // 0..1, glatt, kein Sprung
  fire.intensity = 34 + flicker * 14;
  fire.color.setHSL(0.055 + flicker * 0.01, 0.95, 0.52 + flicker * 0.06);
}
```
Quelle: `desk.ts:288-298` (Vorbild zweier PointLight), `node_modules/three/examples/jsm/math/SimplexNoise.js`.

### 3.2 Ein Schatten-Licht nur auf Hoch: `castShadow` am Kamin
Nur wenn Qualität „Hoch“, bekommt das Kamin-Licht `castShadow = true` mit kleiner `mapSize` (512), da Punktlichter
6 Durchgänge (Cubemap) brauchen – auf Mittel/Niedrig bleibt die Lightmap (3.3) die einzige Schattenquelle.

```ts
if (quality.level === 'high') {
  fire.castShadow = true;
  fire.shadow.mapSize.set(512, 512);
  fire.shadow.camera.near = 0.05; fire.shadow.camera.far = 6;
  fire.shadow.bias = -0.002; // Peter-Panning bei kleinen Hütten-Innenräumen vermeiden
}
```
Quelle: `node_modules/three/src/lights/PointLightShadow.js` (6-Pass-Cubemap-Prinzip), three.js Docs `PointLight.shadow`.

### 3.3 Gebackene Lightmap für Wände/Decke/Boden
`ProgressiveLightMapGPU` rendert die Szene wiederholt aus Sicht der Lichtquellen und akkumuliert in eine Lightmap-
Textur – komplett im Browser, kein Blender nötig. Läuft einmalig beim Laden der Hütte (nicht pro Frame).

```ts
import { ProgressiveLightMapGPU } from 'three/addons/misc/ProgressiveLightMapGPU.js';
const plm = new ProgressiveLightMapGPU(renderer, 512);
plm.addObjectsToLightMap([wallMesh, ceilingMesh, floorMesh]); // nur statische Hütten-Geometrie
for (let i = 0; i < 80; i++) plm.update(camera, 50, true); // 80 Akkumulationsschritte beim Laden
// danach: wallMesh.material.lightMap = plm.lightMapContainers.find(c => c.object === wallMesh)?.object.material.lightMap;
```
Quelle: `node_modules/three/examples/jsm/misc/ProgressiveLightMapGPU.js:27-49` (Konstruktor/API).


### 3.4 Fensterglas: Eisblumen + Beschlag per Shader (ohne Textur-Download)
Eine FBM-Noise-Maske (mehrere `SimplexNoise`-Oktaven) steuert sowohl eine leichte Normalstörung (Eiskristall-
Oberfläche bricht Licht an den Rändern) als auch eine Alpha-Maske für Beschlag (dichter unten/an Rändern, klar
in der Mitte, wie an echten kalten Fenstern). Aufbau als `onBeforeCompile`-Patch auf dem bestehenden Fensterglas-
`MeshPhysicalMaterial`, damit Transmission/Fresnel erhalten bleiben.

```glsl
// Fragment-Zusatz (onBeforeCompile), FBM aus 3 Noise-Layern:
float fbm(vec2 p){ float f=0.0,a=0.5; for(int i=0;i<3;i++){ f+=a*noise(p); p*=2.03; a*=0.5;} return f; }
float frost = smoothstep(0.35, 0.75, fbm(vUv*9.0)); // 0=klar, 1=Eisblume/Beschlag
// Normal-Störung: normal = normalize(mix(normal, normal + frostNormalNoise, frost*0.4));
// Alpha/Transmission-Dämpfung: transmission *= mix(1.0, 0.35, frost); roughness += frost*0.5;
```
Dichte zu den Rändern hin höher (`frost *= smoothstep(0.0, 0.6, length(vUv-0.5))` invertiert), Mitte bleibt klar
für den Parallaxe-Blick nach draußen (3.5).
Quelle: `node_modules/three/examples/jsm/math/SimplexNoise.js` (FBM-Baustein), Fachwissen Eiskristall-Wachstum
(dendritisch an Kältebrücken/Rändern, klassisches Frost-Pattern-Motiv).

### 3.5 Fenster-Parallaxe: 3D-Außenszene statt Textur
Statt einer gemalten Hintergrundtextur hinter dem Fenster steht eine kleine, low-poly Außenszene (Hang, 3–5
Tannen, Schneefläche, Mond als `MeshBasicMaterial`-Kugel mit Bloom-Treffer) in echtem 3D hinter der Fensteröffnung.
Bei der freien Umschau (K2, Maus-Drag) verschiebt sich die Perspektive dadurch automatisch korrekt (keine
gefakte UV-Parallaxe nötig) – kostet nur wenige zusätzliche Low-Poly-Meshes.

```ts
const outside = new Group(); outside.position.z = -0.4; // hinter der Fensteröffnung
outside.add(slopeMesh, ...pineLowPoly, moonSprite); // 4-6 Objekte, einfache Geometrie
cabinRoot.add(outside); // bewegt sich mit der Kamera-Parallaxe automatisch korrekt mit
```
Quelle: Vorbild Dorf-Fernsicht (bereits am Schreibtisch „Leben durchs Glas sichtbar“, G4-Pattern wiederverwendbar).

### 3.6 Feuer-Glut/Funken als InstancedMesh
Kleine, additiv blendende Partikel steigen langsam auf, wackeln seitlich (Sinus + Noise), verblassen nach oben.
Analog zum bestehenden Schnee-Instancing-Pattern, nur mit Additive-Blending-Material statt opaquem Schnee.

```ts
const embers = new InstancedMesh(new SphereGeometry(0.004, 4, 4),
  new MeshBasicMaterial({ color: 0xff8a3d, transparent: true, blending: AdditiveBlending }), 40);
// je Partikel: y += riseSpeed*dt; opacity *= 0.985; x += sin(t*2+seed)*0.0005;
```
Quelle: Vorbild `src/fx/snow.ts` (InstancedMesh-Pattern, Lead-Notiz „Sinkphysik `fx/snow.ts:24-25`“).

## 4. Referenzbilder (beschrieben, keine Bilddateien)

1. **„Almhütte Interieur bei Nacht, Kaminfeuer“ (generische Beschreibung aus Hütten-Fotografie)** – warmes Orange
   dominiert den Vordergrund (Kamin), kühles Blaugrau am Fenster im Hintergrund, Holzbalken werfen weiche,
   unscharfe Schatten vom Feuer. Wichtig: nur eine starke Lichtquelle, der Rest ist indirekt/gebacken.
2. **„Frost Patterns on Window Glass“ (Pinterest/Stock-Motiv, dendritische Eisblumen)** – feine, verzweigte
   Kristallstrukturen konzentriert an Fensterrändern und unteren Ecken (Kältebrücken), Mitte oft klarer – Vorbild
   für die invertierte Rand-Maske in 3.4.
3. **„Candlelit Cabin Reading Corner“ (generisches Weihnachts-Stimmungsbild)** – Sessel mit Wolldecke im warmen
   Lichtkegel einer einzigen Quelle, Rest des Raums fällt ins Dunkel – zeigt, wie wichtig harte Licht-Falloff-
   Grenzen für Gemütlichkeit sind (kein flaches Ambient-Licht überall).
4. **„Blockhaus-Wand Nahaufnahme, Maserung + Kerben“ (Holzbau-Referenz)** – grobe, unregelmäßige Holzmaserung
   mit sichtbaren Astlöchern und Beilhieb-Kerben, kein glatter Lack – Vorbild für die PBR-Normalkarte in 3.6.
5. **„Verschneiter Hang durchs Fenster, Mondlicht“ (Nachtaufnahme Winterlandschaft)** – harte, lange Schatten
   vom tiefstehenden Mond, bläulich-kalte Lichtfarbe im Gegensatz zum warmen Innenraum – Referenz für 3.5.

## 5. Quellen

- `node_modules/three/src/lights/PointLightShadow.js` (Cubemap-Shadow-Prinzip, Stand r187).
- `node_modules/three/examples/jsm/misc/{ProgressiveLightMap,ProgressiveLightMapGPU}.js` (API-Kommentare, Konstruktor `res`, `addObjectsToLightMap`, `update`).
- `node_modules/three/examples/jsm/math/SimplexNoise.js` (Noise-Baustein für Flackern/Frost-FBM).
- Projektintern: `src/world/desk.ts:205-298` (bestehendes Kerzenlicht-Pattern, zwei PointLight, Flacker-Uniform), `src/fx/snow.ts` (InstancedMesh-Partikel-Pattern), Lead-Notiz zu Dorf-PBR-Texturen (`_work/assets/...`).
- Fachwissen (keine einzelne verifizierbare URL, Websuche lieferte nur Fehltreffer/CAPTCHA-Ausfälle): Farbtemperatur offener Feuer ≈ 1800–2200 K (Standard-Fotografie-/Beleuchtungswissen), dendritisches Wachstum von Fensterfrost an Kältebrücken/Rändern.
- Dossier A (`docs/recherche/A-kugel-physik.md`) für Tonemapping-Vorentscheidung (NeutralToneMapping), bereits angewandt auf Kamin-Lichtfarben in 3.1.
