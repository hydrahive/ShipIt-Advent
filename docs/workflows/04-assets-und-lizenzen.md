# 04 · Assets erzeugen, prüfen, registrieren

## Erlaubte Quellen (Reihenfolge der Bevorzugung)
| Quelle | `source` im Register | Lizenz-Eintrag |
|---|---|---|
| Im Code erzeugt (Geometrie, Shader, Web-Audio-Synthese) | `prozedural (Code)` | `eigene Erzeugung` |
| HydraHive-Generatoren (`generate_image`, `image_to_3d`, `generate_music`, `generate_speech`, `generate_video`) | `KI-generiert` | `eigene Erzeugung (KI, <Modell>)` |
| CC0-Bibliotheken (Kenney, Quaternius, Poly Pizza, **Grab3D**) | `CC0 (<Quelle> <URL>)` | `CC0 1.0` |
| Gemeinfreie Kompositionen (nur Noten/Melodie, **keine Aufnahmen**) | `gemeinfrei (<Werk>, <Komponist>, <Jahr>)` | `Public Domain` |

**Verboten:** fremde Aufnahmen, moderne Lieder, Marken, geschützte Figuren, Assets ohne klare Lizenz, Assets, deren
Herkunft wir nicht belegen können.

## Ablauf für ein generiertes Asset
1. Prompt formulieren (Englisch für Generatoren) und einen Stil-Anker der Runde verwenden. Er steht in `runde-N/docs/STIL.md`, sobald angelegt.
2. Generieren. Die Rohdatei kommt nach `_work/assets/` (nicht committet).
3. Mit `analyze_image` sichtprüfen (bei Bildern): Thema, Stil, keine Schrift- und Marken-Artefakte.
4. Nachbearbeiten (Größe, Format: WebP/KTX2 für Texturen, OGG/MP3 für Audio, GLB mit Meshopt). Die Nachbearbeitung wird geloggt.
5. Ins Projekt kopieren (`runde-N/public/…`) und registrieren:
   ```bash
   scripts/ailog.sh asset <agent> <tool> <modell> "<prompt wörtlich>" "KI-generiert" "eigene Erzeugung (KI, <modell>)" public/textures/holz.webp
   ```
6. Log-Eintrag im Rollen-Log (Prompt, Parameter, Ergebnis, Pfad).
7. Commit `asset(rN): …` mit Trailern. Der pre-commit-Hook prüft, ob die Datei registriert ist.

## Musik (Sonderregel)
- Melodien nur aus gemeinfreien Werken, zum Beispiel:
  - Jingle Bells (Pierpont, 1857)
  - O Tannenbaum (Volksweise, Satz Anschütz, 1824)
  - Stille Nacht (Gruber, 1818)
  - Kling Glöckchen (Volksweise, 19. Jh.)
  Werk, Komponist und Jahr stehen im Register.
- Bevorzugt: Noten selbst im Code setzen und per Web Audio synthetisieren. Das ist zu 100 % nachweisbar.
- KI-Musik (Lyria) nur mit Prompt, der ausdrücklich die gemeinfreie Melodie nennt. Ergebnis anhören und nach Plausibilität prüfen.

## Budgets
- Ganzer Build unter 40 MB, einzelne Datei unter 15 MB (Hook).
- Texturen höchstens 1024² (Hero 2048²), WebP oder KTX2.
- Audio: Loops ≤ 90 s, 128 kbps.

## Fertige Modelle zuerst prüfen (seit Rückblick R1)
Vor jedem Eigenbau einer Figur, eines Tiers oder Requisits prüft die zuständige Rolle zuerst CC0-Bibliotheken. In R1 wurden Nikolaus und Figuren selbst per Bild→3D gebaut und blieben eine Schwachstelle (Rückseiten, Bronze-Look); ein fertiges, geriggtes CC0-Modell wäre besser gewesen.

| Quelle | Stärke | Hinweis |
|---|---|---|
| **Grab3D** (https://grab3d.com/models/) | realistische, **geriggte** Figuren mit Lauf- und Rennanimation (z. B. Santa Claus, 1,80 m); GLB, FBX, BLEND, USDZ, OBJ; „light“-Varianten | CC0 1.0 laut https://grab3d.com/license/ (geprüft 02.12.2026); keine Marken. Name Grab3D nicht als Empfehlung verwenden. Viele Modelle sind KI-Entwürfe, in Blender korrigiert. |
| Kenney, Quaternius, Poly Pizza | Low-Poly, Kits, Tiere | CC0; Stil passt zu Bastel-Optik |

**Budget beachten:** Grab3D-Figuren sind groß (Santa: GLB 25 MB, light 12 MB, rigged 13 MB, 300k–800k Dreiecke). Vor dem Einbau:
- auf das Draw-Call- und Dreiecksbudget der Runde reduzieren (Blender Decimate oder `gltf-transform simplify`)
- Texturen auf höchstens 1024² bzw. 2048²
- `gltf-transform` mit Meshopt
- einzelne Datei unter 15 MB (Hook)

Download-URL, Lizenzseite und Bearbeitungsschritte kommen ins Register (`source: "CC0 (Grab3D https://grab3d.com/models/…)"`).

**Assets nur über `scripts/ailog.sh asset` registrieren** (Prüfsumme Pflicht, `credits.py` braucht `sha256`). Kein Eintrag von Hand.
