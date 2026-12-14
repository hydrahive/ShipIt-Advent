# Wie „Die Weihnachtsbäckerei“ entstanden ist

**Werkzeuge.** Die Web App hat ein Team aus KI-Agenten in **HydraHive2** gebaut. Ein Mensch, der Auftraggeber, hat Wünsche und Fehler gemeldet. Geschrieben haben die Agenten alles selbst.
- **Lead:** Ein Projekt-Agent (Claude Opus 5.5, Anthropic) hält den Auftrag fest, legt Ziel und Architektur an, schreibt die Briefings, prüft die Ergebnisse mit eigenen Tests und Bildprüfungen, merged und veröffentlicht. Diese Runde lief **ohne Buddy**: Der Auftraggeber schreibt direkt dem Lead.
- **Spezialisten** auf `openai-codex/gpt-6.2-sol`:
  - Kochbuch und Rezeptseiten (engine)
  - Rezeptdaten, Suche und Filter (npc, dazu ab Phase G die zweite Datenrolle `rezepte`)
  - Stil, Deko, Elf, Lichterkette und Schnee (fx)
  - Bilder (realismus)
  - Easter Egg, Planer und Berghütte (world)
  - Timer, Ablauf, Klänge, Musik und Offline (audio)

  Eine **unabhängige Inhaltsprüfung** (Allergene, vegan, Diabetes-Werte, Backbarkeit) lief auf Claude (endabnahme).
- **Assets:**
  - Rezeptfotos, Buchgrafiken, App-Icons, Elf, Nikolaus, Klicker-Grafiken und Hüttenbild: **Gemini 3 Pro Image** (`generate_image`). Die Prompts stehen wörtlich in `ai-log/assets.jsonl` (mit sha256).
  - Musik: **Lyria 3** (`generate_music`) als Arrangements gemeinfreier Klassik mit Streichern. Klänge synthetisiert Web Audio im Browser.
  - Das „Ho, ho, ho!“ des Nikolaus kommt aus `generate_speech`. Geprüft wurde es per Spracherkennung (`transcribe_audio`).
  - Die Hütte ist eine **Three.js-Szene**. Feuer- und Kaminbausteine stammen aus Runde 1, die Tanne aus Runde 2.
- **Prüfung der Optik:** Bildbewertung mit **GPT-5** (`analyze_image`). Übernommen wurde nur nach einer Mängel-Checkliste **und** einem **verblindeten A/B-Vergleich** (Regel R019 aus Runde 2), nie nach einer absoluten Note.
- **Code:** TypeScript, Vite, Three.js 0.187, kein UI-Framework. Tests mit Playwright: Logik unter SwiftShader, alles Sichtbare auf einer echten GPU (NVIDIA RTX 5060 Ti, Vulkan).

**Vorgehen.**
- Die Aufgabe steht wörtlich in `docs/AUFTRAG.md`, alle Nachrichten des Auftraggebers wörtlich in `../docs/GESPRAECH.md` (N62–N66). Daraus entstanden prüfbare Abnahme-Punkte in `docs/ZIEL.md`: Technik T, Kochbuch K, Rezepte und Suche R, Planer P, Timer Z, Easter Egg E, Gestaltung G, Abgabe A; dazu Phase G mit Hütte H, altem Buch B, Weltrezepten W, Licht L, Schnee S und Musik M.
- `docs/ARCHITEKTUR.md` ist der Vertrag (Typen in `src/core/types.ts`, Ereignisse, Seiten-Register, Dateibesitz). Jede Aufgabe ging als **schriftliches Briefing** an einen Spezialisten. Alle Briefings liegen wörtlich in `ai-log/prompts/`, der Index mit Status und Merge-Commit steht in `ai-log/AUFTRAEGE.md` (aus der Plattform erzeugt).
- Die Spezialisten arbeiten parallel in eigenen Git-Worktrees mit getrenntem Dateibesitz. Sie committen jeden Schritt und belegen ihn mit Tests und GPU-Bildern. Der Lead prüft den Besitz (`git diff --name-only`), merged, lässt den **Gesamtlauf** (`tests/alle.sh`) laufen und startet danach die Testseite neu.
- **Ehrliche Rücknahmen und Korrekturen** (Auswahl, Details im Lead-Log `ai-log/00-lead.md`):
  - Das erste Hüttenbild zeigte trotz Vorgabe einen Menschen. Der Lead hat es abgelehnt und neu erzeugen lassen.
  - Die erste „Ho ho ho“-Fassung erkannte die Spracherkennung nicht als Sprache. Sie wurde neu erzeugt.
  - Das Blätter-Geräusch übersteuerte (+1,3 dBFS). Gemessen, auf −18,8 dBFS gebracht und mit einem Regressionstest abgesichert (N65).
  - Die unabhängige Inhaltsprüfung fand zwei kritische Fehler: Die Textsuche „ohne ei“ lieferte Rezepte **mit** Ei, und der Filter „ohne Sulfite“ schloss nichts aus. Beides wurde korrigiert, dazu freier Zucker statt nur zugesetztem und ein HFI-Hinweis beim Fruktose-Filter.
  - Die erste Hütte war ein gemaltes Bild mit Effekt-Overlay. Der Auftraggeber sah das Overlay (N66), deshalb wurde sie zur echten 3D-Szene. Die Bildfassung bleibt als Rückfall für schwache Geräte.

**Nachweis.**
- Jede Rolle führt ein Log in `ai-log/*.md`, Logs werden nur ergänzt. Jeder Commit trägt die Trailer `Agent:` und `Modell:`.
- Jedes Asset steht mit Werkzeug, Modell, Prompt und sha256 in `ai-log/assets.jsonl`, daraus entsteht `CREDITS.md`.
- `scripts/protokoll-check.sh runde-3-webapp main` prüft dynamisch gegen die Plattform-Datenbank: Commit-Trailer, Briefings, Assets, Rollen-Logs, **alle Aufträge** und **alle Nachrichten** des Auftraggebers wörtlich.

**Zahlen** (erzeugt mit `scripts/r3-zahlen.sh` über `scripts/r3-doku.sh`):

<!-- r3-zahlen:start -->
### Runde 3 aus den Quellen · `2d5c2a7`

Git: `r3-m0..HEAD` auf dem Pfad `runde-3-webapp/`, ohne Tag-Commit. Dateien: aktueller Worktree.

| Kennzahl | Wert |
|---|---:|
| Commits | 393 |
| Mit Agent- und Modell-Trailer | 393/393 (100.0%) |
| Agenten (Namen vor /) | 8 |
| Nummerierte Briefings | 39 |
| Log-Einträge (00-lead.md) | 34 |
| Log-Einträge (01-world.md) | 91 |
| Log-Einträge (02-gameplay.md) | 14 |
| Log-Einträge (03-npc.md) | 46 |
| Log-Einträge (03b-rezepte.md) | 16 |
| Log-Einträge (04-audio.md) | 37 |
| Log-Einträge (04-realismus.md) | 6 |
| Log-Einträge (05-uifx.md) | 33 |
| Log-Einträge (06-qa.md) | 0 |
| Log-Einträge (07-media.md) | 0 |
| Aktive Assets | 279 |
| Testsuiten | 13 |
| dist/ (Byte, apparente Größe) | 19892086 |
| TypeScript-Zeilen in src/ | 7078 |
| Rezepte | 118 |
| Zutaten | 190 |
Stand: `2d5c2a7`, 14.12.2026 06:33 CET.
<!-- r3-zahlen:end -->
