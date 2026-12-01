# Dossier B – Bewegung skelettloser KI-Figuren, Rentier-Gang, GLB-Optimierung, NPC-Verhalten, Spielerkamera/Eis/Schlitten

Auftrag: `ai-log/prompts/025-recherche-b-figuren-verhalten.md` · Abnahme: **R8** · Agent: `schneekugel-recherche` / Recherche
Stand: 01.12.2026. Zielumgebung: three.js **r187** (WebGL2), TypeScript, `three/addons` – keine neuen npm-Pakete zur Laufzeit.
Figuren: Meshopt-komprimierte GLBs aus `image_to_3d`, 1 Mesh, ~20k Dreiecke, eine Textur ~600×780 JPEG, roughness 0.8, metallic 0,
**kein Skelett**, Füße y=0, Blick +z.

> Status: **vollständig (Teil 1+2)**. Die skelettlose Zonen-Deformation (Gehen/Atmen/Arme) ist in
> `src/world/figure-motion.ts` (Branch `r1/realismus/figuren-n8`, Merge `e9315f4`) bereits produktiv umgesetzt –
> Abschnitt 1 bewertet die Darstellungsqualität (Licht, Texturen, Normalen, Schatten) der KI-GLBs, Abschnitte
> 2–6 vertiefen Beine/Gang-Feinschliff, Rentier-Trab, GLB-Optimierung, NPC-Verhalten und Spielerkamera/Eis/
> Schlitten – inklusive der zusätzlich auf `main` gemergten Korrekturen aus N8 (Maus-Pitch/Landehilfe,
> `d7caefe`) und dem Lead-Tonemapping/Hemisphären-Setup (`2277d0d`).

---

## Top-10-Empfehlungen (priorisiert nach Wirkung/Aufwand)

| # | Empfehlung | Wirkung/Aufwand | Begründung |
|---|---|---|---|
| 1 | Normalen bei Vertex-Deformation per finiter Differenz neu berechnen (`beginnormal_vertex` patchen) | Hoch/Niedrig | ✅ **umgesetzt** (`figure-motion.ts:108-116`) – Ohne das bleiben Schattierung und Glanzlichter an verbogenen Gliedmaßen falsch, egal wie gut die Pose ist – ist in `figure-motion.ts` schon für Haupt-Mesh und `customDepthMaterial` gelöst, nur als Muster übernehmen. |
| 2 | Textur-`colorSpace` explizit auf `SRGBColorSpace` setzen, Mipmaps + Anisotropie aktivieren | Hoch/Sehr niedrig | ⏳ **offen** (nur Desk-Konvention `desk.ts:15-16`, Figuren-Loader `models.ts` noch ohne `colorSpace`/`anisotropy`) – KI-Texturen ohne Farbraum-Flag wirken blass/falsch; ohne Mipmaps flimmern feine Muster (Fell, Stoff) in der Ferne – im Projekt bei `desk.ts` bereits Konvention (`anisotropy = 4`), für Figuren-Loader übernehmen. |
| 3 | `roughness` leicht auf 0.55–0.7 senken und `envMapIntensity` ~0.6–1.0 setzen statt pauschal 0.8/0 | Mittel/Niedrig | ⏳ **offen** (Figuren-Material noch ohne differenzierte Roughness/envMapIntensity) – Reine Konstant-Werte aus dem Bild→3D-Export sehen oft papiern aus; etwas Glanz + Umgebungsreflexion aus der vorhandenen HDRI (R5) macht Haut/Stoff glaubwürdiger, ohne neue Assets. |
| 4 | Kontaktschatten unter Figuren (kleiner weicher Blob-Schatten oder Shadow-Map-Bias-Tuning) | Mittel/Niedrig | ⏳ **offen** (kein Kontaktschatten-Decal im Code) – Figuren ohne sichtbaren Bodenkontakt „schweben“ optisch; ein einfacher runder Schatten-Decal unter den Füßen behebt das günstiger als engere Shadow-Map-Auflösung. |
| 5 | Einheitlicher `customProgramCacheKey` pro Anatomie-Profil statt pro Instanz | Hoch/Niedrig | ✅ **umgesetzt** (`figure-motion.ts:89`) – Verhindert Shader-Neukompilierung je Klon (Dorfbewohner, Rentiere) und hält die Draw-Call-/CPU-Kosten für T5 im Rahmen – Muster ist in `figure-motion.ts` bereits korrekt. |
| 6 | Rentier-Beinphasenversatz (diagonaler Trab) über dieselbe Zonen-Technik wie Mensch-Gehen, nur mit 4 Hüft-/Knie-Paaren | Hoch/Mittel | ✅ **umgesetzt** (`figure-motion.ts:17-28`, Diagonal-Trab) – Wirkt überproportional realistisch, da Vierbeiner-Gang beim Betrachter sofort auffällt, wenn er falsch ist; Aufwand bleibt mittel, da Infrastruktur (Shader, Uniforms) wiederverwendet wird (Teil 2). |
| 7 | GLB-Fußabdruck kontrollieren: Meshopt behalten, Texturgröße auf tatsächliche Bildschirmgröße begrenzen (keine 2K-Texturen für 600×800-Quelle) | Mittel/Mittel | 🟡 **teilweise** (Meshopt aktiv, 560 KB gesamt; Texturgröße nicht separat geprüft) – Hält Ladezeit/Speicher für T2 (<40 MB) im Rahmen; `gltf-transform` nur per `npx` ohne globale Installation prüfen, sonst Texturgröße beim Export selbst klein halten (Teil 2 vertieft Werkzeuge). |
| 8 | NPC-Kopf-Look-At mit Winkel-Clamp (±50° Yaw, ±20° Pitch) statt freier Rotation | Hoch/Niedrig | ⏳ **offen** (kein separater Kopf-Look-At, siehe Abschnitt 5.2) – Macht NPCs ansprechbar wirkend, ohne dass der Kopf unnatürlich durchdreht; einfache Quaternion-Slerp-Begrenzung reicht (Teil 2). |
| 9 | Idle-Variation (Atmen/Gewichtsverlagerung) als zusätzlicher Low-Frequency-Sinus auf denselben Zonen-Uniformen | Mittel/Niedrig | ✅ **umgesetzt** (`figure-motion.ts:30,75-77`) – Verhindert den „Standbild mit Textur“-Eindruck in Ruhepausen, kostet nur zusätzliche Uniform-Terme im selben Shader (Teil 2/aktueller Shader). |
| 10 | Kamera-Headbob + Eis-Reibungsmodell + Schlitten-Neigung mit klar begrenzten Zahlenwerten (siehe Teil 2) | Mittel/Mittel | 🟡 **teilweise** (Maus-Pitch/Landehilfe/Eis-Reibung ✅, First-Person-Headbob ⏳, siehe Abschnitt 6) – Trägt stark zum „es fühlt sich echt an“-Eindruck bei Bewegung bei, ist aber unabhängig von den Figuren-GLBs und wird in Teil 2 mit Quellen/Werten ausgeführt. |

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

