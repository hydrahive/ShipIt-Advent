# Auftrag 038 → schneekugel-world · Figuren-Darstellung und Nikolaus-Nachweis (R9)

Abnahme: R9

**Lage (Lead #040):**
- Bewohner gemergt (`c2c790a`, Noten 6/6/7/7). Der Nikolaus bekam in der letzten Bildanalyse **2/10** („Low-Poly-Look, flaches Licht, klein im Bild, Stoff ohne Details“), allerdings in einer Totale aus größerer Entfernung.
- Dossier B (`docs/recherche/B-figuren-verhalten.md`) listet offene, günstige Hebel:
  - **Nr. 2:** colorSpace SRGB, Mipmaps und Anisotropie im Figuren-Loader (`models.ts`)
  - **Nr. 3:** Roughness 0,55–0,7 und envMapIntensity 0,6–1,0 statt Konstanten
  - **Nr. 4:** Kontaktschatten (Blob-Decal) unter Figuren
  - **Nr. 8:** NPC-Kopf-Look-At mit Clamp
- Parallel baut schneekugel-realismus in 032b das Dorf-Licht um (Mond stärker, Hemi und env im Dorf schwächer, `village.ts`/`app.ts`). Deine Materialwerte sollen auch unter dem neuen Licht passen. Deshalb setzt du Figuren-env und Roughness **pro Material** und nicht global.

**goal:** Auf Branch `r1/realismus/figuren-look` (von main):
- Empfehlungen 2, 3 und 4 sind umgesetzt, 8 wenn Zeit bleibt.
- Bildanalyse „Nikolaus nah (Third-Person-Standardkamera, Figur ≥ 40 % Bildhöhe)“ ≥ 7/10, belegt mit Screenshot
- e2e, npc, fx grün
- Draw Calls Mittel ≤ 200. Kontaktschatten möglichst ohne neue Draw Calls, z. B. ein InstancedMesh für alle.

**task:**
1. Skill `bereich-schneekugel` laden. Worktree `_wt/r1-realismus-figuren-look`, Log `ai-log/01-world.md`, Trailer wie gewohnt.
2. Vorher-Screenshot und Note für den Nikolaus nah, das ist die Ausgangsbasis.
3. Nr. 2 und Nr. 3 in `models.ts` beim Laden. Commit, Screenshot, Note.
4. Nr. 4 Kontaktschatten: ein InstancedMesh für alle Figuren und Rentiere mit radialem Alpha-Verlauf, folgt den Figuren, `depthWrite` false. Commit.
5. Wenn die Note dann noch unter 7 liegt: Stoff-Detail per Detail-Normal-Map (generierte Wollstruktur, kachelnd, nur auf Kleidungsbereiche per UV oder Farbe) **oder** leichtes Sheen (`MeshPhysicalMaterial.sheen`) für Samt und Fell. Höchstens 2 Versuche.
6. Nr. 8, wenn Zeit bleibt.
7. Nachweis: Screenshots Nikolaus nah, Nikolaus mit Rentieren und Bewohner in einer Gruppe → `_work/realismus/figuren-look/`, Noten loggen. Tests nacheinander, nur bei Last < 12.

**Nicht anfassen:** `village.ts`, `houses.ts`, `app.ts`, `globe*.ts`, `villageAtmosphere.ts` (032b läuft). Keine neuen `image_to_3d`-Jobs. Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Commits je Schritt
- Noten vorher und nachher mit Pfaden
- Draw Calls je Station
- Testausgaben
- R9 (Teil Nikolaus) ✅/❌ mit Beleg
- Liste der umgesetzten Dossier-B-Nummern mit Datei:Zeile
