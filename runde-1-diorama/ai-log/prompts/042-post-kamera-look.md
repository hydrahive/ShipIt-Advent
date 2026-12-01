# Auftrag 042 → schneekugel-fx · Kamera-Look: Kantenglättung, Farbkorrektur, Filmkorn (R9 global)

Abnahme: R9 R5

**Lage (Lead #044):**
- Erste einheitliche R9-Messung (`tests/tools/r9-shots.mjs`, Merge `7a24c1f`), Gemini (Foto) / gpt-4o (Echtzeit):
  - Schreibtisch 7/6
  - Kugel nah 5/6
  - Dorf 3/5
  - Nikolaus 4/4
- Begründungen wiederholen sich: „glatte Texturen“, „wirkt wie detaillierte CGI-Szene“, „Lichteffekte sehen digital aus“, „stilisiert“.
- **Lead-Befund im Code:**
  - `src/core/app.ts:30` setzt `antialias: true`, aber auf Mittel und Hoch rendert alles über `EffectComposer` (`src/fx/post.ts:53`). Dessen Render-Target hat **keine `samples`**, dadurch ist **MSAA aus** und Kanten treppen.
  - Der Post-Stack ist nur Bloom + Vignette + Output. Es fehlen Farbkorrektur, Filmkorn und optische Fehler, also alles, was Bilder „fotografisch“ wirken lässt.

**goal:** Auf Branch `r1/fx/kamera-look` (von main):
- Mittel und Hoch sind wieder kantengeglättet: MSAA im Composer, `samples` 4 auf Hoch und 2–4 auf Mittel. Falls das zu teuer ist, SMAA/FXAA-Pass nur auf Mittel.
- Ein fotografischer Finish-Pass ohne zusätzliche Draw Calls der Szene, in **einem** ShaderPass vor dem OutputPass:
  1. leichte chromatische Aberration zum Rand hin (≤ 1 px bei 1080p)
  2. feines, animiertes Filmkorn (luminanzabhängig, in Schatten stärker, dezent)
  3. Farbkorrektur (Split-Toning: Schatten leicht kühl, Lichter leicht warm) und S-Kurve für Kontrast
  4. die vorhandene Vignette dort integrieren

  Werte je Ort: Schreibtisch warm, Dorf kühl, über `state:change` bzw. vorhandene Überblendung.
- Bloom prüfen: Schwelle so, dass nur echte Lichter (Kerze, Fenster, Laternen) blühen, nicht der Schnee
- R9-Lauf mit beiden Modellen vorher und nachher, Ziel: **jedes der 4 Bilder um +1** in mindestens einem Modell, ohne dass ein Wert sinkt
- e2e, fx, gameplay-m2 grün; Draw Calls unverändert; Feedback N8 F3 (Schleier) nicht wieder einführen (`tests/tools/fog-ab.mjs`)

**Schritte, Commit je Schritt:**
1. Vorher-Lauf: `npm run build && node tests/tools/r9-shots.mjs` → `_work/r9/042-vorher/`
2. MSAA bzw. AA. → Commit, R9-Lauf
3. Finish-Pass. → Commit, R9-Lauf. Werte so wählen, dass keine Note sinkt. Bei Verschlechterung Stärke halbieren, höchstens 2 Iterationen.
4. Bloom-Schwelle. → Commit, finaler R9-Lauf

**Regeln:**
- Die Debug-API `fxInfo().post` muss weiter `active`, `bloom`, `vignette` usw. liefern, weil `tests/fx.mjs` das prüft.
- Feature-Flag `postfx` bleibt der Schalter, „Niedrig“ ohne Post.
- Nicht anfassen:
  - `src/world/interiors.ts` (schneekugel-world arbeitet parallel an 041)
  - `models.ts`, `character.ts`, `figure-*.ts`
- Tests nacheinander, nur bei Last < 12. Bei einem Timeout unter Last einmal wiederholen und loggen.
- Gemini liefert 429: 60 s warten, höchstens 3 Versuche.
- Eigene Server per PID beenden. Nicht mergen, nicht pushen.
- Trailer `Agent: schneekugel-fx / UI-FX`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/05-uifx.md`.

**deliverable:**
- Commits
- R9-Tabellen vorher und nachher (4 Bilder × 2 Modelle, wörtlich, Pfade)
- Kosten (FPS-Schätzung bzw. Pässe)
- Testausgaben
- R9 je Bild ✅/❌
