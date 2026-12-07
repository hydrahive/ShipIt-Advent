# Tests für Nikolausabend

Der Serienlauf umfasst 16 Suiten direkt in `tests/` und zwei weitere aus `tests/tools/`. Der Build ist ein eigener Schritt, keine Browsersuite. SwiftShader prüft Logik; Bilder und Leistung werden nur auf Hardware-GPU (Chromium mit ANGLE/Vulkan) gewertet. Die IDs verweisen auf die [Abnahmepunkte](../docs/ZIEL.md); eine Suite prüft jeweils die genannten Teilaspekte, nicht den gesamten Punkt.

## Suiten

| Suite | Was wird geprüft? | Abnahme-IDs | Browserbetrieb |
|---|---|---|---|
| [`audio.mjs`](audio.mjs) | Audio erst nach Interaktion, SFX und Kamin, Tiefpass im Panel, persistentes Stumm | A1–A3 | SwiftShader / GPU optional |
| [`baum-leben.mjs`](baum-leben.mjs) | Kugeln und Kerzen, Rauch, Simon-Licht, Touch-Hinweis und Päckchenvorrang | L1, L2, L4, L5, G3, T5, T7 | SwiftShader / GPU optional |
| [`e2e.mjs`](e2e.mjs) | Kalt laden, echtes Puzzle-Päckchen antippen, per Debug-Hilfe lösen und schließen, Sternstatus, keine Konsolenfehler | T3, T7, T9, G6 | SwiftShader |
| [`fangen.mjs`](fangen.mjs) | Sack per Maus und Touch, Treffer und Kohle, Ergebnis, Bestwert und Stern | T7, G4, G6, G8 | SwiftShader / GPU optional |
| [`finale.mjs`](finale.mjs) | Reaktion auf das Finale-Signal: Baum, Goldschnee und Render-Budget | G7, T5 | SwiftShader / GPU optional |
| [`hauch.mjs`](hauch.mjs) | Zeichnen und Verblassen auf dem Fenster, Maus und Touch | L1, L4, L5, T7 | SwiftShader / GPU optional |
| [`katze.mjs`](katze.mjs) | Katze wecken, Reaktion, Blick zum Fenster, Rückkehr zur Ruhe und Vorrang für Päckchen | L1, L2, L4, L5, T7 | SwiftShader / GPU via `KATZE_GPU_DIR` |
| [`memory.mjs`](memory.mjs) | Kartenpaare, Züge, Sieg, Bestwert und Layout ohne Scrollen | G2, G6, G8, P4, T7 | SwiftShader / GPU optional |
| [`pages-base.mjs`](pages-base.mjs) | Lokaler Pages-Unterpfad: Start, Assets und dekodierbares Puzzlebild, keine Browser- oder HTTP-Fehler | T2, G1 | SwiftShader / GPU optional |
| [`puzzle.mjs`](puzzle.mjs) | Lösbare Mischung, Touch-Züge/Wischen, Motive, Lösungsanimation; echtes Päckchen und sichtbarer Stern nach Neuladen | G1, G6, G8, T7, P4 | SwiftShader / GPU optional |
| [`quality.mjs`](quality.mjs) | Titel-/Schlusskarte, Qualitätsautomatik und Wechsel, Schatten/Post-FX, Teil des Finale-Ablaufs | T4, N4, G7 | GPU |
| [`raum-leben.mjs`](raum-leben.mjs) | Kamin und Fensterstiefel, echte Taps und Päckchenvorrang; Audio zusätzlich mit `--audio` | L1, L5, T7, A2 | SwiftShader / GPU optional |
| [`raum-leben2.mjs`](raum-leben2.mjs) | Spieluhr und Lichterkette, Hinweis-Puls und Päckchenvorrang | L1, L2, L4, L5, T7 | SwiftShader / GPU optional |
| [`simon.mjs`](simon.mjs) | Wachsende Folgen, Eingabesicherung beim Vorspielen, Baumkerzen, Ergebnis und Bestwert | G3, G6, G8, T7, P4 | SwiftShader / GPU optional |
| [`stiefel.mjs`](stiefel.mjs) | Pendeln, Treffer per Touch/Maus, Ergebnis, Bestwert und Stern | G5, G6, G8, T7 | SwiftShader / GPU optional |
| [`t6-matrix.mjs`](t6-matrix.mjs) | Chromium-Geräteformate, Titel/HUD, Öffnen und Schließen, Panelgröße, Kachelvergleich, FPS und Draw Calls | T5–T8, P4 | GPU |
| [`tools/ausschnitt.mjs`](tools/ausschnitt.mjs) | Projektion von Päckchen, Baum und Fenster im Startausschnitt | S3–S5, T6 | SwiftShader (reine Geometrieprüfung) |
| [`tools/kaltstart.mjs`](tools/kaltstart.mjs) | GPU-Kaltstart in Desktop- und Handy-Format, offene Päckchen, Kachelvergleich bei Rückkehr | T5, T6, T8, S5, P2 | GPU |

## Aufruf und Logs

Voraussetzungen: vorhandene Projektabhängigkeiten und installiertes Chromium; für den vollständigen Lauf eine Hardware-GPU mit Vulkan. Aus `runde-2-minigame/` starten. Für `pages-base.mjs` zusätzlich vorab im Verzeichnis `runde-1-diorama/` den vorhandenen Projektstand mit `npm run build` bauen: Der Test stellt die Seite aus **beiden** `dist/`-Verzeichnissen zusammen.

```sh
S=/absoluter/Workspace-Pfad/shipitgithub/runde-2-minigame/tests/tools/mit-sperre.sh
# Einzeltest: erst bauen, dann exklusiv unter der gemeinsamen Sperre ausführen.
npm run build
SHIPIT_PORT=18285 bash "$S" npm run test:e2e
# Serienlauf: baut Runde 2 selbst und führt die Suiten nacheinander aus.
SHIPIT_PORT=18285 bash "$S" bash tests/alle.sh ../_work/qa/r2-tests
```

`SHIPIT_PORT` muss ein freier eigener Port sein; `18285` ist ein Beispiel. Die Suiten starten und stoppen ihre lokalen Server selbst. Den Port der Auftraggeber-Testseite (`18104`) nicht verwenden und Browserläufe nicht an der Sperre vorbei starten. Bei Bedarf außen `timeout` vor `bash "$S"` setzen. Einzelne GPU-Suiten benötigen einen Bildordner; Beispiel: `SHIPIT_PORT=18285 bash "$S" node tests/quality.mjs ../_work/qa/r2-quality`.

Im Ausgabeordner des Serienlaufs stehen `build.log`, je Suite `<name>.log` und `summary.txt` mit Namen und Exit-Code. `quality`, `t6-matrix` und `kaltstart` schreiben dort auch eigene Bildordner. Der Serienlauf meldet Fehler über seinen Exit-Code; bei einem Buildfehler startet er keine Browser-Suite. `pages-base.mjs` legt die lokale Pages-Struktur gesondert unter `_work/pages-site/` im Repo ab.

Inventar aus den Quellen (im Rundenordner):

```sh
find tests -maxdepth 1 -type f -name '*.mjs' | sort
find tests -maxdepth 1 -type f -name '*.mjs' | wc -l
grep -E '^run .*tests/tools/.*\.mjs' tests/alle.sh
```
