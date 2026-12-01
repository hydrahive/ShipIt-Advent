# Auftrag 036 → schneekugel-world · Bewohner als Bild→3D-Modelle (R4 vollständig)

Abnahme: R4

**goal:**
- Auf Branch `r1/realismus/bewohner` (von main) nutzen **Bäckerin, Schneemann, Sängerin (Chor) und Dorfbewohner** echte Bild→3D-GLBs statt Ersatzfiguren.
- Sie werden im Spiel über `figure-motion.ts` bewegt (Gang, Idle; Sänger beim Singen).
- e2e, npc, fx grün, Draw Calls Dorf auf Mittel ≤ 140.

**Hintergrund:**
- R4 verlangt realistische Figuren (Nikolaus, Rentiere, Bewohner) aus Bild→3D, im Spiel bewegt.
- Fertig sind santa, elf, child-b, reindeer (`public/models/`). Deine N8-Korrekturen sind gemergt (`e9315f4`).
- Es fehlen die vier `kind`-Typen aus `src/npc/index.ts` (`baker`, `snowman`, `singer`, Dorfbewohner).

**task:**
1. Skill `bereich-schneekugel` laden. Trailer `Agent: schneekugel-world / World`, `Modell: openai-codex/gpt-6.2-sol`.
   Worktree `_wt/r1-realismus-bewohner`, Log `ai-log/01-world.md`.
2. Je Typ ein Frontalbild mit `generate_image` im Stil `docs/STIL.md` erzeugen:
   - fotorealistisch, neutraler oder freigestellter Hintergrund, A-Pose mit hängenden Armen
   - keine Marken
   - Der Schneemann ist ein echter Schneemann aus gepresstem Schnee mit Kohle-Augen, Schal und Hut. Seine Karottennase muss abnehmbar bleiben (Quest `snowmanNose`), also die Nase **nicht** ins Bild, sondern weiter als eigenes Mesh.
   - Danach `image_to_3d` (quality good, max_triangles ≤ 20000, height_m passend).
3. GLBs nach `public/models/` (Namensschema wie vorhanden), in `models.ts` registrieren. Vorhandene Pipeline nutzen: Texturfilter, colorSpace, Normalen, beidseitige Textur wie bei F1.
   Jede Datei bleibt unter 300 KB, notfalls mit Meshopt bzw. kleinerer Textur. Build gesamt unter 40 MB.
4. Bewegung über `figure-motion.ts`:
   - Gang mit Gelenkbeugung wie F4
   - Arme hängen wie F5
   - Sänger wiegen sich beim Singen
   - Schneemann starr, aber mit leichter Wackel-Idle
5. Jedes neue Asset in `ai-log/assets.jsonl` eintragen (Modell, Prompt, Lizenz), danach `python3 scripts/credits.py`.
6. Nachweis:
   - Screenshot je Figur im Dorf → `_work/realismus/bewohner/`
   - Bildanalyse „Realismus 1–10, wirkt die Figur wie Teil derselben Welt wie der Nikolaus?“, Antworten loggen
   - Tests e2e, npc, fx nacheinander, nur bei Last < 12

**Nicht tun:**
- nicht anfassen: `src/gameplay/sleigh.ts`, `src/world/globe.ts`, `src/fx/post.ts` (andere Spezialisten arbeiten parallel); `app.ts` nur, wenn unvermeidbar
- Eigene Vite-Server beim Auftragsende per PID beenden (Lead #034)
- Werkzeug-Schleifen: Wenn ein Ansatz nach 2 Versuchen nicht trägt, wechseln und loggen
- Nicht mergen, nicht pushen

**deliverable:**
- Branch und Commits
- Tabelle je Figur: GLB, Größe, Dreiecke, Screenshot, Bildanalyse-Note
- Draw Calls Dorf (low/medium/high)
- Testausgaben
- R4 ✅/❌ mit Beleg
- Bestätigung, dass die eigenen Server beendet sind
