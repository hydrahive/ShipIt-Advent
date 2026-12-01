# Auftrag 040 → schneekugel-world · Nikolaus-Feinschliff auf ≥ 7 und Kopf-Look-At

Abnahme: R9 W5

**Lage (Lead #042):**
- 038 ist gemergt (`251b6a3`): Nikolaus nah 6/10, Begründung der Analyse „Fellränder und Stofffalten glaubwürdiger; **Haut und Hände bleiben glatt**“.
- Der Sheen-Versuch wurde verworfen. Dossier B Nr. 8 (Kopf-Look-At) ist offen.
- Parallel arbeitet schneekugel-realismus an 039 (Schreibtisch, `desk.ts`, `globe.ts`, neues `tests/tools/r9-shots.mjs`).

**goal:** Auf Branch `r1/realismus/nikolaus-fein` (von main):
- Nikolaus nah (gleiche Kamera wie `_work/realismus/figuren-look/Nachher-Nikolaus-nah.png`) ≥ 7 bei gpt-4o (Echtzeit-Maßstab, Wortlaut aus Briefing 039 B). Gemini-Foto-Note mitloggen.
- NPCs drehen den Kopf zum Spieler (Dossier B Nr. 8).
- e2e, npc, fx grün, Draw Calls Mittel ≤ 200

**Schritte, Commit je Schritt:**
1. **Haut, Bart und Hände:**
   - Gesichts- und Handbereiche über Farbe oder UV der GLB-Textur erkennen (Hautton, Bartweiß)
   - Haut: leichtes Subsurface-Fake mit Wrap-Lighting, warmem Rand-Ton und Roughness ~0,5 mit Poren-Detail-Normal
   - Bart: feine Strähnen-Detail-Normal mit anisotropem Glanz-Fake, Roughness höher
   - Shader-Patch pro Material wie das Wollrelief, keine neuen Draw Calls
2. **Rim-Licht für die Figuren:** Ein schwacher, kühler Rim im Figuren-Shader (Fresnel × Mondfarbe) trennt Figuren vom Hintergrund. In Innenräumen warm (Kerzen/Kamin). Uniform pro Ort über das vorhandene `state:change`-Ereignis.
3. **Kopf-Look-At (Nr. 8):**
   - Innerhalb von ca. 6 m drehen NPCs Kopf und Hals zum Spieler, Clamp ±50° Yaw und ±20° Pitch, gedämpft mit `MathUtils.damp`
   - Umsetzung über die Zonen-Deformation in `figure-motion.ts` (Hals- und Kopfzone rotieren), keine neuen Bones
   - Schneemann: ganzer Kopf-Ball
4. Nachweis:
   - Screenshot Nikolaus nah, vorher und nachher, plus ein Bild „Bäckerin schaut zum Spieler“ → `_work/realismus/nikolaus-fein/`
   - Noten von beiden Modellen wörtlich
   - Tests nacheinander, nur bei Last < 12. Bei einem Timeout unter Last einmal wiederholen und loggen.

**Nicht anfassen:** `desk.ts`, `globe*.ts`, `village.ts`, `houses.ts`, `dorfPbr.ts`, `snow*.ts`, `app.ts`. Keine neuen `image_to_3d`-Jobs. Trägt ein Ansatz nach 2 Versuchen nicht, wechseln. Gemini liefert 429: 60 s warten, höchstens 3 Versuche, dann „n/a“. Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Commits je Schritt
- Noten vorher und nachher (beide Modelle, wörtlich, mit Pfaden)
- Draw Calls je Station
- Testausgaben
- R9 (Teil Nikolaus) ✅/❌
- Look-At-Beleg
