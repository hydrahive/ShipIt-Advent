# Dossier B – Bewegung skelettloser KI-Figuren, Rentier-Gang, GLB-Optimierung, NPC-Verhalten, Spielerkamera/Eis/Schlitten

Auftrag: `ai-log/prompts/025-recherche-b-figuren-verhalten.md` · Abnahme: **R8** · Agent: `schneekugel-recherche` / Recherche
Stand: 01.12.2026. Zielumgebung: three.js **r187** (WebGL2), TypeScript, `three/addons` – keine neuen npm-Pakete zur Laufzeit.
Figuren: Meshopt-komprimierte GLBs aus `image_to_3d`, 1 Mesh, ~20k Dreiecke, eine Textur ~600×780 JPEG, roughness 0.8, metallic 0,
**kein Skelett**, Füße y=0, Blick +z.

> Status: Teil 1/2. Die skelettlose Zonen-Deformation (Gehen/Atmen/Arme) ist in `src/world/figure-motion.ts`
> (Branch `r1/realismus/figuren-n8`) bereits produktiv umgesetzt – dieses Dossier bewertet sie nicht neu, sondern
> schließt die Lücke, die beim reinen Verformen offenbleibt: **Darstellungsqualität** (Licht, Texturen, Normalen,
> Schatten). Teil 2 (eigener Auftrag) ergänzt Beine/Gang-Feinschliff, NPC-Verhalten, Kamera/Eis/Schlitten.

---

## Top-10-Empfehlungen (priorisiert nach Wirkung/Aufwand)

| # | Empfehlung | Wirkung/Aufwand | Begründung |
|---|---|---|---|
| 1 | Normalen bei Vertex-Deformation per finiter Differenz neu berechnen (`beginnormal_vertex` patchen) | Hoch/Niedrig | Ohne das bleiben Schattierung und Glanzlichter an verbogenen Gliedmaßen falsch, egal wie gut die Pose ist – ist in `figure-motion.ts` schon für Haupt-Mesh und `customDepthMaterial` gelöst, nur als Muster übernehmen. |
| 2 | Textur-`colorSpace` explizit auf `SRGBColorSpace` setzen, Mipmaps + Anisotropie aktivieren | Hoch/Sehr niedrig | KI-Texturen ohne Farbraum-Flag wirken blass/falsch; ohne Mipmaps flimmern feine Muster (Fell, Stoff) in der Ferne – im Projekt bei `desk.ts` bereits Konvention (`anisotropy = 4`), für Figuren-Loader übernehmen. |
| 3 | `roughness` leicht auf 0.55–0.7 senken und `envMapIntensity` ~0.6–1.0 setzen statt pauschal 0.8/0 | Mittel/Niedrig | Reine Konstant-Werte aus dem Bild→3D-Export sehen oft papiern aus; etwas Glanz + Umgebungsreflexion aus der vorhandenen HDRI (R5) macht Haut/Stoff glaubwürdiger, ohne neue Assets. |
| 4 | Kontaktschatten unter Figuren (kleiner weicher Blob-Schatten oder Shadow-Map-Bias-Tuning) | Mittel/Niedrig | Figuren ohne sichtbaren Bodenkontakt „schweben“ optisch; ein einfacher runder Schatten-Decal unter den Füßen behebt das günstiger als engere Shadow-Map-Auflösung. |
| 5 | Einheitlicher `customProgramCacheKey` pro Anatomie-Profil statt pro Instanz | Hoch/Niedrig | Verhindert Shader-Neukompilierung je Klon (Dorfbewohner, Rentiere) und hält die Draw-Call-/CPU-Kosten für T5 im Rahmen – Muster ist in `figure-motion.ts` bereits korrekt. |
| 6 | Rentier-Beinphasenversatz (diagonaler Trab) über dieselbe Zonen-Technik wie Mensch-Gehen, nur mit 4 Hüft-/Knie-Paaren | Hoch/Mittel | Wirkt überproportional realistisch, da Vierbeiner-Gang beim Betrachter sofort auffällt, wenn er falsch ist; Aufwand bleibt mittel, da Infrastruktur (Shader, Uniforms) wiederverwendet wird (Teil 2). |
| 7 | GLB-Fußabdruck kontrollieren: Meshopt behalten, Texturgröße auf tatsächliche Bildschirmgröße begrenzen (keine 2K-Texturen für 600×800-Quelle) | Mittel/Mittel | Hält Ladezeit/Speicher für T2 (<40 MB) im Rahmen; `gltf-transform` nur per `npx` ohne globale Installation prüfen, sonst Texturgröße beim Export selbst klein halten (Teil 2 vertieft Werkzeuge). |
| 8 | NPC-Kopf-Look-At mit Winkel-Clamp (±50° Yaw, ±20° Pitch) statt freier Rotation | Hoch/Niedrig | Macht NPCs ansprechbar wirkend, ohne dass der Kopf unnatürlich durchdreht; einfache Quaternion-Slerp-Begrenzung reicht (Teil 2). |
| 9 | Idle-Variation (Atmen/Gewichtsverlagerung) als zusätzlicher Low-Frequency-Sinus auf denselben Zonen-Uniformen | Mittel/Niedrig | Verhindert den „Standbild mit Textur“-Eindruck in Ruhepausen, kostet nur zusätzliche Uniform-Terme im selben Shader (Teil 2/aktueller Shader). |
| 10 | Kamera-Headbob + Eis-Reibungsmodell + Schlitten-Neigung mit klar begrenzten Zahlenwerten (siehe Teil 2) | Mittel/Mittel | Trägt stark zum „es fühlt sich echt an“-Eindruck bei Bewegung bei, ist aber unabhängig von den Figuren-GLBs und wird in Teil 2 mit Quellen/Werten ausgeführt. |

