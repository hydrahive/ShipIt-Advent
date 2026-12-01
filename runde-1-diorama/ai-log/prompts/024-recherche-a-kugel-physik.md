# Auftrag 024 → schneekugel-recherche · Dossier A: Schneekugel-Optik und Flocken-Physik in three.js

Abnahme: R8

**goal:** Ein Dossier `runde-1-diorama/docs/recherche/A-kugel-physik.md` mit Quellen und konkreten, in three.js r187 umsetzbaren Empfehlungen:
(1) wie eine echte Schneekugel aufgebaut ist und aussieht, (2) wie man das Glas samt Flüssigkeitsfüllung in Echtzeit fotorealistisch rendert,
(3) wie Flocken in Flüssigkeit physikalisch plausibel sinken und auf Schütteln reagieren.

**task:**
1. **Aufbau echter Schneekugeln:** Sockel und Kragen, Füllung (Wasser + Glycerin, typische Viskosität), Flocken-Material (Kunststoff-Plättchen, Glitter),
   Innenleben (Sockelhügel), typische Größen und Proportionen. Woran erkennt das Auge eine „echte“ Kugel (Meniskus, Brechung, Vergrößerung, Spiegelung)?
2. **Rendering in three.js r187 (WebGL2):**
   - `MeshPhysicalMaterial` (`transmission`, `thickness`, `ior`, `attenuationColor`/`attenuationDistance`, `dispersion`, `clearcoat`, `specularIntensity`)
   - Doppelschicht Glas + Flüssigkeit: Was rendert korrekt und wo sind die Fallstricke (Transmission sieht keine anderen transmissiven Objekte, Sortierung, BackSide, `renderOrder`)?
   - Alternativen: eigener Refraktions-Shader mit Screen-Space- oder CubeCamera-Brechung, Env-Map-Refraktion. Kosten und Nutzen.
   - HDRI/PMREM für Reflexionen. Wie bekommt man ohne Download eine passende Umgebung (`RoomEnvironment`, selbst generiertes Panorama als equirect)?
   - Tonemapping (AgX/ACES/Neutral) und Exposure für Kerzenlicht-Szenen
   - Kontaktschatten unter der Kugel, Kaustik-Fake (Decal/Projektor)
3. **Flocken-Physik:** Sinkgeschwindigkeit von Plättchen in Wasser/Glycerin (Stokes, Endgeschwindigkeit, Taumeln/Flattern), Strömung nach dem Schütteln
   (abklingender Wirbel), Absetzen und Liegenbleiben am Boden. Umsetzung als GPU-Partikel (InstancedMesh oder Points mit Vertex-Shader) bei 1–3k Flocken,
   Parameter-Empfehlungen in Zahlen (Sekunden bis Absetzen, Drehrate …).
4. Jede Empfehlung mit Code-Skizze (kurz, TypeScript) und Quelle (URL). Bevorzugt three.js-Doku, three.js-Beispiele (`webgl_materials_physical_transmission*`), Fachartikel und Physik-Quellen.
   Schreib das Dossier mit `file_write` und committe es (Branch `r1/recherche/a`, Worktree `_wt/r1-recherche-a` von main, Skill `bereich-schneekugel` beachten, Trailer `Agent: schneekugel-recherche / Recherche`). Nicht mergen.

**Nicht tun:** keinen Spielcode ändern. Keine Downloads (nur lesen über `fetch_url`/`web_search`).

**deliverable:**
- Pfad des Dossiers und Commit-Hash
- 10 wichtigste Empfehlungen als priorisierte Liste (Wirkung/Aufwand)
- Quellenliste
