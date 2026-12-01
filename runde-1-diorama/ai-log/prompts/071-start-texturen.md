# Auftrag 071 → schneekugel-engine · F1: Fensterwelt und Christbaum beim Start unvollständig (N33)
Abnahme: K2 W1

**Nutzermeldung N33 (wörtlich):** „also wenn ich die seite starte ist die landschafft ausserhalb des fensters fehlerhaft, es fehlen texturen und das gleiche beim tannanbaum ich glaube da fehlt der stamm, da kann man durchschauen und sieht durch die hausecke glaube ich das ausserhalb. gehe ich in die kugel und wieder raus ist auf einmal alles ok, werden einige texturen erst beim betreten der kugel geladen ?“

**Vermutung Lead:** Texturen oder Geometrie (Dorf-PBR-Maps, Tannen-Stamm-Material, Außengelände der Fensterwelt) werden erst beim Einflug geladen bzw. per initTexture/compile hochgeladen. Oder die Hütten-Fensterwelt teilt Materialien mit dem Dorf, deren Maps asynchron nachkommen, ohne needsUpdate oder Neuzeichnen. Der Christbaum: Stamm fehlt, man sieht durch die Hausecke nach außen, also eventuell ein Material, dessen Textur zum Startzeitpunkt fehlt (alphaTest/transparent bei fehlender Map?) oder ein Layer bzw. Sichtbarkeits-Toggle, der erst nach dem Dorfbesuch gesetzt wird.

**Ziel:**
1. Nachstellen auf echter GPU (Vulkan) mit frischem Seitenstart: Bild Fenster, Christbaum und Hausecke direkt nach Start (nach Ladeende) vs. nach Kugel hin und zurück. Ursache mit Datei:Zeile.
2. Fix an der Quelle: Alle für die Hütte sichtbaren Assets sind vor dem ersten Hüttenbild geladen und hochgeladen (Ladebildschirm wartet darauf). Ladezeit bis erstes Bild bleibt < 10 s.
3. Regressionstest (z. B. in `tests/cabin.mjs`): Pixelvergleich Fenster- und Baumausschnitt Start vs. nach Rundflug; Abweichung klein.
4. Bilder vorher und nachher in `_work/start-texturen/`.

**Gemeinsame Regeln:** Eigener Worktree `_wt/r1-<rolle>-<thema>` auf Branch `r1/<rolle>/<thema>` von main (a75daff oder neuer), node_modules als absoluter Symlink. Tests nur über `bash tests/tools/mit-sperre.sh` (Skill `shipit-testlauf`), Vordergrund. Port 18104 nicht anfassen. Commit-Format laut `.gitmessage`, nicht mergen, nicht pushen. Eigenes Log in `ai-log/` ergänzen. Budget: Hütte ≤ 240 Draw Calls, 0 Konsolenfehler. Bildprüfung als Einzelbewertung (`analyze_image`, openai/gpt-5) plus PIL, keine Paarvergleiche. Neue Assets in `ai-log/assets.jsonl` (nur anhängen). Inhaltsstopp Mi 13:00.