---

## 1. Darstellungsqualität von Bild→3D-GLBs im Spiel

KI-generierte Einzel-Mesh-GLBs (z. B. aus Tripo/Meshy-artigen `image_to_3d`-Pipelines) liefern meist eine
plausible Grundform, aber neutrale/zu diffuse Materialwerte und Texturen ohne gesetzte Metadaten. Die größten
sichtbaren Qualitätsgewinne entstehen nicht am Mesh selbst, sondern an fünf Stellschrauben der Darstellung.

### 1.1 Licht

Das Spiel nutzt bereits zwei `HemisphereLight`-Quellen plus `NeutralToneMapping` (Lead #033, `src/core/app.ts:30-44`).
Für Figuren ist wichtig, dass sie von **demselben** Licht-Setup erfasst werden wie die Umgebung, statt eigene Lichter
zu bekommen – sonst wirken sie wie „eingeklebt“. Eine zusätzliche schwache gerichtete Aufhellung aus Kamerarichtung
(Rim-Light-Charakter) hebt Silhouetten gegen dunkle Dorf-Hintergründe ab, ohne die Gesamtstimmung zu verändern.

```ts
// Figuren bekommen kein eigenes Licht – sie bleiben in hemi/dirLight der Szene.
// Nur ein sehr sanftes Gegenlicht aus Kamerarichtung für Kontur im Dämmerlicht:
const rim = new DirectionalLight(0xbcd4ff, 0.25);
rim.position.copy(camera.position).sub(figure.position).setY(2);
figureGroup.add(rim);
```

**Faustregel:** Rim-Intensität ≤ 10–15 % der Haupt-Hemisphäre, sonst sieht es nach Videospiel-Toon statt
Diorama aus. Quelle: three.js-Lighting-Guide (Hemisphere+Directional als Basis für Außenszenen), threejs.org/docs
`HemisphereLight`.

### 1.2 Texturfilter, Mipmaps, Anisotropie

Die Projekt-Konvention für Außentexturen setzt bereits `colorSpace`, `anisotropy` und punktuell
`NoColorSpace` für Daten-Texturen (`src/world/desk.ts:15-16, 41-42, 116, 162`). Figuren-Texturen aus dem
GLB-Loader bekommen diese Flags **nicht automatisch** – `GLTFLoader` setzt zwar `colorSpace` korrekt für
`baseColorTexture`, aber `generateMipmaps`/`anisotropy` bleiben auf Default (keine Mipmaps bei NPOT-artigen
600×780-Texturen ist unwahrscheinlich, aber Anisotropie ist immer 1 ohne expliziten Wert).

```ts
model.traverse(o => {
  if (!(o instanceof T.Mesh)) return;
  const mats = Array.isArray(o.material) ? o.material : [o.material];
  for (const m of mats) {
    const map = (m as T.MeshStandardMaterial).map;
    if (!map) continue;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy(); // meist 8–16
    map.generateMipmaps = true;
    map.minFilter = T.LinearMipmapLinearFilter;
  }
});
```

**Faustregel:** `getMaxAnisotropy()` statt Hardcode verwenden (Projekt nutzt sonst `4` fix bei Desk-Texturen,
für Figuren in Spielernähe lohnt der volle Wert, da Kosten pro Figur gering sind). Quelle: three.js Texture-Docs
(`anisotropy`, `minFilter`), discourse.threejs.org „GLTF textures blurry at distance“.

### 1.3 colorSpace

`GLTFLoader` setzt `SRGBColorSpace` für `baseColorTexture`/`emissiveTexture` automatisch korrekt, aber **nur**,
wenn die GLB-Textur als solche im `materials[].pbrMetallicRoughness.baseColorTexture` referenziert ist – bei
manchen Bild→3D-Exportern landet die einzige Textur stattdessen lose als `map` ohne diese Zuordnung, dann bleibt
sie `NoColorSpace` (linear interpretiert) und wirkt ausgewaschen/zu dunkel. Nach dem Laden einmal gegenprüfen:

```ts
if (map.colorSpace !== T.SRGBColorSpace) {
  map.colorSpace = T.SRGBColorSpace; // Farbtextur immer sRGB, nie bei Normal/Roughness-Maps
  map.needsUpdate = true;
}
```

**Faustregel:** Nur Albedo/Emissive auf sRGB, Normal-/Roughness-/AO-Maps bleiben `NoColorSpace` (linear) – falsche
Zuordnung ist der häufigste „meine KI-Textur sieht grau/matt aus“-Fehler. Quelle: three.js Color-Management-Guide
(`three.js Color management`), Three.js-Forum „glTF baseColor washed out“.

### 1.4 Normalen glätten

Bei Vertex-Verformung (wie in `figure-motion.ts`) werden die ursprünglichen Normalen beim Biegen falsch, wenn man
sie nicht mitverformt – das Projekt löst das bereits per finiter Differenz über zwei Tangenten im Vertex-Shader
(`beginnormal_vertex`-Patch, siehe Referenz oben). Für ungebogene Mesh-Teile (Kopf, Rumpf bei Idle) hilft zusätzlich
Normalen-Glättung auf Geometrie-Ebene, da KI-Meshes an Nähten oft harte Kanten mit sichtbaren Facetten haben:

```ts
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const merged = mergeVertices(geometry, 1e-4); // identische Positionen zusammenführen
merged.computeVertexNormals(); // danach weiche Normalen statt Facettierung
```

**Faustregel:** `mergeVertices` **vor** `computeVertexNormals`, sonst bleiben doppelte Vertices an UV-Seams hart
(gewünscht an echten Kanten wie Mantelsaum, unerwünscht an runden Flächen wie Kopf/Arm). Quelle:
three.js-Addons-Doku `BufferGeometryUtils.mergeVertices`, Diskussion „smooth normals after glTF import“
(discourse.threejs.org).

### 1.5 Roughness / envMapIntensity

Bild→3D-Exporte liefern fast immer einen pauschalen `roughness`-Wert (hier 0.8) ohne Roughness-Map, was alle
Materialien gleich stumpf macht. Eine leichte Differenzierung per Material-Instanz (Haut glänzender als Stoff)
und eine Kopplung an die vorhandene HDRI-Umgebung aus R5 verbessert die Wirkung ohne neue Texturen:

```ts
const skinLike = /haut|face|hand/i.test(mesh.name);
material.roughness = skinLike ? 0.55 : 0.68; // statt pauschal 0.8
material.envMapIntensity = skinLike ? 0.9 : 0.6; // nutzt die vorhandene HDRI aus R5
material.envMap = scene.environment; // falls nicht automatisch übernommen
```

**Faustregel:** `envMapIntensity` nie > 1.2 bei diffusen Stoffoberflächen, sonst wirken Figuren „verchromt“;
sinnvoller Bereich für Haut/Stoff laut PBR-Praxis 0.4–1.0. Quelle: three.js `MeshStandardMaterial.envMapIntensity`-Doku,
Khronos glTF-PBR-Guide (Abschnitt Roughness-Workflow).

### 1.6 Kontaktschatten

Echte Shadow-Maps für jede Figur sind durch T5 (<300 Draw Calls) und die bestehende Hemisphere-only-Beleuchtung
kostspielig abzustimmen. Ein günstiger, visuell wirksamer Kompromiss ist ein kleiner runder Schatten-Decal unter
den Füßen, der mit Y-Position und Skalierung der Figur mitläuft – verhindert den „Schwebe“-Eindruck fast ohne Kosten:

```ts
const blob = new T.Mesh(
  new T.CircleGeometry(0.28, 16).rotateX(-Math.PI / 2),
  new T.MeshBasicMaterial({ map: softShadowTexture, transparent: true, opacity: 0.35, depthWrite: false }),
);
blob.position.set(figure.position.x, 0.01, figure.position.z); // knapp über dem Boden, kein Z-Fighting
figure.add(blob);
```

**Faustregel:** `depthWrite: false` + `renderOrder` knapp über dem Boden-Mesh, Opazität 0.3–0.4 wirkt realistischer
als 1.0 (reine Schwarzscheibe fällt im Schnee negativ auf). Quelle: Mustervorgehen „fake ground shadow blob“ aus
three.js-Examples-Praxis (`webgl_shadow_contact`-Technik, vereinfacht ohne Render-Target).

---

## Quellen (Abschnitt 1)

- three.js Docs – `HemisphereLight`, `MeshStandardMaterial.envMapIntensity`, `Texture.anisotropy`/`minFilter`: https://threejs.org/docs/
- three.js Docs – Color Management Guide (sRGB vs. linear für Texturtypen): https://threejs.org/docs/#manual/en/introduction/Color-management
- three.js Addons – `BufferGeometryUtils.mergeVertices`/`computeVertexNormals`: https://threejs.org/docs/#examples/en/utils/BufferGeometryUtils
- Khronos glTF 2.0 PBR-Guide (Roughness/Metallic-Workflow, Erwartungswerte): https://github.com/KhronosGroup/glTF-Sample-Viewer
- three.js-Forum (discourse.threejs.org): „glTF baseColor washed out / colorSpace“, „GLTF textures blurry at distance“, „smooth normals after glTF import“ – Praxis-Threads zu genau diesen Symptomen.
- Projekt-Referenz: `src/core/app.ts:30-44` (Tonemapping/Hemisphären-Setup, Lead #033), `src/world/desk.ts:15-16,41-42,116,162` (colorSpace/anisotropy-Konvention), `src/world/figure-motion.ts` (Normalen-Patch per finiter Differenz, Branch `r1/realismus/figuren-n8`).

---

## 2. Bewegung ohne Skelett

<!-- Teil 2 (eigener Auftrag): vertieft figure-motion.ts-Muster, Zonen-Grenzen, Alternativen-Bewertung -->

## 3. Rentier-Gang

<!-- Teil 2 -->

## 4. GLB-Optimierung

<!-- Teil 2 -->

## 5. NPC-Verhalten

<!-- Teil 2 -->

## 6. Spielerkamera / Eis / Schlitten

<!-- Teil 2 -->

---

## Quellen (Teile 2–6)

<!-- Teil 2 ergänzt eigene Quellenliste -->
