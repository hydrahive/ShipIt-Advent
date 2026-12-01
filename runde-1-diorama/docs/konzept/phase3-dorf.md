# Phase 3 – Dorf: 5 Maßnahmen und Gesamtzeitplan (Konzept, kein Code)

Stand 01.12.2026, schneekugel-endabnahme. Grundlage: Lead-Bildurteil GPT-5 zu `r9-dorf.png` (6/5/5/4/4) und `r9-nikolaus.png` (5/4/5/4/3). Keine eigene Bildanalyse, keine Messung, alle ms geschätzt.

## 1. Mängel nach Wirkung
1. **Schnee** (größte Fläche im Bild): glänzt wie Eis, zu blau, Kachel- und Spurwiederholung am rechten Hang. Drückt Material.
2. **Erdung:** Baumfuß, Laternenfüße und Schneemann schweben, kein Kontaktschatten. Drückt Tiefe.
3. **Licht und Laternen:** Figuren frontal hell ohne Quelle, Laternen ohne Lichtfleck und Hof, der Mond modelliert nicht. Drückt Licht und Film.
4. **Fenster:** flache Leuchtflächen, alle gleich. Wände und Metall wirken wie Plastik.
5. **Maßstab:** Laternen zu groß, Christbaumkugeln kopfgroß, Figuren spielzeugklein.
6. **Kamera und Dunst:** weites Sichtfeld flacht ab, keine Tiefenstaffelung, Streifen im Polarlicht, Statisten steif.
7. **Stube mit Nikolaus:** dieselben Ursachen innen: flaches Frontallicht, Kamin dunkel, kein Kontaktschatten.

**Schon abgedeckt durch Phase 4:** Hof um Lichter (Halation), Streifen im Polarlicht werden durch das Korn gemildert. Tiefenschärfe im Spiel bleibt aus, weil der Composer keine Tiefe hat.

## 2. Die 5 Maßnahmen mit der größten Wirkung pro Aufwand (Mittel, geschätzt)
| # | Maßnahme | Technik (three 0.187) | ms | Draw Calls | Risiko |
|---|---|---|---|---|---|
| 1 | **Schnee entglänzen und entkacheln** | Im Geländematerial (`village.ts:34–142`, eigener Shader ab `:94`): Rauheit hoch, Glitzer nur als seltene Einzelpunkte, Grundfarbe neutraler (Blau kommt vom Mondlicht), Detailmuster in zwei Maßstäben mit Rauschen mischen | 0,05–0,1 | 0 | niedrig; heller Schnee kann den Schleier (N8) zurückbringen |
| 2 | **Kontaktschatten** | Ein `InstancedMesh` aus flachen Scheiben mit weichem Verlauf im Shader (keine Textur), `depthWrite: false`, `polygonOffset`, Höhe aus `groundHeight` (`village.ts:32`) | < 0,05 | +1 | niedrig; Flimmern am Hang |
| 3 | **Laternen: Lichtfleck und Kegel** | Zwei `InstancedMesh`, additiv: warmer Fleck auf dem Schnee (3–4 m) und ein nach außen verblassender Kegel. Keine echten Punktlichter, jedes kostet in jedem Material | 0,1–0,2 | +2 | mittel; muss dem Schalter „Laternen aus/an" folgen (Suite `gameplay-m2`) |
| 4 | **Fenster variieren, Schein auf den Schnee** | Je Fenster Helligkeit und Farbtemperatur streuen, jedes fünfte dunkel, Fensterkreuz und Vorhang als Maske im Leuchtanteil. Der Schein darunter nutzt die Flecken aus Nr. 3 (mehr Instanzen, kein Draw Call) | < 0,05 | 0 | niedrig bis mittel; `houses.ts` nicht gelesen |
| 5 | **Bodendunst und Maßstab** | `villageAtmosphere.ts:36–37`: nur die Schicht unter ca. 3 m dichter, darüber unverändert. Dazu Laternen ca. ×0,7 und Christbaumkugeln ca. ×0,4 in `scenery()` und `plaza()` | 0 | 0 | mittel; N8-Schleier, `fog-ab.mjs` ist Pflicht |

Summe: ca. 0,2–0,4 ms und +3 Draw Calls (Dorf 151 → 154).
**Achtung Hütten-Totale:** Das Dorf wird am Schreibtisch als Miniatur mitgezeichnet. Die +3 landen also auch dort (231 → 234, Grenze 240). Flecken, Kegel und Scheiben deshalb aus der Ferne ausblenden, so wie `app.ts:149–152` es für Figuren tut.
**Nicht bauen:** Figuren größer skalieren (Kollision, Türen, Kamerahöhe), echte Lichter je Laterne, Innenräume hinter den Fenstern, AO-Pass.