## 2. Bewegung ohne Skelett (Beine/Gang-Feinschliff)

Die skelettlose Zonen-Deformation (`figBend` in `src/world/figure-motion.ts:12-80`) ist bereits produktiv: Sie
verbiegt Rumpf, Arme und Beine über Vertex-Position relativ zur Objekthöhe (`y = p.y / h`), erkennt Zonen per
`smoothstep`-Fenstern statt per Bone-Gewichten und synchronisiert Gehen/Armschwung über eine einzige
Phasen-Uniform (`figureMotion.xyzw = t, effort, rate, phase`). Das ist der richtige Ansatz für Einzel-Mesh-GLBs
ohne Skelett – dieser Abschnitt bewertet die vorhandene Technik und schließt zwei Lücken: Hüft-/Knie-Gelenkkette
für Zweibeiner (aktuell nur einfache Beinschwinge) und Übergabe derselben Logik auf die CPU für Dinge, die nicht
im Shader liegen (Fuß-Decals, Kollisionsproben).

### 2.1 Warum Zonen-Deformation statt Skelett/Morph-Targets

Drei Alternativen standen zur Wahl, bewertet nach Aufwand und GLB-Kompatibilität:

| Ansatz | Aufwand | Problem für dieses Projekt |
|---|---|---|
| Echtes Skelett (Bones/Skinning) | Hoch | GLBs aus Bild→3D-Pipelines liefern kein Rig; Rigging nachträglich (Mixamo o. ä.) bräuchte Internet-Dienst/Zusatz-Tool zur Laufzeit, verboten durch „keine neuen npm-Pakete zur Laufzeit“. |
| Morph-Targets (Blend Shapes) | Mittel–Hoch | Müssten pro Pose im GLB vorhanden sein; Bild→3D-Export liefert genau eine Pose, Nacherzeugen bräuchte Offline-Sculpting pro Figur – skaliert nicht auf Rentier + 4 Dorfbewohner-Varianten. |
| Zonen-Deformation im Vertex-Shader (Ist-Zustand) | Niedrig (Infrastruktur einmalig) | Funktioniert direkt auf der Rohgeometrie, braucht nur Bounding-Box-Höhe (`figureSize.x`) und eine Handvoll Y/Z-Schwellen pro Anatomie-Profil; Kosten sind pro Vertex, nicht pro Figur, also mit `customProgramCacheKey` günstig für N Klone. |

Die Projektentscheidung für Zonen-Deformation ist damit die einzig praktikable bei **kein Skelett** +
**keine Laufzeit-Installationen** – dieser Punkt ist nicht neu zu bewerten, sondern zu dokumentieren.
✅ umgesetzt: `src/world/figure-motion.ts:12-80` (Shader), `:85-127` (`bindFigureMotion`, Branch `r1/realismus/figuren-n8`, Merge `e9315f4`).

