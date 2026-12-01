# Auftrag 073 → schneekugel-world · X1: Ship-It-Papierschiff auf dem Bach (N33)
Abnahme: G6 W1

**Nutzerwunsch N33 (wörtlich):** „das schiffchen auf dem fluss sollte das shipit schiff sein aus dem logo.“

**Vorlage:** Im Schriftzug-Logo selbst ist kein Schiff. Gemeint ist das Papierboot aus der Wettbewerbsgrafik `runde-1-diorama/docs/wettbewerb-aufgabe1.png`, unten Mitte (Bereich x 250–480, y 1340–1480; vergrößert: `_work/n33/papierschiff.png` im Workspace):
- gefaltetes Papierboot (Origami), Fahrtrichtung rechts
- weiß mit dunkler Kontur (~#3F4A5A)
- Faltlinien: Mittelnaht und Decknaht
- kurzer Mast mit kleinem roten Wimpel (~#E34A45)

**Ist-Stand:** `src/world/ambientMotion.ts:33` baut `ambient-brook-boat`, Bewegung `moveBoat` (Zeile 39–52). Nicht ändern: Fahrweg, Wenden, Schaukeln.

**Ziel:**
1. Neues Modell als echtes 3D-Origami-Papierboot (klassische Faltform: Rumpf-Trapez und mittiges Segeldreieck aus Papier, scharfe Falzkanten), Papiermaterial im Filmlook (leicht durchscheinendes Weiß, feine Papierfaser, dezente dunkle Falzkanten statt Comic-Kontur), roter Wimpel am kurzen Mast. Wiedererkennbar als das Wettbewerbs-Schiffchen.
2. Größe passend zum Bach (Spiel- und Kugelansicht beide prüfen); im Dorf und in der Schneekugel (falls dort mitgerendert) gleich.
3. Bilder: Nahaufnahme im Dorf und Ansicht in der Kugel; Einzelbewertung „recognizable as white origami paper boat with red pennant“ ≥ 7.
4. Draw Calls ≤ alter Stand + 1; e2e grün; Asset in assets.jsonl (Quelle: eigenes Modell nach Wettbewerbsgrafik).

**Gemeinsame Regeln:** Eigener Worktree `_wt/r1-<rolle>-<thema>` auf Branch `r1/<rolle>/<thema>` von main (a75daff oder neuer), node_modules als absoluter Symlink. Tests nur über `bash tests/tools/mit-sperre.sh` (Skill `shipit-testlauf`), Vordergrund. Port 18104 nicht anfassen. Commit-Format laut `.gitmessage`, nicht mergen, nicht pushen. Eigenes Log in `ai-log/` ergänzen. Budget: Hütte ≤ 240 Draw Calls, 0 Konsolenfehler. Bildprüfung als Einzelbewertung (`analyze_image`, openai/gpt-5) plus PIL, keine Paarvergleiche. Neue Assets in `ai-log/assets.jsonl` (nur anhängen). Inhaltsstopp Mi 13:00.
