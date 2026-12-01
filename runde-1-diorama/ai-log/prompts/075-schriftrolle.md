# Auftrag 075 → schneekugel-fx · X3: Wunschzettel öffnet Schriftrolle mit Gruß (N33)
Abnahme: K2 W1

**Nutzerwunsch N33 (wörtlich):** „bei klick auf den wunschzettel sollte eine alte schrifftrolle kommen wie die vom weihnachtsmann darauf ein schöhner weihnachtsgruss den wir noch schreiben“

**Ist-Stand:**
- Wunschzettel in `src/world/desk.ts:318–324` (Canvas-Textur „Wunschzettel“, Gruppe `letter`)
- Klickziele in `src/gameplay/cabin-interaction.ts` (`CabinTarget` in `src/core/types.ts:120`)
- Goldschrift bzw. Kartenschrift bereits vorhanden (`card-lettering`, Schrift unter `public/fonts`, OFL)

**Ziel:**
1. Neues Klickziel `wish` am Wunschzettel, Hover-Text „Wunschzettel lesen“.
2. Klick: eine alte Pergament-Schriftrolle (wie die Liste des Weihnachtsmanns: vergilbtes Papier, gerollte Enden oben und unten, evtl. rotes Siegel bzw. Kordel) rollt sich vor der Kamera auf (Overlay in HTML/CSS mit Papiertextur oder als 3D-Element; Lesbarkeit hat Vorrang, auch auf Handy hochkant). Schließen per Klick, Esc oder Tippen daneben. Spiel bzw. Musik laufen weiter, kein Pointer-Lock-Problem.
3. **Text aus eigener Datei** `src/config/wunschzettel.ts` (leicht austauschbar): Der Auftraggeber schreibt den Gruß noch. Bis dahin ein **deutlich markierter Platzhalter**, z. B. Überschrift „Lieber Weihnachtsmann …“ und ein kurzer, warmer Probetext, damit Layout und Länge (bis ca. 8 Zeilen) testbar sind. Platzhalter-Kommentar „TEXT FOLGT (N33)“.
4. Schönschrift (vorhandene Schrift), Tintenfarbe dunkelbraun oder rot, Initiale optional.
5. Test (Klick öffnet, Esc schließt, 0 Fehler) in `tests/cabin.mjs`; Bilder Desktop und Handy hochkant; Einzelbewertung ≥ 7.
6. Achtung: npc baut parallel (074) ein Klickziel `cocoa` in dieselben Dateien. Änderungen an `CabinTarget` und der Interaktionsliste minimal halten.

**Gemeinsame Regeln:** Eigener Worktree `_wt/r1-<rolle>-<thema>` auf Branch `r1/<rolle>/<thema>` von main (a75daff oder neuer), node_modules als absoluter Symlink. Tests nur über `bash tests/tools/mit-sperre.sh` (Skill `shipit-testlauf`), Vordergrund. Port 18104 nicht anfassen. Commit-Format laut `.gitmessage`, nicht mergen, nicht pushen. Eigenes Log in `ai-log/` ergänzen. Budget: Hütte ≤ 240 Draw Calls, 0 Konsolenfehler. Bildprüfung als Einzelbewertung (`analyze_image`, openai/gpt-5) plus PIL, keine Paarvergleiche. Neue Assets in `ai-log/assets.jsonl` (nur anhängen). Inhaltsstopp Mi 13:00.
