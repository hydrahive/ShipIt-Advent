# Auftrag 035 → schneekugel-realismus · Etappe 1c: Kuppel-Blick nach außen (H5) und Kugel-Nachweis ≥ 7

Abnahme: H5 R9

**goal:** Auf Branch `r1/realismus/kugel-1c`:
- Beim Blick aus dem Dorf nach oben sieht man durch das gekrümmte Glas **verschwommen den riesigen Schreibtisch, die Kerze und das Fenster** von außen, nicht einen Sternenhimmel.
- Die Bildanalyse „Kugel frontal“ (Produktfoto-Maßstab) ist mit dem aktuellen main-Stand belegt (Ziel ≥ 7).
- Tests e2e und fx grün.

**Hintergrund:**
- Dein Auftrag 029 endete in einer Werkzeug-Schleife beim Versuch einer Schärfentiefe im Post-Pass (`src/fx/post.ts`, DeskVignette mit Depth-Textur).
- Der Lead hat die fertigen Commits gemergt (`41fba79`: HDR-Emitter + gerichtetes Licht, Flocken-Sinkphysik, Funken an den Hufen). Den unfertigen DOF-Diff hat er verworfen (`_work/realismus/kugel-1b/verworfen/dof-versuch-post.ts.diff`).
- **Keine Schärfentiefe mehr versuchen.**
- Neu seit deinem Start (Lead #033): Tonemapping ist jetzt **Neutral**, Belichtung 1,0. Das Hemisphärenlicht ist am Schreibtisch 1,8 und im Dorf 0, mit Überblendung beim Einflug in `app.ts`. Prüfe, ob deine Glasreflexe damit noch passen.

**task:**
1. Skill `bereich-schneekugel` laden. Trailer `Agent: schneekugel-realismus / World-Realismus`, `Modell: openai-codex/gpt-6.2-sol`.
   Worktree `_wt/r1-realismus-kugel-1c`, Branch von **main** (aktuell). Log `ai-log/01-world.md`, Präfix „Realismus:“.
2. **H5 Kuppel-Blick.** Befund des Lead per Bildanalyse von innen nach oben: „dunkler Nachthimmel mit Sternen, keine Anzeichen von Schreibtisch, Kerze, Fenster“. Ursachen prüfen:
   - Rendert das Glas von innen den Fallback (`globe.ts` schaltet bei Kamera innerhalb der Kugel auf `fallback`, opacity 0,14), sodass der Raum dahinter zu dunkel bzw. unsichtbar ist?
   - Liegt im Dorf ein Himmel (Sternen-Kuppel, Hintergrundfarbe) **innerhalb** der Kugel, der den Raum verdeckt?
   - Sind `deskRoot` bzw. das Zimmer im Dorf-Zustand ausgeblendet (`app.ts`: `deskRoot.visible = !inside && FEATURES.desk`, Budget-Regeln) oder zu dunkel (Hemi im Dorf 0)?
   - `camera.far` im Dorf zu klein, sodass das Zimmer (×400 skaliert, mehrere hundert Einheiten entfernt) abgeschnitten wird?
3. **Lösung:**
   - Das Zimmer bleibt im Dorf sichtbar, die Glas-Innenseite zeigt es verschwommen und leicht verzerrt (Brechung). Eine günstige Variante genügt: Innenseite als `BackSide`-Material mit Env-/Transmission-Fake oder einfach transparentes Glas mit leichtem Weichzeichner-Look per Roughness.
   - Kerzenlicht und Fensterglanz sollen als warme bzw. kalte Flecken oben erkennbar sein.
   - Ist der Raum dafür zu dunkel: ein schwaches Licht, das nur auf `deskRoot` wirkt (Layer), oder emissive Akzente (Kerzenflamme, Lampenschirm, Fenster) leicht verstärken
   - Draw-Call-Budget im Dorf beachten (heute ca. 104 auf Mittel). Notfalls im Dorf eine vereinfachte Zimmer-Silhouette statt des vollen `deskRoot` (Layer bzw. LOD).
4. **Nachweis:**
   - Screenshots „Dorf, Blick nach oben“ (3rd und Ego), „Kugel frontal“, „Schreibtisch-Totale“ → `$W/shipitgithub/_work/realismus/kugel-1c/`
   - Bildanalyse mit den Fragen „Sieht man durch das Glas den riesigen Schreibtisch/Kerze/Fenster?“ und „Realismus Kugel 1–10, Maßstab Produktfoto“. Antworten loggen.
   - `tests/e2e.mjs` und `tests/fx.mjs` grün, **nur bei Last < 12**, nacheinander

**Nicht tun:**
- keine Schärfentiefe bzw. DOF
- nicht anfassen: `src/world/figure-motion.ts`, `models.ts`, `character.ts`, `santa.ts`, `sleigh.ts` (schneekugel-world arbeitet parallel an den Figuren)
- nicht anfassen: `src/gameplay/sleigh.ts` (schneekugel-engine), `src/npc`, `src/audio`
- In `app.ts` nur die Sichtbarkeit und Beleuchtung von `deskRoot` im Dorf-Zustand, minimal
- Werkzeug-Schleifen vermeiden: Wenn ein Ansatz nach 2 Versuchen nicht trägt, Ansatz wechseln und loggen
- Nicht mergen, nicht pushen

**deliverable:**
- Branch und Commit-Hashes
- H5 und R9 ✅/❌ mit Screenshot und Bildanalyse-Antwort
- Ursache von H5 (Datei:Zeile)
- Draw Calls Dorf
- Testausgaben
- Log-Einträge
