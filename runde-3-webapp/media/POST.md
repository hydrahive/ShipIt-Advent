# Discord-Post Runde 3 „Die Weihnachtsbäckerei“ (ENTWURF, Stand r3-m2)

> **Format wie Runde 1 und 2:** eine Nachricht, Gliederung 1) Ergebnis 2) Tools 3) Wie erstellt? 4) KI-Nachweis.
> **Entwurf vom Lead, 14.12.2026 07:05.** Die Freigabe des Wortlauts liegt beim Auftraggeber. Zahlen vor der Abgabe mit `scripts/r3-zahlen.sh` aktualisieren; die Länge prüft `scripts/r3-doku.sh` (< 2000 Zeichen).
>
> **Anhänge (Vorschlag):**
> 1. `02-inhalt.webp`: Hütte mit Buch auf dem Lesepult
> 2. `05-zubereitung.webp`: Rezept mit „▶ Ablauf starten“

---

<!-- post:start -->
1) Ergebnis: https://hydrahive.github.io/ShipIt-Advent/runde-3/ (läuft auf Desktop, Tablet und Handy, installierbar und offline nutzbar)

2) Tools: HydraHive2

3) Wie erstellt? Die Web App hat ein Team aus KI-Agenten in HydraHive2 gebaut. Ein Lead-Agent (Claude) plant, schreibt die Aufträge, prüft und veröffentlicht. Spezialisten (GPT) bauen Kochbuch, Suche, Timer, Planer, Audio, Effekte und die 3D-Berghütte. Code: TypeScript, Vite und Three.js. Die Idee: ein altes, vergilbtes Weihnachtskochbuch auf einem Lesepult in einer Berghütte mit Kamin, Holzbackofen und Weihnachtsbaum, gebaut wie von einem Elf. Es gibt 118 Rezepte aus 35 Ländern zum Umblättern, eine Suche mit Filtern für Diabetes (BE je Stück), vegan, die 14 Hauptallergene sowie Laktose, Fruktose, Sorbit und Histamin, einen Backkorb mit Einkaufsliste und Backplan. „Ablauf starten“ führt Schritt für Schritt durchs Rezept und stellt die Uhren selbst. Rezeptfotos und Hüttenbilder mit Gemini 3 Pro Image, Musik mit Lyria (gemeinfreie Klassik mit Streichern). Und irgendwo ein Geheimnis … ↑↑↓↓←→←→ 🎅 Wir haben nur Wünsche und Fehler gemeldet, geschrieben haben die Agenten alles selbst. Jede Änderung wurde mit Browsertests und blinden Bildvergleichen auf echter Grafikkarte geprüft. Was dabei verloren hat, wurde nicht übernommen.

4) KI-Nachweis: https://github.com/hydrahive/ShipIt-Advent/tree/main/runde-3-webapp (fast 400 Commits, jeder Auftrag an die Agenten wörtlich in ai-log/prompts/, Ablauf in AI_PROCESS.md)

ShipIt Projekt Pflichtenheft : https://github.com/hydrahive/ShipIt-Advent
<!-- post:end -->
