# Auftrag 072 → schneekugel-realismus · F2: Spalten zwischen den Wandbalken (N33)
Abnahme: K2 W1

**Nutzermeldung N33 (wörtlich):** „wir haben auch überall in den wänden kleine spalten zwichen den balken in denen man nach aussen schauen kann ich denke das sind so 5 pixel spalten also minimal.“

**Ist-Stand:** Hütte in `src/world/cabin/room.ts` (Balkenwände), Materialien `materials.ts`. Hinter den Wänden liegt die Fensterwelt bzw. der Himmel, durch die Fugen hindurch sichtbar.

**Ziel:**
1. Fugen finden (Kamera an mehreren Wandstellen, Sitzplatz und Hinauslehnen), Bild mit Markierung.
2. Lückenlos schließen, Look der Blockbohlen erhalten: z. B. durchgehende dunkle Hinterwand bzw. Füllfuge (Moos/Lehm-Fuge) hinter den Balken oder Balken leicht überlappen. Lieber eine geschlossene Innenhülle als Balkenpositionen verschieben (Fensterrahmen und Tür bleiben, wo sie sind).
3. Prüfung: Renderbilder an 6 Wandstellen bei 1920×1080, keine hellen Pixel durch die Fugen (PIL: Himmelsfarbe in den Fugenmasken = 0), Einzelbewertung ≥ 7.
4. cabin- und e2e-Suite grün.

**Gemeinsame Regeln:** Eigener Worktree `_wt/r1-<rolle>-<thema>` auf Branch `r1/<rolle>/<thema>` von main (a75daff oder neuer), node_modules als absoluter Symlink. Tests nur über `bash tests/tools/mit-sperre.sh` (Skill `shipit-testlauf`), Vordergrund. Port 18104 nicht anfassen. Commit-Format laut `.gitmessage`, nicht mergen, nicht pushen. Eigenes Log in `ai-log/` ergänzen. Budget: Hütte ≤ 240 Draw Calls, 0 Konsolenfehler. Bildprüfung als Einzelbewertung (`analyze_image`, openai/gpt-5) plus PIL, keine Paarvergleiche. Neue Assets in `ai-log/assets.jsonl` (nur anhängen). Inhaltsstopp Mi 13:00.
