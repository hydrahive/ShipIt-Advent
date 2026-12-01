# Auftrag 025 → schneekugel-recherche · Dossier B: Realistische Figuren, Animation und Verhalten im Browser

Abnahme: R8

**goal:** Ein Dossier `runde-1-diorama/docs/recherche/B-figuren-verhalten.md` mit Quellen und konkreten Empfehlungen, wie wir in drei Stunden aus
KI-generierten statischen GLB-Modellen (Bild → 3D, ohne Skelett) glaubwürdig bewegte, realistisch wirkende Figuren (Nikolaus, Rentiere, Bewohner)
in three.js r187 machen und wie NPC-Verhalten natürlich wirkt.

**task:**
1. **Bewegung ohne Skelett:** Optionen bewerten: Vertex-Shader-Deformation (Gehen/Atmen/Wippen nach Höhenzonen), Aufteilen des Meshes in Körperteile,
   automatisches Rigging im Browser (z. B. Heat-Diffusion-Skinning, einfache Bone-Gewichtung nach Abstand), Auto-Rigging-Dienste.
   Was ist in kurzer Zeit realistisch machbar, und was sieht am besten aus?
2. **Rentiere:** Gangart (Schritt/Trab), Phasenversatz der Beine, Kopfnicken. Wie animiert man ein statisches Vierbeiner-Mesh glaubwürdig (Bein-Zonen im Vertex-Shader)?
3. **Optimierung von KI-GLBs:** Dreieckszahl, Texturgröße, `gltf-transform` (lokal per npx im Projekt? nur falls ohne globale Installation möglich), Meshopt/Draco in three.js, KTX2.
4. **Glaubwürdiges NPC-Verhalten:** Kopf zum Spieler drehen (Look-At mit Begrenzung), Idle-Variation (Gewicht verlagern, Blinzeln), Wegpunkte mit Pausen,
   Reaktionen (Schneeball), Sprechblasen-Timing, Abstand halten (Steering), Gruppen (Chor). Kurze, belastbare Faustregeln aus Game-AI-Quellen.
5. **Realistische Spielerkamera/Bewegung:** Kopfwippen, Trägheit, Kamera-Kollision, Rutschen auf Eis (Reibungsmodell), Schlittenflug mit Neigung. Kurz, mit Zahlenwerten.
6. Jede Empfehlung mit Code-Skizze (TypeScript, kurz) und Quelle. Dossier per `file_write`, Commit auf Branch `r1/recherche/b` (Worktree `_wt/r1-recherche-b` von main,
   Skill `bereich-schneekugel`, Trailer `Agent: schneekugel-recherche / Recherche`). Nicht mergen.

**Nicht tun:** keinen Spielcode ändern, keine Downloads.

**deliverable:**
- Pfad des Dossiers und Commit-Hash
- 10 wichtigste Empfehlungen (Wirkung/Aufwand)
- Quellenliste
