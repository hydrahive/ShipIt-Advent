# Auftrag 058 → schneekugel-fx · R2-LOOK Phase 2: Übergang „Linse“ (P2-Linse)

Abnahme: K6 K12

**Konzept:** `docs/konzept/phase2-uebergang.md`, Variante A „Linse“ (schneekugel-endabnahme, 056b). Das Konzept zuerst lesen.

**goal:** Der Flug Schreibtisch bzw. Hütte → Kugel → Dorf wird ein Filmmoment. Beim Anflug Schärfezug auf die Kugel, Umgebung außerhalb des projizierten Kugelkreises unscharf. Beim Glasdurchtritt kurze Wölbung mit Farbsaum statt des weißen Blitzes, danach öffnet sich das Bild ins Dorf. Die Fahrkurve verzögert am Glas statt dort am schnellsten zu sein. Ein- und Rückflug funktionieren mit und ohne `cabin`.

**Umfang:**
1. `src/fx/finish.ts`: Uniforms `focus` (0..1), `cross` (0..1), `globeCenter` (vec2, Bildraum), `globeRadius` (Bildraum)
   - Unschärfe außerhalb des Kreises (Poisson- oder 8-Tap-Blur, nur bei `focus > 0`, sonst Shader-Zweig ohne Kosten)
   - Wölbung und Farbsaum am Kreisrand bei `cross`
   - **Kein neuer Pass, keine neuen Draw Calls**
2. `src/gameplay/desk.ts:44–63`: Fahrkurve mit Verzögerung am Glas (z. B. Dauer 4,5 s, S-Kurve mit Plateau am Radius), `focus`/`cross` aus dem Fortschritt setzen, Kugelmitte und -radius per Projektion ins Bild rechnen, `hud.flash()` ersetzen
   - `audio.sfx('whoosh')` bleibt aufgerufen, schneekugel-audio vertont ihn parallel neu (058-audio), Name bleibt
3. Neues Flag `transition` in `src/config/features.ts`, **Standard an**, wenn die Abnahme grün ist, sonst aus. Bei aus gilt das alte Verhalten unverändert.
4. `tests/tools/r9-shots.mjs --flight` an die neue Flugdauer anpassen (feste Schrittzahlen → zeitbasiert)

**Nachweis:**
- Drei Flugbilder vorher/nachher (Anflug ca. 40 %, Glas, Dorf öffnet) nach `_work/uebergang/`, mit und ohne `cabin:1`
- Paarvergleich mit Gegenprobe (Skill `realismus-bewertung`), Frage: „Welcher Übergang wirkt filmischer?“
- `fps-gpu` p95 beim Flug höchstens +0,5 ms gegenüber Flag aus, Draw Calls unverändert, 0 LINKFAIL
- Suiten e2e, fx, sleigh, gameplay-m2, cabin, audio-ingame grün
- **Lastregel:** Tests bei loadavg < 12, GPU-Messung bei < 8. Die Maschine ist gerade stark belastet (ca. 28): zuerst Code, Messungen später.

**Regeln:**
- Branch `r1/fx/uebergang-linse` (Worktree `_wt/r1-fx-uebergang-linse`)
- Nicht anfassen: `src/world/cabin/*` (Runde 3 läuft), `src/audio/*`
- Commit je Schritt, Trailer `Agent: schneekugel-fx / UI-FX`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/05-uifx.md`
- Eigene Server per PID beenden, Port 18104 nicht anfassen. Nicht mergen, nicht pushen.

**deliverable:**
- Commits
- Bilder (Pfade)
- Paarvergleich wörtlich
- ms und Draw Calls
- Testausgaben
- Flag-Empfehlung an/aus
