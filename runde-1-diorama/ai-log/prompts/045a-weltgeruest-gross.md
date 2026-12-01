# Auftrag 045a → schneekugel-engine · Weltgerüst: Kugel innen doppelt so groß, Horizont tiefer (G1, Basis für G2)

Abnahme: G1 T5 T3

**Wunsch des Auftraggebers (N10, wörtlich):** „der horizont weiter runter das die schneekugel nicht so voll ausschaut, die welt in der schneekugel könnte viel grösser sein?“
Die Inspirationsbilder liegen in `_work/inspiration/insp-1…4.png`. Bei allen liegt der Boden auf 20–35 % der Kugelhöhe, darüber ist viel Luft.

**Ist (layout.ts):** `GLOBE_RADIUS 60`, `GLOBE_CENTER.y −15`. Der Boden liegt damit bei **62 %** der Kugelhöhe, der Bodenradius ist 58 m, die Fläche ca. 10 600 m². `DESK_SCALE 400`.

**Soll (vom Lead festgelegt, ausnahmsweise darfst du `layout.ts` ändern):**
- `DESK_SCALE = 800` → Die Kugel auf dem Tisch bleibt physisch gleich groß (0,15 m). Innen ist alles doppelt so weit.
- `GLOBE_RADIUS = 120`, `GLOBE_CENTER = { x:0, y:36, z:0 }` → Boden bei **35 %**, Bodenradius ≈ 114 m, Fläche ≈ 41 000 m² (≈ 3,9×)
- `GROUND_RADIUS = 114`, `WALK_RADIUS = 108`, `FLY_RADIUS = 112` (Abstand zu GLOBE_CENTER, prüfen, dass der Schlitten die Glaswand nicht berührt)
- `DESK_CAMERA = { position: {x:0, y:140, z:520}, target: {0,0,0}, fov: 35 }`, also dieselbe Bildwirkung wie heute
- `INTERIOR_Y`: muss weiter **unterhalb der Kugel und innerhalb des Sockels bzw. Tisches** liegen. Neu rechnen: Kugel-Unterkante y = −84, Tischplatte bei y = 36 − (0,07 + 0,15)·800 = −140. Beleg per Rechnung.
- Alle bestehenden Dorfobjekte (Häuser, Platz, Stall, Teich, Wald, Rodelhügel) **behalten ihre Positionen**. Sie werden der Dorfkern, die neue Fläche drumherum füllen wir in 045b und Folgeaufträgen.

**task:**
1. Skill `bereich-schneekugel` laden. Worktree `_wt/r1-engine-weltgeruest` (Branch `r1/engine/weltgeruest`, vom Lead angelegt). Trailer `Agent: schneekugel-engine / Gameplay`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/02-gameplay.md`.
2. Alle Verbraucher prüfen und **hart kodierte Zahlen**, die an der alten Größe hängen, aus dem Layout ableiten. Bekannte Stellen:
   - `world/village.ts`: z. B. `(r - 47) / 5` für die Verwehung am Rand, `WALK_RADIUS - 4.4`, Terrain-Ringe (48 Ringe × 96 Slices reichen bei doppeltem Radius eventuell nicht, die Auflösung am Rand prüfen)
   - `world/foundation.ts`, `world/villageAtmosphere.ts` (miniRadius), `world/globe.ts` (Segmente 128×80 bei doppeltem Radius ok?), `world/globeInterior.ts` (Capture-Position), `world/desk.ts` (Lichter skalieren mit DESK_SCALE², prüfen)
   - `fx/snow.ts`, `fx/finish.ts`, `core/app.ts` (miniDetail-Schwelle, Überblendung 2,5·R / 1,7·R, Kamera near/far), `gameplay/desk.ts` (`clips()`: near 1,3 / far 3200 → mitskalieren, Einflugweg), `gameplay/sleigh.ts`, `gameplay/snowball.ts`, `gameplay/player.ts`
   - Mondschatten (`moon.ts`, folgt dem Spieler) und Sternenband bzw. Mond auf der Kuppel-Innenseite: Radius 120 berücksichtigen
3. Tests und Werkzeuge auf die neuen Maße bringen: Alle Suiten, `tests/tools/r9-shots.mjs`, `media-capture.mjs` und `fps-gpu.mjs` nutzen teils feste Koordinaten oder Kameras. `r9-schreibtisch` und `r9-kugel-nah` sollen den gleichen Bildausschnitt zeigen wie vorher.
4. Nachweis:
   - Rechnung G1 (Bodenhöhe in % der Kugelhöhe, Fläche)
   - Screenshot Schreibtisch frontal vorher und nachher, gleiche Kamera, mit `r9-shots` → `_work/weltgeruest/`
   - Kuppelblick H5 weiter sichtbar (Screenshot Blick nach oben)
   - Glas-Glanz unverändert: Glanzanteil > 230 im Kugelbereich, Methode wie Lead #050, Wert vorher ~1,5 %
   - Einflug ohne Ruckler oder Clipping (3 Standbilder aus der Flugphase)
   - alle 6 Suiten nacheinander bei Last < 12, plus `node tests/tools/fps-gpu.mjs` (0 LINKFAIL, Mittel ≥ 150 FPS)

**Nicht tun:**
- keine neuen Häuser oder Landschaft (kommt in 045b)
- keine Optik-Änderung außer Maßstab
- nicht anfassen: `src/ui/*` (schneekugel-fx arbeitet parallel an Schriftzug und Logo), `world/models.ts`, `character.ts`, `figure-*.ts`
- Tests nicht abschwächen, nur Koordinaten und Zeitlimits begründet anpassen
- Ansatz nach 2 Fehlversuchen wechseln. Keine Status-Abfrageschleifen.
- Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Commits
- Liste der geänderten Stellen (Datei:Zeile, alt → neu)
- G1-Rechnung
- Screenshots vorher und nachher
- Glanzwert
- Testausgaben, `fps-gpu`-Ausgabe
- G1 ✅/❌
