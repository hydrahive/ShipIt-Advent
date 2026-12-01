# Auftrag 068 → schneekugel-world · Figuren: Rückseite ohne Textur, verrutschte Gesichter („Zombies“) (N27)

Abnahme: K9 W5

**Nutzermeldung N27 (wörtlich, online-Version):**
- „overlay ist auch bei vielen nur einseitig, dass die meisten npc hinten plain sind ohne textur“
- „die overlay grafiken müssten noch korrigiert werden, scheinen verrutscht zu sein, viele sehen aus wie zombies, auch die rentiere“

**Lead-Spuren:**
- Alle Figuren sind `image_to_3d`-GLBs (`public/models/*.glb`: baker, child-b, child-sled, deer-doe, elf, horse-sleigh, reindeer, santa, singer, snowman, villager) aus **einer Frontansicht** (`ai-log/assets.jsonl` Z. 16–39). Die Rückseiten-Textur ist geschätzt.
- Beim Rentier gibt es eine Hilfsprojektion von der Profilseite auf die Gegenseite (`world/reindeer-uv.ts`, `addReflectedFurUV`); laut Nutzer wirkt es trotzdem „zombiehaft“.
- `models.ts:170–190` hat selektive Farbmasken bzw. Albedo-Korrekturen (Haut, Bart). Möglicherweise verschieben sie Farben falsch (graue bzw. grüne Haut = „Zombie“).
- Werkzeug: `node tests/tools/glb-probe.mjs <pfad> <präfix>` rendert 3 Ansichten

**Vorgehen:**
1. **Diagnose zuerst** (höchstens 30 min): glb-probe für alle 11 Modelle (vorn, seitlich, hinten), dazu eine Aufnahme im Spiel (Figur im Dorf von hinten). Je Modell kurz:
   - Rückseite texturiert ja/nein
   - Gesicht verrutscht ja/nein
   - Hautton plausibel ja/nein

   Einzelbewertung gpt-5 je Ansicht: „Does this character look natural and fully textured from this angle, or zombie-like / untextured / smeared? 1–10“
2. **Fix nach Ursache**, je Modell der günstigste Weg:
   - (a) **Neu erzeugen** mit `image_to_3d` **plus `views`** (Rücken- und Seitenansicht als Bilder per `generate_image` aus demselben Referenzbild; Prompt im Log). Der Auftrag läuft lokal auf der GPU, höchstens 3 Statusabfragen im Abstand ≥ 60 s. Neues Asset in `ai-log/assets.jsonl`.
   - (b) **Projektion:** Fronttextur gespiegelt bzw. projiziert auf die Rückseite (wie `reindeer-uv`), für Menschen über die Mittelebene x = 0
   - (c) **Material-Fallback:** Rückseite einheitlich in der Hauptfarbe des Kleidungsstücks statt grau (über die Normalenrichtung im Shader); ehrlicher als verschmiert
   - Für die Gesichter: Farbmasken in `models.ts` prüfen bzw. abschwächen, wenn sie Haut grau oder grün färben
   - **Reihenfolge nach Sichtbarkeit:** santa (Spielfigur, man sieht ihn von hinten!), villager, reindeer, deer-doe, singer, baker, elf, child-b, snowman, horse-sleigh, child-sled
3. **Nachweis:** dieselben Ansichten vorher und nachher mit Einzelbewertung; `r9-nikolaus` und `r9-dorf`; Build-Größe (Ziel < 40 MB, aktuell ca. 11 MB); Suiten npc und e2e (exklusive Sperre)

**Zeitrahmen:** Freeze Mi 20:00, Inhaltsstopp Mi 13:00. Erst santa und villager fertigstellen und committen, dann die nächsten.

**Regeln:**
- Branch `r1/world/figuren-rueckseite` (Worktree `_wt/r1-world-figuren-rueckseite`, von main)
- Skill `shipit-testlauf`
- Commit je Modell, Trailer `Agent: schneekugel-world / World`, Log `ai-log/01-world.md`
- Nicht anfassen: `villageLife.ts`, `figure-motion.ts` (npc, 067)
- Port 18104 nicht anfassen. Nicht mergen, nicht pushen.