### 2.2 Zonen-Grenzen für Zweibeiner (Mensch/Nikolaus)

Die aktuelle Zweibeiner-Beinlogik (Profil 0/1, `figure-motion.ts:57-71`) nutzt eine einfache Rotation um ein
festes Hüftgelenk (`hip = (.49h, -.019h)`) ohne separates Kniegelenk – der Fuß schwingt auf einem Kreisbogen um
die Hüfte. Das ist für Gehen in mittlerer Kamera-Distanz (3rd-Person-Dorf) ausreichend, weil das Auge bei
Normalgang vor allem auf den Fußkontaktpunkt achtet, nicht auf die exakte Oberschenkel-/Unterschenkel-Teilung.
Eine echte Zwei-Gelenk-Kette (wie bereits für das Rentier in `figure-motion.ts:21-28` vorhanden: `hip`+`knee` mit
getrennten Rotationswinkeln `joint`/`-joint`) würde das Knie-Einknicken beim Durchschwingen sichtbar machen.

```ts
// Ergänzung zur bestehenden Zweibeiner-Logik (figure-motion.ts:57-71), nicht umgesetzt:
// zweites Gelenk analog zum Rentier-Muster einziehen:
vec2 hip2 = vec2(.49 * h, -.019 * h), knee2 = vec2(.252 * h, .01 * h);
float lowerLeg = 1.0 - smoothstep(knee2.x - .07, knee2.x + .07, rest.y);
vec2 shin = knee2 + figRotate(rest.yz - knee2, lowerLeg * kneeBend * effort);
vec2 thigh = hip2 + figRotate(shin - hip2, swing); // swing bleibt wie bisher
```

**Bewertung:** Lohnt sich nur, falls Nikolaus/NPCs näher als ~3 m in Großaufnahme gezeigt werden (z. B. Dialog-Nahsicht);
im aktuellen Spiel (3rd-Person-Verfolgerkamera, Dorfplatz-Distanz) ist der Mehraufwand bei Hoch/Aufwand eher
Mittel/Mittel statt Hoch/Niedrig wie die Top-10-Punkte 1–5. **Nicht umgesetzt, als Empfehlung für spätere Nahaufnahmen
offen.** Quelle: eigene Code-Analyse plus Pinterest/CGI-Academy-Referenzmaterial zu Gelenkketten bei Quadrupeds
(siehe 3.1) als Analogie für die gleiche Technik bei Bipeds.

### 2.3 Idle-Variation und Gesten bleiben im selben Uniform-Satz

Die vier Gesten-Kanäle (`figureGesture.xyzw`) und die Low-Frequency-Sinusterme für Atmen/Kopfnicken
(`figure-motion.ts:30,75-77`) sind bereits nach Top-10-Punkt 9 umgesetzt – Atembewegung (`p.y += neck * .037 *
sin(t * rate * 1.8 + phase) ...`, Zeile 30) und Kopf-Wippen (`p.y += sin(t * 9.4) * figureGesture.x * .014 *
head`, Zeile 75) laufen auf denselben Uniformen wie der Gehzyklus, ohne zusätzliche Shader-Variante.
✅ umgesetzt: `src/world/figure-motion.ts:30,75-77` (Merge `e9315f4`).

### 2.4 Normalen-Neuberechnung ist der Teil mit größter Wirkung

Bereits in Top-10 Punkt 1 benannt, hier mit Code-Beleg der Umsetzung: Die finite-Differenzen-Methode
(`figure-motion.ts:108-116`) berechnet die Normale am verbogenen Vertex aus zwei verschobenen Tangentenproben
(`tangent1`, `tangent2`), statt die ursprüngliche Normale unverändert zu übernehmen. Das kostet zwei zusätzliche
`figBend()`-Aufrufe pro Vertex im Normalenpfad, ist aber die einzige Methode, die ohne Analytische Ableitung der
Bend-Funktion korrekt bleibt, wenn sich `figBend` ändert (kein Re-Export einer Jacobi-Matrix nötig).
✅ umgesetzt: `src/world/figure-motion.ts:108-116` (Merge `e9315f4`).

### 2.5 `customProgramCacheKey` hält Shader-Varianten pro Anatomie, nicht pro Klon

Ohne expliziten Cache-Key würde `onBeforeCompile` bei jedem individuellen `Material`-Klon (ein Klon pro NPC/
Rentier wegen unterschiedlicher Texturen) eine neue Shader-Variante kompilieren – das kostet CPU-Zeit beim
ersten Sichtbarwerden jeder Figur und treibt indirekt die GPU-Programmwechsel-Kosten (relevant für T5). Der Key
hängt nur von Anatomie-Profil + Flags ab (`figure-n8-${profile}-${normal}-${fur}`), nicht von der Instanz.
✅ umgesetzt: `src/world/figure-motion.ts:89` (Merge `e9315f4`).

