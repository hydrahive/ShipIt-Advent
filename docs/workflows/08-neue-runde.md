# 08 · Neue Runde anlegen (Runde 2–4)

Neue Aufgaben erscheinen sonntags um 18:00 (06.12., 13.12., 20.12.).

```bash
scripts/neue-runde.sh 2 <kurzname>      # legt runde-2-<kurzname>/ mit docs/, ai-log/, media/ an
```
Das Skript kopiert die Vorlagen:
- `ai-log/README.md`
- die leeren Rollen-Logs
- `docs/STATUS.md`
- ein `ZIEL.md`-Gerüst

Danach geht es weiter mit Phase M0 aus [01](01-gesamtablauf.md):
1. Aufgabe und Infografik wörtlich nach `runde-2-*/docs/AUFTRAG.md`
2. Nachricht nach `docs/GESPRAECH.md`
3. Werkzeuge prüfen
4. `ZIEL.md` schreiben
5. Plan vorlegen
6. Tag `r2-m0`

Wiederverwendbare Teile aus früheren Runden (Audio-Engine, Playwright-Skripte, Shader) werden **kopiert**
und nicht verlinkt, damit jede Runde für sich baubar bleibt. Die Kopie wird im Lead-Log mit Quell-Commit vermerkt.

Die Abgabe-Termine sind in jeder Runde gleich (Mittwoch 23:59). Ausnahme ist **Runde 4: Dienstag 22.12., 23:59**.

## Checkliste aus dem Rückblick R1
Beim Anlegen der Runde übernimmt der Lead:
1. `tests/tools/gpu-page.mjs`, `mit-sperre.sh`, Kaltstart-Rundgang und Kachelvergleich aus R1 (kopieren, Quell-Commit ins Lead-Log)
2. Gerätematrix und Touch als Pflicht in `ZIEL.md`
3. CC0-Recherche (Grab3D, Kenney, Quaternius, Poly Pizza) für Figuren und Requisiten **vor** dem Eigenbau
4. Regeln R-GPU, R-Kachel, R-Kaltstart, R-Zuschnitt, R-Besitz, R-Regel-vorab, R-Kein-Teilen, R-Lead-Git, R-Zeit, R-Doku-Zahlen (Übersicht in `docs/RETRO-R1.md`)
