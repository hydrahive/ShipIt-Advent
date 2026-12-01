# Dossier E – Schnee-Shading, verformbarer Schnee, Nebel, Nadelbäume, alpine Architektur (R2-LOOK, Phase 0)

Auftrag: `ai-log/prompts/050E-recherche-E.md` · Abnahme: **K0** · Agent: `schneekugel-recherche-2` / Recherche
Stand: 01.12.2026. Zielumgebung: three.js **r187** (WebGL2), TypeScript, Vite, statischer Build – keine neuen npm-Pakete.
Ziel laut Auftraggeber (N15): „Das Spiel soll aussehen wie ein spielbarer Weihnachtsfilm“ – Priorität Filmlook statt
Modellbau-Optik. Dieses Dossier behandelt Thema E: Schnee-Oberfläche, Schneelast, Nadelbäume, Nebel, Lichtkegel,
alpine Dorfarchitektur als Referenz.

## 1. Kurzfazit

1. Der Schnee-Grundstoff ist schon da: `snowRelief.ts` liefert prozedurale Höhen-/Normalenverzerrung als GLSL-Snippet,
   `dorfPbr.ts` liefert Albedo/Normal/Roughness-Texturen für `schnee`, Dächer, Fassaden. Phase 1 sollte dort **anreichern**,
   nicht neu bauen: Glitzer-Flecken und ein Fake-Subsurface-Term lassen sich als zusätzliche Shader-Zeilen in `overlay()`
   einhängen, ohne neue Draw Calls.
2. Echte Fußspur-Verformung (Render-Target-Heightmap) ist für die verbleibende Zeit zu teuer/riskant – `footprints.ts`
   zeichnet schon Decal-Instanzen auf die Oberfläche, das reicht optisch fast genauso gut und bleibt bei 0 zusätzlichen
   Draw Calls im Vergleich zu einer Heightmap-Lösung (die einen zusätzlichen Render-Pass bräuchte). Empfehlung: **nicht bauen**,
   stattdessen Decal-Tiefe (dunklerer Kern, heller Rand) im bestehenden Footprint-Material verstärken.
3. Volumetrischer Nebel „billig“ ist im Projekt schon umgesetzt (`villageAtmosphere.ts`, Dossier aus F3-Fix) – hier nur die
   Erweiterung um **Bodennebel-Patches** (dichte am Boden, dünn in der Höhe) für den Filmlook, per zusätzlichem
   `smoothstep` auf der Höhe, keine neue Geometrie.
4. Laternen-Lichtkegel als Fake-Volumen (additive Kegel-Geometrie mit radialem Alpha-Falloff) ist die wirkungsvollste
   neue Einzelmaßnahme für den „Filmlook“ – klassischer Trick aus Stimmungsbeleuchtung, günstig (1 Draw Call je Laterne,
   per `InstancedMesh` auf 1 Draw Call für alle Laternen reduzierbar).
5. Alpine Architektur (Dachüberstand, Lüftlmalerei, Holzbalkone) ist primär ein Geometrie-/Textur-Thema für die
   Dorf-Spezialisten, nicht für dieses Dossier – hier nur als Referenzbeschreibung und PBR-Textur-Ergänzung (`dorfPbr.ts`
   neue Surface `fassade-luftlmalerei`, `balkon-holz`) vorbereitet.

## 2. Empfehlungstabelle

