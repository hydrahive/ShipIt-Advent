# Auftrag 047 → schneekugel-world · Assets für die große Welt vorbereiten (G2, G3)

Abnahme: G3

**Hintergrund:**
- Der Auftraggeber wünscht eine viel größere, belebtere Welt in der Kugel („mehr häuser mehr landschafft … weitläufiger und belebter … wie eine richtig coole opensource map“).
- Inspiration: `_work/inspiration/insp-1…4.png`, darin Pferdeschlitten auf dem Weg, Figuren, Rehe bzw. Tiere, Brücke über einen Bach, beleuchtete Häuser.
- Parallel baut schneekugel-engine den Maßstab um (045a: Kugel innen doppelt so groß). Deshalb wird in diesem Auftrag **nichts ins Dorf eingebaut**, nur vorbereitet.

**goal:** Auf Branch `r1/realismus/assets-welt` (Worktree `_wt/r1-realismus-assets-welt`, vom Lead angelegt) liegen geprüfte, im Spiel ladbare GLBs in `public/models/`, jeweils ≤ 300 KB, mit Eintrag in `models.ts` (`figureModels` bzw. Registrierung), aber **nicht im Dorf platziert**:
1. `horse.glb`: Kaltblut-Pferd mit Winterdecke, für den Pferdeschlitten. Bewegung über das `deer`-Profil (Vierbeiner) in `figure-motion.ts` oder ein eigenes `horse`-Profil.
2. `horse-sleigh.glb`: hölzerner Pferdeschlitten bzw. Kutsche mit Kufen, ohne Pferd
3. `deer-doe.glb`: Reh bzw. Hirschkuh, kleiner als das Rentier, ohne Geweih
4. `child-sled.glb`: Kind auf einem Holzschlitten sitzend (zum Rodeln)
5. `villager-b.glb` und `villager-c.glb`: zwei weitere Dorfbewohner (Frau mit Korb, Mann mit Holzbündel) für mehr Abwechslung

Vorgehen wie bei den Bewohnern:
- `generate_image` (fotorealistisch, freigestellt bzw. neutraler Hintergrund, A-Pose mit hängenden Armen bei Menschen, Tiere im Profil-Dreiviertel)
- `image_to_3d` (quality good, max_triangles ≤ 18 000, passende height_m)
- dann die bestehende Pipeline (Texturfilter, beidseitige Textur wie F1, Kontaktschatten-tauglich)

**Regeln für image_to_3d (wichtig, Lehre aus 036):**
- Jobs nacheinander oder höchstens 2 gleichzeitig. Status **nie in einer Schleife** abfragen, sondern höchstens 3 Einzelabfragen je Job im Abstand von ≥ 60 s.
- Zwischendurch committen (Bilder bzw. Prompts sofort, GLB sobald fertig).
- Ein kaputtes Modell (Löcher, verschmolzene Beine) bekommt höchstens 1 Neuversuch mit besserem Bild, danach Ersatz bzw. „offen“ melden.

**Nachweis:**
- je Asset ein Probe-Screenshot mit `tests/tools/glb-probe.mjs` (Licht wie im Dorf) → `_work/assets-welt/`
- gpt-4o-Note „Realismus 1–10, passt es zu den vorhandenen Figuren?“
- Prompts wörtlich in `ai-log/prompts/047-assets-welt.txt`
- `ai-log/assets.jsonl` und `python3 scripts/credits.py runde-1-diorama`
- Build grün, dist-Größe

**Nicht anfassen:**
- `src/config/layout.ts`, `world/village.ts`, `world/houses.ts`, `core/app.ts`, `gameplay/*` (045a läuft)
- `src/ui/*` (046 läuft)
- In `models.ts` und `figure-motion.ts` nur ergänzen, nichts Bestehendes ändern

Trailer `Agent: schneekugel-world / World`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/01-world.md`. Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Commits
- Tabelle Asset | GLB | KB | Dreiecke | Probe-Screenshot | Note
- dist-Größe
- offene Punkte
