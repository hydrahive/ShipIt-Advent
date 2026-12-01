# Auftrag 069 · Hütte: Welt hinter dem Fenster fehlt, Christbaum dunkel bzw. verformt, Maus zu empfindlich (N30)

Abnahme: K4 K11 K1

**Nutzermeldung N30 (wörtlich, Testseite mit allen Kandidaten-Flags = Freeze-Stand):**
> „wenn ich aus dem fenster schaue im kaminzimmer fehlt die welt, und der christbaum im zimmer ist auch ein wenig außer form und sehr sehr dunkel. die maussteuerung ist extrem stark, diese ein wenig unempfindlicher und träger machen“

**1. Fensterwelt fehlt** (beim Hinauslehnen bzw. „Aus dem Fenster schauen“)
- Auf der festen Kamera `k1-fenster` ist die Außenwelt sichtbar (Hang, Tannen, Mond; Lead-Bildcheck). Der Nutzer sieht sie **beim Hinauslehnen** nicht.
- Außenwelt: `src/world/cabin/window.ts:27–76`, Gruppe `cabin-window-outside` mit Hang 17×25, `sky` 41×28 bei z −25, Tannen über `stamp`
- Verdacht, eingrenzen:
  - (a) Kamera-`far` bzw. `near` in der Sitz- oder Lehnpose zu klein (`desk.ts:39` `clips`, `DESK_FAR`, `cabin-camera.ts`)
  - (b) Lehnpose schaut seitlich bzw. tiefer **an der Außenwelt vorbei** (Hang, Himmel zu klein, schwarzes Loch dahinter)
  - (c) Frustum-Culling bzw. Bounding-Volumes der `stamp`-Instanzen
  - (d) Frost- bzw. Reflexionsglas (`window.ts:78–83`, Opacity 0,68 und Reflexion) verdeckt beim nahen Blick alles
  - (e) Layer bzw. Visibility schaltet `outside` ab
- Ziel: In der Lehnpose und bei frei gedrehtem Blick durchs Fenster sieht man **lückenlos** Hang, Wald, Himmel und Mond, ohne schwarze Ränder. Außenwelt bei Bedarf breiter bzw. höher, Himmel als Halbkuppel statt Ebene.

**2. Christbaum in der Hütte dunkel und verformt**
- `src/world/cabin/room.ts:83`: `spruce(1.49, .47, true, false)` (Hero, ohne Schnee); dazu Lichterkette `string` in `cabin/lights.ts` (0,018·DS², Reichweite 1,25)
- Seit 057 bzw. 064 hat `spruce.ts` andere Zweige bzw. Farben für **Nicht-Hero**. Prüfen, ob der Hero-Pfad im Innenraum mit Licht R3 zu dunkel ist (Nadelgrün 0x184236 ist sehr dunkel; im Raum kaum Licht auf dem Baum) und ob die Form (Breite 0,47 bei Höhe 1,49, Spitze bzw. Etagen) „aus der Form“ ist
- Ziel: grüner, sichtbar beleuchteter Baum mit klarer Tannenform; Lichterkette als warme Lichtquelle, die den Baum sichtbar anleuchtet (lokales Licht oder Emissive plus Glow, keine Schattenkarte zusätzlich)
- Einzelbewertung gpt-5 vorher/nachher: „Does the Christmas tree in the room look like a well-shaped, lit, green Christmas tree? 1–10“

**3. Maus zu empfindlich**
- Hütte bzw. Sitzkamera: `src/gameplay/cabin-camera.ts:6` `TURN = .0055` rad/px, Dämpfung `damp(..., 13, dt)` (`:75`)
- Dorf bzw. Spieler: `player.ts:60–61` `.0025`; Schlitten `sleigh.ts:60–62` `.0032` bzw. `.0024`
- Ziel:
  - Sitzkamera etwa **halb so empfindlich** (`TURN` ca. .0028) und **träger** (Dämpfung ca. 6–7)
  - Spieler bzw. Dorf ca. −30 % (.0018), Schlitten unverändert, sofern nicht nötig
  - Ein Regler „Mausempfindlichkeit“ im Menü wäre ideal, aber **nur** wenn er in 30 min sauber geht (`localStorage`); sonst nur Konstanten
- `cabin.mjs` bzw. e2e prüfen Drag-Wege. Testerwartungen an Drehwinkel ggf. anpassen, mit Begründung.

**Nachweis:**
- Lehnpose-Bild (`r9-shots --cabin --cabin-on` erweitern oder eigene Pose aus `cabin-interaction` `lean`) vorher/nachher
- Baum-Nahaufnahme vorher/nachher mit Einzelbewertung
- Hütten-Totale ≤ 240 Draw Calls
- Suiten cabin, e2e, gameplay-m2 unter Sperre (Skill `shipit-testlauf`)