| Technik | Wirkung | Kosten (ms Mittel / Draw Calls / MB) | Empfehlung | three-Klasse / Datei |
|---|---|---|---|---|
| Schnee-Glitzer (Funkeln) via Normal-Jitter + spitzer Specular-Term | hoch (Filmlook-Signatur von Schnee) | ~0,1 ms, +0 DC, +0 MB (im Shader) | **bauen** | `onBeforeCompile` in `dorfPbr.ts::overlay()` |
| Fake-Subsurface (Schnee wirkt „von innen leuchtend“ bei Gegenlicht) | mittel-hoch | ~0,1 ms, +0 DC, +0 MB | **bauen** | gleiche Stelle, Fresnel-Term gegen Lichtrichtung |
| Verformbarer Schnee per Render-Target-Heightmap | mittel (Fußspuren plastisch) | ~0,8–1,5 ms (Extra-Pass 512², periodisch), +1 DC, +1 MB (RT) | **nicht** (Zeit/Risiko), Decal-Variante reicht | `WebGLRenderTarget` + `snowTracks.ts` (bestehend) |
| Fußspur-Decal vertiefen (dunklerer Kern/Rand-Highlight) | mittel | ~0 ms (Materialwert) | **bauen** (günstiger Ersatz für Heightmap) | `gameplay/footprints.ts` |
| Schneelast auf Dächern/Ästen (statisches Zusatz-Mesh mit Schnee-Material, Kante gezackt) | mittel-hoch (alpiner Look) | ~0,05 ms/Haus, +1 DC je Dach-Typ (instanziert) | **bauen** | `InstancedMesh`, `dorfPbr.ts::surface('schindeldach-schnee')` (vorhanden) |
| Nadelbäume als Billboard-Impostor (Fernbäume) | hoch (Draw-Call-Budget) | spart ~0,3 ms + 60–90 DC ggü. Vollgeometrie bei 40+ Bäumen | **bauen** für Waldrand/Hintergrund, Hero-Bäume bleiben echte Geometrie | `THREE.LOD` + `Sprite`/Plane-Billboard, Ergänzung zu `spruce.ts` |
| Bodennebel-Patches (Höhen-Falloff zusätzlich zur Blautiefe) | hoch (Filmlook, kaschiert Pop-in am Waldrand) | ~0,1 ms (1 zusätzlicher `smoothstep`) | **bauen** | `villageAtmosphere.ts` (Erweiterung bestehender Shader) |
| Laternen-Lichtkegel (Fake-Volumen, additiv) | sehr hoch (Stimmung, „Filmstandbild“) | ~0,15 ms gesamt, +1 DC (instanziert für alle Laternen), +0 MB (prozedurale Geometrie) | **bauen** | `InstancedMesh` mit `ConeGeometry` + `AdditiveBlending`, neue Datei `src/world/lanternGlow.ts` |
| Alpine Fassaden-Textur (Lüftlmalerei, Holzbalkon) | mittel (Szenen-Identität) | +2 Texturen × ~0,3 MB (webp, bereits übliche Dossier-A-Größenordnung) | **bauen**, aber Umsetzung bei Dorf-Spezialist | `dorfPbr.ts` neue `Surface`-Werte |
| Dispersion/Glitzer per echtem Partikelsystem (Points mit additivem Funkeln) statt Shader-Trick | niedrig (Overkill für Mittel-Qualität) | ~0,3–0,5 ms, +1 DC, +0,1 MB | **Hoch-only** | `THREE.Points`, nur Qualität „Hoch“ |

## 3. Techniken im Detail mit TS-Skizze

### 3.1 Schnee-Glitzer (Normal-Jitter + spitzer Specular)
Reale Schneekristalle sind winzige Facetten, die punktuell stark reflektieren. Fake: hochfrequentes Rauschen stört die
Normale minimal, ein scharfer `pow()`-Term auf dem Specular erzeugt funkelnde Punkte, die mit der Kamera „wandern“.
```ts
// in dorfPbr.ts, zusätzlicher onBeforeCompile-Block für Surface 'schnee'
shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', `
  #include <normal_fragment_maps>
  float sparkle = pow(max(0., dot(normal, normalize(vViewPosition))), 60.) *
    step(.985, fract(sin(dot(vUv * 800., vec2(12.9898,78.233))) * 43758.5453));
  totalEmissiveRadiance += sparkle * 1.4 * vec3(1.0, 0.98, 0.92);
`);
```
Kosten: ein `pow`, ein `sin`/`fract`-Hash – im Mittel < 0,1 ms Mehraufwand, keine neuen Draw Calls.

### 3.2 Fake-Subsurface für Schnee (Gegenlicht-Leuchten)
Schnee streut Licht einige Millimeter unter der Oberfläche; bei Gegenlicht (Mond, Laterne hinter dem Hügel) wirkt die
Kante „angeleuchtet von innen“. Fresnel-Term gegen die Lichtrichtung statt zur Kamera:
```ts
shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', `
  #include <lights_fragment_end>
  float backlight = pow(max(0., dot(-normal, normalize(directionalLights[0].direction))), 2.);
  reflectedLight.directDiffuse += backlight * .25 * vec3(.85, .92, 1.0) * directionalLights[0].color;
