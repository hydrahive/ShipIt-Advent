# Auftrag 033 → schneekugel-world · Feedback N8: Rentier-Textur beidseitig, Beine, Nikolaus-Arme

Abnahme: R4 W4 W5

**goal:** Auf Branch `r1/realismus/figuren-n8` (von main):
- **F1:** Die Rentiere sind auf beiden Seiten korrekt texturiert.
- **F4:** Rentiere und NPCs machen glaubwürdige Beinbewegungen: echte Schritt- bzw. Trab-Zyklen mit Gelenk-Drehpunkten statt Scheren oder Wippen.
- **F5:** Die Arme des Nikolaus hängen natürlich herab und schwingen beim Gehen gegenläufig mit, statt starr in A-Pose seitlich abzustehen.

Belegt durch Screenshots und Bildanalyse, alle Testsuiten grün, < 300 Draw Calls.

**Feedback des Auftraggebers (wörtlich, 01.12. ~03:14):**
> in dem stand eben haben die rentiere nur einseitig textur die müsste noch auf die andere seite gesetzt werden […]
> die beinbewegungen könnten besser sein bei rentier und npc, und die arme sind bei dem nikolaus unbeweglich nach links und rechts ausgestreckt.

**task:**
1. Skill `bereich-schneekugel` laden. Trailer `Agent: schneekugel-world / World-Builder`, `Modell: openai-codex/gpt-6.2-sol`.
   Worktree `_wt/r1-realismus-figuren-n8`, Branch von **main @ 2cf6bee**. Log `ai-log/01-world.md`, Präfix „Realismus/N8:“.
2. **Wichtig, neu auf main:** Der Lead hat den Nikolaus ersetzt (Log #032). `public/models/santa.glb` ist jetzt **v2**:
   - 29 774 Dreiecke, ohne Sack (neue Referenz ohne Requisite)
   - `specs.santa = { height: 1.8 }`, die Sack-Abtrennung ist entfernt
   - Referenzbild und Prompt: `$W/shipitgithub/_work/assets/figuren-v2/nikolaus-front.png`, `ai-log/prompts/032-figuren-v2-nikolaus.txt`

   Ein Sack kann als eigenes kleines Mesh oder GLB wieder dazu, wenn du Zeit hast (optional).
3. **F1 Rentier beidseitig:** Bild → 3D projiziert die Textur nur von der Referenzseite, die abgewandte Seite ist verschmiert bzw. falsch.
   Empfohlene Lösung **Spiegelung an der Symmetrie-Ebene**: Das Rentier ist links-rechts-symmetrisch. Die gut texturierte Hälfte behalten
   (Dreiecke mit Schwerpunkt auf der Referenzseite der Mittelebene), sie spiegeln (Position und Normale spiegeln, Indexreihenfolge umdrehen, UVs übernehmen) und beide Hälften verbinden.
   Mittelebene per Bounding-Box bzw. Schwerpunkt bestimmen. Vorher die Achse prüfen (die Seitenansicht zeigt entlang ±z oder ±x).
   Alternativ: neue Referenz mit Dreiviertelansicht. Entscheide nach Ergebnis (Probe-Render beider Seiten mit `tests/tools/glb-probe.mjs`).
   Dasselbe Verfahren prüfen für Kind und Werkstattgehilfe (frontal → Rückseite), dort nur, falls die Rückseite sichtbar schlecht ist.
4. **F5 Nikolaus-Arme (Vertex-Shader, `src/world/figure-motion.ts`):**
   - Armzonen bestimmen (|x| > Schulterbreite/2 und y im Armbereich, ggf. über eine Höhen-/Seitenmaske mit weichem Übergang)
   - Um den Schulter-Drehpunkt nach unten rotieren (A-Pose ca. 45–60° → hängend), damit die Hände neben den Hüften liegen
   - Beim Gehen gegenläufig zu den Beinen schwingen (±15–25°), Winken (rechter Arm hoch) und Übergeben (beide nach vorn) über dieselbe Rotation
   - Kein Durchstoßen des Mantels sichtbar (lieber Arm leicht vor dem Körper)
   - Gleiches Prinzip für Werkstattgehilfe und Kind, falls deren Arme ebenfalls abstehen
5. **F4 Beine (Rentiere und NPCs):**
   - Beine als Zonen mit **Drehung um Hüft- bzw. Schultergelenk** (nicht Scherung)
   - Rentier im Trab: diagonale Beinpaare synchron (vorn links + hinten rechts), Phasenversatz 0,5, Kniebeugung im Vorschwung (zweite Zone unterhalb des Knies mit zusätzlichem Winkel), leichtes Kopfnicken und Rumpfheben im Takt. Schrittfrequenz an `setRun(speed)` gekoppelt.
   - Menschen (Nikolaus, NPCs beim Gehen): Oberschenkel-Schwung ±20–25°, Kniebeugung im Vorschwung, Fuß nicht durch den Boden
   - Das Recherche-Dossier B entsteht parallel. Den aktuellen Stand liest du mit `git show r1/recherche/b:runde-1-diorama/docs/recherche/B-figuren-verhalten.md` und nutzt passende Empfehlungen.
6. **Prüfen:**
   - Rentier links/rechts nah
   - Gespann im Flug (2 Frames aus dem Zyklus)
   - Nikolaus stehend, gehend (2 Frames), winkend
   - ein NPC gehend

   Screenshots nach `$W/shipitgithub/_work/realismus/figuren-n8/`. `analyze_image` je Befund F1/F4/F5 mit klarer Frage („Ist die rechte Seite des Rentiers texturiert wie die linke?“, „Hängen die Arme?“), Ergebnisse loggen.
   Testsuiten **nacheinander und nur bei Serverlast < 12** (`cut -d' ' -f1 /proc/loadavg`): e2e, npc, fx.

**Nicht tun:** `globe.ts`, `desk.ts`, `studyEnvironment.ts`, `villageAtmosphere.ts`, `village.ts`, `houses.ts` (Kugel/Dorf laufen parallel bei `schneekugel-realismus`).
Nicht anfassen: `src/gameplay`, `src/npc`, `src/fx`, `src/audio`, `src/core`. Nicht mergen, nicht pushen.

**known:**
- Deine Lade-Infrastruktur und `figure-motion.ts` sind auf main (Merge `11587b9`).
- Die Bildanalyse-Vermutung „Nikolaus schwebt“ hat der Lead gemessen und widerlegt (minY = Boden).
- Bild → 3D mit drei Views (Turnaround) ergab beim Nikolaus nur 2 005 Dreiecke, deshalb nur die Front verwenden.
- Vite 8 preview nur mit `--bypass-lock`, Testserver als Prozessgruppe, nie `pkill -f`, Port ≥ 18200.

**deliverable:**
- Branch und Commit-Hashes
- je Befund F1/F4/F5 ✅/❌ mit Screenshot und Bildanalyse-Antwort
- je Abnahme-ID Beleg
- Draw Calls, Testausgaben
- Log-Einträge
