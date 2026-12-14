# 030 · Phase G: Hütte als echte 3D-Szene (Technik der Schneekugel-Kaminstube aus R1) – 14.12.2026 02:20 CET
Empfänger: schneekugel-world · Worktree `_wt/r3-world-huette3d` (neu, von main), Branch `r3/world/huette3d` · Log `01-world.md`
Abnahme: H1, H2, H3, T2, T4

## Auftraggeber (wörtlich, N66, 14.12. 02:10)
> das mit dem feuer ist nicht schln das sieht man das es overlay ist, da war die technik des zimmer der shcneekugel viel schöner

und weiterhin N64 (Berghütte, Kamin in der Ecke, alter Holzbackofen, großer Holztisch vor uns mit Mehl und Backkleinigkeiten, nicht zu voll, Weihnachtsbaum mit Zuckerstangen, Lametta und handgemachtem Schmuck, viele kleine Animationen in Kamin und Ofen).

## Lead-Entscheidung
Die 2,5D-Hütte (Bild + WebGL-Overlay, Auftrag 022) wird durch eine **echte Three.js-Szene** ersetzt, gebaut wie die Kaminstube der Schneekugel in Runde 1. Das Feuer ist Geometrie im Kamin, mit eigenen Lichtquellen, die Steine, Boden, Tisch und Buch beleuchten. Verdeckung und Schatten stimmen. Bausteine werden aus R1 (und, wo passend, R2) **kopiert, nicht verlinkt** (Workflow 08). Der Quell-Commit kommt ins Log.

## Quellen zum Kopieren (lesen, dann gezielt übernehmen)
- `runde-1-diorama/src/world/cabin/` (`fire.ts` Feuer-Shader mit Flammenzungen, `lights.ts`, `room.ts`, `materials.ts`, `propsMasonry.ts`, `propsWood.ts`, `propsFinish.ts`, `window.ts`, `shadowDepth.ts`, `environment.ts`), dazu `../craft.ts`, `../spruce.ts`, `../walnut.ts`, `../startTextures.ts` soweit nötig. Texturen aus `runde-1-diorama/public/textures/` (innen/realismus) **gezielt** kopieren, Gesamtzuwachs ≤ 6 MB.
- `runde-2-minigame/src/world/` (`fireplace.ts`, `lighting.ts`, `tree*.ts` mit Kerzenbaum, Schmuck, Lametta; `window.ts` mit Winterlandschaft) für Weihnachtsbaum und Fenster.
- `runde-1-diorama/src/fx/post.ts` (Bloom bzw. Tonemapping) bei Bedarf.