`);
```
Quelle: Prinzip „fake SSS via inverted normal dot light“, Standardtrick aus Echtzeit-Rendering (keine exakte Physik,
aber visuell überzeugend bei dünnen/porösen Materialien wie Schnee, Blätter, Ohren).

### 3.3 Fußspur-Decal vertiefen statt Heightmap
Die bestehende `InstancedMesh`-Lösung bekommt einen dunkleren Kern (Druckstelle) und einen helleren, leicht erhöht
wirkenden Rand (aufgeworfener Schnee) über die Alpha-Maske der Decal-Textur, keine neue Geometrie-Verformung:
```ts
// footprints.ts – Materialwechsel, kein neuer Draw Call
const mat = new MeshBasicMaterial({
  map: footprintDecalTexture, // radial: dunkler Kern r<0.6, heller Ring 0.6–1.0
  transparent: true, depthWrite: false, opacity: .55,
});
```

### 3.4 Schneelast auf Dächern/Ästen
Zusätzliches, leicht nach außen versetztes Mesh mit gezackter Silhouette (wie bei `spruce.ts`s `spray(..., snow=true)`),
auf Dach-Prefabs analog angewendet. Bereits vorhandenes Muster aus `spruce.ts:42-45` wiederverwenden:
```ts
// Analog zu spruce.ts: zweite, leicht erhöhte Schicht mit snow-Material
const roofSnow = roofEdgeGeometry(roofWidth, roofDepth, .06); // Kante ausgefranst
const mat = surface('schindeldach-schnee'); // vorhanden in dorfPbr.ts
const mesh = new T.Mesh(roofSnow, mat);
mesh.position.y += .03; // minimal über dem Dach, vermeidet Z-Fighting
```
Für Äste: dieselbe Technik ist in `spruce.ts` für Zweige bereits aktiv (Parameter `snowy`), keine neue Arbeit nötig,
nur Deckungsgrad (`j + i) % 5 !== 0`) ggf. erhöhen für „Film-Winter“-Dichte.

### 3.5 Nadelbäume als Billboard-Impostor (Fernbäume)
`THREE.LOD` ist in three r187 vorhanden (`node_modules/three/src/objects/LOD.js`), noch ungenutzt im Projekt
(`grep -rn LOD src` → keine Treffer). Hero-Bäume (nah) bleiben echte `spruce()`-Geometrie, Waldrand/Hintergrund wird
ein gerendertes Billboard (vorab erzeugtes Canvas/WebGL-Snapshot des Baums als Textur auf einem Plane):
```ts
const lod = new T.LOD();
lod.addLevel(spruceGroupReal, 0);           // nah: echte Geometrie
lod.addLevel(billboardPlane, 40);           // fern: 1 Quad, Billboard-Textur
lod.addLevel(billboardPlaneSmall, 90);      // sehr fern
scene.add(lod); // lod.update(camera) läuft automatisch im Renderer seit r118+
```
Draw-Call-Ersparnis bei z. B. 40 Wald-Bäumen: 40 Meshes (Krone+Stamm = 80 DC ohne Instancing) → 1 `InstancedMesh`
Billboard-Quad (1 DC) für alle fernen Bäume derselben Distanzstufe.

### 3.6 Bodennebel-Patches (Erweiterung villageAtmosphere.ts)
Der bestehende Shader (`villageAtmosphere.ts:31-38`) hat schon `villageY`-abhängigen `smoothstep`. Für Filmlook:
zusätzliche, langsam wandernde Low-Frequency-Patches (Perlin/Simplex, aus `examples/jsm/math/SimplexNoise.js` bereits
im Projekt verfügbar, aber bisher ungenutzt):
```ts
// Ergänzung im selben Fragment-Shader-String
float patch = snowNoise(vWorldPos.xz * .03 + uTime * .01); // Simplex/Value-Noise, langsam wandernd
fogAmt *= mix(.7, 1.3, patch); // Nebel-Dichte variiert in Bändern statt gleichmäßig
```
Kosten: ein zusätzlicher Noise-Sample pro Fragment, < 0,1 ms.

