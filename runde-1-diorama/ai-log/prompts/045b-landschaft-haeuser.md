# Auftrag 045b → schneekugel-realismus · Große Landschaft: Häuser, Hügel, Bach mit Brücke, Wald, Wege (G2)

Abnahme: G2 G5

**Wunsch des Auftraggebers (N10, wörtlich):** „die welt in der schneekugel könnte viel grösser sein ? mehr häuser mehr landschafft das es in der kugel weitläufiger und belebter ist … das ambiente muss noch mehr sein. wie eine richtig coole opensource map“
Inspirationsbilder: `_work/inspiration/insp-1…4.png`. Darin: hügelige Landschaft mit Terrassen, 8–10 kleine beleuchtete Häuser, Bach mit Holz- bzw. Steinbrücke, verschneite Wege, Tannen, großer Mond.

**Lage (main `204978d`, 045a gemergt):**
- Kugel innen R 120 (Mitte y 36), Boden bei 35 % der Kugelhöhe, Bodenradius 114 m, `WALK_RADIUS 108`. Die Fläche ist knapp 4× so groß.
- Der alte Dorfkern (6 Häuser, Platz, Stall, Teich, Wald, Rodelhügel) liegt unverändert innerhalb von r ≈ 40 m. **Der Ring r 45–108 m ist leer.**

**goal:** Auf Branch `r1/realismus/landschaft` (Worktree `_wt/r1-realismus-landschaft`, vom Lead angelegt) wird aus dem Ring eine weitläufige, glaubwürdige Winterlandschaft:
1. **Gelände (`groundHeight`):**
   - sanfte Hügel und Terrassen zum Rand hin ansteigend, wie in den Inspirationsbildern (ein Kessel mit dem Dorf in der Mitte)
   - eine Anhöhe mit Aussicht
   - Kollision über `groundHeight`, die Höhen bleiben im Luftraum: ≥ 20 m Abstand zum Glas, Schlitten-Flugraum frei
   - Achtung: Die Glaswand beginnt am Rand bei y = 0. Hügel am Rand müssen unter der Kugelwand bleiben (`ceiling = GLOBE_CENTER.y + sqrt(R² − r²)`).
2. **≥ 8 neue Häuser** (gesamt ≥ 14): Weiler bzw. Gehöfte an Hängen, eine Mühle am Bach, Försterhütte, Scheune.
   - `house()` aus `houses.ts` mit Varianten (Größe, Dachfarbe, Holz statt Fachwerk), nicht begehbar
   - warme Fenster, Schornstein-Anker `chimney:<id>` für den Rauch
   - Draw Calls: Häuser gleichen Typs per `mergeGeometries` oder Instancing bündeln. **Ziel ist ein Dorf-Plus von höchstens 50 Draw Calls auf Mittel.**
3. **Bach mit Brücke:**
   - ein gewundener Bach von einer Quelle am Hang zum Teich bzw. Ringrand
   - teils zugefroren, eisblau mit dunklem fließendem Wasser in der Mitte (Shader mit Normal-Scroll, keine Physik)
   - Holzbrücke mit Geländer, begehbar (Kollision bzw. `groundHeight`-Ausnahme)
4. **Wald und Natur:**
   - mehrere Waldstücke (`forest-instances` erweitern, gleiche Instancing-Technik)
   - Einzelbäume, Hecken bzw. Zäune entlang der Wege (instanziert)
   - Felsen mit Schneekappen, Holzstapel
5. **Wege:** verschneite, ausgetretene Wege vom Dorfplatz zu den Weilern und der Brücke (`snowTracks.ts` erweitern, ohne zusätzliche Draw Calls)
6. **Laternen** entlang der Hauptwege (warmes Licht als Emissive bzw. Fake-Lichtfleck, **keine** zusätzlichen Schattenlichter)
7. Stern-Sammelpunkte, Quests, NPC-Positionen und Anker im Kern **nicht verschieben**. Neue Häuser sind **keine** Geschenkziele.

**Nachweis:**
- Screenshots: Übersicht von der Anhöhe, Bach und Brücke, Weiler, frontale Kugel vom Schreibtisch (`r9-shots g1-frontal`) → `_work/landschaft/`
- Paarvergleich (Skill `realismus-bewertung`) vorher und nachher mit gpt-4o und vertauschten Seiten auf Übersicht und Kugel frontal
- Gegenprobe mit einem zweiten Modell über das Werkzeug `plugin__minimax-creator__vision` (per `find_tools` bzw. `run_tool`). Gemini 2.5 ist auf OpenRouter nicht mehr verfügbar.
- Draw Calls je Station (`fx.mjs`)
- alle 6 Suiten nacheinander bei Last < 12, dazu `node tests/tools/fps-gpu.mjs` (0 LINKFAIL, Mittel ≥ 100 FPS)

**Regeln:**
- Commit je Schritt (1–6). Wenn die Zeit knapp wird, nach dem letzten fertigen Schritt committen und den Rest als offen melden.
- Nicht anfassen:
  - `src/npc/*`, `src/gameplay/*` (048 läuft parallel)
  - `src/world/models.ts`, `figure-*.ts`, `character.ts` (048 bzw. 049)
  - `src/ui/*`
  - `layout.ts` nur **ergänzen** (neue Konstanten für Bach, Brücke und Weiler), bestehende Werte nicht ändern
- Trailer `Agent: schneekugel-realismus / World-Realismus`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/01-world.md`.
- Eigene Server per PID beenden. Nicht mergen, nicht pushen. Keine Abfrageschleifen.

**deliverable:**
- Commits je Schritt
- Liste der neuen Häuser bzw. Objekte mit Draw-Call-Kosten
- Screenshots
- Paarvergleiche wörtlich
- Draw Calls je Station
- fps-gpu
- Testausgaben
- G2 ✅/❌ (≥ 3× Fläche ✅ schon durch 045a, ≥ 12 Häuser, Hügel, Bach mit Brücke, Wald, Wege)