## Ziel
`src/huette/**` neu als 3D-Bühne im Canvas `#huette` (z -1, `pointer-events:none`). Bestehende Exporte bleiben: `init()`, `window.__R3__.huette.anker()`, CSS-Variablen `--buch-x/--buch-y/--buch-b/--flucht-y`. Diese werden jetzt aus der **projizierten 3D-Tischfläche** berechnet (die Mitte der Tischplatte und die Kamera ergeben Lage und Perspektive für das DOM-Buch von engine). Es gibt nur einen Renderer, nichts wird mit anderen Modulen geteilt.
1. **Raum:** altmodische Berghütte aus Holz (Balken, Bretterwände, Holzdecke), **Kamin in der Ecke** (Stein, Sims, Holzscheite, Feuer aus R1 `fire.ts` mit Glut, Funken und Rauch), **alter Holzbackofen** bzw. gemauerter Ofen mit Gusstür, Glut sichtbar und flackernd (eigene PointLight, ggf. Shader-Glut wie R1), Hitzeflimmern optional, **Weihnachtsbaum** (aus R2 übernehmen: Kerzen, Strohsterne, rote Äpfel, Lametta-Glanz, **Zuckerstangen** ergänzen), kleines **Fenster** mit Schneetreiben bzw. Nacht.
2. **Tisch vorne:** großer alter Holztisch, Kamera in Stehhöhe, leicht nach unten blickend, als würden wir davor stehen. Tischplatte mit **Mehlstaub** (Textur bzw. Decal), **Backkleinigkeiten am Rand, nicht zu voll** (Nudelholz, 2–3 Ausstecher, Schüssel, Eier, Zimtstangen, Sternanis, Butter auf Papier, Tannenzweig), einfache Geometrie mit guten Materialien. Die **Tischmitte bleibt frei** für das Buch.
3. **Licht:** Feuer und Ofen als flackernde PointLights (Schatten nur vom Kaminlicht, Qualitätsstufe), Kerzenlichter am Baum (max. 3 echte Lichter, Rest emissiv, wie R2), kaltes Mondlicht durchs Fenster, Tonemapping/Bloom wie R1. **Der Lichtschein des Feuers trifft Tisch und Buchbereich**, das Buch bekommt die gleiche Flacker-Helligkeit als dezentes Overlay (vorhandene Variable bzw. Klasse aus 022 weiterverwenden).
4. **Animationen** (H2, ≥ 10): Flammen, Glut, Funken, Rauch, Lichtflackern, Ofenglut, Baumkerzen flackern, Lametta-Glanz, Schmuck pendelt leicht, Fensterschnee, Mehlstaub im Licht (wenige Partikel), sanfte Kamera-Parallaxe (≤ 2 cm bzw. 1° bei Maus/Gyro).
5. **Leistung:** Desktop 60 FPS, Handy ≥ 30 FPS (Stufen: Pixelratio, Schatten aus, weniger Partikel), < 120 Draw Calls, verborgener Tab → Pause, `prefers-reduced-motion`/`html[data-ruhe]` → ein Standbild rendern und anhalten. **Rückfall:** Ist kein WebGL2 da oder bleibt das Handy auf der niedrigsten Stufe unter 24 FPS, wird das gemalte Bild aus 019 mit der alten Effektschicht (022) gezeigt. Den Code von 022 dafür als `src/huette/rueckfall/` behalten.
6. Hochformat (Handy): dieselbe Szene mit anderer Kamera (höher, steiler), damit Tisch und Buch unten und Kamin bzw. Baum oben im Bild sind.

## Abnahme (R-GPU, R019)
GPU-Bilder Desktop, Tablet quer, Handy (mit Buch, also mit main-Stand integriert), dazu eine 10-Bilder-Sequenz des Feuers. **Verblindeter A/B** gegen den aktuellen Stand (2,5D aus 022) für Desktop und Handy, Frage: „Welche Szene wirkt mehr wie eine echte, gemütliche Berghütte, in der das Feuer wirklich brennt und den Raum beleuchtet?“, Übernahme bei 2/2 „nachher“. Zusätzlich Mängel-Checkliste: Kamin in der Ecke, Holzbackofen, Baum mit Zuckerstangen, Lametta und Handgemachtem, Fenster mit Schnee, Tisch mit Mehl und Kleinigkeiten, freie Mitte, Feuerlicht auf Tisch, **keine Menschen**. `tests/huette.mjs` angepasst (FPS, Draw Calls, Anker plausibel, Pause, Ruhemodus, Rückfall per `?huette=bild`) und grün.

## Zuschnitt
Groß. **Commit nach jedem Schritt** (Raum + Kamera → Kamin + Feuer → Ofen → Baum → Tisch + Requisiten → Licht/Post → Leistung/Rückfall → Tests). Bei Zeitnot Teilstand committen und melden, der Rest geht als Folgeauftrag an dich.

## Besitz
`src/huette/**`, `src/styles/huette.css`, `public/textures/huette/**` (kopierte Texturen), `tests/huette.mjs`. NICHT `public/bilder/huette/**` (bleibt als Rückfall), `src/book`, `src/deko`.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `world-huette3d`. Skill `shipit-testlauf` (GPU-Messung exklusiv).
