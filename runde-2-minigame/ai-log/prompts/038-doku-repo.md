# 038 · Doku · Haupt-README, CHANGELOG, ENTSTEHUNG, Repo-Settings – 07.12.2026 17:10 CET
Empfänger: schneekugel-endabnahme · Worktree `_wt/r2-docs-repo`, Branch `r2/docs/repo` (Basis: Lead-Commit mit diesem Briefing) · Log `06-qa.md`
Abnahme: K1, K2 · Anlass: Auftraggeber 17:00 (GESPRAECH N47) „das repo istz noch nicht richtig ausgefüllt die readme und beschreibungen achte bitte darau“

## Ziel
Wer das Repo auf GitHub öffnet, findet Runde 1 und Runde 2 gleichwertig: Überblick, Verzeichnis, Loslegen, Changelog, Entstehungsgeschichte. Dazu ein fertiger Text für GitHub → Settings (Beschreibung, Topics, Social Preview), den der Auftraggeber nur einfügen muss. Alle Zahlen kommen aus Skripten, alle Links funktionieren.

## Aufgaben
1. **`README.md` (Wurzel):**
   - Tabelle „Runden“: Statuszeile Runde 2 aussagekräftig (Link `runde-2-minigame/README.md`, Kurzbeschreibung, Stand „lokal spielbar, Pages vorbereitet, Veröffentlichung nach Freigabe“, Links Status/AI_PROCESS/Trailer).
   - Ein Vorschaubild je Runde (vorhandene Dateien: R1 aus `runde-1-diorama/media/`, R2 `runde-2-minigame/media/02-stube.png`).
   - Verzeichnisbaum „Wo finde ich was?“: `runde-2-minigame/` ergänzen (docs, ai-log, media, src, tests, README) und `scripts/` an den echten Inhalt anpassen (`ls scripts/`: u. a. `r2-zahlen.sh`, `r2-doku.sh`, `links-pruefen.py`, `testseite.sh`). `.github/` hat inzwischen `workflows/pages.yml`, das ist nicht mehr „später“. Der Baum heißt oben `shipitadvent/`, das GitHub-Repo heißt `ShipIt-Advent`, bitte vereinheitlichen.
   - „Loslegen“ für beide Runden (`runde-N` als Variable oder zwei Zeilen). Branch-Schema `rN/<rolle>/<thema>` statt nur `r1/…`. Neue Kurzzeile: Links prüfen mit `python3 scripts/links-pruefen.py`.