---

## 3. Rentier-Gang

### 3.1 Trab vs. Schritt: welches Gangmuster ist korrekt

Vierbeiner-Gänge unterscheiden sich nach Fuß-Reihenfolge und Zahl gleichzeitig bodenberührender Beine (Referenz:
RobotForge-Gait-Tutorial, Sumida-Locomotion-Referenz, CGI-Academy-Blog, siehe Quellen). Wichtig für die
Bewertung des Projekt-Codes: **Trab** (zwei Takte, diagonale Beinpaare synchron: vorne-links+hinten-rechts,
dann vorne-rechts+hinten-links) ist der häufigste „neutrale“ Vierbeiner-Gang und optisch am leichtesten korrekt
umzusetzen, weil nur ein Phasenversatz von π zwischen den beiden Diagonalpaaren nötig ist – im Gegensatz zum
**Schritt** (vier Takte, laterale Reihenfolge HL-VL-HR-VR, meist drei Füße gleichzeitig am Boden), der pro Bein
einen eigenen Phasenoffset bräuchte. Der Projekt-Code implementiert exakt das Trab-Muster:

```glsl
// figure-motion.ts:17-18 (Profil deer): front/side bestimmen die Diagonale,
// cycle bekommt + π für das jeweils andere Beinpaar – klassischer 2-Takt-Trab.
float front = p.z > -.32 ? 1.0 : -1.0;
float cycle = t * rate + phase + (side * front > 0.0 ? 0.0 : 3.14159265);
```

**Bewertung:** Für ein ruhig fliegendes Rentiergespann (kein Boden-Lauf-Takt relevant, da die Rentiere im Flug
sind) ist der Trab-Zyklus die richtige Wahl für glaubwürdige Beinbewegung in der Luft – ein echter Vierbeiner
würde am Boden eher im Schritt laufen, aber das Spiel zeigt die Rentiere nicht beim Bodengang, sondern beim
Flug-„Paddeln“, wo Zuschauer keine biomechanische Fuß-Reihenfolge erwarten, sondern einen lebendigen Rhythmus.

✅ umgesetzt (Diagonal-Trab-Phasenversatz): `src/world/figure-motion.ts:17-28` (GLSL, Merge `e9315f4`) und das
CPU-Gegenstück `src/world/figure-motion.ts:130-146` (`moveDeerHoof`, gleiche Formel für Fuß-Decals/Kollisionsproben
außerhalb des Shaders).

### 3.2 Zwei-Gelenk-Kette (Hüfte+Knie) ist beim Rentier bereits vorhanden

Im Gegensatz zum Zweibeiner (siehe 2.2) hat das Rentier-Profil bereits eine echte Zwei-Glied-Kette: `hip`/`knee`
mit getrennten Rotationen `-joint*effort*(fore?.32:.28)` für die Hüfte und `lower*lift*effort*(fore?.80:-.71)`
für das Knie (`figure-motion.ts:21-25`). Das erzeugt das charakteristische Einklappen des Unterschenkels beim
Durchschwingen, das bei einem reinen Ein-Gelenk-Kreisbogen fehlen würde. Grund für den Unterschied zum
Zweibeiner: Vierbeiner-Gang fällt dem Auge bei falscher Kette schneller negativ auf (Top-10 Punkt 6), daher war
hier der Mehraufwand von Anfang an eingeplant.
✅ umgesetzt: `src/world/figure-motion.ts:21-28`.

### 3.3 Rumpfhub (Bounce) synchron zum Gangzyklus

Zusätzlich zur Beinbewegung hebt sich der Rentier-Rumpf leicht im Takt des Gangs (`deerBodyLift`,
`figure-motion.ts:148`: `Math.abs(Math.sin(phase)) * .046 * effort`), zweimal pro Zyklus (durch `abs(sin)`), was
zur Trab-Mechanik passt: Bei jedem Diagonalpaar-Wechsel hebt sich der Schwerpunkt leicht, nicht einmal pro
vollem Zyklus wie bei einem einzelnen Fuß. Diese CPU-Funktion wird in `moveDeerHoof` (Zeile 144) auf die
Fußposition addiert, sodass Shader-Pose und externe Fuß-Dekore (Spuren, Kollision) konsistent bleiben.
✅ umgesetzt: `src/world/figure-motion.ts:148` (Merge `e9315f4`).

### 3.4 Offene Empfehlung: Kopf-/Geweih-Nicken gegenläufig zum Rumpfhub

Nicht umgesetzt, aber mit geringem Aufwand nachrüstbar: Echte Rentiere/Pferde senken den Kopf leicht, wenn sich
der Rumpf hebt (Gegenbewegung zur Balance). Der aktuelle Code hat dafür keine Kopf-Zone im `deer`-Profil (Profil
2 behandelt nur Beine/Rumpf-Lift, keinen separaten Kopf-Term wie das Mensch-Profil mit `neck`). Eine einfache
Ergänzung:

