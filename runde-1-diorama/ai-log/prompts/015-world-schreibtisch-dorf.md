# Auftrag 015 → schneekugel-world · M1/M2 Welt-Optik: Schreibtisch, Kugel, Dorf

Abnahme: S1 S2 W1 T5

**goal:** Auf Branch `r1/world/optik` ersetzen `buildDesk`, `buildGlobe`, `buildVillage` und `buildSanta` in `src/world/` die Graybox
durch einen stimmungsvollen, prozedural modellierten Bastel-Look (Pappe, Filz, Holz, Watte-Schnee, Low-Poly). Signaturen und Pflicht-Anker
bleiben erhalten, Build grün, unter 300 Draw Calls für Schreibtisch + Dorf zusammen.

**task:**
1. Skill `bereich-schneekugel` laden und befolgen (Worktree `_wt/r1-world-optik`, Branch `r1/world/optik`, Log `ai-log/01-world.md`).
2. `docs/ARCHITEKTUR.md` §1, §2, §5, §6 und `src/world/index.ts` lesen. Die Kommentare dort sind der Vertrag (Signaturen, Anker, Einheiten).
3. Gern auf mehrere Dateien aufteilen (`desk.ts`, `globe.ts`, `village.ts`, `houses.ts`, `santa.ts`, `materials.ts`). `index.ts` re-exportiert.
4. **Schreibtisch** (echte Meter, wird ×400 skaliert):
   - Holztisch, Kerze mit Flackerlicht, Schreibtischlampe, Teller mit Plätzchen, Tannenzweig, Wunschzettel, Kakaotasse
     (Dampf darf die UI/FX-Rolle später machen, ein Anker `cocoa` reicht)
   - Fenster mit Nachthimmel und Schnee draußen, gemütliches Zimmer
   - Holzsockel der Kugel mit eingraviertem Titel „Die Schneekugel“ (CanvasTexture oder generierte Textur)
5. **Kugel:** `MeshPhysicalMaterial` (transmission, ior, thickness, leichte Reflexion). Qualität `low` → einfaches transparentes Material ohne Transmission.
6. **Dorf:**
   - Boden mit leichter Wellung, Watte-Schnee
   - 6 Häuser mit Charakter: Bäckerei (Brezel-Schild), Wohnstube, Werkstatt, Kapelle mit Türmchen, 2 Wohnhäuser
   - warm leuchtende Fenster (`emissive`), Schornsteine, großer geschmückter Baum, Laternen (instanziert), Zäune (instanziert),
     Tannenwald (instanziert), Teich, Rodelhügel, Stall
   - blaue Stunde: Licht-Set mit Mond/Hemisphäre, Nebel
   - Funktionen `groundHeight(x, z)` exportieren, damit die Engine den Boden kennt
7. **Nikolaus** `buildSanta`: eigenes Design (rote Filzjacke, weißer Watte-Bart, Mütze, Sack), Gliedmaßen als eigene Objekte,
   damit `animate()` laufen/winken/übergeben prozedural kann.
8. Texturen nur, wenn sie deutlich besser aussehen: per `generate_image` (Prompt wörtlich loggen, registrieren, WebP ≤ 1024²).
9. Prüfen: kleine eigene Testseite oder Debug-Szene im Worktree, Screenshots (Schreibtisch-Totale, Kugel nah, Dorf von oben, Dorf auf Augenhöhe)
   nach `$W/shipitgithub/_work/world/`, mit `analyze_image` sichtprüfen, Draw Calls messen.

**Nicht tun:** Schlitten, Innenräume und NPC-Figuren (`buildSleigh`, `buildInteriors`, `buildCharacter`) noch nicht anfassen, die kommen im nächsten Auftrag.
`src/core`, `src/gameplay`, `src/config` nicht ändern. Nicht mergen, nicht pushen.
Positionen ausschließlich aus `src/config/layout.ts`. Unklarheiten selbst entscheiden und loggen.

**known:**
- Ein Koordinatensystem: Der Schreibtisch hängt in `deskRoot` (scale 400). Kugelradius im Dorf-Maß 60, Mittelpunkt (0, −15, 0), Bodenscheibe r = 58 bei y = 0.
- Die Engine positioniert `deskRoot` über den Anker `globeCenter`. Der Anker muss exakt den Kugelmittelpunkt in Tisch-Metern angeben (Kugel-Radius echt 0,15 m).
- Die Engine baut parallel gegen die Graybox. Anker-Namen dürfen sich nicht ändern.
- Leistung: maximal 4 dynamische Punktlichter gleichzeitig, eine Shadow-Map, Häuser möglichst zusammengeführt (`BufferGeometryUtils.mergeGeometries`).

**deliverable:**
- Branch und Commit-Hashes
- je Abnahme-ID ✅/❌ mit Beleg
- Screenshot-Pfade
- Draw Calls und Dreiecke je Ansicht
- Liste registrierter Assets
- Log-Einträge in `01-world.md`
- offene Punkte
