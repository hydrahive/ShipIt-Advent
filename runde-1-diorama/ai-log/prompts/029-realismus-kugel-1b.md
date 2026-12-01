# Auftrag 029 → schneekugel-realismus · Etappe 1b: Kugel ≥ 7/10, Flocken-Physik, Funkenspur

Abnahme: R2 R6 R9

**goal:** Auf Branch `r1/realismus/kugel-1b` erreicht die Bildanalyse „Kugel frontal“ (Maßstab Produktfoto einer echten Schneekugel) **≥ 7/10**.
Die Flocken in der Kugel sinken physikalisch plausibel durch Flüssigkeit (Taumeln, Wirbel nach Schütteln, Absetzen auf dem Fundament).
`tests/e2e.mjs` und `tests/fx.mjs` sind grün, Draw Calls < 300 in jeder Ansicht, auch im Finale.

**task:**
1. Skill `bereich-schneekugel` laden. Trailer `Agent: schneekugel-realismus / World-Realismus`, `Modell: openai-codex/gpt-6.2-sol`.
   Worktree `_wt/r1-realismus-kugel-1b`, Branch `r1/realismus/kugel-1b` von **main** (aktueller Stand, enthält deine Etappe 1 sowie Audio, Gameplay, NPC und FX). Log `ai-log/01-world.md`, Präfix „Realismus:“.
2. **Lies das Recherche-Dossier** `runde-1-diorama/docs/recherche/A-kugel-physik.md` (auf main) und setze die passenden Empfehlungen um. Markiere in der Status-Spalte, was umgesetzt ist (Datei:Zeile).
3. **Bildanalyse des Lead zu deinem Stand** (`Kugel-frontal.png`, 6/10). Die Maßnahmen nach Wirkung:
   1. **Glasreflexe und Brechung:**
      - Fenster, Vorhänge, Kerze und Lampe sollen sich als klar erkennbare Spiegelbilder auf der Kugel zeigen. Die PMREM-Umgebung braucht dafür schärfere, hellere Lichtquellen-Formen: Fensterrechteck, Lampenschirm, Kerzenflamme als Emitter in der Env-Szene.
      - Fresnel an den Rändern, sichtbare Brechung bzw. Verzerrung des Dorfes zum Rand hin
      - Glanzlichter (Specular) sollen knackig sein, nicht weich
   2. **Licht und Schatten:** eine klare Hauptlichtrichtung (Fenster bzw. Lampe), die Kugel wirft einen weichen Schatten auf den Tisch, Kontaktschatten unter Häusern und Bäumen im Dorf (AO), Lichtabfall auf der Tischplatte
   3. **Flocken:** unterschiedliche Größen, Plättchen statt Punkte, leichter Glitzer, Tiefenstaffelung. Siehe Punkt 4.
   4. Dorf-Materialien in der Kugel (die macht Etappe 2 parallel bzw. danach). Hier **nicht** anfassen, außer Schnee-Oberfläche des Fundaments.
   5. **Kamera:** dezente Schärfentiefe am Schreibtisch (BokehPass aus `three/addons` nur auf „Hoch“, oder günstiger Fake-Blur des Hintergrunds), minimale chromatische Aberration am Rand. Nur, wenn das Budget reicht.
4. **Flocken-Physik (R6, Dossier A Punkt 8 und Parameter-Tabelle):**
   - 1500–2500 Flocken in der Kugel als `InstancedMesh` mit kleinen Plättchen
   - Sinken mit Endgeschwindigkeit, Taumeln, Drift
   - Auf das Event `shake` (Button bzw. Ziehen am Schreibtisch, Taste Q im Dorf) Aufwirbeln mit exponentiell abklingender Strömung und Absetzen nach 6–10 s auf dem Fundament bzw. Dorfboden (`groundHeight`)
   - **Abstimmung mit FX:** `src/fx/snow.ts` (Schneewirbel als `Points`) und der normale Schneefall im Dorf (`snowfall-instances` aus `village.ts`) existieren schon.
     Entscheide: Ersetzt dein Flockensystem den FX-Wirbel? Empfehlung: ja, ein System für „Flocken in Flüssigkeit“. Den FX-Wirbel dann per Feature-Flag bzw. Entfernen abschalten.
     Die Datei `src/fx/snow.ts` darfst du dafür ändern. Logge die Entscheidung.
   - Im Dorf wirkt dasselbe System als langsamer Schneefall (man ist ja in der Flüssigkeit). Sichtbar in Ego- und Verfolgerperspektive.
5. **Funkenspur an die Hufe:** `src/fx/ambient.ts` nutzt für die Schlitten-Funken noch Positions-Fallbacks. Binde sie an die Anker `trail:0`–`trail:3` von `buildSleigh()`
   (lokal → `root.localToWorld`). Prüfe im Flug per Screenshot, dass die goldene Spur sichtbar ist.
6. **Budget:**
   - Das Finale lag zuletzt bei 289 Draw Calls (`tests/fx.mjs`). Deine Änderungen dürfen das nicht über 300 heben.
   - Messen mit `node tests/tools/drawcall-breakdown.mjs medium` (Schreibtisch) und `tests/fx.mjs` (alle Stationen)
7. **Prüfen:**
   - Screenshots Kugel frontal, von unten, Schütteln (Wirbel, nach 3 s, nach 10 s), Dorf mit Flocken, Schlitten mit Funken → `$W/shipitgithub/_work/realismus/kugel-1b/`
   - Bildanalyse mit Note, Ziel ≥ 7
   - `e2e`, `fx`, `audio-ingame` grün

**Nicht tun:** `src/world/character.ts`, `santa.ts`, `sleigh.ts`, `models.ts` und `village.ts` (außer Schnee-Material) nicht ändern, dort arbeitet `schneekugel-world` an den Figuren.
Nicht anfassen: `src/gameplay`, `src/npc`, `src/audio`, `src/core/types.ts`, `src/config/layout.ts`. In `app.ts` nur Renderer- bzw. Post-Einstellungen. Nicht mergen, nicht pushen.

**known:**
- Etappe 1 ist auf main (Merge `c7fa504`): Fundament, Kragen, Flüssigkeitsglas, prozedurale HDR-Umgebung (`studyEnvironment.ts`), AgX, Kontakt-AO.
- Noten aus deiner und der Lead-Bildanalyse: Kugel 6/10, Schreibtisch 5/10, Dorf 3/10, Nikolaus 2/10.
- Am Schreibtisch sind Figuren und Schlitten ausgeblendet (Budget-Regel #028, `app.ts`).
- FX-Post: Bloom und Vignette in `src/fx/post.ts`, `renderer.info.autoReset = false` (zählt den ganzen Frame).
- Vite 8 preview nur mit `--bypass-lock`, Testserver als Prozessgruppe, nie `pkill -f`, Port ≥ 18200.

**deliverable:**
- Branch und Commit-Hashes
- je Abnahme-ID ✅/❌ mit Beleg
- Screenshots mit Noten vorher/nachher
- Draw Calls je Station inkl. Finale
- Dossier-Status-Spalte aktualisiert
- Entscheidung FX-Wirbel
- Log-Einträge
