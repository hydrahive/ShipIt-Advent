# Discord-Post Runde 2 „Nikolausabend“ (finale Fassung)

> **Format wie Runde 1:** eine Nachricht, Gliederung wie das Lotse-Beispiel (1) Ergebnis 2) Tools 3) Wie erstellt? 4) KI-Nachweis), Text wörtlich wie vom Buddy an den Auftraggeber übergeben (07.12.2026 19:58).
> Länge: **1311 Zeichen** (`wc -m` des Textes zwischen den Markern, Grenze 2000; geprüft von `scripts/r2-doku.sh`).
> Zahlen: `scripts/r2-zahlen.sh` → 313 Commits auf dem Pfad `runde-2-minigame` seit `r2-m0` (318 im ganzen Repo), 44 Briefings – „über 300“ stimmt.
>
> **Anhänge:**
> 1. `trailer.mp4` – 40 s, 1920×1080, mit Soundtrack (auch als Release-Datei: https://github.com/hydrahive/ShipIt-Advent/releases/tag/r2-live)
> 2. `02-stube.png` – die Stube
>
> Ausführlichere zweiteilige Fassung: [POST-lang.md](POST-lang.md).

---

<!-- post:start -->
1) Ergebnis: https://hydrahive.github.io/ShipIt-Advent/runde-2/ (Desktop mit Ton empfohlen, läuft auch auf Handy und Tablet, komplett per Touch)

2) Tools: HydraHive2

3) Wie erstellt? Das Spiel hat ein Team aus KI-Agenten in HydraHive2 gebaut: ein Lead-Agent (Claude) plant, schreibt Aufträge, prüft und veröffentlicht, Spezialisten (GPT) bauen Stube, Baum, Päckchen-Übergang, die fünf Minispiele, Katze, Schlitten, Licht und Audio. Code: Three.js und TypeScript. Puzzlebilder mit Gemini 3 Pro Image, Texturen und alle Figuren aus Code, Soundtrack mit Lyria: sieben gemeinfreie Weihnachtslieder, je eines pro Szene, mit Überblendung beim Auspacken. Idee: eine ruhige Heiligabend-Stube, in der jedes Päckchen unter dem Baum ein kleines Nikolaus-Minispiel ist (Schiebepuzzle, Memory, Kerzen-Melodie, Geschenke fangen, Stiefel füllen). Wir haben nur Wünsche und Fehler gemeldet, geschrieben haben die Agenten alles selbst. Jedes Ergebnis wurde mit automatischen Browsertests und Bildbewertungen auf echter Grafikkarte geprüft, bevor es online ging.

4) KI-Nachweis: https://github.com/hydrahive/ShipIt-Advent/tree/main/runde-2-minigame (über 300 Commits, jeder Auftrag an die Agenten wörtlich in ai-log/prompts/, Ablauf in AI_PROCESS.md)

ShipIt Projekt Pflichtenheft : https://github.com/hydrahive/ShipIt-Advent
<!-- post:end -->
