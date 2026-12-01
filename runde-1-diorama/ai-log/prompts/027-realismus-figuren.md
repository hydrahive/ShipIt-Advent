# Auftrag 027 → schneekugel-world · Realismus Etappe 2: Figuren per Bild → 3D

Abnahme: R4 R9

**goal:** Auf Branch `r1/realismus/figuren` werden alle Figuren als realistische GLB-Modelle aus der Kette
„Bild (google/gemini-3-pro-image) → `image_to_3d` (quality good)“ geladen und prozedural bewegt.
Betroffen sind `buildSanta`, `buildCharacter(kind)` für alle 7 Arten und die 4 Schlitten-Rentiere in `buildSleigh`.
Signaturen, Anker und `controls` bleiben, Build < 40 MB, < 300 Draw Calls, `tests/e2e.mjs` grün.
Bildanalyse Nikolaus im Spiel ≥ 7/10.

**task:**
1. Skill `bereich-schneekugel` neu laden und **`docs/STIL.md` lesen**: Fotorealismus ersetzt Filz und Bastel-Optik.
   Trailer `Agent: schneekugel-world / World-Builder`, `Modell: openai-codex/gpt-6.2-sol`. Worktree `_wt/r1-realismus-figuren`, Branch von **main @ f1dc981**.
   Log `ai-log/01-world.md` mit Präfix „Realismus:“.
2. **Belegte Kette (Lead-Probe, Log #025):**
   - Prompt-Vorlage für Charakter-Referenzen (wörtlich in `ai-log/prompts/023-probe-nikolaus.txt`): Ganzkörper, neutrale A-Pose, frontal,
     gleichmäßiges Studiolicht, hellgrauer nahtloser Hintergrund, keine Texte, keine Logos, Produktfoto-Qualität
   - `image_to_3d` mit `quality: good`, `max_triangles` 20000 (Nebenfiguren 8000–12000), `height_m` passend
   - Ergebnis: ca. 190 KB Meshopt-GLB, Realismus 6–7/10
   - Der fertige Probe-Nikolaus liegt bereit: `$W/shipitgithub/_work/assets/realismus-probe/nikolaus-referenz.glb` (+ `.png`, `.json`). Du darfst ihn verwenden
     (registrieren mit `tool image_to_3d`, Quelle wie im JSON) oder neu erzeugen.
   - **Wichtig:** Die GLBs sind Meshopt-komprimiert: `new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)` aus `three/addons/libs/meshopt_decoder.module.js`.
   - `image_to_3d` legt Dateien in `<workspace>/models/` ab, `generate_image` in `<workspace>/generated/`. Sofort nach `$W/shipitgithub/_work/assets/figuren/` verschieben, Ordner danach löschen.
   - Probe-Render: `node tests/tools/glb-probe.mjs <pfad-relativ-zu-shipitgithub> <ausgabe-präfix>` (3 Ansichten, Dreieckszahl, Env `PROBE_PORT`).
3. **Figuren erzeugen (alle eigenes Design, keine Marken):**
   - Nikolaus
   - Rentier mit naturgetreuer Anatomie (Seitenansicht ist für Vierbeiner oft besser, probiere es, `views` sind erlaubt)
   - Bäckerin
   - Werkstattgehilfe/Elf (realistischer junger Handwerker mit grüner Mütze und Schürze, kein Comic)
   - Kind A, Kind B (Winterkleidung)
   - Schneemann (Kohle-Augen, Karotte separat, damit `setNose` weiter geht: Karotte als eigenes kleines Mesh/Kegel mit Textur)
   - Sänger/Sängerin
   - Dorfbewohner
4. **Laden und Einbinden:**
   - GLBs nach `public/models/<name>.glb`
   - `src/world/models.ts`: Preload-Funktion (alle parallel, Promise) plus synchroner Zugriff
   - Verträge ändern sich dabei, denn `buildSanta()`/`buildCharacter()` sind synchron. Lösung: Platzhalter-Gruppe sofort zurückgeben und das Modell einhängen, sobald es geladen ist.
     Alternativ `preloadWorldModels()` exportieren, die Engine wartet in `app.ts` vor dem Start (Ladebalken).
     Entscheide dich für eine Variante, begründe sie und melde sie für den Vertrag. `app.ts`-Änderung minimal.
   - Mehrfach verwendete Figuren (Rentiere ×4+2, Sänger ×3) klonen und Geometrie teilen (`SkeletonUtils.clone` bzw. `mesh.clone()`)
5. **Bewegung ohne Skelett (prozedural):**
   - Vertex-Shader-Deformation per `onBeforeCompile`: Atmen (Brustzone), Wippen beim Gehen (Ganzkörper), Arm-Schwung über Höhen- und Seitenzonen,
     Rentier-Beine über Zonen (vorn/hinten, links/rechts) mit Phasenversatz
   - `animate(mode, t)` und `setRun(speed, t)` setzen Uniforms
   - Das Recherche-Dossier B (`docs/recherche/B-figuren-verhalten.md`, entsteht ggf. parallel) bei Verfügbarkeit nutzen. Lies den Branch `r1/recherche/b`, falls vorhanden.
6. **Prüfen:**
   - Figurenreihe, Nikolaus im Dorf (3rd Person), Schlitten nah → `$W/shipitgithub/_work/realismus/figuren/`
   - Bildanalyse-Note „Realismus 1–10“ loggen, Draw Calls, Build-Größe, `tests/e2e.mjs` grün
7. Jede generierte Datei registrieren (`scripts/ailog.sh asset …`, Prompt wörtlich). Referenzbilder bleiben in `_work`.
   Sie werden nicht ausgeliefert, nur im Log mit sha256 erwähnt.

**Nicht tun:** `src/world/globe.ts` und `desk.ts` nicht ändern (`schneekugel-realismus` baut parallel die Kugel und den Schreibtisch um), ebenso `village.ts`, falls möglich.
Nicht anfassen: `src/core/types.ts`, `src/config`, `src/gameplay`, `src/npc`, `src/fx`, `src/ui`, `src/audio`. Nicht mergen, nicht pushen.

**known:**
- Deine bisherigen Figuren (`character.ts`, `santa.ts`, `sleigh.ts`) sind auf main. Die Anker und `controls` daraus müssen erhalten bleiben (`trail:0-3`, `seat`, `setNose`).
- Parallel laufen: `schneekugel-realismus` (Kugel und Schreibtisch, Branch `r1/realismus/kugel`), NPC 020, FX 021, Engine 022.
- Vite 8 preview nur mit `--bypass-lock`, Testserver als Prozessgruppe, nie `pkill -f`, Port ≥ 18200.

**deliverable:**
- Branch und Commit-Hashes
- je Abnahme-ID ✅/❌ mit Beleg
- Liste der Modelle (Datei, Dreiecke, KB, Realismus-Note)
- gewählte Lade-Variante (Vertrag)
- Screenshots, Draw Calls, Build-Größe, e2e-Ausgabe
- Log-Einträge