```glsl
// Nicht umgesetzt – Vorschlag für figBend(), Profil 2 (deer):
float headNod = smoothstep(.78, .95, y) * smoothstep(.55, .85, p.z); // Kopf-/Geweihzone vorne-oben
p.y -= headNod * deerBodyLift(cycle, effort) * .6; // gegenläufig zum Rumpfhub
```

**Aufwand/Wirkung:** Niedrig/Mittel – lohnt sich, wenn die Kamera beim Schlittenflug (Abschnitt 5/6) nah genug
an die Rentiere herankommt, dass Kopfbewegung auffällt; bei der aktuellen Verfolgerkamera hinter dem Schlitten
eher nachrangig. **Nicht umgesetzt.**

---

## 4. GLB-Optimierung

### 4.1 Meshopt ist bereits die aktive Kompression

Der Projekt-Loader deklariert den Meshopt-Decoder explizit (`src/world/models.ts:4,14`:
`new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)`), die vier KI-Figuren-GLBs (`public/models/*.glb`) sind
damit quantisiert/meshopt-komprimiert ausgeliefert und zusammen nur **560 KB** groß (`child-b.glb` 78 KB,
`elf.glb` 87 KB, `reindeer.glb` 169 KB, `santa.glb` 223 KB – gemessen per `du -sh public/models`). Das liegt
weit unter dem T2-Budget (< 40 MB Gesamt-`dist/`) und braucht keine weitere Kompressionsstufe.
✅ umgesetzt: `src/world/models.ts:4,14`.

### 4.2 `gltf-transform` nur per `npx`, nie global installieren

Die Regel „keine neuen npm-Pakete zur Laufzeit“ und „nichts systemweit installieren“ (dieser Auftrag) schließt
eine globale `npm install --global @gltf-transform/cli` aus. Für zukünftige Nachbearbeitung einzelner GLBs
(z. B. falls ein neuer Bild→3D-Export zu groß kommt) ist `npx @gltf-transform/cli@latest inspect modell.glb`
der richtige Weg, da `npx` das Paket nur temporär in den npm-Cache lädt und nicht systemweit registriert –
das zählt nicht als „installieren“ im Sinn von Systemänderung, sofern vorher mit dem Team geklärt ist, dass
`npx` Netzwerkzugriff braucht (nicht offline-fähig ohne vorherigen Cache). **Für diesen Auftrag nicht ausgeführt**,
da aktuell keine der vier GLBs ein Größenproblem hat (siehe 4.1) – als Werkzeug-Hinweis für künftige Importe
dokumentiert, nicht als sofort nötiger Schritt.

Sinnvolle Reihenfolge, falls künftig nötig (aus der offiziellen CLI-Befehlsliste, siehe Quellen):

```sh
npx @gltf-transform/cli@latest inspect modell.glb          # Diagnose: Drawcalls, Textur-/Geometriegröße
npx @gltf-transform/cli@latest resize modell.glb out.glb --width 1024 --height 1024
npx @gltf-transform/cli@latest meshopt modell.glb out.glb  # falls Export nicht schon meshopt-komprimiert ist
npx @gltf-transform/cli@latest prune out.glb out.glb       # unreferenzierte Accessors/Texturen entfernen
```

### 4.3 Texturgröße an tatsächliche Bildschirmgröße koppeln (Top-10 Punkt 7)

Die vier Figuren-GLBs liegen mit Gesamtgröße 560 KB bereits sehr klein; eine Texturgrößenprüfung pro Datei ist
ohne Entpacken des GLBs nicht direkt per `ls` möglich (die Textur ist eingebettet). Empfehlung bleibt als
Faustregel für künftige Importe: Figuren erscheinen im Spiel selten näher als ~2–4 m an der Kamera (Dorf-
Verfolgerkamera, NPC-Dialogdistanz `nearby`-Radius 4 m laut `src/npc/behavior.ts:21`), eine 512–768 px Textur
reicht für diese Bildschirmgröße; größere Quelltexturen (1K+) nur bei geplanten Nahaufnahmen (Finale/Trailer).
**Nicht geprüft, da Entpacken der GLB-Textur außerhalb des Auftragsrahmens (kein Download/Install nötig, aber
zusätzlicher Analyse-Schritt, der hier nicht gefordert war).**

---

## 5. NPC-Verhalten

### 5.1 Vorhandene Zustandsmaschine: Idle/Walk/React statt Look-At-Kopf

