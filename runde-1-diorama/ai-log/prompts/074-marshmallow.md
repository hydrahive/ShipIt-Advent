# Auftrag 074 → schneekugel-npc · X2: Kakaotasse, Marshmallow anstupsen (N33)
Abnahme: K2 W1

**Nutzerwunsch N33 (wörtlich):** „die cacaotasse anklicken be jedem klick sollte ein marshmallow untergehen als hätte ich ihn angstupst.“

**Ist-Stand:**
- Tasse in `src/world/desk.ts:278–296` (Anker `cocoa`, Dampf `cabin-cocoa-steam` in `propsFinish.ts:22`)
- Klickziele in `src/gameplay/cabin-interaction.ts` (`CabinTarget` in `src/core/types.ts:120`: fire|window|candle|lamp|globe, Hover-Texte Zeile 18, Aktionen ab Zeile 54)
- Anker in `src/world/cabin/index.ts:17/30` (cocoa existiert schon)

**Ziel:**
1. Kakao-Oberfläche mit z. B. 5 kleinen Marshmallows (weich-weiß, leicht gerundete Würfel, schwimmen und schaukeln minimal).
2. Neues Klickziel `cocoa` mit Hover-Text (z. B. „Marshmallow anstupsen“). Jeder Klick: der nächste Marshmallow wird angetippt, dippt kurz ein, dreht sich, sinkt langsam weg (ca. 1–1,5 s), kleiner Ring bzw. Kräuseln auf der Kakaooberfläche, leises Plopp (vorhandene sfx nutzen oder neues kurzes, selbst erzeugtes oder CC0). Wenn alle weg sind: nächster Klick lässt sie wieder auftauchen (oder Tasse ist leer → Text „Alle Marshmallows versunken“ und Reset beim nächsten Klick). Deine Wahl, begründen.
3. Funktioniert per Maus und per Touch (Tippen).
4. Test in `tests/cabin.mjs` (Klick → Zähler bzw. Status über Debug-API), Bilder vorher, nachher und Sinkphase, Einzelbewertung ≥ 7.
5. Achtung: fx baut parallel (Auftrag 075) ein Klickziel `wish` (Wunschzettel) in dieselben Dateien. Änderungen an `CabinTarget` und der Interaktionsliste minimal halten, damit der Lead sauber zusammenführen kann.

**Gemeinsame Regeln:** Eigener Worktree `_wt/r1-<rolle>-<thema>` auf Branch `r1/<rolle>/<thema>` von main (a75daff oder neuer), node_modules als absoluter Symlink. Tests nur über `bash tests/tools/mit-sperre.sh` (Skill `shipit-testlauf`), Vordergrund. Port 18104 nicht anfassen. Commit-Format laut `.gitmessage`, nicht mergen, nicht pushen. Eigenes Log in `ai-log/` ergänzen. Budget: Hütte ≤ 240 Draw Calls, 0 Konsolenfehler. Bildprüfung als Einzelbewertung (`analyze_image`, openai/gpt-5) plus PIL, keine Paarvergleiche. Neue Assets in `ai-log/assets.jsonl` (nur anhängen). Inhaltsstopp Mi 13:00.