### 3.7 Laternen-Lichtkegel (Fake-Volumen)
Klassischer additiver Kegel mit radialem/axialem Alpha-Falloff, Textur oder prozedural. Kein echtes Volumen-Raymarching
nötig (zu teuer für < 300 DC-Budget bei vielen Laternen). Neue Datei `src/world/lanternGlow.ts`:
```ts
import * as T from 'three';
export function buildLanternGlow(positions: T.Vector3[]) {
  const geo = new T.ConeGeometry(.9, 3.2, 12, 1, true);
  const mat = new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .14,
    blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  const mesh = new T.InstancedMesh(geo, mat, positions.length);
  positions.forEach((p, i) => mesh.setMatrixAt(i, new T.Matrix4().makeTranslation(p.x, p.y - 1.6, p.z)));
  return mesh; // 1 Draw Call für alle Laternen
}
```

## 4. Referenzbilder (beschrieben, keine Bilddateien)

1. **„Snow Simulation Shader for Unity 5.5“** (Pinterest-Repost eines Unity-Winterwald-Shaders) – wichtig daran: sichtbarer
   Glitzer-Effekt auf ebener Schneefläche bei tiefem Sonnenwinkel, genau das Funkel-Muster das §3.1 nachbildet.
2. **„How To Leave Snowy Footprints In Unreal Engine 5“** (YouTube-Tutorial, verlinkt über Pinterest-Snippet) – zeigt
   Scene-Capture-zu-Render-Target-Technik für verformbaren Schnee; wichtig als Beleg, warum diese Technik einen
   zusätzlichen Kamera-Pass braucht (Begründung für „nicht bauen“ in §2/§3.3).
3. **Tyrol/Bayern Alpendorf-Fotografie** (Adobe-Stock-Suche „Tyrol Austria alpine village“, Kitzbühel-Motiv) – wichtig:
   tief heruntergezogene Dachüberstände (oft > 1 m Auskragung wegen Schneelast), Holzbalkone mit Brettgeländer,
   bemalte Fassaden (Lüftlmalerei) an Giebelseiten, Dächer mit dicker, gleichmäßiger Schneeauflage und gezackter
   Traufkante (Referenz für §3.4).
4. **Epic-Dev-Dokumentation „Volumetric Fog in Unreal Engine“** – Prinzip Exponential Height Fog kombiniert mit
   zusätzlichem Volumen: bestätigt den im Projekt schon gewählten Ansatz (Höhen-Falloff + Sichtweg-Extinktion in
   `villageAtmosphere.ts`) als Industriestandard-Billig-Variante, nicht die teure Raymarching-Variante.
5. **FoliMesh „Bäume für three.js — GLB mit LOD0–LOD3“** – zeigt `THREE.LOD`-Einsatz mit `lod.addLevel(mesh, distance)`
   für Baum-Distanzstufen in three.js; bestätigt Ansatz aus §3.5 (automatisches `lod.update()` im Renderer seit r118+).

## 5. Quellen

- three.js r187 Quellcode (lokal): `node_modules/three/src/objects/LOD.js`, `node_modules/three/examples/jsm/math/SimplexNoise.js`
- Projekt-Dateien (lokal, nur lesend geprüft): `src/world/dorfPbr.ts`, `src/world/snowRelief.ts`, `src/world/spruce.ts`,
  `src/world/village.ts`, `src/world/villageAtmosphere.ts`, `src/gameplay/footprints.ts`, `src/fx/post.ts`, `src/fx/finish.ts`,
  `src/core/app.ts`, `docs/recherche/A-kugel-physik.md`, `docs/recherche/B-figuren-verhalten.md`
- Pinterest-Repost „Snow Simulation Shader for Unity 5.5“, abgerufen 01.12.2026
- Pinterest-Snippet „How To Leave Snowy Footprints In Unreal Engine 5“ (Original-Tutorial YouTube/UE5), abgerufen 01.12.2026
- Adobe Stock, Suche „Tyrol Austria alpine village“, abgerufen 01.12.2026
- Epic Games Dev-Doku, „Volumetric Fog in Unreal Engine“, dev.epicgames.com, abgerufen 01.12.2026
- FoliMesh, „Bäume für three.js — GLB mit LOD0–LOD3“, folimesh.com/de/threejs/trees, abgerufen 01.12.2026