`createBehavior` (`src/npc/behavior.ts:14-49`) implementiert bereits eine kompakte Zustandsmaschine über
Modus-String (`idle`/`walk`/`run`/`laugh`/`talk`/`sing`), gesteuert durch drei Signale: Nähe zum Spieler
(`nearby`, Zeile 21), aktives Gespräch (`talking`) und eine zeitlich begrenzte Reaktion (`reactUntil`,
Zeile 16/22-30 – Ausweichen vor dem Schlitten o. ä.). Die Rotation zum Ziel läuft über einen gedämpften
Winkel-Diff (`Math.atan2(Math.sin(yaw - root.rotation.y), Math.cos(...))`, Zeile 39-41) statt direktem Yaw-Sprung
– das ist bereits der korrekte Weg, Wrap-Around bei ±π zu vermeiden (`atan2` auf Sinus/Kosinus-Differenz statt
reiner Winkel-Subtraktion).
✅ umgesetzt: `src/npc/behavior.ts:38-41` (gedämpfte Rotation zum Ziel/Spieler).

### 5.2 Top-10 Punkt 8 (Kopf-Look-At mit Winkel-Clamp) ist NICHT umgesetzt

Der aktuelle Code dreht den **gesamten Charakter** (`root.rotation.y`) zum Spieler/Ziel, es gibt keinen
separaten Kopf-Knochen oder Kopf-Zonen-Term im Shader, der unabhängig vom Körper zum Spieler blicken könnte
(anders als z. B. der `neck`/`head`-Zonen-Term in `figure-motion.ts:29-31,74-76`, der nur Idle-Wippen erzeugt,
keine Blickrichtung). Ein isoliertes Kopf-Look-At würde eine weitere Rotations-Uniform im `figBend`-Shader
brauchen (z. B. `figureGesture`-Kanal erweitern um Yaw/Pitch-Blick), das wäre ein Shader-Eingriff – **nicht
vorgenommen**, da „Spielcode nicht ändern“ Teil der Auftragsregel ist.

```ts
// Nicht umgesetzt – Vorschlag für eine künftige Iteration (kein Shader-Eingriff nötig,
// falls auf Körperebene statt Kopf-Zone gelöst):
const toPlayer = player.clone().sub(headWorldPos);
const yaw = MathUtils.clamp(Math.atan2(toPlayer.x, toPlayer.z) - bodyYaw, -MathUtils.degToRad(50), MathUtils.degToRad(50));
const pitch = MathUtils.clamp(Math.asin(MathUtils.clamp(toPlayer.y / toPlayer.length(), -1, 1)), -MathUtils.degToRad(20), MathUtils.degToRad(20));
// headBone.rotation.set(pitch, yaw, 0) – setzt ein Kopf-Bone oder eine zusätzliche Shader-Zone voraus.
```

**Bewertung:** Lohnt sich für Dialog-Nahsicht (NPCs mit Sprechblase, W5), aktuell schauen NPCs beim Reden nur
über die Körperrotation zum Spieler (siehe 5.1), was bei Dialogdistanz (`nearby`-Radius 4 m) für die geplanten
2–4-Zeilen-Sprechblasen ausreichend wirkt, aber bei sehr naher Kamera weniger lebendig als ein echter Kopf-Blick.
**Nicht umgesetzt**, R8-Empfehlung bleibt offen für Teil 3/SHOULD-Phase.

### 5.3 Ausweich-Verhalten ist vorhanden, aber grob

Das Ausweichen (`react()`, Zeile 16+22-30) bewegt den NPC geradlinig zurück zum ersten Wegpunkt
(`waypoints[0] ?? spot`), nicht entlang einer Fluchtrichtung vom Auslöser weg. Für die geforderten Szenarien
(Schlitten-Deflection, Rentier-Streicheln-Reaktion H1) reicht das, weil die NPC-Laufwege ohnehin kurz und
kreisförmig um einen festen Platz angelegt sind – ein fliehender NPC „zum Wegpunkt zurück“ sieht im Dorfkontext
nicht falsch aus, ist aber keine echte Fluchtrichtungsberechnung.
✅ umgesetzt (im Rahmen der Anforderung): `src/npc/behavior.ts:22-30`.

---

## 6. Spielerkamera / Eis / Schlitten

### 6.1 Maus-Pitch-Begrenzung ±35° (Top-10 Punkt 10, Schlitten)

Die Schlittensteuerung begrenzt den Nick-Winkel explizit auf ±35° (`MAX_PITCH = MathUtils.degToRad(35)`,
`src/gameplay/sleigh.ts:7`, angewendet in Zeile 63: `pitchTarget = MathUtils.clamp(pitchTarget + mousePitch,
-MAX_PITCH, MAX_PITCH)`). Das verhindert, dass die Maus den Schlitten senkrecht nach oben/unten kippen lässt,
was bei einem Rentiergespann unglaubwürdig wirken würde (Flugzeuge/Vögel begrenzen Nickwinkel aus ähnlichem
Grund – Strömungsabriss-Analogie, hier rein spielerisch als Plausibilitätsgrenze übernommen, keine echte
Aerodynamik simuliert).
✅ umgesetzt: `src/gameplay/sleigh.ts:7,63`.

### 6.2 Landehilfe: „Flare“ unter 2,5 m und 7 m/s

