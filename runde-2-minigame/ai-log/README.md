# KI-Nachweis: Log-Regeln (verbindlich für alle Agenten)

Ziel: Für jeden Schritt ist nachvollziehbar, **wer** (Agent/Rolle), **wann**, **mit welchem Modell/Tool**, **mit welchem
Prompt** etwas erzeugt oder geändert hat und **was herauskam** (Datei, Hash, Commit). Das ist unser KI-Nachweis für den
Wettbewerb – ohne ihn zählt die Abgabe nicht.

## Dateien
| Datei | Inhalt |
|---|---|
| `00-lead.md` | Lead/Architekt: Planung, Entscheidungen, Aufträge an Spezialisten, Prüfungen, Merges |
| `01-world.md` | World-Builder (3D) |
| `02-gameplay.md` | Gameplay |
| `03-npc.md` | NPC/Narrative |
| `04-audio.md` | Audio |
| `05-uifx.md` | UI/FX |
| `06-qa.md` | QA/Performance (Messwerte, Bugliste) |
| `07-media.md` | Screenshots, Trailer, Post |
| `01b-realismus.md` | Realismus (Baum, Licht, Feinschliff) |
| `buddy/` | Aufträge und Entscheidungen des Buddys (Auftraggeber-Seite) wörtlich aus der Plattform, Index `buddy/README.md` |
| `assets.jsonl` | **Maschinenlesbares Register jeder erzeugten Datei** (eine JSON-Zeile pro Asset) |
| `prompts/` | Volltext langer Prompts, falls zu groß für den Log-Eintrag |

## Format eines Eintrags (Markdown, fortlaufend nummeriert, nur anhängen, nie umschreiben)
```
### <NNN> · <YYYY-MM-DD HH:MM CET> · <Kurztitel>
- **Agent/Rolle:** <Name des Agenten> / <Rolle>
- **Modell/Tool:** <z. B. claude (Agent selbst), generate_image openai/gpt-5-image, npm, playwright>
- **Prompt/Auftrag:** <wörtlich oder Verweis auf prompts/<datei>.md>
- **Ergebnis:** <was entstanden ist, Dateien, Messwerte>
- **Belege:** <Datei:Zeile, Befehl + Ausgabe-Auszug, Commit-Hash, Screenshot-Pfad>
- **Entscheidung/Notiz:** <optional: warum so, verworfene Alternativen>
```
Fehlschläge werden genauso geloggt (mit Fehlermeldung) – sie gehören zum Nachweis.

## Asset-Register `assets.jsonl`
Jede generierte oder übernommene Datei (Bild, GLB, Audio, Video, Textur) bekommt **eine Zeile**:
```json
{"ts":"2026-12-01T09:12:00+01:00","agent":"world","tool":"generate_image","model":"openai/gpt-5-image","prompt":"…","params":{"width":1024,"height":1024},"source":"KI-generiert","license":"eigene Erzeugung","file":"public/textures/wood.png","sha256":"…"}
```
`source` ist eins von: `KI-generiert`, `prozedural (Code)`, `CC0 (<Quelle+URL>)`, `gemeinfrei (<Werk, Komponist, Jahr>)`.
Aus diesem Register wird am Ende `CREDITS.md` erzeugt.

## Prüfung
`scripts/protokoll-check.sh [--zahlen] [runde] [ref]` prüft Trailer, Prompt-Verweise, Asset-sha256, Rollen-Logs, Buddy-Akte und GESPRAECH-Nummern (Exit ≠ 0 bei Lücke).

## Helfer
`scripts/ailog.sh` in der Repo-Wurzel hängt Einträge korrekt an (Aufruf aus der Repo-Wurzel):
```
scripts/ailog.sh entry runde-1-diorama <log.md> "<Titel>" "<Agent/Rolle>" "<Modell/Tool>" "<Prompt>" "<Ergebnis>" "<Belege>"
scripts/ailog.sh asset runde-1-diorama <agent> <tool> <model> "<prompt>" "<source>" "<license>" <datei-relativ-zur-runde>
```
`entry` gibt den Verweis `runde-1-diorama/ai-log/<log.md>#NNN` aus. Er kommt in den Commit (`Log: …`).
`asset` berechnet sha256 und Größe selbst.
Roh-Ausgaben langer Läufe (Build, Tests) kommen als Datei nach `_work/<thema>/` (Repo-Wurzel, nicht committet) und werden im Eintrag verlinkt.
Ausführliche Abläufe: `../docs/workflows/03-ki-nachweis.md`.
