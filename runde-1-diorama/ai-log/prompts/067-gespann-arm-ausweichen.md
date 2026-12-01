# Auftrag 067 → schneekugel-npc · Gespann quer, NPC mit gehobenem Arm, Ausweichen (N27)

Abnahme: W4 W5 K9

**Nutzermeldung N27 (wörtlich, online-Version):**
- „laufende rentiere ziehen die kutsche quer hinter sich her kutsche ist um 90 grad verdreht“
- „ferner laufen die npc mit gehobenem arm herum“
- „sollten kollisionen gehen mit ausweichen wäre das auch gut, rentiere rennen durch npcs“

**Lead-Spuren:**
- `src/world/models.ts:18`: `'horse-sleigh': { height: 1.48 }` **ohne `yaw`**. `reindeer`, `deer-doe` und `child-sled` haben `yaw: -Math.PI/2`. Vermutlich zeigt die Kutsche entlang ihres Modell-x statt z.
- `src/npc/villageLife.ts:75–90`:
  - Die Kutsche fährt per `CatmullRom`, `node.rotation.y = atan2(tangent)`
  - Zwei Rentiere als Kinder bei `(±0,64, 0, 2,24)`, Zugstränge bei z 1,33
  - Prüfen, ob die Rentiere **vor** der Kutsche in Fahrtrichtung laufen und die Stränge passen
- Arm: Gehverformung im Shader `src/world/figure-motion.ts:58–77` (`shoulder`, `arm`-Maske, `hand`). Prüfen, ob die Arm-Maske bei `resident`/`villager` einen Arm hebt statt schwingt (Vorzeichen, Pivot, Amplitude), und welche Figuren betroffen sind.
- Kollision: Dorf-Akteure (`villageLife.ts`, `npc/index.ts`) fahren auf festen Routen ohne Rücksicht auf NPCs bzw. Spieler.

**goal:**
1. Kutsche in Fahrtrichtung, Rentiere **vor** der Kutsche in Fahrtrichtung, Stränge verbinden Geschirr und Kutsche
2. Kein NPC läuft mit gehobenem Arm. Arme hängen bzw. schwingen natürlich (oder bleiben still, wenn ein Schwingen nicht sauber geht).
3. **Ausweichen** (einfach, robust):
   - Bewegte Akteure (Kutsche mit Gespann, Rehe, Schlittenkinder, Spaziergänger) **verlangsamen bzw. halten**, wenn ein NPC oder der Spieler im Korridor vor ihnen steht (Abstand < 2,5 m, Kegel ±35°), und fahren danach weiter
   - Spaziergänger weichen seitlich aus (Versatz quer zur Route, weich zurück)
   - Keine Physik-Engine, keine neuen Draw Calls

**Nachweis** (Skill `shipit-testlauf`):
- Eine geteilte Bildsperre: Aufnahmen der Kutsche von der Seite und von vorn, dazu ein laufender NPC (eigene Kameraposen per `__SHIPIT__`-Debug oder `r9-shots`-Erweiterung)
- Einzelbewertung gpt-5 je Bild: „Is the sleigh pulled correctly (reindeer in front, sleigh aligned with travel direction)? 1–10“ bzw. „Do the walking characters have natural arm poses? 1–10“
- Exklusive Sperre: `npc.mjs`, `gameplay-m2.mjs`, `e2e.mjs`
- Ein kleiner Test in `npc.mjs`: Steht ein NPC vor der Kutsche, ist ihr Abstand nach 3 s > 1,2 m (sie hält)

**Regeln:**
- Branch `r1/npc/gespann` (Worktree `_wt/r1-npc-gespann`, von main)
- Commit je Schritt, Trailer `Agent: schneekugel-npc / NPC`, Log `ai-log/03-npc.md`
- Nicht anfassen: GLB-Texturen bzw. Materialien (world, 068), `village.ts`
- Port 18104 nicht anfassen. Nicht mergen, nicht pushen.
