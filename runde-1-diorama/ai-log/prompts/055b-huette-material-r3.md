# Auftrag 055b → schneekugel-world · Hütte Runde 3 (letzte Runde): Materialien und Formen

Abnahme: K1 K11

**Kritik Runde 2** (unabhängig, wörtlich in `_work/kritik/phase1-runde2/bewertung.md`): Totale 4, Kamin an 3, Fenster 2, Kamin aus 3. Laut Auftrag ist das die **letzte Runde** dieser Phase.

**Basis:** Branch mit dem Ergebnis der Technik-Runde 054 (der Lead nennt dir den Commit). Achtung: 054 hat eventuell Requisiten für das Draw-Call-Budget zusammengeführt. Diese Bündelung musst du erhalten, `k1-totale` ≤ 240.

**MATERIAL- und FORM-Mängel (deine Aufgabe), nach Wirkung:**
1. **Sessel** (bild-1 Nr. 3, bild-2 Nr. 5, bild-4 Nr. 6): „Low-Poly mit Quader- und Zylindersegmenten, wachsiger Glanz, aufgemalte Knöpfe, Polygonkanten an Faltrücken“
   - Ohrensessel mit weichen Polstern (mehr Segmente bzw. Subdivision, Smooth Normals), Stoff matt mit Gewebe-Normal und Sheen, Nähte
   - Decke mit weichen Falten
   - Kontaktschatten unter den Füßen
   - Der Sessel ist im Kaminbild bildbestimmend. Wenn nötig, etwas zur Seite rücken, damit er nicht ein Drittel des Frames füllt.
2. **Kontaktschatten** (bild-1 Nr. 5, bild-2 Nr. 4): Unter Kugelsockel, Lampe, Tasse, Kerze, Mappe und Teller fehlen sie noch sichtbar. Weiche dunkle Ellipsen-Decals direkt unter jedem Objekt, die bei jedem Licht wirken.
3. **Tasse und Kerze lesen sich noch als Zylinder:** Tasse mit leicht konischer, unregelmäßiger Form, sichtbarem Fuß und Lippe sowie einem Henkel, der kein Torus ist. Kerze mit abgeschmolzenem Krater, Wachsläufen und Docht, leicht transluzent (Sheen bzw. Transmission dünn).
4. **Weihnachtsbaum und Geschenke** (bild-1 Nr. 6): „flach, stilisiert, Geschenke als Boxen, Stilbruch“
   - Baum mit dichteren, gestaffelten Zweigen mit Nadel-Normal
   - Geschenke mit Papier-Knitterung, Bändern mit Volumen und Schleifen
5. **Mauerwerk** (bild-1 Nr. 2, bild-2 Nr. 6, bild-4 Nr. 8): „Steinmuster wiederholt sich in Reihen, Fugen glänzen nass wie Kunststoff, kein Ruß, im Inneren gestapelte Quader“
   - Steinsatz ohne Reihen-Wiederholung (Zufall pro Stein für Größe, Rotation und Farbe)
   - Fugen matt (Roughness 0,95)
   - Ruß-Verlauf über der Öffnung
   - Feuerraum innen aus Schamotte statt Quadern, mit Asche am Boden
6. **Bücherregal** (bild-1 Nr. 10): Buchrücken mit unterschiedlicher Höhe, Dicke und Neigung, einige liegend, Prägung und Abnutzung, Regal nicht absaufen lassen (Material heller)
7. **Dampf** (bild-2 Nr. 8): dünner, turbulenter, nicht laminar
8. **Vorhang:** Stoff mit Falten und Gewebe statt Streifen

**Nachweis:**
- `node tests/tools/r9-shots.mjs --cabin --cabin-on --desk-only` → `_work/huette-r3/material/`
- Nahaufnahmen Sessel, Tisch, Baum, Kamin
- Paarvergleich gegen Runde 2 mit 2 Modellen
- Technik bleibt grün: `FPS_FLAGS=cabin:1 node tests/tools/fps-gpu.mjs` 0 LINKFAIL, Mittel ≥ 100, `k1-totale` ≤ 240, `cabin.mjs`, e2e, fx

**Regeln:** Deine Dateien sind `src/world/cabin/room.ts`, `materials.ts`, `props*.ts` und `src/world/desk.ts` (nur `buildCabinDesk`). Licht, Feuer, Fenster, Env und r9-shots macht schneekugel-realismus parallel (055a). Anker und Trefferobjekte bleiben. Commit je Punkt. Trailer `Agent: schneekugel-world / World`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/01-world.md`. Keine Abfrageschleifen. Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Commits je Punkt
- Screenshots und Nahaufnahmen
- Paarvergleich
- fps-gpu, Draw Calls
- Testausgaben
- offene Punkte
