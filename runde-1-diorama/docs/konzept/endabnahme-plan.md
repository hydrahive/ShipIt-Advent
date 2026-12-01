# Endabnahme-Plan Mi 02.12. (Befehle relativ zu `runde-1-diorama/`, Suiten und GPU über `tests/tools/mit-sperre.sh`)

## 1. Prüfliste K0–K13 und G1–G7
| Ziel | Prüfweg | Kriterium | Wer |
|---|---|---|---|
| K0 | `docs/recherche/` und `ENTSCHEIDUNG-R2.md` lesen | Dossiers C–F vorhanden, Entscheidung je Dossier schriftlich | endabnahme |
| K1 | `tools/r9-shots.mjs --cabin --cabin-on --desk-only`, Bild `k1-totale` gegen die Liste in ZIEL | jedes genannte Teil im Bild auffindbar | endabnahme |
| K2, K3 | `cabin.mjs` | grün; Kamin, Fenster, Kerze, Lampe, Schütteln und Einflug je im Protokoll | Lead |
| K4, K5 | Bilder `k1-fenster`, `k1-kamin`, `k1-kamin-aus`; Einzelurteil gpt-5 und Sonnet | Parallaxe und Eisblumen sichtbar; kein Licht ohne Quelle; Feuer aus ist messbar kälter | kritik, endabnahme |
| K6 | `r9-shots.mjs --flight` mit `R9_FLAGS=transition:1`; `audio-ingame.mjs`; `h5-kuppelblick` mit Kamin an und aus | drei Flugbilder ohne weiße Fläche; Ton nach der Landung offen; Kuppelblick an und aus unterscheidbar | kritik, endabnahme |
| K7 | `r9-dorf` und `h5-kuppelblick` mit `dorfLook:1`; `tools/fog-ab.mjs` | Laternen- und Fensterlicht liegt auf dem Schnee; jeder Unterpunkt einzeln ✅/🟡/❌ | endabnahme |
| K8, K9 | `npc.mjs`, `gameplay-m2.mjs`, `sleigh.mjs`; ein Bild Figur nah | grün; Bodenschatten, Fußspuren, Schneeballabdruck belegt; Fehlendes offen benannt | Lead, endabnahme |
| K10 | `fx.mjs`; `tools/fps-gpu.mjs` je Stufe mit `FPS_FLAGS=filmlook:1` | drei Stufen ohne Fehler; fehlende Tiefenschärfe im Spiel und AO stehen offen in STATUS | Lead, endabnahme |
| K11 | `_work/kritik/*/bewertung.md` | je Phase 3 Punkte vorher/nachher, höchstens 3 Runden, Noten unverändert in STATUS | endabnahme |
| K12 | 8 Suiten; `fps-gpu.mjs`; `tools/drawcall-breakdown.mjs`; `du -sb dist`; `python3 scripts/credits.py runde-1-diorama` | grün; 0 Fehler, 0 LINKFAIL; ≥ 60 FPS Mittel; < 300 Draw Calls (Hütte ≤ 240); < 40 MB; erster Frame < 10 s; jede Datei in `assets.jsonl` | Lead, endabnahme |
| K13 | `tools/media-capture.mjs`, `tools/media-verify.mjs` | siehe Abschnitt 4 | engine, endabnahme |
| G1, G2 | Rechnung aus `layout.ts`, Bild `g1-frontal`; `e2e.mjs` | Boden ≤ 35 % der Kugelhöhe; ≥ 12 Häuser, Fläche ≥ 3× | endabnahme |
| G3, G4 | `npc.mjs`; `r9-kugel-nah`; `drawcall-breakdown.mjs` am Schreibtisch | ≥ 15 Figuren; Bewegung durch das Glas; < 300, Ziel ≤ 220 | Lead |
| G5 | Einzelurteil vorher und nachher getrennt, kein A\|B | Nachher-Note höher, mit Begründung | kritik |
| G6, G7 | `tools/schriftzug.mjs` | Logo sichtbar; Schriftzug lesbar in allen drei Stufen | Lead |

