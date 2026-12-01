# Changelog

Meilensteine und Releases aller Runden, neueste oben. Jeder Eintrag hat einen Git-Tag.

## Runde 1 – Die Schneekugel

### [unreleased] – 2026-12-01 · Veröffentlicht auf GitHub
- Repo öffentlich unter https://github.com/hydrahive/ShipIt-Advent, Vorlagen nach `.github/`
- Abläufe 02 (Remote/Push-Regeln) und 07 (GitHub Pages als Deploy-Weg) ergänzt

### [r1-m0] – 2026-12-01 · Eingang, Werkzeuge, Repo, Abläufe
- Auftrag und Infografik wörtlich notiert (`runde-1-diorama/docs/AUFTRAG.md`)
- 36 Abnahme-Punkte mit IDs (`runde-1-diorama/docs/ZIEL.md`), Meilensteinplan
- Werkzeug-Bestandsaufnahme mit Belegen (`runde-1-diorama/docs/WERKZEUGE.md`)
- KI-Log-System: Logs pro Rolle, Asset-Register `assets.jsonl`, Helfer `scripts/ailog.sh`
- HydraHive-Testseite (Port 18104) als Vorschau-Kanal
- Monorepo `shipitadvent` eingerichtet. Das Vorgänger-Repo `schneekugel` wurde mit Historie per subtree übernommen.
- Arbeitsabläufe `docs/workflows/01–08`, Entstehungs-Chronik, Gesprächsprotokoll
- Git-Hooks (Commit-Format, Pflicht-Trailer, Größen-, Geheimnis- und Asset-Prüfung), Commit-Vorlage, Issue- und PR-Vorlagen
- Skripte: `credits.py`, `neue-runde.sh`, `setup-repo.sh`
