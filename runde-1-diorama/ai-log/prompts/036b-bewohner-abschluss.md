# Auftrag 036b → schneekugel-world · Bewohner abschließen (Fortsetzung von 036 nach Werkzeug-Schleife)

Abnahme: R4

**Lage (Lead #037):**
- Lauf 036 brach mit „Loop erkannt“ ab, wahrscheinlich in der Status-Abfrageschleife für die `*-alt`-Jobs. Der Lead hat beendet:
  - die Jobs `baker-alt` und `villager-alt`
  - die Abfrageschleife (PID 2522518)
  - Vite 18254 und das Suiten-Skript
- **Fertig vorhanden** in `$W/shipitgithub/_work/assets/bewohner/`:
  - `baker.glb` 45 KB
  - `singer.glb` 67 KB
  - `snowman.glb` 82 KB und `snowman-alt.glb` 137 KB
  - `villager.glb` 99 KB
  - jeweils mit `.json`, `.png` als Quelle, Prompts in `ai-log/prompts/036-bewohner-referenzen.txt` (uncommittet)
- **Uncommittet im Worktree:**
  - `character.ts`: Schneemann-Nase per Raycast, Profil `resident`
  - `figure-motion.ts`: Profil 4 `resident`, Schneemann starr kippend
  - `ai-log/01-world.md` #036
- `npc.log` (Exit 0) lag schon vor.

**task:**
1. **Sofort** den aktuellen Stand committen (WIP, Trailer wie gewohnt), damit nichts verloren geht.
2. **Keine neuen `image_to_3d`-Jobs.** Ausnahme: höchstens 1 Neuversuch je Figur, nur wenn ein GLB im Screenshot sichtbar kaputt ist.
   Status nie in einer Schleife abfragen, sondern höchstens 3 Einzelabfragen im Abstand von ≥ 60 s.
3. GLBs nach `public/models/` (`baker.glb`, `singer.glb`, `snowman.glb` – besseres von snowman/snowman-alt wählen, `villager.glb`) und in `models.ts` / `figureModels` registrieren. Gleiche Pipeline wie bei elf/child-b.
4. Wenn kein Dorfbewohner im NPC-Cast ist: `villager` als Modell für einen vorhandenen Ersatz-Typ nutzen, zum Beispiel einen Chor-Sänger oder einen Passanten. Neue NPC-Logik nur minimal und nur in `character.ts`/`models.ts`.
5. `ai-log/assets.jsonl` ergänzen, danach `python3 scripts/credits.py`.
6. Nachweis:
   - Screenshot je Figur im Dorf → `_work/realismus/bewohner/`
   - je eine Bildanalyse „Realismus 1–10, passt sie zum Nikolaus?“
   - danach e2e, npc, fx nacheinander, nur bei Last < 12
7. Committen und eigene Server per PID beenden. Nicht mergen, nicht pushen.

**Nicht anfassen:** `houses.ts`, `village.ts`, `globe*.ts` (schneekugel-realismus arbeitet parallel am Dorf).

**deliverable:**
- Commits
- Tabelle Figur | GLB | KB | Dreiecke | Screenshot | Note
- Draw Calls Dorf (low/medium/high)
- Testausgaben
- R4 ✅/❌ mit Beleg
- Bestätigung, dass die eigenen Server beendet sind