Realer Flugzeug-Flare-Begriff: Kurz vor dem Aufsetzen wird die Nase angehoben/die Sinkrate reduziert, um eine
sanfte Berührung statt hartem Aufprall zu erzeugen (Luftfahrt-Grundprinzip, siehe Quellen). Der Projekt-Code
übernimmt das Konzept als reine Spielhilfe, nicht als Aerodynamik-Simulation: Unterhalb `FLARE_HEIGHT = 2.5`
und `FLARE_SPEED = 7` m/s mit nicht-positivem Gas/Steigen wird automatisch eine sanfte Sinkrate statt der
normalen Flugformel erzwungen (`sleigh.ts:9,70,73,79-80`: `flaring = height < FLARE_HEIGHT && speed < FLARE_SPEED
&& throttle <= 0 && vertical <= 0`, danach `descent = -(0.36 + height * .8)` statt der freien Steig-/Sinkformel).
Das verhindert harte Bodenkontakte, ohne dass Spieler die Sinkrate exakt timen müssen.
✅ umgesetzt: `src/gameplay/sleigh.ts:9,70-73,79-81`.

### 6.3 Ausstiegs-Schwelle (`EXIT_SPEED`) ergänzt die Landehilfe

Der Schlitten erlaubt Aussteigen (`canExit`, Zeile 26) nur bei `grounded() && speed <= EXIT_SPEED` (2,5 m/s,
Zeile 10) – kombiniert mit der Flare-Hilfe (6.2) stellt das sicher, dass W4s Vorgabe „Landen + Aussteigen mit E“
nur in einem physikalisch plausiblen Zustand (am Boden, langsam) möglich ist, statt bei vollem Tempo mitten im
Flug.
✅ umgesetzt: `src/gameplay/sleigh.ts:10,26,42-44`.

### 6.4 Eis-Reibung: exponentielles Nachlaufen statt Vollstopp

Die Fußgänger-Bewegung auf Eisflächen (`onIce`, `src/gameplay/pond.ts:3-5`) nutzt in `player.ts:67-72` eine
geschwindigkeitsabhängige exponentielle Annäherung an die Zielbewegung (`velocity.lerp(movement, 1 -
Math.exp(-(x||z?4.5:1.65)*dt))`) statt direkter Geschwindigkeitszuweisung – das ist die gängige
framerate-unabhängige Formel für „Trägheit“ (Faktor `1-e^{-k·dt}` konvergiert zum Zielwert unabhängig von der
Framerate, k=4,5 beim aktiven Lenken, k=1,65 beim Ausrollen ohne Eingabe). Zusätzlich wird Restgeschwindigkeit
unter einer Schwelle (`velocity.lengthSq() < .18**2`) hart auf 0 gesetzt, um ewiges Mikro-Gleiten zu vermeiden.
Beim Kollisionskontakt auf Eis wird nur die blockierte Achse der Geschwindigkeit gekappt (Zeile 88-91:
`if (pos.x !== intendedX) velocity.x = 0`), nicht die gesamte Bewegung – das lässt den Spieler an einer Kante
„abdrehen“ statt abrupt zu stoppen, passend zum Rutsch-Charakter.
✅ umgesetzt: `src/gameplay/player.ts:67-72,88-91`, Eisfläche definiert in `src/gameplay/pond.ts:3-5`.

### 6.5 Sicht-/Fußgang-Skid-Rotation als visuelles Eis-Feedback

Zusätzlich zur Bewegungsphysik dreht sich das Modell leicht quer zur Laufrichtung, wenn Eis + Tempo vorliegen
(`skid`, `player.ts:105-106`: `MathUtils.damp(skid, icy && pace>.6 ? Math.sin(t*4)*.22 : 0, 8, dt)`, addiert auf
`root.rotation.y`). Das ist eine reine Kosmetik-Ergänzung (kein Teil der Bewegungsberechnung selbst), die den
Rutsch-Eindruck zusätzlich zur Trägheitsformel verstärkt, ohne die Kollisionsauflösung zu beeinflussen.
✅ umgesetzt: `src/gameplay/player.ts:105-106`.

### 6.6 Kamera-Headbob ist eine Y-Oszillation der Figur, nicht der Kamera selbst

Top-10 Punkt 10 nennt „Kamera-Headbob“; der Projekt-Code setzt das indirekt um, indem die **Spielfigur** beim
Laufen/Rennen auf der Y-Achse oszilliert (`player.ts:111`: `santa.root.position.y += mode==='run'||mode==='walk'
? Math.abs(Math.sin(t*(mode==='run'?14:9))) * .12 : 0`), und die Kamera folgt im 3rd-Person-Modus relativ zum
Spielfigur-Blickpunkt (`cameraPose`, `player.ts:30-49`). Im First-Person-Modus (`state.data.view === 'first'`)
läuft die Kamera direkt auf Augenhöhe (`eye`, Zeile 33), **ohne** diesen Y-Versatz separat auf die Kamera
anzuwenden – echter Headbob im Ego-Modus (Kamera selbst wippt) ist **nicht umgesetzt**. Der Effekt ist beim
3rd-Person-Modus durch die Figurbewegung indirekt sichtbar, im First-Person-Modus fehlt er komplett.

