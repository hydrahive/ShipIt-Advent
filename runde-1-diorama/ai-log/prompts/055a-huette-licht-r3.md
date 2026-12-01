# Auftrag 055a → schneekugel-realismus · Hütte Runde 3 (letzte Runde): Licht, Feuer, Mond, Fenster

Abnahme: K5 K4 K11

**Kritik Runde 2** (unabhängig, wörtlich in `_work/kritik/phase1-runde2/bewertung.md`): Totale 4, Kamin an 3, Fenster **2**, Kamin aus 3. Belichtung gerettet (Schwarz 65 → 12 %), Warm-Kalt-Dramaturgie erstmals da. Laut Auftrag ist das die **letzte Runde** dieser Phase. Arbeite die Mängel streng nach Wirkung ab, wie unten sortiert.

**Basis:** Branch mit dem Ergebnis der Technik-Runde 054 (der Lead nennt dir den Commit beim Auftrag). Licht- und Materialstand aus Runde 2 sind dort schon enthalten.

**LICHT-Mängel (deine Aufgabe), nach Wirkung:**
1. **Feuer vom Sitzplatz sichtbar** (bild-2: „Hauptmotiv fehlt, Tischplatte schneidet die Öffnung ab“; bild-1: „überstrahlter gelber Block ohne Flammenzungen“):
   - Flammen als Form lesbar: Zungen mit Noise, Kern weiß-gelb, Ränder rot, Bloom zurücknehmen bzw. Flamme unter der Bloom-Schwelle halten und nur den Kern überschreiten lassen
   - Sichtlinie: Die Kamera `k1-kamin` darf neu gesetzt werden, so dass die Öffnung über der Tischkante liegt (Lead-Entscheidung, im Log vermerken). **Wichtig: Auch vom Sitzplatz aus (Sitzkamera) muss das Feuer bei Blick zum Kamin sichtbar sein.** Wenn nötig, Feuerstelle anheben (Herd mit Sockel) oder Kamin-Anker leicht verschieben, die Anker in `interactables` dabei mitführen.
   - Flackerndes Licht über Wände und Decke, lange warme Schatten von Becher, Kerze und Sessel
2. **Mondlicht gerichtet, mit Fensterkreuz-Schatten** (bild-4: „der Kern der Einstellung fehlt“): Ein kaltes Lichtband fällt durchs Fenster auf Boden, Tisch bzw. Kaminfront mit **scharfem Schatten von Sprossen und Rahmen**. Rahmen und Sprossen müssen `castShadow` haben, Schattenkarte des Monds eng um das Fenster, Bias sauber. Bei Kamin aus: Tisch und Becher **nicht mehr flächig warm** (Bounce und Env folgen `fireLevel`), Kerze und Girlande nur als kleine lokale Inseln, Weißabgleich deutlich kühler.
3. **Glanzstreifen auf der Tischplatte** (bild-1 Nr. 1, bild-2 Nr. 4): harter weißer Spekularstreifen ohne Quelle → Roughness der Platte bzw. Env-Intensität korrigieren. Glanz nur dort, wo Lampe und Kerze stehen.
4. **Drei kaltweiße Leuchtrechtecke mit Lamellen unter dem Kaminsims** (bild-2 Nr. 2): Herausfinden, was das ist (Licht-Proxy, Emissive, Debug-Helfer?), und entfernen bzw. warm und unsichtbar machen
5. **Schneekugel glüht von innen warm** (bild-4 Nr. 4): Innenbeleuchtung bzw. Emissive der Miniatur am Schreibtisch dämpfen, die Kugel nimmt nur das Raumlicht auf
6. **Fenster** (bild-3, Gesamt 2):
   - **Schneefläche mit sichtbarem Quadratraster** → Ursache finden (Textur-Repeat, Normal-Map-Kachel, Mipmapping?) und beheben, Glitzer und Verwehungen
   - Bäume draußen sind „Pappaufsteller“ → Zweig-Etagen-Tannen mit Mondseite hell und Schatten auf dem Schnee
   - Mond: sichtbare Scheibe mit kleinem Halo statt Bloom-Fleck, unmotivierten Saum am Horizont entfernen, hellen Einzelpunkt rechts unten entfernen
   - Eisblumen kleiner, feiner, am Glas anliegend, nicht als „Stempel“
   - Glas mit schwacher Spiegelung des warmen Innenraums
   - obere Quersprosse nicht unmotiviert hell, schwarzer Stumpf unten Mitte und metallische Form rechts außen klären bzw. entfernen
7. **Lichterkette und Tischlampe** (bild-1 Nr. 8, 9): Lämpchen mit Spitzlicht und lokalem Schein, Tischlampe mit Lichtkegel nach unten und Fleck auf dem Tisch
8. **Spitzlichter:** Glas, Kerze und Feuerkern dürfen über 250 gehen (heute keine Pixel über 250)

**Nachweis:**
- `node tests/tools/r9-shots.mjs --cabin --cabin-on --desk-only` → `_work/huette-r3/licht/`
- PIL-Tabelle wie in Runde 2 (Anteil < 8, Anteil > 250, Anteil blau)
- Paarvergleich gegen Runde 2 mit 2 Modellen (Skill `realismus-bewertung`)
- Technik bleibt grün: `FPS_FLAGS=cabin:1 node tests/tools/fps-gpu.mjs` 0 LINKFAIL, Mittel ≥ 100, `k1-totale` ≤ 240 Draw Calls, `cabin.mjs`, e2e, fx

**Regeln:** Deine Dateien sind `src/world/cabin/lights.ts`, `fire*.ts`, `window.ts`, `environment.ts` und `tests/tools/r9-shots.mjs`, dazu Kamin-Anker bzw. Feuerstelle in Absprache. Material und Geometrie (`room.ts`, `materials.ts`, `props*.ts`, `desk.ts`) macht schneekugel-world parallel (055b); Fensterrahmen-`castShadow` nur per Name von außen setzen. Commit je Punkt. Trailer `Agent: schneekugel-realismus / World-Realismus`, `Modell: openai-codex/gpt-6.2-sol`. Log `ai-log/01-world.md`. Eigene Server per PID beenden. Nicht mergen, nicht pushen.

**deliverable:**
- Commits je Punkt
- Messtabelle
- Screenshots
- Paarvergleich
- fps-gpu, Draw Calls
- Testausgaben
- offene Punkte
