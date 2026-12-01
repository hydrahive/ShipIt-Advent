# Dossier C – Filmlook: Tonemapping, Grading, Tiefenschärfe, Bloom, AO, Kinokamera

Auftrag: `ai-log/prompts/050C-recherche-C.md` · Abnahme: **K0** · Agent: `schneekugel-recherche` / Recherche
Stand: 01.12.2026. Zielumgebung: three.js **r187** (WebGL2), `node_modules/three/examples/jsm/` geprüft, keine neuen Pakete.
Bezug: Auftraggeber-Wunsch „spielbarer Weihnachtsfilm“ (R2-LOOK/K10–K12). Heutiger Stand gelesen: `src/fx/post.ts`
(ScaledBloom + eigener Finish-Pass), `src/fx/finish.ts` (Aberration/Korn/Split-Toning/S-Kurve, rein als ShaderPass
nach OutputPass-Logik), `src/core/app.ts` (NeutralToneMapping, Exposure 1,0, `PerspectiveCamera` mit `layout.DESK_CAMERA.fov`).

## 1. Kurzfazit

Der eigene Finish-Pass deckt Korn, Vignette, Aberration und eine einfache Split-Toning-S-Kurve bereits günstig ab
(ein Shader, ein Draw Call) – das bleibt die Basis. Für den Filmlook fehlen vor allem: Tiefenschärfe (aktuell keine),
ein zweites, kräftigeres Grading über eine LUT (per Code erzeugt statt Datei), und Ambient Occlusion fürs Dorf
bei Nacht (GTAO ist auf Mittel zu teuer, SSAO/GTAO nur „Hoch“). Tonemapping bleibt NeutralToneMapping (AgX
entsättigt die blaue Stunde, siehe `app.ts:33`). Kamerafahrten/Brennweite betreffen nur FOV-Werte, kein Zusatz-FX.

## 2. Empfehlungstabelle