```ts
// Nicht umgesetzt – Vorschlag, First-Person-Headbob analog zum 3rd-Person-Lauftakt zu ergänzen
// (player.ts:30-49, cameraPose): im first-Zweig fehlt bislang ein äquivalenter Y-Term.
if (state.data.view === 'first' && (mode === 'walk' || mode === 'run')) {
  position.y += Math.abs(Math.sin(t * (mode === 'run' ? 14 : 9))) * .05; // kleinerer Betrag als 3rd-Person (.12)
}
```

**Bewertung:** Niedrig/Niedrig – kleine Ergänzung, aber bewusst nicht vorgenommen, da „Spielcode nicht ändern“
Teil dieses Auftrags ist; als klar lokalisierte Lücke für die nächste Gameplay-Iteration dokumentiert.

### 6.7 Kuppel-Umlenkung (W4) als sanfte Richtungs-Korrektur statt harter Wand

Die Kuppel-Begrenzung (`sleigh.ts:91-110`) prüft den Radialabstand zum Globus-Zentrum (`layout.FLY_RADIUS`) und
beginnt bereits 2,5 m vor der Grenze, die Flugrichtung sanft nach innen zu drehen (`heading.addScaledVector(normal,
-outward * Math.min(1.7, 12*dt*MathUtils.smoothstep(r, limit-2.5, limit)))`, Zeile 96), statt den Schlitten beim
Erreichen der Kuppel abrupt zu stoppen. Bei frontalem Anflug (`heading.dot(normal) > .85`) wird zusätzlich eine
feste Kurvenrichtung erzwungen (Zeile 98), damit der Schlitten nicht in der Grenze „festklebt“. Das erfüllt
W4s „Kuppel-Umlenkung“ mit einem spürbaren, aber nicht harten Übergang.
✅ umgesetzt: `src/gameplay/sleigh.ts:91-110`.

---

## Quellen (Teile 2–6)

- RobotForge – „Quadruped locomotion: gaits and phase diagrams“ (Trab/Schritt/Pace/Bound, Phasenoffset φᵢ je Bein): https://robotforge.org/tutorials/mobile-legged/quadruped-gaits
- Stuart Sumida – „Locomotion Images“ (vierbeinige Gangarten, Diagonalkopplung beim Trab, biomechanische Referenz für Animatoren): https://www.stuartsumida.com/ANIMATION/LocomotionImages.pdf
- CGI Academy Hub – „Quadruped animation: walk, trot and gallop cycles“ (Takt-/Fußfolge-Übersicht je Gangart): https://cgiacademyhub.com/blog/animacion-cuadrupedos-3d
- Wikipedia – „Horse gait“ (Trot als Zwei-Takt-Diagonalgang, Begriffsdefinitionen): https://en.wikipedia.org/wiki/Horse_gait
- glTF-Transform Dokumentation – CLI-Befehlsübersicht (`inspect`, `resize`, `meshopt`, `prune`, nur per `npx` ohne globale Installation): https://gltf-transform.dev/cli
- Khronos glTF-Sample-Viewer / glTF 2.0 PBR-Guide (bereits in Teil 1 referenziert, hier für Meshopt-Extension-Kontext erneut relevant): https://github.com/KhronosGroup/glTF-Sample-Viewer
- three.js Docs – `MathUtils.damp` (framerate-unabhängige exponentielle Annäherung, Grundlage der Eis-Reibungsformel und der Schlitten-Dämpfung): https://threejs.org/docs/#api/en/math/MathUtils.damp
- MDN Web Docs – „Pointer Lock API“ und `MouseEvent.movementX/movementY` (Grundlage der Maus-Delta-Steuerung in Schlitten und Spielerkamera): https://developer.mozilla.org/de/docs/Web/API/Pointer_Lock_API
- Allgemeines Luftfahrt-Grundprinzip „Flare“ (Landephase mit reduzierter Sinkrate vor Bodenkontakt) als Namensgeber/Analogie für die Schlitten-Landehilfe, hier rein als Spielmechanik ohne Aerodynamik-Simulation übernommen – keine einzelne Quelle zitiert, allgemeines Luftfahrt-Fachvokabular.
- Projekt-Referenz: `src/world/figure-motion.ts` (Zonen-Deformation, Rentier-Gelenkkette, `customProgramCacheKey`), `src/gameplay/sleigh.ts` (Maus-Pitch, Flare, Kuppel-Umlenkung), `src/gameplay/player.ts` + `src/gameplay/pond.ts` (Eis-Reibung, Skid-Rotation, Lauf-Y-Versatz), `src/npc/behavior.ts` (Zustandsmaschine, gedämpfte Rotation), `src/world/models.ts` (Meshopt-Decoder).
