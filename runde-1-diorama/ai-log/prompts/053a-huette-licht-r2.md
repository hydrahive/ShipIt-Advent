# Auftrag 053a → schneekugel-realismus · Hütte Runde 2: Licht, Feuer, Mond, Fenster (K5 K4, Kritik-Mängel)

Abnahme: K5 K4 K11

**Kritik Runde 1** (unabhängig, `schneekugel-kritik`, wörtlich in `_work/kritik/phase1-runde1/bewertung.md`): Totale **4**, Kamin an **3**, Fenster **3**, Kamin aus/Mond **2**. Ziel ≥ 8.
**Deine Aufgabe ist der LICHT-Teil.** Materialien und Requisiten bearbeitet schneekugel-world parallel (053b), nicht deine Dateien.

**Die Licht-Mängel der Kritik (in dieser Reihenfolge abarbeiten):**
1. **Unterbelichtung:** Totale mit 65 % Pixeln < Tonwert 8, kein Spitzlicht > 250. „Kein Low-Key, sondern unterbelichtet ohne Füll-/Raumlicht.“ Ziel: Schwarzanteil < 15 % in der Totale, gezielte Spitzlichter (Flamme, Glut, Lämpchen, Glanz auf Glas). Mittel: indirektes Licht über die Lightmap (Entscheidung D: `ProgressiveLightMap`/`ProgressiveLightMapGPU`, einmalig beim Laden, Ziel < 300 ms) bzw. Feuer-Bounce als schwaches, großflächiges Licht. Exposure und Tonemapping bleiben Neutral.
2. **Feuer:** „Feuer selbst nicht zu sehen, nur Glühsaum … Schein bleibt in der Öffnung hängen, kein flackerndes Licht auf Boden/Decke/Wänden, keine Feuerschatten.“
   - Sichtbare Flammen: mehrere gekreuzte, animierte Flammenkarten mit Noise-Shader (Flammenzunge, Farbverlauf weiß-gelb-orange-rot, additiv, HDR > 1 für Bloom), Holzscheite mit Glutkanten (emissive Risse), Glutbett, Funken nach oben
   - Lichtwirkung: Feuerlicht in physikalischen Einheiten (Entscheidung C), deutlich stärker, mit Reichweite über den ganzen Raum. **Schatten auf Mittel:** ein SpotLight-Schatten Richtung Raum (1 Pass), auf Hoch zusätzlich der Punktlicht-Cubemap-Schatten (Entscheidung D). Flackern in Stärke **und** leichter Position (Schatten tanzen).
3. **Mond bei Kamin aus (bild-4 = 2):** Blauanteil 1,9 → 2,3 %, „kein gerichtetes Mondlicht, kein Sprossenschatten“.
   - Mond-DirectionalLight deutlich stärker, kalter Lichtkegel durchs Fenster als helles Band mit **Fensterkreuz-Schatten** auf Boden, Tisch oder Kamin (die Sprossen müssen Schatten werfen)
   - Bei Kamin aus dimmen Lichterkette und Kerze **nicht** automatisch, aber die Warmanteile im Raum fallen stark, kaltes Blau dominiert (Ziel: blau dominierte Pixel > 25 % in `k1-kamin-aus`)
   - Restglut, Asche, ein Rauchfaden nach dem Löschen
   - Die Schneekugel darf nicht von innen warm glühen (unmotiviert). Die Kugel bekommt ihr Licht von außen.
   - Dampf über der Tasse wird nach Kamin aus langsam schwächer (optional).
4. **Weitere Licht-Fehler:**
   - „Tischplatte links neben Kugel: kalter rechteckiger Glanzfleck ohne Quelle“ → Quelle finden (vermutlich Env-Reflexion oder Rect) und motivieren bzw. entfernen
   - „Bodenschein unter dem Tisch rechts ohne passende Quelle“ → korrigieren
   - „Lichterkette beleuchtet Girlande und Stein nicht“ → schwaches Sammellicht bzw. Emissive-Bounce
   - „Kerzenflamme ohne Lichtwirkung“ → Kerzenlicht mit kleinem Radius, warmer Glanz auf Tisch und Tasse
   - „Figur am rechten Bildrand von unten orange, unmotiviert“ (vermutlich die Nikolaus-Miniatur bzw. Dorffigur, die durch die Kugel oder Reflexion sichtbar wird) → prüfen, was das ist. Gehört es in den Raum, Licht motivieren, sonst aus dem Hütten-Bild entfernen.
5. **Fenster (bild-3 = 3):**
   - Tannen draußen als „weiße Scherenschnitte/Billboards“ → echte Zweig-Etagen-Tannen (`spruce.ts`) mit Schnee und Mondlicht-Schattierung, gestaffelt in Tiefe
   - „Lichtsaum am Horizont wie Morgendämmerung“ → weg. Mond als sichtbare Scheibe am Himmel mit Halo, Schnee draußen vom Mond beleuchtet (Schattenrichtung)
   - Schnee draußen mit Glitzer und Spuren (vorhandene Dorf-Schneetechnik wiederverwenden)
   - quadratische Partikel → runde Flocken bzw. Sterne in Sterngröße
   - Glas: Spiegelung des warmen Innenraums (schwache Reflexion bzw. Fresnel mit Raum-Env), leichter Beschlag am unteren Rand. Eisblumen weniger, feiner, ungleichmäßig, nur an den Rändern, mit Lichtstreuung, nicht über den Rahmen hinaus.
   - Luftperspektive draußen (Ferne blauer und heller)
   - „Rahmen oben ohne Quelle aufgehellt, Laibung mit gezackten Kanten, dunkles Teil unter der Quersprosse“ → korrigieren

**Nachweis:**
- `node tests/tools/r9-shots.mjs` (Kameras `k1-totale`, `k1-kamin`, `k1-fenster`, `k1-kamin-aus`), Ausgabe `_work/huette-r2/licht/`
- PIL-Messwerte wie die Kritik (Anteil < 8, Anteil > 250, Anteil blau dominiert) vorher/nachher als Tabelle
- Selbstprüfung mit gpt-5 erlaubt, die Abnahme macht die Kritik.
- Leistung: `FPS_FLAGS=cabin:1 node tests/tools/fps-gpu.mjs` mit Mittel **≥ 100**, 0 LINKFAIL, Draw Calls Schreibtisch ≤ 240
- Tests: `node tests/cabin.mjs`, e2e, fx

**Regeln:**
- Branch `r1/realismus/huette-licht` (Worktree `_wt/r1-realismus-huette-licht`, vom Lead angelegt). Commit je Schritt (1–5).
- Deine Dateien: `src/world/cabin/lights.ts`, `window.ts`, `environment.ts`, neue Dateien `src/world/cabin/fire*.ts`, `lightmap*.ts`, außerdem `tests/tools/r9-shots.mjs`.
- **Nicht anfassen:** `src/world/cabin/room.ts`, `materials.ts`, `src/world/desk.ts` (053b: Geometrie und Materialien). Brauchst du eine Geometrie-Änderung (z. B. Fensterkreuz als Schattenwerfer), melde sie im Bericht oder lege sie in eine **eigene** neue Datei.
- Lehre #050: `scene.environment` und die Reihenfolge der Schatten in `app.ts` nicht brechen
- Trailer `Agent: schneekugel-realismus / World-Realismus`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/01-world.md`.
- Eigene Server per PID beenden. Nicht mergen, nicht pushen. Keine Abfrageschleifen.

**deliverable:**
- Commits je Schritt
- Messwerttabelle vorher/nachher
- Screenshots
- fps-gpu
- Testausgaben
- offene Punkte
