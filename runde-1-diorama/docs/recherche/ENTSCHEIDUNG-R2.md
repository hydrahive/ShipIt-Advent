# Lead-Entscheidung zu den Dossiers C–F (R2-LOOK, Phase 0)

Stand 01.12.2026 ~16:45 CET · Projekt-Agent / Lead · Grundlage: `C-filmlook.md`, `D-almhuette-licht.md`, `E-schnee-winterdorf.md`, `F-physik.md`
Maßstab: Mittel-Qualität 60 FPS auf einem Mittelklasse-Laptop. Gemessen werden kann nur auf einer RTX 5060 Ti, deshalb gilt für Mittel ein Zusatzbudget von **≤ 2 ms** pro Phase über dem heutigen Stand. Freeze ist Mi 20:00.

## C – Filmlook
| Technik | Entscheidung | Phase | Warum |
|---|---|---|---|
| Neutral-Tonemapping + eigener Finish-Pass | **behalten** | – | Hat sich bewährt (Paarvergleich #045), N8-Nebel bleibt behoben |
| LUT-Grading, selbst erzeugte 3D-Textur, warm innen / kalt außen mit Überblendung beim Einflug | **bauen** | 4 | Ein gemeinsamer Look für Hütte und Dorf (K10), ≈0,3 ms |
| Mini-DoF (eigener CoC-Pass) auf Mittel, `BokehPass` auf Hoch | **bauen** | 2 + 4 | Die Schärfeverlagerung Raum → Kugel ist Kern von Phase 2. Auf Mittel nur die günstige Variante. |
| `FilmPass` | **nicht** | – | Doppeltes Korn mit `finish.ts` |
| Lichtstärken in physikalischen Einheiten (Kerze, Feuer, Fenster) | **bauen** | 1 | Ohne Mehrkosten, Voraussetzung für „jede Helligkeit hat eine Quelle“ |
| `GTAOPass` | **nur Hoch** | 4 | 3–6 ms sprengen das Mittel-Budget |
| `SSAOPass` | **nicht** | – | Kontakt-AO in Hütte (Lightmap) und Dorf (Vertexfarbe bzw. Figuren-Decal) deckt Mittel ab |
| Brennweiten (35/50/85 mm, `setFocalLength`) und Dolly-Fahrten | **bauen** | 1 (Sitzkamera ~35 mm) + 2 (Einflug) | Kostenlos, wirkt stark „Kino“ |

## D – Almhütte bei Nacht
| Technik | Entscheidung | Phase | Warum |
|---|---|---|---|
| Lightmap für statische Hüttengeometrie (`ProgressiveLightMap`/`…GPU`, einmalig beim Laden) | **bauen, sobald der Raum steht (1b)** | 1b | Weiche, aus jedem Blickwinkel stimmige Grundbeleuchtung ohne Laufzeitkosten. Ersetzt die eingebrannten Tischschatten (K5). Backzeit messen, Ziel < 300 ms. |
| Punktlicht-Schatten (Kamin, 6-Pass-Cubemap) | **nur Hoch**, ein Licht. Auf Mittel Spot-Schatten Richtung Raum (1 Pass) | 1 | 4–8 ms auf Mittel sind zu teuer. Der Spot deckt die Hauptschatten im Blickfeld ab. |
| Feuerlicht ~1900 K mit Flacker-Rauschen, Glut, Funken | **bauen** | 1 | Herz des Raums, ≈0,3 ms |
| Kaminrauch volumetrisch | **nicht**. Kurze Billboard-Rauchfahne im Schacht nur auf Hoch. | – | Man sieht den Schacht kaum, schlechtes Verhältnis von Kosten zu Nutzen |
| Eisblumen und Beschlag (FBM-Maske im Glas-Material) | **bauen** | 1 | K4, ≈0,2 ms |
| Fenster-Außenszene mit echter Parallaxe | **bauen** | 1 | K4 |
| Holz, Stein, Wolle als PBR, selbst erzeugt | **bauen** | 1 | K1, keine Download-Assets |

## E – Schnee und Winterdorf
| Technik | Entscheidung | Phase | Warum |
|---|---|---|---|
| Laternen-Lichtkegel (Fake-Volumen, ein InstancedMesh) | **bauen, Priorität 1 im Dorf** | 3 | Stärkster Einzeleffekt für „Filmstandbild“, 1 Draw Call |
| Bodennebel-Patches (Höhen-Falloff in `villageAtmosphere.ts`) | **bauen** | 3 | Kaschiert den Horizont und den Waldrand, ≈0,1 ms. N8-Schleier-A/B ist Pflicht (`fog-ab.mjs`). |
| Schnee-Glitzer, Fake-Subsurface | **bauen** (Glitzer gibt es schon, verfeinern) | 3 | ≈0,2 ms |
| Schneelast auf Dächern und Ästen | **bauen** | 3 | K7, instanziert |
| Fernbäume als Impostor (LOD) | **bauen** | 3 | Spart 60–90 Draw Calls, die das Dorf für Dichte braucht (Waldrand, Zäune, Brunnen, Marktstand) |
| Fußspuren vertiefen (Decal) | **bauen** | 3 | Statt verformbarem Schnee |
| Verformbarer Schnee (Heightmap-RT) | **nicht** | – | 0,8–1,5 ms plus Risiko, die Decal-Variante reicht |
| Alpine Fassaden (Lüftlmalerei, Holzbalkone) | **bauen, wenn Zeit bleibt** | 3 | K7 „echte Modelle“, aber nach Licht und Dichte |
| Glitzer-Partikel | **nur Hoch** | 3 | Overkill auf Mittel |

## F – Physik
| Technik | Entscheidung | Phase | Warum |
|---|---|---|---|
| Rapier 0.12 | **nicht** | – | Nicht in `package.json`, das Addon lädt zur Laufzeit per CDN eine andere Version (Verbot: Backend/Download, Risiko für den statischen Build), +1,4 MB WASM |
| three-mesh-bvh | **nicht** | – | Nicht installiert, Download verboten |
| Eigene analytische Kollision (Höhenfunktion + Kreis-Resolve) | **behalten und erweitern** | 3 | Deckt „Kollision am Gelände“ und „Open World bis zur Glaswand“ (K9) ab. Prüfen, dass keine unsichtbaren Sperren vor der Glaswand liegen. |
| Wind im Vertex-Shader (Tannen, Stoff) | **bauen** | 3 | ≈0,05 ms |
| Schnee fällt von angestoßenem Ast | **bauen, wenn Zeit bleibt** | 3 | K9 nennt es ausdrücklich. Kleiner Partikel-Burst aus dem vorhandenen Pool. |
| Flüssigkeitspartikel und Wirbel-Nachlauf (Kugel) | **vorhanden, nur Parameter** | 2 | Dossier A ist umgesetzt |
| Schlitten mit Trägheit | **vorhanden** | – | `sleigh.ts` dämpft speed, vy und roll |

## Ablauf ab jetzt
1. **Phase 1:** Die Hütte (051) und die Kamera (052) laufen bzw. werden gemergt. Danach folgt die Kritik-Runde 1. Die Nachbesserung 1b enthält Lightmap, physikalische Einheiten und Spot-Schatten für Mittel.
2. **Phase 2:** Übergang mit Mini-DoF bzw. Schärfeverlagerung, Dolly-Einflug, Brechung und Hütte unscharf aus dem Dorf (H5 auf die Hütte umgestellt).
3. **Phase 3:** Dorf mit Lichtkegeln, Bodennebel, Schneelast, Impostor-Waldrand, Dichte, Wind, Figuren matt und mit Atemwolken.
4. **Phase 4:** LUT-Grading, AO auf Hoch, Abgleich der Qualitätsstufen.
Jede Phase bekommt 3 feste Kamerapunkte, die Kritik von `schneekugel-kritik` (≥ 8, höchstens 3 Runden) und die volle Technik-Abnahme (K12).
