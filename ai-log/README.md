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

## Helfer
`scripts/ailog.sh` hängt Einträge korrekt an:
```
scripts/ailog.sh entry <rolle-datei> "<Titel>" "<Agent/Rolle>" "<Modell/Tool>" "<Prompt>" "<Ergebnis>" "<Belege>"
scripts/ailog.sh asset <agent> <tool> <model> "<prompt>" <source> <license> <datei>   # berechnet sha256 selbst
```
Zusätzlich: Roh-Ausgaben langer Läufe (Build, Tests) als Datei unter `_work/<thema>/` ablegen und im Eintrag verlinken.
