# Auftrag 064 · Kugelinhalt wirkt eckig („Viereck in die Kugel gequetscht“) → Waldring und Randhügel rundum

Abnahme: K1 K7 H5

**Nutzermeldung (wörtlich, N24/N25):**
> „bitte prüfe nochmal die optik der schneekugel und des inhaltes irgendwie schaut es ein wenig so aus als häzze man ein viereck in die kugel gequetscht, ist der gruhndlayer eventuell viereckig und wir innerhalb der kugelb durch die optik physik verschoben ?“
> „villeicht könnte man das auch mit viel mehr wald beheben das es nur scho ausschautz durch die högel“

**Lead-Befund (Code und Bild):**
- **Boden und Glas sind rund, die Optik verschiebt nichts:**
  - Bodenscheibe als Ring-Geometrie mit `GROUND_RADIUS` 114 (`village.ts:36–53`), Glas `GLOBE_RADIUS` 120 (`layout.ts:6–7`)
  - gpt-5 zu `r9-kugel-nah.png`: „smooth, continuous circular rim … no straight edges, no corners … not shifted or cut off“
- **Ursache ist das Layout.** Draufsicht `_work/kugelform/draufsicht.png`:
  - Die 4 Außenhaine (`village.ts:225`: `[-48,-72] [39,-73] [65,13] [-39,78]`) und die 4 Hügel in `outerTerrain.ts:5–13` (`swell` bei `(-79,46) (77,41) (-31,-77) (39,-76)`) liegen grob **auf den Diagonalen**
  - gpt-5: „rough four-corner/square layout“, **kahle Randsektoren bei 12, 3, 6 und 9 Uhr**
  - Dazwischen nur Schneeverwehungen (`village.ts:261`) und ein „annular margin of plain snow“
  - Das Auge verbindet die 4 Massen zu einem Quadrat in der runden Kugel.
- Die Hütte in der Kugel nutzt dasselbe Dorf, betrifft also auch Phase 1.

**goal:** Vom Schreibtisch, aus der Hütte und von innen wirkt der Kugelinhalt **rund**: ein geschlossener Waldring mit unregelmäßigen Randhügeln über **alle 360°**, ohne kahle Sektoren und ohne vier erkennbare Eckmassen. Der Wald steht dicht bis kurz vor das Glas, die Spielfläche bleibt frei.

**Umsetzung (Vorschlag, mit Messung belegen):**
1. **Randhügel als Ring:** In `outerTerrain.ts` eine durchgehende Randwulst (r ca. 96–112) mit Höhe abhängig vom Winkel (2–3 Sinus-Oktaven, Höhe 3–9). Die bestehenden 4 Swells abschwächen bzw. in den Ring einfügen, damit keine Diagonale dominiert.
   - Spielkern (r < 43), Weiler-Pads (`HAMLETS`), Bach und Brücke, Aussichtspunkt `OVERLOOK` und Schlittenhügel unverändert lassen; Kollision bzw. `groundHeight` folgt automatisch.
2. **Waldring:** Statt 4 Hainen ein Ring aus ca. 180–260 Tannen (r ca. 88–110), mit Poisson-ähnlicher Verteilung und Lücken nur, wo Weiler, Bach, Brücke oder Wege sind.
   - Zum Rand hin größer bzw. dichter, gemischt mit dem `distant`-Modell.
   - **Instanziert über `stamp`:** keine neuen Draw Calls, Dreiecke im Blick behalten (Kronenmodell nach 057 ca. 1 200 Dreiecke)
   - Kollision nur für Bäume innerhalb `WALK_RADIUS`
3. Verwehungen bleiben als Unterholz zwischen den Stämmen.

**Nachweis:**
- Draufsicht vorher/nachher (Skript wie Lead, `_work/kugelform/`)
- `r9-schreibtisch`, `r9-kugel-nah`, `h5-kuppelblick`, `r9-dorf` sowie `k1-totale` mit `cabin:1`, vorher/nachher
- Paarvergleich mit Gegenprobe (gpt-5 und Sonnet), Frage: „In welchem Bild wirkt der Inhalt der Schneekugel runder bzw. natürlicher und weniger wie ein eingesetztes Viereck?“
- Draw Calls unverändert (Dorf, Schreibtisch, Hütten-Totale ≤ 240), GPU A/B p95 höchstens +0,5 ms, 0 LINKFAIL
- Suiten e2e, sleigh (Schlittenflug am Rand!), gameplay-m2, npc, fx grün

**Regeln:**
- **Basis:** main **nach** dem Merge der Tannen (057); der Lead legt den Branch `r1/world/kugel-rund` an
- Nicht anfassen: Terrain-Shader `village.ts:84–104` (engine D1), `plaza()` (D2), `fx/*`, `cabin/*`
- Commit je Schritt, Eintrag im Log der Rolle. Port 18104 nicht anfassen. Nicht mergen, nicht pushen.
