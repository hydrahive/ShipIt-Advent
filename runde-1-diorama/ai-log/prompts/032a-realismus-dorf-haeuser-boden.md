# Auftrag 032a → schneekugel-realismus · Dorf Etappe A: Häuser + Boden (Teil von 032)

Abnahme: R3 R5

Grundlage ist das vollständige Briefing `032-realismus-dorf.md`. Weil es für eine Frist von 30 min zu groß ist, hat der Lead es in zwei Teile geschnitten. **Diese Etappe umfasst nur die Schritte 1–4** (Texturen übernehmen, Häuser, Boden).
Bäume (5) und Licht (6) folgen in 032b.

**Ausgangslage (Lead #036):**
- Bildanalyse Dorf (`_work/realismus/kugel-1c/Dorf.png`) ergab **2/10**: „Schnee extrem glatt und flach, keine Textur … Wände flache einfarbige Farbe ohne Holzmaserung/Putz … Dächer glatt und einfarbig ohne Schindeln … Fenster flach.“
- Die fertigen kachelbaren Albedos (1024², WebP) liegen in `_work/assets/dorf-pbr/` und sind **noch nicht eingebaut**: Fachwerk, Schindeldach-Schnee, Kopfstein-Schnee, Fichtenrinde, Schnee.

**goal:** Auf Branch `r1/realismus/dorf` (Worktree `_wt/r1-realismus-dorf`, von main `2c39bb6`):
- Häuser zeigen Fachwerk-, Schindel- und Holztexturen mit Normal- und Roughness-Maps, Fenster mit Sprossen und warmem Licht, Schneekante an der Traufe.
- Der Boden zeigt Schnee-PBR mit Glitzer, der Dorfplatz Kopfstein mit Schneeübergang.
- Bildanalyse „Dorf auf Augenhöhe“ deutlich besser als 2, Ziel ≥ 6. Draw Calls Dorf auf Mittel ≤ 160.
- e2e, gameplay-m2, npc, fx grün.

**Reihenfolge, jeweils mit Commit, damit Teilstände gesichert sind:**
1. Texturen nach `public/textures/dorf/`, Normal- und Roughness-Maps ableiten (PIL, ohne numpy), Einträge in `ai-log/assets.jsonl`, `python3 scripts/credits.py`. → Commit
2. Materialien und Welt-UVs für Wände, Dach und Sockel in `houses.ts`. → Commit, Screenshot, Bildanalyse
3. Fenster mit Sprossen, Läden und Schneekante an der Traufe; Geometrie mit `mergeGeometries` zusammenführen, ≤ 4 Draw Calls je Haus. → Commit
4. Boden: Schnee-PBR mit Glitzer und Kopfstein-Übergang auf dem Platz. → Commit, Screenshot, Bildanalyse

**Regeln:**
- Die Verbote aus 032 gelten weiter.
- Fertigstellen ist wichtiger als Perfektion. Wenn die Zeit knapp wird, nach dem letzten fertigen Schritt committen und den Rest als offen melden.
- Trägt ein Ansatz nach 2 Versuchen nicht, Ansatz wechseln und loggen.
- Eigene Server per PID beenden. Nicht mergen, nicht pushen.
- Trailer `Agent: schneekugel-realismus / World-Realismus`, `Modell: openai-codex/gpt-6.2-sol`.

**deliverable:**
- Commits je Schritt
- Bildanalyse-Noten vorher und nachher mit Screenshot-Pfaden
- Draw Calls je Station
- Testausgaben
- Liste der Texturen (Datei, KB)
- R3 und R5 ✅/❌ mit Beleg
- Was offen bleibt
