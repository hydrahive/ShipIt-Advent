# Changelog

Meilensteine und Releases aller Runden, neueste oben. Jeder Eintrag hat einen Git-Tag.

## Runde 1 – Die Schneekugel

### [r1-abgabe] – 2026-12-02 · Abgabe Runde 1 (vom Auftraggeber freigegeben)
Seit r1-m1: 568 Commits (195 feat, 92 fix, 69 test, 13 asset), 82 Merges. Freigabe durch den Auftraggeber am 02.12. um 07:25 („schaut alles sehr gut aus, ich denke wir sind fertig“, N37).
- **M2 (Gameplay):** Häuser mit Aktionen, Karottennase, Zimt, 12 Sterne, Schneebälle, Schlitten mit Landen, Finale mit Feuerwerk und Nordlicht
- **R2-LOOK (N15, „spielbarer Weihnachtsfilm“):**
  - Almhütte mit Kamin und Fensterwelt
  - Linsen-Übergang durchs Glas
  - fotorealistisches Nachtdorf mit Laternen- und Figurenlicht
  - Filmlook mit Kinobalken beim Einflug
- **Kugel lebendig (N26):** Schütteln bis zur Kuppel, Dauerschnee, Mühlrad, Windmühle, Schiffchen
- **Nutzerrunde N27–N34:**
  - Gespann, Arme, Ausweichen
  - Nordlicht-NaN (schwarzes Rechteck)
  - Fensterwelt, ruhigere Maus
  - Touch-Steuerung für Handy und Tablet
  - Rückflug-Musik
- **Extras N33/N35:**
  - Ship-It-Papierschiff auf dem Bach
  - Marshmallows im Kakao
  - Wunschzettel als Schriftrolle mit Gruß „Der goldene Stern“
  - Tropfenflamme mit Docht
- **Fehler N33/N34/079:**
  - Fensterbäume beim Start (Dorfdunst auf gemeinsamen Materialien)
  - Spalten in den Blockwänden (dunkle Fugenhülle; der erste Versuch war schlechter und wurde zurückgenommen)
  - zweiter „Mond“ durch die Scheibenspiegelung
- **Medien:**
  - Trailer 25 s 1080p30 mit Musik, drei Standbilder 1920×1080 auf GPU
  - Build + Medien 23,45 MB
  - Abweichung von ZIEL L3 (60–90 s): Die Wettbewerbsinfografik nennt keine Länge, die kompakte Fassung wurde bevorzugt.
- **Qualität:**
  - alle Suiten grün (cabin, e2e, npc, gameplay-m2, sleigh, fx, audio-ingame, touch, start-texturen auf GPU)
  - Bildbelege auf echter GPU (Vulkan)
  - Diagnose: Kontextverlust beim Headless-Vulkan-Kaltstart ist eine Umgebungsursache
- **Bekannt offen:** Dorf-Figuren wirken teils bronzen; Papierboot im Dorf etwas groß; Kerze stilisiert.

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
