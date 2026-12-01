# 07 · Freeze, Release, Abgabe

## Checkliste Feature-Freeze (Runde 1: Mi 02.12., 20:00)
- [ ] Tag `rN-freeze` auf `main`
- [ ] Jede SHOULD/COULD-ID im Status ✅ oder per Feature-Flag aus. Die Entscheidung steht im Lead-Log.
- [ ] Bugliste priorisiert
- [ ] Media-Auftrag gestartet (Screenshots, Trailer)

## Checkliste Abgabe (Runde 1: Mi 02.12., 23:59)
- [ ] `npm run build` grün, `dist/` < 40 MB, startet relativ aus einem Unterordner
- [ ] Playwright-Durchlauf grün, Protokoll im QA-Log
- [ ] `README.md` der Runde: Steuerung, Build, Start, Credits-Verweis
- [ ] `CREDITS.md` aus `assets.jsonl` erzeugt, jede Zeile mit Lizenz
- [ ] `AI_PROCESS.md` (2–3 Absätze)
- [ ] `media/`: 3 Screenshots 1920×1080, Trailer MP4 1080p 60–90 s, `POST.md` (Text für Discord)
- [ ] `CHANGELOG.md` ergänzt, Tag `rN-abgabe`
- [ ] Zip des Builds unter `_work/release/rN-<datum>.zip` (zum Hochladen, falls öffentlicher Link gewünscht)
- [ ] Auftraggeber informiert: Testseite + Dateien + Post-Text

## Discord-Post (Pflichtteile laut Infografik)
1. **Ergebnis:** Trailer/Screenshots und, falls vorhanden, ein öffentlicher Link
2. **KI-Nachweis:** Screenshot des Chats bzw. der `ai-log/`-Struktur und Verweis auf `AI_PROCESS.md`

Freiwillig: genutzte Tools und 1–2 Sätze zum Vorgehen. Das steht in `POST.md`.

Ohne die Teile 1 und 2 zählt die Abgabe nicht. Der Lead prüft `POST.md` darauf, bevor er sie übergibt.

## Öffentlicher Link: GitHub Pages
- Repo: https://github.com/hydrahive/ShipIt-Advent
- Deploy über einen GitHub-Actions-Workflow (`.github/workflows/pages.yml`, wird in M1 angelegt):
  Build der Runde und Veröffentlichung unter `https://hydrahive.github.io/ShipIt-Advent/runde-N/`.
  Vite baut mit `base: './'`, damit der Build aus dem Unterordner läuft.
- Jeder Meilenstein (M1, M2, Freeze, Abgabe) wird nach dem Push auch auf Pages veröffentlicht.
  Der Lead prüft den Live-Link per Playwright und trägt ihn in `STATUS.md` und `CHANGELOG.md` ein.
- Fallback, falls Pages ausfällt: Zip aus `_work/release/` bei itch.io hochladen (durch den Auftraggeber).
