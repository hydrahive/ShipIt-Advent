# Changelog

Meilensteine und Releases aller Runden, neueste oben. Jeder Eintrag hat einen Git-Tag.

## Runde 1 – Die Schneekugel

### [r1-m1] – 2026-12-01 · Durchspielbarer Durchstich
- Architektur: ein Koordinatensystem, der Schreibtisch ist ein 400-facher Riese um die Kugel. Echter Einflug ohne Szenenwechsel.
- Engine (schneekugel-engine):
  - Startscreen, Einflug mit Glasblitz, Nikolaus in Third- und Ego-Perspektive
  - zwei begehbare Häuser, Schlittenflug mit Kuppelumlenkung
  - Geschenk-Quest 5/5, drei NPC-Dialoge, HUD, Pause
- Welt (schneekugel-world): Schreibtisch mit Kerze, Lampe, Plätzchen, Wunschzettel und Kakao, Glaskugel mit Sockel, Bastel-Dorf mit 6 Häusern, Nikolaus aus Filz
- Audio (schneekugel-audio): 9 Tracks aus gemeinfreien Melodien (Gruber 1818, Anschütz 1824, Pierpont 1857, Volksweise), 18 synthetische Effekte, Lowpass-Übergang
- Tests: `tests/e2e.mjs` (kompletter Durchlauf), `tests/audio-ingame.mjs` (Pegel im Spiel)
- GitHub Pages live: https://hydrahive.github.io/ShipIt-Advent/runde-1/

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