## 2. Ablauf Mi 13:00–20:00 (CET)
| Zeit | Wer | Was |
|---|---|---|
| 13:00 | Lead | Inhaltsstopp. Kandidaten-Kombination der Flags festlegen und in `_work/endabnahme/flags.txt` schreiben, dazu der Commit |
| 13:15–14:15 | Lead | `npm run build`, dann Sammellauf der 8 Suiten (exklusive Sperre), **zweimal**: Kandidaten-Kombination und alle neuen Flags aus (Rückfall) |
| 14:15–14:45 | Lead | `fps-gpu.mjs` und `drawcall-breakdown.mjs` für beide Kombinationen, nur bei Last unter 8 |
| 14:45–15:30 | engine | Bilder mit `r9-shots.mjs` und Trailer (`SHIPIT_LOCK_SHARED=1`), danach `media-verify.mjs` |
| 15:00–15:45 | kritik | Abschlussbewertung der festen Kamerapunkte, Einzelurteile |
| 15:45–16:00 | Lead | STATUS, `credits.py`, Belege nach `_work/endabnahme/{suiten,gpu,bilder,kritik,media}/` |
| 16:00–17:00 | endabnahme | Endabnahme nach Abschnitt 1, Ergebnis nach `_work/endabnahme/ergebnis.md` |
| 17:00–18:00 | je nach Blocker | beheben oder Flag aus, betroffene Suiten erneut. **18:00 Ergebnis steht** |
| 18:00–20:00 | Lead | Puffer: nur noch Flags abschalten, kein neuer Code. Nach jedem Abschalten Build, `e2e.mjs` und `fps-gpu.mjs` |
| 20:00 | Lead | Freeze. Danach Deploy, öffentlichen Link im Browser prüfen (L2), Post, Abgabe bis 23:59 |

**Regeln**
- Geprüft wird die Kombination, nicht jedes Flag für sich. Shaderfehler (LINKFAIL) und Draw Calls entstehen erst im Zusammenspiel.
- Der ausgelieferte Commit ist derselbe wie in `flags.txt`. Ändert sich danach etwas, gilt die Abnahme nur für die erneut geprüften Punkte.
- T, S, U, W, A, R, H, C und L prüfe ich um 16:00 anhand von STATUS und den Protokollen des Sammellaufs.

## 3. Flag-Matrix
**Für jedes Flag nötig:** Sammellauf grün in der Kandidaten-Kombination, `fps-gpu.mjs` mit 0 Konsolenfehlern, 0 LINKFAIL und ≥ 60 FPS auf Mittel, Draw Calls im Budget.

| Flag | Zusätzliche Belege für „an" | Bei Fehlschlag | Abhängigkeiten |
|---|---|---|---|
| `cabin` | `cabin.mjs` grün; Hütten-Totale ≤ 240 Draw Calls; erster Frame < 10 s; Kritik R3 liegt vor | aus, das alte Arbeitszimmer bleibt sichtbar; K1–K5 werden ⛔ | Trailer (Kamin, Fenster), `filmlook`-Wärme und Feuerschein im Kuppelblick brauchen `cabin` |
| `transition` | drei Flugbilder; Ein- und Rückflug mit und ohne `cabin`; Niedrig ohne Fehler | aus, alter Einflug mit weißem Blitz; K6 🟡 | läuft ohne `cabin`; Letterbox kommt aus `filmlook` |
| `filmlook` | Schwarzwert im Dorf höchstens +4 Stufen (`fog-ab.mjs`); Balken nur im Flug | aus, altes Grading; K10 🟡 | ohne `cabin` bleibt die Wärme fest, das ist unkritisch |
| `dorfLook` | `gameplay-m2.mjs` mit „Laternen aus/an"; Dorf ≤ 160 Draw Calls; Totale ≤ 240 | aus; K7-Licht ❌, K8-Bodenschatten ❌ | zusammen mit `cabin` messen, die Miniatur wird am Schreibtisch mitgezeichnet |
| `kugelLeben` | Schreibtisch und Hütten-Totale ≤ 240 (Ziel ≤ 220); `e2e.mjs` grün; bis 13:00 fertig | aus; G4 gilt mit dem bisherigen Stand | teilt das Draw-Call-Budget der Totale mit `cabin` und `dorfLook` |
| `dorfSchnee` | keine, bleibt aus | nicht ausliefern, in STATUS als offen | Kachelmuster im Schnee bleibt, K7 „ohne gekachelte Optik" ❌ |