## 3. Arbeitspakete (ein neues Flag `dorfLook`, Standard aus; zusammen 9,5 Std.)
| Paket | Spezialist | Dateien:Zeilen | Inhalt | Std. |
|---|---|---|---|---|
| D1 Schnee und Dunst | realismus | `world/village.ts:34–142`, `world/villageAtmosphere.ts:36–37`; laut Lead evtl. auch `dorfPbr.ts`, `snowRelief.ts`, `outerTerrain.ts` (von mir nicht gelesen) | Maßnahme 1 und Dunst aus 5 | 2,0 |
| D2 Kontaktschatten und Maßstab | world | `world/village.ts:143–178` (`plaza`), `:202–307` (`scenery`) | Maßnahme 2 und Maßstab aus 5 | 2,5 |
| D3 Laternenlicht | fx | neue Datei `fx/lanternGlow.ts`, eingehängt in `fx/index.ts:10–14` | Maßnahme 3, folgt dem Laternenschalter | 2,0 |
| D4 Fenster | world | `world/houses.ts` (nicht gelesen, Zeilen bestimmt der Spezialist) | Maßnahme 4, Schein über die Instanzen aus D3 | 1,5 |
| D5 Figurenlicht (Zusatz) | npc | `world/character.ts`, `world/interiorNight.ts` (beide nicht gelesen) | Ursache des Frontallichts auf Figuren und Nikolaus finden und beheben | 1,5 |

**Reihenfolge:** D1 und D2 fassen beide `village.ts` an (verschiedene Funktionen), also nacheinander mergen. D4 braucht D3. D5 ist unabhängig und darf entfallen.

**Abnahme, für alle Pakete gleich**
- **Bild:** `r9-dorf`, `h5-kuppelblick` und `r9-nikolaus` vorher/nachher mit Flag aus und an. Ziel Kritik ≥ 8. Prüfbar je Paket: die betroffene Kategorie steigt um mindestens 1, keine fällt.
- **Schleier:** `fog-ab.mjs` nach D1; der Schwarzwert im Dorf steigt um höchstens 4 Stufen.
- **Technik:** alle Suiten grün (D3: `gameplay-m2` mit „Laternen aus/an"), 0 Konsolenfehler auch auf GPU, Dorf ≤ 160 Draw Calls, Hütten-Totale ≤ 240, p95 auf Mittel höchstens +0,5 ms gegenüber Flag aus.
- **Flag aus:** Bild und Draw Calls identisch zu heute.

## 4. Gesamtzeitplan Di 18:00 bis Mi 18:00 (CET)
**Annahmen:** Die laufenden Pakete sind bis ca. 20:30 fertig (meine Schätzung, keine Auskunft der Spezialisten). Die Agenten arbeiten über Nacht, der Lead mergt ohne Rückfrage. Je Spezialist ein Paket, höchstens 3 Testläufe gleichzeitig, GPU-Messung nur bei Last unter 8.

| Uhrzeit | Spezialist | Paket |
|---|---|---|
| Di 18:00–20:30 | realismus / world / fx / audio | laufend: Hütte R3 Licht / Tannen-Rest und Hütte R3 Material / Linse 058 / Ton Dorf 059 |
| Di 20:30–21:30 | kritik, Lead | Kritik Hütte R3; Merge 058 und 059 |
| Di 20:30–23:00 | realismus / world / fx / npc | D1 / D2 (Merge erst nach D1) / D3 / D5 |
| Di 23:00–Mi 02:30 | fx / world / realismus / engine | P4-Filmlook / D4 / Hütte nach Kritik R3 / Trailer-Skript anpassen |
| Mi 02:30–04:00 | Lead, kritik | alles mergen, Suiten und GPU-Messung; Kritik Runde 1 für Dorf und Übergang |
| Mi 04:00–09:00 | realismus / world / fx | Nachbesserung nach Mängelliste |
| Mi 09:00–10:00 | kritik | Runde 2 für Dorf, Übergang und Hütte |
| Mi 10:00–13:00 | realismus / world / fx | letzte Nachbesserung, nur kleine Eingriffe |
| Mi 13:00 | Lead | **Inhaltsstopp:** Flags entscheiden, was die Abnahme nicht schafft, bleibt aus |
| Mi 13:00–15:00 | engine | Trailer 20–30 s und 3 Screenshots ohne Overlays |
| Mi 15:00–16:00 | Lead | voller Techniklauf, STATUS, Belegordner für die Endabnahme |
| Mi 16:00–17:00 | endabnahme | Endabnahme |
| Mi 17:00–18:00 | je nach Blocker | beheben oder per Flag abschalten; 18:00 stabil, 20:00 Freeze |

**Wenn nachts niemand mergt:** Alles ab Di 20:30 rutscht auf Mi 07:00, die zweite Nachbesserung entfällt, und D4 und D5 bleiben aus.
