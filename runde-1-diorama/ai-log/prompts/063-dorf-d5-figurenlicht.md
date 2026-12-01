# Auftrag 063 → schneekugel-npc · Phase 3 Dorf: D5 Figurenlicht und Erdung der Figuren

Abnahme: K8 K9

**Mängel** (Lead-Bildurteil gpt-5):
- `r9-dorf`: „characters and snowman are front-lit without a visible source“, „background extras are stiff/idle“, schwache Kontaktschatten unter Figuren und Schneemann
- `r9-nikolaus` (Hausinnenraum, Nikolaus von hinten, 5/4/5/4/3): „Santa is flat, front-lit while the only visible source is cold moonlight at the window; fireplace behind him is dark“, „coat/fur/beard look smooth and plasticky“, „no contact shadows under Santa's boots“

**goal** (hinter Flag `dorfLook`, Standard aus, auf main angelegt; Flag aus = unverändert):
1. **Ursache des Frontallichts finden** (Kamera-Licht? Hemi bzw. Ambient zu stark? Emissive bzw. Rim auf Figur-Materialien? `envMapIntensity`?) in `src/world/character.ts`, `santa.ts`, `interiorNight.ts`, `interiorPbr.ts`, `villageAtmosphere.ts`. Mit Datei:Zeile belegen.
2. **Figuren motiviert beleuchten:** draußen Mond (kalt) plus Laternen- bzw. Fenster-Schein (warm, kommt als D3/D4); innen Kaminglut bzw. Lampe als warme Seiten- oder Kantenbeleuchtung statt Frontallicht. Kamin im Innenraum sichtbar glühend, wenn er die Quelle sein soll.
3. **Stoff statt Plastik:** Nikolausmantel, Pelz und Bart mit hoher Rauheit, Sheen (`MeshPhysicalMaterial.sheen`) bzw. Fell-Normal, keine Klarlack-Glanzlichter
4. **Kontaktschatten unter Füßen** von Nikolaus und NPCs (weiche Blob-Scheibe, die mitläuft; instanziert bzw. gebündelt)
5. **Steife Statisten**, wenn Zeit bleibt: kleine Idle-Bewegung (Gewicht verlagern, Kopf drehen) für Hintergrund-NPCs

**Abnahme:**
- `r9-dorf`, `r9-nikolaus` sowie eine NPC-Nahaufnahme mit `dorfLook:0`/`:1` nach `_work/dorf/d5/`
- Paarvergleich mit Gegenprobe (gpt-5 und Sonnet), Frage: „Welche Figuren wirken glaubwürdiger beleuchtet und weniger wie Plastik?“
- Suiten npc, e2e, gameplay-m2, sleigh, fx grün
- Dorf ≤ 160 Draw Calls, GPU A/B direkt hintereinander mit p95 höchstens +0,5 ms, 0 LINKFAIL, Last angeben

**Lastregel (Lead #081):** A/B direkt hintereinander unter gleicher Last. Suiten bei Last < 16 mit Last-Angabe.

**Regeln:**
- Branch `r1/npc/figurenlicht` (Worktree `_wt/r1-npc-figurenlicht`, von main)
- Nicht anfassen: `village.ts` (engine D1/D3, world D2), `spruce.ts`, `houses.ts`, `fx/*`, `cabin/*`
- Commit je Schritt, Trailer `Agent: schneekugel-npc / NPC`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/03-npc.md`
- Port 18104 nicht anfassen. Nicht mergen, nicht pushen.