**Kugelschnee ohne Flag:** Er ist nicht abschaltbar und braucht deshalb vor 13:00 einen eigenen Nachweis: `fx.mjs` grün, Draw Calls und FPS am Schreibtisch beim Schütteln (bisher höchster Wert genau dort: 178). Fehlt der Nachweis, empfehle ich ein Flag oder die Rücknahme.

**Reihenfolge beim Abschalten, wenn das Budget der Totale reißt:** erst `kugelLeben`, dann `dorfLook`, zuletzt `cabin`.

**`cabin` ist eine Entscheidung des Auftraggebers, keine Technikfrage.** Technisch darf sie an, wenn die Belege stimmen. Die Kritik steht bei 5/3/3/3/4, Ziel 8. Ob eine Hütte mit Note 3 besser ist als das alte Arbeitszimmer, muss der Auftraggeber sagen. Im Bericht steht die echte Note, nicht „erfüllt".

## 4. Trailer und Screenshots (Ablage `runde-1-diorama/media/`)
**Widerspruch in ZIEL, vor 13:00 klären:** L3 verlangt einen Trailer von 60–90 s, K13 einen von 20–30 s. Ich plane mit K13 (neuerer Auftrag). ZIEL und `media-verify.mjs` müssen dieselbe Dauer nennen, sonst schlägt die Prüfung fehl oder prüft das Falsche.

**Ablauf:** `npm run build`, dann `SHIPIT_LOCK_SHARED=1 tests/tools/mit-sperre.sh node tests/tools/media-capture.mjs --dauer 25 --flags <Kombination aus flags.txt>`, danach `node tests/tools/media-verify.mjs`. Screenshots allein mit `--nur-screenshots`. Die genaue Schreibweise von `--flags` legt engine fest, der Umbau läuft noch.

**Schnittfolge 25 s:** 0–5 Hütten-Totale, Kamin geht an · 5–9 Fensterblick · 9–12 Blick zur Kugel, Schütteln · 12–17 Einflug mit Linse und Balken · 17–23 Dorf bei Nacht mit Laternen und Figuren · 23–25 Kuppelblick zurück zur Hütte.

**Prüfkriterien Trailer:** 20–30 s, 1920×1080, H.264 mit Tonspur, Ton nicht stumm, kein HUD, kein Debug-Zähler, kein Schriftzug, kein schwarzes oder eingefrorenes Bild, Datei unter 10 MB. Zusätzlich sehe ich mir 6 Einzelbilder an, eines je Einstellung.

**3 Screenshots, 1920×1080, ohne Overlays:** (1) Hütten-Totale mit Feuer, (2) Kugel nah am Schreibtisch mit Dorf und Figuren hinter Glas, (3) Dorf bei Nacht mit Laternenlicht. Je Bild ein Einzelurteil von gpt-5 und Sonnet.

**Rückfall ohne `cabin`:** Kamin und Fensterblick gibt es dann nicht, K13 ist nicht voll erfüllbar. Ersatz: 0–9 altes Arbeitszimmer mit Schütteln, Screenshot 1 wird `r9-schreibtisch`. Beide Schnittfolgen im Skript vorhalten, damit nach einem späten Abschalten nicht neu gebaut werden muss.
