# 07 · Freeze, Release, Abgabe

> **Maßstab ist der öffentliche GitHub-Stand**, nicht der lokale Checkout und nicht die Testseite (Lehre aus N53–N55, 07.12.2026).
> Vor jeder Abnahme werden README, Status, Demo-Link, Changelog, Release und Tag **am öffentlichen Repo** gegen die zuletzt abgegebene Runde geprüft.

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

## Checkliste Repo-Außendarstellung (vor jeder Abnahme, am öffentlichen Stand)
Geprüft wird **nach dem Push** gegen `https://github.com/hydrahive/ShipIt-Advent` und `raw.githubusercontent.com/hydrahive/ShipIt-Advent/main/…`, Vorbild ist die zuletzt abgegebene Runde.
- [ ] **Haupt-README:** Abschnitt „Jetzt spielen“ mit Live-Link je Runde; Rundentabelle mit 🟢 *spielbar*-Link, Abgabetermin, Status-Link und Tag; Kurzbeschreibung je Runde; Screenshot je Runde; Verzeichnisbaum und „Wo finde ich was“ für alle Runden; Runden ohne Aufgabe „kommt So …, 18:00“.
- [ ] Keine Wörter wie „lokal“, „bereit zur Freigabe“, „wird veröffentlicht“, „Entwurf“ in README, Runden-README, STATUS, POST, sobald die Runde live ist.
- [ ] **Runden-README:** Demo-Link ganz oben, Badge/Status, Trailer, Screenshots, Bedienung, Hinweis „Musik startet nach dem ersten Klick“, KI-Nachweis-Link.
- [ ] **STATUS.md der Runde:** „veröffentlicht am <Datum, Uhrzeit aus `date`/Actions-Lauf>, live“, Abgabetermin, offene Punkte nur noch echte.
- [ ] **CHANGELOG.md:** Abschnitt mit Tag (`rN-live` bzw. `rN-abgabe`), Zahlen per `scripts/changelog-zahlen.sh`.
- [ ] **Tag** gepusht (`git ls-remote --tags origin`), **GitHub-Release** mit Spiel-Link, Features, Credits, Trailer als Asset, KI-Nachweis-Link (`gh release view`).
- [ ] **Repo-Einstellungen:** About, Website, Topics (`gh repo view --json description,homepageUrl,repositoryTopics`); Social Preview nur manuell (keine API).
- [ ] **Links:** `python3 scripts/links-pruefen.py` lokal und `python3 scripts/links-oeffentlich.py` gegen den öffentlichen Stand (alle relativen README-Links → HTTP 200 auf raw), Live-Link HTTP 200.
- [ ] **Pages-Lauf** nach dem Push erfolgreich (`gh run list --limit 1`).
- [ ] `scripts/protokoll-check.sh` Exit 0; Ergebnis ins Lead-Log.