2. **`CHANGELOG.md`:** Abschnitt „Runde 2 – Nikolausabend“ oben, mit Einträgen `[r2-m0]`, `[r2-m1]`, `[r2-m2]` und `[Unreleased]` (Polishing, Abgabematerial, laufender Realismus-Block). Datum und Uhrzeit des Tags, Commits je Abschnitt (gesamt, nach Typ feat/fix/test/asset/docs/log, Merges) **per Skript**: neu `scripts/changelog-zahlen.sh <von> <bis> [pfad]` (z. B. `r2-m0..r2-m1 -- runde-2-minigame`). Ausgabe und Befehl in den Log. Inhalt je Meilenstein aus `runde-2-minigame/ai-log/00-lead.md` und `docs/STATUS.md`. Stil wie der R1-Abschnitt.
3. **`docs/ENTSTEHUNG.md`:** Kapitel „Runde 2 – Nikolausabend“ in derselben Erzählform wie R1 (Zeitstempel, wer, was, warum): Ankündigung 06.12. (N43), Konzept 07.12. 11:30 bis 11:35, Autonomie-Vorgabe 11:55, M0/M1/M2, Polishing, Puzzle-Fehler 14:50 mit Ursache, Abgabematerial, Realismus-Block 16:44, Repo-Meldung 17:00. Quellen: `docs/GESPRAECH.md` N43–N47 samt Nachtrag (nur lesen, **nicht ändern**), `runde-2-minigame/ai-log/00-lead.md`. Auch den Abschnitt „Nächster Schritt“ am Ende aktualisieren.
4. **`CONTRIBUTING.md` und `docs/workflows/*.md`:** auf Runde 2 prüfen (Pfade nur `runde-1-diorama`, Branches nur `r1/`, Tags nur `r1-`). Kleinste Korrektur, sodass „Runde N“ gilt. Keine Abläufe neu erfinden.
5. **Neu `docs/REPO-SETTINGS.md`** (nur Vorschlag, **nichts auf GitHub ändern, nichts pushen**, `gh` nicht benutzen): kopierfertig für den Auftraggeber
   - „About“-Beschreibung (≤ 350 Zeichen, Zeichen zählen per `wc -m`), Website-Feld (`https://hydrahive.github.io/ShipIt-Advent/`), Topics (≤ 20, nur Kleinbuchstaben/Ziffern/Bindestrich, z. B. threejs, typescript, vite, webgl, ai-agents, christmas, game-jam …),
   - Social-Preview-Bild: GitHub empfiehlt 1280×640, < 1 MB. Aus einem vorhandenen Screenshot mit lokalem `ffmpeg` oder Python/PIL (falls vorhanden, nichts installieren) `docs/social-preview.png` zuschneiden, Größe und Maße per `ffprobe`/`identify` belegen. Fehlt ein Werkzeug: nur Vorschlag mit Pfad zum Quellbild.
   - Schritt-für-Schritt: wo in GitHub man das einträgt (Settings → General → Social preview; Zahnrad bei „About“).
   - Optional: kurze Release-Texte für die Tags `r1-abgabe` und später `r2-abgabe`.
6. Link-Prüfung über das ganze Repo: `python3 scripts/links-pruefen.py` (Repo-Wurzel) → 0 tot. Ausgabe wörtlich in den Bericht. Zum Zeitpunkt deiner Prüfung existiert `runde-2-minigame/README.md` evtl. noch nicht (entsteht parallel in 037). Ein Link dorthin ist trotzdem richtig. Melde ihn als „erwartet, kommt mit 037“, alle anderen toten Links behebst du.

## Besitz (nur diese Dateien)
`README.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `docs/ENTSTEHUNG.md`, `docs/workflows/*.md`, neu `docs/REPO-SETTINGS.md`, neu `docs/social-preview.png`, neu `scripts/changelog-zahlen.sh`, eigener Log-Eintrag `runde-2-minigame/ai-log/06-qa.md`.
**Nicht anfassen:** `docs/GESPRAECH.md` (nur anhängen darf der Lead), `runde-2-minigame/**` außer dem Log, `runde-1-diorama/**`, `.github/**`, `scripts/links-pruefen.py` (nur Fehler melden).

## Pflicht
- Skill `bereich-schneekugel` laden. Worktree existiert. Im Worktree `git config core.hooksPath .githooks`. Nicht mergen, nicht pushen, keine GitHub-Einstellungen ändern.
- Nichts herunterladen oder installieren.
- Sprache: Deutsch, klar, kurze Sätze, keine Werbesprache. Jede Zahl braucht einen Befehl (R-Doku-Zahlen). Zeiten nur aus Git/`date`/Logs.
- ≤ 20 min. Nach jedem Schritt committen (Hook-Format, Betreff ≤ 72 Zeichen, Trailer `Agent: schneekugel-endabnahme / Doku`, `Modell: <dein exaktes Plattform-Modell>`, Zeile `Abnahme: K1, K2`). Log per `scripts/ailog.sh entry runde-2-minigame 06-qa.md …`.
- Bericht: Branch und Hashes, Dateiliste, Link-Check-Ausgabe wörtlich, Ausgabe von `changelog-zahlen.sh`, Zeichenzahl der Beschreibung, Zeit aus `date`, je Abnahme-ID ✅/❌ mit Beleg, offene Punkte.
