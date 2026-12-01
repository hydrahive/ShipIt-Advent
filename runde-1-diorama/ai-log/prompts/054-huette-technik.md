# Auftrag 054 → schneekugel-engine · Hütte: GPU-Linkfehler, Draw-Call-Budget, Ladezeit (K12)

Abnahme: K12

**Lage:** Branch `r1/engine/huette-technik` (Worktree `_wt/r1-engine-huette-technik`) = Licht Runde 2 (053a) **plus** Material Runde 2 (053b, auf main). Der Stand ist optisch deutlich besser (Totale: Schwarzanteil 65 % → 12,5 %), erfüllt aber die Technik-Abnahme noch nicht. Gemessen vom Lead auf der RTX 5060 Ti mit `FPS_FLAGS=cabin:1 node tests/tools/fps-gpu.mjs`, Last unter 4:

1. **4× LINKFAIL** (2 Programme, 2 Durchgänge), Ordinal 103/104 von ca. 120, beide Depth-Materialien:
   - `USE_MAP + USE_SHADOWMAP + PCF + DEPTH_PACKING 3200` (Depth eines Materials mit Map, vermutlich alphaTest bzw. Map-Depth der Flammen- oder Girlandenkarten bzw. eines neuen Schattenwerfers)
   - `USE_INSTANCING + DOUBLE_SIDED + USE_SHADOWMAP + PCF + DEPTH_PACKING 3200` (wahrscheinlich ein instanziertes, beidseitiges Objekt der Hütte, das jetzt Schatten wirft, z. B. Baum-Zweige aus `spruce`, Girlande, Wolle mit `DoubleSide` in `materials.ts:34`)
   - **Das ist dasselbe Muster wie #050** (Tannen-Depth auf ANGLE/Vulkan-NVIDIA). Damals half: erster Schattenpass **vor** dem Anhängen der PMREM-Umgebung (`app.ts` ab Zeile ~236, `studyReady`). Neu sind die Hütten-Schattenlichter (Feuer-Spot, Mond, Lampe, Kerze mit `shadow.autoUpdate=false` bzw. `needsUpdate=true` in `cabin/lights.ts:43–78`). Deren erster Depth-Pass findet vermutlich **nach** dem Anhängen der Umgebung statt, oder erst, wenn `needsUpdate` später gesetzt wird.
   - Werkzeug: Der Hook in `fps-gpu.mjs` gibt LINKFAIL samt Defines aus. `__SHIPIT_GPU_TRACE__` (`core/debug.ts`) ordnet den Draw zu. Eingrenzen, nicht raten.
2. **Draw Calls:** `k1-totale` mit **262** auf Mittel (Budget laut Briefing ≤ 240, hart < 300). Am Schreibtisch sind Hütte und Kuppelinhalt sichtbar. Batchen, z. B. Requisiten und Deko pro Material zusammenführen (`mergeGeometries`/`Cutouts`), Kontaktschatten instanziert, kleine Schattenwerfer ohne `castShadow`.
3. **Bildrate:** Mittel 109–116 FPS (vorher 126–130). Ziel ≥ 100 ist knapp erfüllt, nicht weiter verschlechtern. Wenn möglich, die Schatten der Hütten-Lichter auf Mittel nur bei Bewegung bzw. Flackern aktualisieren.
4. **e2e-Ladezeit:** Der Licht-Spezialist maß `e2e.mjs` mit **10 127 ms** bis zum ersten Frame (Limit 10 s, T3), eventuell unter Last. Mit Flag aus (Standard) erneut messen. Liegt es reproduzierbar über 9 s, die Ursache finden: Die Hütte wird nur mit Flag gebaut, `cabinEnvironment` bzw. PMREM vielleicht trotzdem? Lightmap bzw. Bounce-Berechnung beim Start? Texturen?

**goal:**
- `FPS_FLAGS=cabin:1 node tests/tools/fps-gpu.mjs`: **0 LINKFAIL**, 0 Konsolenfehler, Mittel ≥ 100 FPS
- `k1-totale` ≤ 240 Draw Calls auf Mittel (`node tests/tools/r9-shots.mjs --cabin --cabin-on --desk-only`)
- e2e (Flag aus) erster Frame < 8 s bei Last < 8
- alle Suiten grün: `cabin.mjs`, e2e, npc, gameplay-m2, fx, audio-ingame, sleigh, plus fps-gpu ohne Flag (0 LINKFAIL)
- **Optik unverändert:** Paarvergleich `k1-totale` und `k1-kamin` vorher/nachher (Skill `realismus-bewertung`), es darf nichts sichtbar schlechter werden

**Regeln:**
- Commit je Punkt. Den Optik-Code (Licht, Material) nur so weit ändern, wie es für die Technik nötig ist.
- Trailer `Agent: schneekugel-engine / Gameplay`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/02-gameplay.md`.
- Höchstens 6 Eingrenzungsläufe für LINKFAIL. Keine Abfrageschleifen. Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Ursache LINKFAIL mit Datei:Zeile
- Commits
- fps-gpu vorher und nachher (mit und ohne Flag)
- Draw Calls je k1-Kamera vorher und nachher
- e2e-Ladezeit
- Paarvergleich
- Testausgaben
- K12 ✅/❌
