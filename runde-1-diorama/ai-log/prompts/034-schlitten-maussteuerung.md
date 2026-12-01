# Auftrag 034 → schneekugel-engine · Feedback N8: Schlittenflug mit Maus (hoch/runter) und weichem Landen

Abnahme: W4

**goal:** Auf Branch `r1/gameplay/schlitten-maus` (von main) steuert die Maus im Schlittenflug Richtung **und** Höhe:
- Maus X = Kurve
- Maus Y = Nase hoch/runter (Pitch), Steigen bzw. Sinken folgt dem Pitch und der Geschwindigkeit
- Landen geht intuitiv: tief und langsam über dem Boden setzt der Schlitten weich auf, dann E zum Aussteigen
- Leertaste und Strg/C bleiben als Zusatz

Kamera und Neigung wirken flüssig. Belegt durch Test und `tests/e2e.mjs` grün.

**Feedback des Auftraggebers (wörtlich):** „bein fligen wäre maussteuerung hoch runter landen und so besser“

**task:**
1. Skill `bereich-schneekugel` laden. Trailer `Agent: schneekugel-engine / Gameplay`, `Modell: openai-codex/gpt-6.2-sol`.
   Worktree `_wt/r1-gameplay-schlitten-maus`, Branch von **main @ 2cf6bee**. Log `ai-log/02-gameplay.md`.
2. **Flugmodell (`src/gameplay/sleigh.ts`):**
   - Pitch aus Maus Y (Pointer Lock, ohne Lock über `__SHIPIT__.look`), begrenzt auf ±35°, mit Dämpfung. Maus nach vorn = Nase runter (Flugsimulator-Konvention) **oder** wie Kamerablick. Entscheide nach Spielgefühl und biete eine Option „Maus invertieren“ an (Pausemenü-Schalter genügt, sonst Konstante).
   - Vertikalgeschwindigkeit = sin(pitch) · Tempo, dazu leichter Auftrieb. Space/C addieren weiter.
   - Kurve mit Rollneigung (Bank) proportional zur Gierrate, die Kamera rollt leicht mit (das gibt es schon, beibehalten und glätten)
   - **Landen:** Unter ca. 2,5 m über `groundHeight` und mit Tempo < Schwelle geht der Pitch automatisch in die Waagerechte (Flare). Der Schlitten setzt auf, die Kufen gleiten aus, dann Hinweis „E – Schlitten verlassen“.
     Zu steiler Anflug: weich abfangen, kein Durchschlagen. Im Stand am Boden: W = Abheben mit leichtem Pitch nach oben.
   - Kuppel-Umlenkung beibehalten
3. **HUD-Hinweis** beim Einsteigen, kurz: „Maus: lenken & steigen/sinken · W/S: Tempo · tief & langsam: landen · E: aussteigen“. Der Hinweis gehört über `hud.toast` in `sleigh.ts`. `CONTROLS_HELP` in `src/config/controls.ts` darfst du für den Schlitten-Eintrag ergänzen (Ausnahme, im Bericht melden).
4. **Tests:**
   - `tests/e2e.mjs` und `tests/gameplay-m2.mjs`: die Schlitten-Abschnitte anpassen (steigen per Maus-Pitch über `__SHIPIT__.look`, landen durch Sinken und Bremsen)
   - Neuer kurzer Test `tests/sleigh.mjs`: Pitch hoch → Höhe steigt, Pitch runter → Höhe sinkt, Landung ohne Tastendruck für hoch/runter, E steigt aus
   - Screenshots nach `$W/shipitgithub/_work/gameplay/schlitten-maus/`
   - Läufe nur bei Serverlast < 12
5. Optional bei Zeit: Ringe bzw. Sterne zum Durchfliegen (C2), sonst nicht.

**Nicht tun:** `src/world`, `src/fx`, `src/npc`, `src/audio` nicht ändern. In `app.ts` und `debug.ts` nur minimal. Nicht mergen, nicht pushen.

**known:**
- `sleigh.ts` ist dein Code aus dem Durchstich. Er hat bereits Kurven-Neigung, Kuppel-Umlenkung bei ca. 53 m, Landen über C/S und Aussteigen nur am Boden bei Tempo ≤ 2,5.
- Die Rentiere und der Schlitten kommen jetzt als Bild → 3D-Modelle (`buildSleigh`, Anker `seat`, `trail:0-3`).
- Vite 8 preview nur mit `--bypass-lock`, nie `pkill -f`, Port ≥ 18200.

**deliverable:**
- Branch und Commit-Hashes
- W4 ✅/❌ mit Beleg
- Testausgaben (`sleigh.mjs`, `e2e`, `gameplay-m2`)
- Screenshot-Pfade
- Log-Einträge
