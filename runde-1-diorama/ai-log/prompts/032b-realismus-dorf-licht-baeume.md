# Auftrag 032b → schneekugel-realismus · Dorf Etappe B: Licht, Schatten, Bäume, Himmel

Abnahme: R5 R3

**Lage (Lead #039):**
- 032a ist gemergt (`0edba69`), Dorf 2 → 3/10.
- Bildanalyse des Lead auf `Nachher-Augenhoehe.png`:
  1. „Beleuchtung sehr gleichmäßig und diffus, **keine gerichteten Schatten** von Häusern/Bäumen auf dem Schnee“
  2. „Weihnachtsbaum perfekter Kegel, kleine Bäume stark vereinfachte Kegel“
  3. „Himmel unscharfe farbige Fläche ohne Sterne/Wolken“
  4. Haustexturen „blockartig, wiederholend“
- Code-Befund: `village.ts:263-270`: Mond 1,65 gegen Hemi 0,62 plus `environmentIntensity` 0,45 (`app.ts:120`). Das Verhältnis von Direkt- zu Umgebungslicht ist zu klein, deshalb kaum Schattenkontrast. Der Schattenfrustum ±60 bei 1024² ist zu grob für scharfe Schatten.
- Der Build wuchs durch 15 PNG-artige verlustfreie WebP auf **15,9 MB** (Normal-Maps 0,7–1,8 MB je Datei).

**goal:** Auf Branch `r1/realismus/dorf-b` (Worktree `_wt/r1-realismus-dorf-b`, von main):
- „Dorf auf Augenhöhe“ ≥ 6/10, Ziel 7, mit sichtbaren gerichteten Mondschatten, Tannen ohne Kegel-Look und einem Nachthimmel mit Sternen und Mond.
- Draw Calls Mittel überall ≤ 200, Build ≤ 12 MB
- e2e, gameplay-m2, npc, fx grün
- Feedback N8 F3 nicht wieder einführen: kein Schleier, Nebel bleibt dezent

**Reihenfolge (Commit je Schritt, Screenshot und Bildanalyse nach Schritt 1, 3, 4):**
1. **Licht und Schatten:**
   - Mond als klare Hauptlichtquelle mit einem Verhältnis Direkt : Ambient von etwa 3–4 : 1. Hemi im Dorf auf ca. 0,25–0,35 senken, `environmentIntensity` Dorf ca. 0,3 (`app.ts:120` und Überblendung `:165`), Mond auf 2,2–2,8, Mond flacher (ca. 25–35°), damit die Schatten lang werden.
   - Schatten-Kamera eng um den Spieler mitführen (±30, Texel-Snapping gegen Flimmern), mapSize Mittel 2048, `bias`/`normalBias` sauber einstellen.
   - Warmes Fensterlicht als Kontrast, ohne zusätzliche Schatten-Lichter.
   - Prüfen: Die Farbe im Schatten darf nicht schwarz werden (Mondnacht blau).
2. **Texturen schlank machen:**
   - Normal-Maps als verlustbehaftete WebP mit q 85 oder auf 512² reduzieren, Roughness auf 512²
   - Rinde einbinden oder löschen
   - `assets.jsonl` aktualisieren
3. **Tannen:**
   - Aus mehreren Zweig-Etagen statt Kegeln: abgestufte, ausgefranste Kegelscheiben mit gezacktem Rand und Neigung, oder gekreuzte Alpha-Karten mit generierter Zweigtextur
   - Schnee auf der Oberseite jeder Etage, Rinde am Stamm
   - Instancing behalten
   - Der Weihnachtsbaum genauso, Namen und Anker wie `village-tree`, Lichterkette und Kugeln bleiben (FX-Finale greift darauf zu, vorher per grep prüfen)
4. **Himmel:**
   - Sternenfeld (Punkte und Dichteverlauf), Mondscheibe mit Halo passend zur Richtung des Mondlichts, dezenter Horizontverlauf
   - Im Dorf **innerhalb** der Kugel, aber der Kuppelblick H5 (`globeInterior.ts`) muss oben sichtbar bleiben. Beides vertragen: Sterne nur am Horizont-Band oder durch die Kuppel-Innenseite hindurch. Abschluss-Screenshot nach oben prüfen.
5. **Haus-Kacheln:** Der Wiederholungs-Look lässt sich günstig brechen: Kachel-Offset je Haus per Welt-Position und leichte Variation von Farbton und Verschmutzung als Vertex-Farbe. Nur machen, wenn Zeit bleibt.

**Nachweis:**
- Screenshots Augenhöhe (gleiche Kamera wie `_work/realismus/dorf/capture.mjs`), Platz, Wald, Blick nach oben → `_work/realismus/dorf-b/`
- Bildanalyse-Noten
- Tests nacheinander, Last < 12

**Nicht tun:**
- nicht anfassen: `character.ts`, `models.ts`, `figure-motion.ts`, `src/npc` (schneekugel-world arbeitet parallel an den Bewohnern), `src/gameplay/sleigh.ts`
- Keine DOF
- Trägt ein Ansatz nach 2 Versuchen nicht, Ansatz wechseln und loggen
- Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Commits je Schritt
- Noten vorher und nachher mit Screenshot-Pfaden
- Draw Calls je Station
- Build-Größe
- Testausgaben
- R5 und R3 ✅/❌ mit Beleg
- was offen bleibt
