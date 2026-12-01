# Auftrag 048 → schneekugel-world · Leben im Dorf: Figuren laufen, Tiere, Rauch (G3) und Leben schon am Schreibtisch (G4)

Abnahme: G3 G4

**Wunsch des Auftraggebers (N10, wörtlich):** „das es in der kugel weitläufiger und belebter ist … wenn wir die schreibtishc ansicht haben könnten wir es so machen das man dann auch schon die noch laufen sieht ?“

**Lage (main `204978d`):**
- Die Kugel ist innen doppelt so groß (R 120). Der Dorfkern (r < 40 m) ist unverändert, der Ring außen wird parallel von schneekugel-realismus (045b) mit Häusern, Bach und Wald gefüllt.
- Neue GLBs (047, `worldLifeModels` in `models.ts:23`): `horse-sleigh`, `deer-doe` (Profil `quadruped`), `child-sled`. Pferd und zwei Bewohner sind verworfen, der Ersatzplan steht in Lead #053.
- Heute sind die Figuren in der Schreibtisch-Ansicht **ausgeblendet** (`app.ts`: `miniDetail()` blendet `character:*` und `sleigh` unter 1,6·R aus, Grund: Draw Calls). Am Schreibtisch sind es heute ca. 172 Draw Calls auf Mittel.

**goal:** Auf Branch `r1/realismus/leben` (Worktree `_wt/r1-realismus-leben`, vom Lead angelegt):
1. **G3: mindestens 15 sichtbar bewegte Figuren bzw. Tiere im Dorf**, zusätzlich zum heutigen Cast:
   - **Spaziergänger:** 6–8 Bewohner aus den vorhandenen GLBs (baker, singer, villager, elf, child-b) mit Varianten. Kleidung tönen (Material-Kopie mit Farbton, keine neue Textur), Größe ±8 %, einfache Requisiten als Geometrie (Korb, Holzbündel, Laterne). Sie laufen Rundwege zwischen Platz, Häusern und Brücke (Wegpunkte, `createBehavior`).
   - **2–3 Rehe** (`deer-doe`, Profil `quadruped`) am Waldrand mit Idle, Grasen und kurzen Wegen. Sie flüchten, wenn der Spieler auf unter 8 m herankommt.
   - **Pferdeschlitten** (`horse-sleigh`), gezogen von **2 Rentieren** (vorhandenes `reindeer`-Modell mit Trab) auf einer geschlossenen Route über die Dorfwege mit Glöckchen-SFX (vorhandene `sleighbells`, leise, räumlich)
   - **Rodelkinder** (`child-sled`) am Rodelhügel: hinunterrutschen, Kind läuft zurück (Schleife)
   - Alle sind **dekorativ**: keine Dialoge nötig, kein Einfluss auf Quests. Sie werden für Schneebälle wie vorhandene NPCs behandelt, wenn das einfach geht, sonst ignoriert.
2. **G3 Atmosphäre:** Rauch aus **allen** Schornsteinen (`chimney:*`-Anker, auch die neuen aus 045b, die bis zum Merge eventuell fehlen) als ein Partikel-Batch bzw. Points, sanft im Wind. Mit der FX-Seite abstimmen: `fx/ambient.ts` hat eventuell schon Rauch, dann erweitern.
3. **G4: Leben am Schreibtisch.** In der Schreibtisch-Ansicht sieht man durch das Glas Figuren laufen:
   - **Variante A (bevorzugt):** Statt `miniDetail(false)` laufen einige Figuren (Spaziergänger, Schlitten) auch am Schreibtisch, mit einer **LOD-Stufe**: auf Distanz einfache Proxy-Figuren (eine instanzierte, wenig detaillierte Silhouette mit Gangbewegung im Vertex-Shader, eine Instanz je Figur = **1 Draw Call für alle**). Ab einer Annäherung unter 2,5·R wird auf die echten GLBs gewechselt.
   - **Budget Schreibtisch auf Mittel ≤ 220 Draw Calls** (heute ca. 172), T5 < 300 bleibt hart.
4. Leistung: `fps-gpu.mjs` Mittel ≥ 100 FPS an allen Stationen, 0 LINKFAIL

**Nachweis:**
- Zählung der bewegten Figuren im Dorf über die Debug-API (Objekte mit Positionsänderung über 3 s) ≥ 15
- Screenshots Dorf (mehrere Figuren in Bewegung), Pferdeschlitten, Rehe, Rodelhügel, Schreibtisch mit sichtbaren Figuren in der Kugel (Zoom-Ausschnitt) → `_work/leben/`
- Bildanalyse gpt-4o „Wirkt das Dorf belebt? Erkennt man am Schreibtisch kleine Figuren in der Kugel?“ wörtlich
- Draw Calls je Station, fps-gpu, alle 6 Suiten nacheinander bei Last < 12 (npc und gameplay-m2 dürfen durch die Zusatzfiguren nicht brechen, z. B. Schneeball-Treffer und nearest)

**Regeln:**
- Commit je Schritt.
- Keine neuen `image_to_3d`-Jobs.
- Nicht anfassen: `world/village.ts`, `houses.ts`, `spruce.ts`, `snowTracks.ts`, `dorfPbr.ts` (045b läuft parallel)
- In `layout.ts` nur ergänzen (Routen bzw. Wegpunkte)
- Für die Wegpunkte im Außenring zunächst Wege im Kern und am inneren Ring (r < 60 m) nutzen. Die Außenwege aus 045b kommen nach dessen Merge in einem Folgeschritt dazu.
- Trailer `Agent: schneekugel-world / World`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/01-world.md`.
- Eigene Server per PID beenden. Nicht mergen, nicht pushen. Keine Abfrageschleifen.

**deliverable:**
- Commits
- Tabelle Figur bzw. Tier | Anzahl | Verhalten | Draw-Call-Kosten
- Zählung bewegter Figuren
- Screenshots
- Bildanalyse wörtlich
- Draw Calls je Station
- fps-gpu
- Testausgaben
- G3 und G4 ✅/❌
