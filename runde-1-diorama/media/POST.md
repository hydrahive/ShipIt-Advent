# Discord-Post (Entwurf, Runde 1 „Diorama“)

> Text zum Einfügen. Trailer und Screenshots hängen wir als Dateien an (`trailer.mp4`, `screenshot-1-schreibtisch.png`, `screenshot-2-dorf.png`, `screenshot-3-finale.png`).

---

**❄ Die Schneekugel** – ein begehbares Weihnachts-Diorama im Browser

**1) Ergebnis:** https://hydrahive.github.io/ShipIt-Advent/runde-1/
(Desktop mit Ton empfohlen, läuft auch auf Handy und Tablet)

**2) Tools:** HydraHive2

**3) Wie erstellt?**
Das Spiel hat ein Team aus KI-Agenten in HydraHive2 gebaut: ein Lead-Agent (Claude) plant, schreibt Aufträge, prüft und veröffentlicht, zehn Spezialisten (GPT und Claude) bauen Engine, Welt, Figuren, Licht, Musik und Effekte. Code: Three.js und TypeScript. Texturen mit Gemini 3 Pro Image, 3D-Figuren per Bild→3D, Musik mit Lyria aus gemeinfreien Weihnachtsliedern.
Wir haben nur Wünsche und Fehler gemeldet, geschrieben haben die Agenten alles selbst. Jedes Ergebnis wurde mit automatischen Browsertests und Bildbewertungen auf echter Grafikkarte geprüft, bevor es online ging.

In einer Almhütte knistert das Feuer: Wunschzettel lesen, Marshmallows im Kakao anstupsen, Schneekugel schütteln und durchs Glas ins Dorf fliegen. Dort bist du der Nikolaus: Geschenke verteilen, dem Schneemann die Nase bringen, Sterne suchen, mit dem Rentierschlitten über die Dächer fliegen.

**4) KI-Nachweis:** https://github.com/hydrahive/ShipIt-Advent/tree/main/runde-1-diorama
(609 Commits, jeder Auftrag an die Agenten wörtlich in `ai-log/prompts/`, Ablauf in `AI_PROCESS.md`)