| Technik | Wirkung | Kosten (ms Mittel / Draw Calls / MB) | Empfehlung | three-Klasse / Datei |
|---|---|---|---|---|
| Tonemapping Neutral (bleibt) | Filmisches Weiß/Schwarz, kein Clipping | 0 ms (im Shader der OutputPass-Stufe enthalten) / +0 / 0 MB | **bauen (bereits da)** | `renderer.toneMapping`, `app.ts:33` |
| LUT-Grading per `LUTPass` + selbst erzeugte 3D-Textur | Konsistenter „Kino“-Grade (warm innen/kalt außen, K10) | ≈0,2–0,4 ms (1 Textur-Lookup je Pixel) / +1 Pass / +0,1–1 MB (3D-Textur 16³–33³) | **bauen** | `three/addons/postprocessing/LUTPass.js`, `Data3DTexture` |
| Eigenes Split-Toning/S-Kurve (bleibt, `finish.ts`) | Warm/Kalt je nach Spielzustand, Korn, Vignette, Aberration | ≈0,3 ms (ein ShaderPass, bereits gemessen im Composer) / +0 (ersetzt keinen Pass) / 0 MB | **bauen (bereits da)** | `src/fx/finish.ts` |
| Tiefenschärfe `BokehPass` | Fokus auf NPC/Dialog, Hintergrund weich – Filmwirkung stark | ≈1,5–3 ms (2 Zusatzpässe: CoC + Blur, je Bildschirmauflösung) / +2 Pässe / 0 MB | **Hoch-only**, auf Mittel eigene günstige Variante | `three/addons/postprocessing/BokehPass.js` |
| Eigene CoC-Mini-DoF (nur Nahbereich Kugel/Dialog) | Leichte Unschärfe vorne/hinten ohne vollen Bokeh-Kreis | ≈0,4–0,6 ms (1 Pass, kleiner Kernel 5×5) / +1 Pass / 0 MB | **bauen (Mittel)** | neuer `ShaderPass` in `src/fx/` |
| `FilmPass` (Korn/Scanlines) | Zusätzliches Filmkorn, Graustufen-Option | ≈0,1 ms, aber **doppeltes Korn** mit `finish.ts` | **nicht** (Redundanz) | `three/addons/postprocessing/FilmPass.js` |
| Bloom mit physikalischen Einheiten (lm/cd) | Realistische Lichtstärken für Kerze/Feuer/Fenster | 0 ms Zusatzkosten (nur Setup: `intensity` in Candela, `power` bei Point/SpotLight) | **bauen** (nur Setzen der Werte) | `PointLight.power/intensity`, Glühbirne-Vorbild in three-Docs |
| `GTAOPass` (Ground-Truth AO) | Weiche Kontaktschatten, Tiefe im Dorf bei Nacht | ≈3–6 ms Mittel-Auflösung (G-Buffer + Poisson-Denoise, mehrere Zusatzpässe) / +4 Pässe, 2× Draw (Depth+Normal) / 0 MB | **Hoch-only** | `three/addons/postprocessing/GTAOPass.js` |
| `SSAOPass` (Hemisphere-Kernel) | Günstigere, gröbere AO-Näherung | ≈1–2 ms / +2 Pässe, 2× Draw / 0 MB | **Mittel möglich, aber unnötig** (Kontaktschatten schon analytisch, s. Dossier A #6) | `three/addons/postprocessing/SSAOPass.js` |
| Kinokamera: Brennweite via `setFocalLength`/`filmGauge` | 35/50/85 mm-Charakter statt reinem FOV-Zahlenwert | 0 ms (reine Mathematik auf der Kamera) | **bauen** | `PerspectiveCamera.setFocalLength()`, `filmGauge` |
| Dolly/Schärfeverlagerung bei Zustandswechsel | Filmische Kamerafahrten (Einflug, Dialogstart) | 0 ms (Tweens auf `camera.position`/`focus`-Uniform) | **bauen** | eigener Tween in `src/core/app.ts` bzw. State-Machine |


## 3. Technik-Abschnitte mit TS-Skizzen

### 3.1 Tonemapping Neutral (Bestand, keine Änderung)
Bleibt wie gemessen: NeutralToneMapping hält Sättigung in der blauen Stunde (Lead #033: 24,6 → 96,8 Sättigungspunkte
mit AgX wären verloren gegangen). Exposure 1,0 bleibt Referenz für alle weiteren Grading-Schritte, damit die LUT
nicht gegen eine zweite, wandernde Belichtung ankämpfen muss.

```ts
// bereits in app.ts:33 – keine Änderung nötig, nur Referenz für Dossier
renderer.toneMapping = NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
```

### 3.2 LUT-Grading per selbst erzeugter 3D-Textur (kein Download)
`LUTCubeLoader`/`LUTImageLoader` brauchen eine Datei – stattdessen die 3D-Textur direkt im Code aus kleinen Kurven
berechnen (z. B. 9³ oder 17³ Stützpunkte, trilinear interpoliert von der GPU). So bleibt alles „selbst erzeugt“
(keine Downloads, R2-LOOK-Regel). Grading warm innen (K10) als Beispiel: Schatten leicht blau, Lichter leicht orange.

```ts
import { Data3DTexture, RGBAFormat, FloatType, LinearFilter } from 'three';
import { LUTPass } from 'three/addons/postprocessing/LUTPass.js';

function buildWarmCoolLut(size = 17) {
  const data = new Float32Array(size ** 3 * 4);
  for (let b = 0; b < size; b++) for (let g = 0; g < size; g++) for (let r = 0; r < size; r++) {
    const i = (r + g * size + b * size * size) * 4;
    const l = (r + g + b) / (3 * (size - 1)); // grobe Luminanz als Stützwert
    data[i] = r / (size - 1) + (1 - l) * -0.02 + l * 0.03; // Schatten kühler, Lichter wärmer
    data[i + 1] = g / (size - 1);
    data[i + 2] = b / (size - 1) + (1 - l) * 0.03 + l * -0.02;
    data[i + 3] = 1;
  }
  const tex = new Data3DTexture(data, size, size, size);
  tex.format = RGBAFormat; tex.type = FloatType; tex.minFilter = tex.magFilter = LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
// composer.addPass(new LUTPass({ lut: buildWarmCoolLut(), intensity: 0.6 }));
```
Quelle: `three/examples/jsm/postprocessing/LUTPass.js` (Konstruktor `{lut, intensity}`), `Data3DTexture`-API.

### 3.3 Eigene Mini-DoF statt BokehPass (Mittel-Budget)
Statt der vollen Bokeh-Pipeline (CoC-Pass + Kreis-Blur, 2 Zusatzpässe) reicht für Dialogszenen ein einzelner
Pass mit kleinem, radial gewichtetem Blur, der nur bei `state === 'interior'`/Dialog aktiv wird (Taste E, NPC-Gespräch).
Fokuspunkt = NPC-Distanz, Schärfebereich schmal. Kosten bleiben bei einem ShaderPass (~0,5 ms).

```ts
// Depth aus RenderPass.depthTexture lesen, CoC = |depth - focusDepth| * scale, dann 4 Tap-Blur
uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, focusDepth: { value: 0.5 }, scale: { value: 1.2 } }
// fragmentShader: float coc = clamp(abs(linearDepth(tDepth) - focusDepth) * scale, 0.0, 1.0);
//   gl_FragColor = mix(texture2D(tDiffuse, uv), blur4Tap(tDiffuse, uv), coc);
```
Quelle: `three/examples/jsm/postprocessing/BokehPass.js` (Vorbild für CoC-Berechnung, `focus/aperture/maxblur`-API).


### 3.4 Bloom mit physikalischen Lichtstärken
Three.js hat seit r155 keine `physicallyCorrectLights`-Flag mehr nötig – Lichtberechnung ist standardmäßig
photometrisch (Watt-/Candela-basierte `intensity`/`power`). Für den Filmlook reicht, die Lichtwerte unserer
Kerze/Lampe/Feuer in sinnvollen Candela-Bereichen zu setzen, damit `UnrealBloomPass`-Schwelle (aktuell 1,02,
`post.ts:21`) echte Lichtquellen trifft statt diffuses Weiß.

```ts
// PointLight.intensity ist seit r155 in Candela (cd), power in Lumen (lm) für Punktlichter:
candleLight.intensity = 8;      // kleine Flamme, warmes Licht, kaum Streuung
fireLight.intensity = 40;       // Kaminfeuer, dominant im Raum
fireLight.color.setHSL(0.06, 0.9, 0.55); // ~1900 K warmorange
// Bloom-Schwelle bleibt 1.02 HDR-Linear (post.ts) – trifft nur Pixel über dieser Helligkeit.
```
Quelle: three.js Docs `PointLight` (`intensity`/`power`-Umrechnung `power = intensity * 4π`), `post.ts:21`.

### 3.5 Kinokamera: Brennweite statt freiem FOV
`PerspectiveCamera.setFocalLength(mm)` nutzt `filmGauge` (Standard 35 mm Kleinbild) und berechnet daraus `fov`.
Für Dialogszenen (NPC-Nahaufnahme) 50–85 mm (enger, weniger Verzerrung), für Dorf-Übersicht/Schlittenflug 24–35 mm
(weiter, mehr Raumgefühl). Dolly = Positions-Tween, Schärfeverlagerung = `focus`-Uniform der Mini-DoF (3.3) tweenen.

```ts
camera.filmGauge = 35; // Kleinbild-Referenz, three Default
camera.setFocalLength(50); // Dialog: 50mm ≈ „natürliche" Perspektive
// Übergang: gsap.to(camera, { }) o.ä. vermeiden (keine neue Lib) – eigener Tween über dt:
focalMm = MathUtils.damp(focalMm, targetMm, 4, dt); camera.setFocalLength(focalMm);
```
Quelle: `three/src/cameras/PerspectiveCamera.js` (`setFocalLength`, `filmGauge`, `getEffectiveFOV`).

## 4. Referenzbilder (beschrieben, keine Bilddateien)

1. **„Kodak Portra Grading Chart“** – typische Beschreibung: Schatten leicht türkis/grün, Lichter warm-orange,
   sanfte Kontrastkurve ohne harte Clips. Wichtig: Trennung Schatten/Licht-Farbton, nicht gesamte Szene einfärben.
2. **Standbild „The Polar Express“ (Kaminfeuer-Szene, beschrieben aus Rezensionen)** – warmes orangenes
   Vordergrundlicht, kühles Blau durch Fenster im Hintergrund, starker Kontrast zwischen beiden Zonen (K10-Vorbild).
3. **„Shallow DoF Dialogue Shot“ (generische Kino-Nahaufnahme)** – Gesicht scharf, Hintergrund stark verschwommen
   (Bokeh-Kreise an Lichtpunkten), Fokusebene sehr schmal – zeigt, warum volle `BokehPass`-Qualität nur „Hoch“ lohnt.
4. **„Golden Hour Establishing Shot“ (Luftaufnahme Dorf bei Dämmerung)** – lange Schatten, Bloom an Fensterlichtern,
   leichter Dunst nahe Boden – Referenz für Bloom-Schwelle + AO-Kontaktschatten-Zusammenspiel.
5. **„35mm vs 85mm Portrait Comparison“ (Fotografie-Lehrbeispiel)** – zeigt Unterschied Gesichtsverzerrung/
   Hintergrundkompression zwischen Brennweiten, Begründung für `setFocalLength`-Ansatz in 3.5.

## 5. Quellen

- three.js Docs, `PerspectiveCamera` (`setFocalLength`, `filmGauge`, `getEffectiveFOV`) – lokal `node_modules/three/src/cameras/PerspectiveCamera.js:106-209`.
- three.js Docs, Renderer-Konstanten (`NoToneMapping` … `NeutralToneMapping`) – lokal `node_modules/three/src/constants.js:423-483`.
- `node_modules/three/examples/jsm/postprocessing/{GTAOPass,SAOPass,SSAOPass,BokehPass,FilmPass,LUTPass,OutputPass}.js` (Konstruktor-Doku-Kommentare, Stand r187).
- `node_modules/three/examples/jsm/loaders/{LUTImageLoader,LUTCubeLoader,LUT3dlLoader}.js` (bestätigt: LUT-Pipeline existiert, aber Loader erfordern Datei – daher 3.2 ohne Loader).
- threejsdemos.com, „Three.js Ambient Occlusion (GTAO vs SSAO)“ (Web, 01.12.2026) – Kostenprofil GTAO (G-Buffer + Poisson-Denoise, mehrere Pässe, Auflösungsabhängig) vs. SSAO (günstiger, gröber), bestätigt Empfehlung Hoch-only.
- threejsroadmap.com, „Draw Calls: The Silent Killer“ (Web, 01.12.2026) – Begründung, warum Zusatzpässe (GTAO: Depth+Normal-Rendering) die Draw-Call-Zahl verdoppeln.
- Projektintern: `src/fx/post.ts`, `src/fx/finish.ts`, `src/core/app.ts` (Stand 01.12.2026, Lead #033/#038), `docs/recherche/A-kugel-physik.md` (Tonemapping-Entscheidung, PMREM-Setup).
