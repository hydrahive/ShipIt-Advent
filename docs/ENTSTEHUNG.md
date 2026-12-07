# Wie dieses Projekt entstanden ist

Diese Datei erzählt die Entstehung chronologisch: wer was wann mit welchem Werkzeug entschieden oder gebaut hat und warum.
Sie wird nach jedem Meilenstein fortgeschrieben. Die Details mit allen Belegen stehen in den KI-Logs der jeweiligen Runde.
Die wörtlichen Nachrichten des Auftraggebers stehen in [`GESPRAECH.md`](GESPRAECH.md).

## Beteiligte
| Wer | Art | Rolle |
|---|---|---|
| Auftraggeber | Mensch | Idee, Auftrag, Freigaben, Discord-Abgabe, Test auf echter Hardware |
| SHIP-IT Projekt-Agent | KI-Agent in HydraHive2 (Modell: Claude von Anthropic) | Lead/Architekt: Planung, Gerüst, Aufträge, Prüfung, Merges, Doku |
| Spezialisten (werden angelegt) | KI-Agenten in HydraHive2 | World, Gameplay, NPC, Audio, UI/FX, QA, Media, siehe [Abläufe 05](workflows/05-agenten-auftraege.md) |
| HydraHive-Generatoren | KI-Modelle über HydraHive | Bilder, 3D-Modelle, Musik, Sprache, Video, Bildprüfung, siehe `runde-*/docs/WERKZEUGE.md` |

## Arbeitsumgebung
- **Plattform:** HydraHive2, Projekt „SHIP-IT-Projekt“, Workspace auf einem Linux-Server (24 Kerne, 60 GB RAM, RTX 5060 Ti)
- **Programme:** Node 22, npm 10, three.js 0.187, Vite 8.4, TypeScript, Playwright mit Chromium 156 (headless), ffmpeg 8, git 2.53
- **Einschränkungen (Sicherheitsregeln der Plattform):**
  - keine globalen Installationen
  - kein direkter Browser-Start, nur über Playwright
  - keine Downloads per `curl -o`
  - kein Zugriff auf Geheimnis-Dateien

  Jede Einschränkung, auf die wir gestoßen sind, steht mit Workaround im Lead-Log.

---

## Runde 1 · „Die Schneekugel“ (Diorama, Thema Weihnachten)

### Di 01.12.2026, 00:49 – Eingang
Der Auftraggeber schickt die Wettbewerbs-Infografik und einen ausführlichen Auftrag:
- ein begehbares 3D-Diorama im Browser
- ein Schreibtisch mit Schneekugel, durch deren Glas man in ein Dorf fliegt und dort als Nikolaus spielt
- harte Deadline Mi 02.12., 23:59

Ausdrücklicher Wunsch: **„erst notieren“** und **„genaue logfiles für alles“**.

**Entscheidung:** Bevor eine Zeile Code entsteht, wird der Auftrag wörtlich festgehalten und ein Log-System aufgebaut.
Begründung: Der Wettbewerb wertet nur Abgaben mit KI-Nachweis, und eine Spur, die von Anfang an mitläuft, ist
glaubwürdiger als eine nachträglich rekonstruierte.

### 00:50 – Werkzeuge prüfen
Der Lead-Agent prüft, was die Umgebung kann. Alles mit echten Befehlen und Ausgaben, siehe `runde-1-diorama/ai-log/00-lead.md#002`.

Unterwegs stößt er auf drei Hürden:
- **npm schreibt nicht ins Home** (read-only): Workaround `npm_config_cache=/tmp/npmcache-shipit`
- **Chromium darf nicht direkt gestartet werden:** Workaround über `playwright-core`. Probe: WebGL2 funktioniert.
- **Kein GitHub-Token:** als Blocker gemeldet

### 00:52 – Erstes Repo `schneekugel/`
Angelegt wurden:
- `AUFTRAG.md` (wörtlich)
- `ZIEL.md`: Der Auftrag wird zu 36 prüfbaren Abnahme-Punkten mit IDs, damit jeder spätere Arbeitsauftrag sagen kann, welche Punkte er erfüllen muss.
- `WERKZEUGE.md`, `STATUS.md`
- `ai-log/` mit Eintragsformat, Asset-Register (`assets.jsonl` mit sha256 je Datei) und Helfer-Skript

**Entscheidungen zum Inhalt (Vorschlag, wartet auf Freigabe):**
- **Musik:** Gemeinfreie Melodien als Noten selbst im Code setzen und im Browser synthetisieren. So ist die Herkunft lückenlos belegbar.
- **3D:** Größtenteils prozedural im Code, passend zum geforderten „Bastel-Look“.

### ~00:57 – Testseite statt GitHub Pages
Der Auftraggeber weist auf die Testseiten-Funktion von HydraHive hin. Der Vorschau-Kanal ist jetzt Port 18104.
Damit ist das Token für die Meilenstein-Vorschauen nicht mehr nötig. Ob die Discord-Abgabe einen öffentlichen Link braucht,
wird später geklärt.

### ~01:04 – Das Repo „maximal gut“ machen
Der Auftraggeber legt ein leeres Repo `shipitadvent/` an und wünscht „maximale Infos, wie das Ganze entstanden ist, und auch
Arbeitsabläufe“.

**Entscheidung: ein Monorepo für alle vier Runden.**
- *Warum:* gemeinsame Abläufe, Hooks und Skripte gelten für jede Runde. Wiederverwendung (Audio-Engine, Testskripte)
  ist leicht, und die Gesamtgeschichte des Wettbewerbs liegt an einem Ort.
- *Verworfen:* ein Repo pro Runde. Das hätte doppelte Pflege bedeutet und die Gesamtgeschichte zerstreut.

**Entscheidung: `schneekugel/` per `git subtree add` übernehmen statt kopieren.**
So bleiben die ersten Commits (7a4df80, 07f3115) mit Originalzeitpunkten in der Historie.
Vorher wurde ein Sicherungs-Bundle gezogen, und der Inhalt wurde per `diff -r` als identisch geprüft.

**Neu ins Repo kamen:**
- **Arbeitsabläufe** `docs/workflows/01–08`:
  - Gesamtablauf, Git, KI-Nachweis, Assets/Lizenzen
  - Aufträge an Spezialisten, QA/Testseite
  - Release/Abgabe, neue Runde
- **Automatische Regeln:**
  - Hook `commit-msg`: Format und Pflicht-Trailer `Agent:`/`Modell:` in jedem Commit
  - Hook `pre-commit`: blockiert große Dateien, Build-Ordner, Geheimnisse und Medien ohne Eintrag im Asset-Register
- **Skripte:** `ailog.sh` (Log-Einträge), `credits.py` (CREDITS.md aus dem Register), `neue-runde.sh`, `setup-repo.sh`
- **Vorlagen:** `.gitmessage` (Commit-Vorlage), Issue- und PR-Vorlagen für ein späteres Remote

**Panne, ebenfalls geloggt:** Beim Neustart der Testseite beendete `pkill -f "http.server 18104"` die eigene Shell, weil
der Befehlstext das Muster selbst enthielt. Der Zustand wurde danach geprüft: Bundle und Kopie waren vollständig.
Die Regel „Server per PID beenden“ steht jetzt in [Ablauf 06](workflows/06-qa-und-testseite.md).

### ~01:17 – GitHub-Repo
Der Auftraggeber legt das öffentliche GitHub-Repo `hydrahive/ShipIt-Advent` an und bindet es im Workspace als
`shipitgithub/` ein, jetzt mit Token. Damit ist der letzte Blocker weg: Der öffentliche Deploy-Link kommt über GitHub Pages.

Der komplette lokale Stand wurde per `git pull` übernommen (identische Commit-Hashes, Historie unverändert) und nach
GitHub gepusht. Vorher wurde die Historie nach Interna durchsucht (interne Adressen, Pfade, Tokens), denn sie ist
ab jetzt öffentlich. Gefunden wurden nur unkritische Angaben (Hardware-Typ, lokaler Gitea-Hinweis ohne Zugangsdaten).
Sie bleiben stehen, weil Umschreiben der Historie dem Grundsatz „nur anhängen“ widerspräche.

Um ~01:23 gibt der Auftraggeber das Löschen der alten Kopie `shipitadvent/` frei. Nach der Prüfung (siehe Lead-Log 011) wird sie
entfernt. Seitdem gibt es nur noch eine Arbeitskopie: `shipitgithub/` → GitHub.

### ~01:27 – „ja legen wir mal los“: M1
**Kernentscheidung der Architektur:** Es gibt **ein** Koordinatensystem. Das Dorf ist 1:1 gebaut, der Schreibtisch ist 400-fach
vergrößert um die Kugel herum. Der Einflug ist dadurch eine echte Kamerafahrt über drei Größenordnungen
(logarithmischer Abstand, mitgeführte Clipping-Ebenen). Es gibt keinen Szenenwechsel und keinen Ladebildschirm. Der Blick aus dem Dorf
nach oben zeigt wirklich den Riesen-Schreibtisch.

*Verworfen:*
- zwei Szenen mit einer Miniatur als Render-Textur: sichtbarer Bruch beim Übergang, doppelte Draw Calls
- ein winzig skaliertes Dorf: Physik und Schatten werden in Millimeter-Maßstäben instabil

Der Lead schrieb zuerst die **Verträge**: Layout, Zustände, Events, Schnittstellen für Kollision, Interaktion, Audio und HUD.
Dazu kamen **Platzhalter** für Welt und Audio. Erst dann wurden drei Spezialisten angelegt und **parallel** beauftragt, jeder
auf eigenem Branch, eigenem Worktree und mit eigenem Ordner:
- `schneekugel-engine`: Kern, Steuerung, Einflug, Schlitten, Quest, Test
- `schneekugel-world`: Schreibtisch, Kugel, Dorf, Nikolaus
- `schneekugel-audio`: Musik und Effekte

Die Briefings stehen wörtlich in `runde-1-diorama/ai-log/prompts/`.
Gleichzeitig ging GitHub Pages live.

Innerhalb von etwa 30 Minuten waren alle drei zurück. Jeder meldete „unvollständig“, aber aus einem guten Grund: Jeder konnte nur
seinen Teil beweisen, die Abnahme *im Spiel* brauchte die anderen. Der Lead prüfte jede Lieferung an den Belegen, sah sich die
Screenshots mit einem Bildmodell an (Schreibtisch 8,5/10, Dorf 9/10) und führte die drei Teile zusammen.

Bei der **Integration** fand der Lead einen echten Fehler: Das Gelände des World-Builders (Rodelhügel, Schneewehen) war nicht an
die Kollision angebunden, der Boden war überall flach. Nach der Korrektur schlug der automatische Test fehl, weil er
eine Landung auf exakt y = 0 erwartete. Auch das war korrigiert und geloggt (der rote Lauf ist als Beleg aufbewahrt).

Ein zusätzlicher Test misst seitdem den **echten Ton im Spiel**: Vor dem ersten Klick gibt es keinen AudioContext. Nach dem Klick
spielt Musik, Musik-Button und Taste M schalten stumm.

Ergebnis um 01:55 (Commit `41fb0e3`): **Der komplette Ablauf ist durchspielbar** (Tag `r1-m1`), deutlich vor dem geplanten Termin „Dienstagabend“.

### Wie Runde 1 weiterging
Dieses Kapitel endet bei M1. Der Rest von Runde 1 (M2, Look, Nutzerrunde, Abgabe am 02.12.) steht im
[CHANGELOG](../CHANGELOG.md) unter `r1-abgabe` und im Rückblick [RETRO-R1](RETRO-R1.md).

## Runde 2 · „Nikolausabend“ (Minigame, Thema Nikolaus)

### So 06.12.2026, 18:23 – Ankündigung
Der Auftraggeber schickt den Fahrplan für Runde 2 („nachste aufgabe, schon mal zur info“, N43): Minigame, Thema Nikolaus,
Abgabe Mi 09.12., 23:59. Der Lead legt den Ordner `runde-2-minigame/` mit `scripts/neue-runde.sh` an und legt den Auftrag
wörtlich samt Bild und Prüfsumme in `docs/AUFTRAG.md` ab. Gebaut wird noch nichts.

### Mo 07.12., 11:30 bis 11:35 – Das Konzept
Der Auftraggeber beschreibt, was er sich vorstellt (N44): „etwas ruhiges, eine szene an heiligabend, der weihnachtsbaum
kerzen brennen und im fenster eine winterlandschaft“. Unter dem Baum liegen Päckchen, jedes ist ein kleines Spiel, das sich
öffnet, „als würde ich es auspacken“. Auf Rückfragen kommen vier Ergänzungen: wechselnde Puzzlebilder mit einer kleinen
Animation beim Lösen, 3D und realitätsnah, den Nikolaus deutlich herausheben, viel Interaktion und Leben im Hauptbild.

Der Lead schreibt daraus `ZIEL.md` mit prüfbaren Abnahme-Punkten und `PLAN.md` mit Rollen und der Liste „Leben im Raum“.

### 11:47 – M0
Tag `r2-m0` (`eb88e12`): Ziel, Plan, Gerüst. Die Werkzeuge aus Runde 1 werden kopiert, nicht neu gebaut.
Um 11:49 starten vier Aufträge parallel für M1. Um 11:51 sind vier Puzzlebilder erzeugt und registriert.

### 11:55 – „ich greife nicht ein“
Der Auftraggeber trägt eine Vorgabe direkt ins Zieldokument ein (N45): „ich greife nicht ein, wenn das nicht geht projekt
gescheitert“. Folge: Es gibt keine eingeplanten Downloads mehr. Nikolaus, Schlitten, Rentiere, Katze, Kamin, Stiefel und
Klänge werden selbst erzeugt. CC0-Dateien sind nur noch ein möglicher Bonus.

### 12:02 bis 12:40 – M1, der Durchstich
Der Lead merged nacheinander den Päckchen-Übergang, den Baum, das Schiebepuzzle und die Stube. Zwei Dinge werden nach
vorher festgelegter Regel **nicht** übernommen: der zweite Baum-Versuch (Median 6, verlangt war 7) und das Puzzlebild mit
dem Schlitten (Anatomie). Der Branch des Baum-Versuchs bleibt als Nachweis erhalten.
Um 12:18 wird die Kamera für Hochkant-Bildschirme angepasst. Um 12:40 ist die QA ausgewertet, die Fehler der Stufen
hoch und mittel sind behoben: Tag `r2-m1` (`99edbe2`), Testseite auf Port 18104. Geplant war Montagabend.

### 12:53 bis 14:01 – M2, alle Spiele
Zwei Wellen von Aufträgen bringen Memory, Lichter-Simon, Geschenke fangen, das Leben im Raum und den Ton.
Weil Zeit übrig ist, wird auch „Stiefel füllen“ gebaut, das als erstes hätte gestrichen werden dürfen. Dazu kommt das
Finale nach dem letzten Stern. Um 14:01 steht Tag `r2-m2` (`ab5a7e7`). Geplant war Dienstagabend.

### 14:15 bis 15:17 – Polishing und ein Fehler, den der Auftraggeber fand
Ab 14:15 läuft die Polishing-Runde (Handy-Look, Titelkarte, Spieluhr, Lichterkette, Fensterhauch).
Um 14:50 meldet der Auftraggeber zwei Dinge (N46, Wortlaut im Nachtrag von `GESPRAECH.md`). Er fragt, ob das Kerzenspiel
zufällig läuft. Antwort um 14:51: ja, jede Runde kommt eine zufällige Kerze dazu. Und: „auf dem minipuzzle fehlen noch die
bilder und die animationen“.

Die Ursache war eine relative Bildadresse in einer CSS-Variable. Der Browser löste sie gegen die gebaute CSS-Datei auf,
nicht gegen die Seite. Unter dieser Adresse lieferte der Server HTML statt eines Bildes, die Puzzleteile blieben einfarbig.
Gemeldet hat das der Auftraggeber auf der Testseite. Fix `631b9bb` (Merge `b9c020f`): absolute Adresse, dazu ein leichteres
erstes Puzzle (6 Mischzüge). Um 15:17 ist das Polishing gemergt. Der erste Handy-Look-Versuch wurde nach Regel nicht
übernommen (Median 7), der zweite brachte 7 → 8.

### 16:30 – Stabilisieren und Abgabematerial
Die Tests prüfen jetzt Zustände statt Wartezeiten, `tests/alle.sh` startet alle Suiten. Das Abgabematerial liegt vor:
16 GPU-Screenshots, ein Trailer von 40 Sekunden, der Post-Text, `AI_PROCESS.md` und `CREDITS.md`.
GitHub Pages ist vorbereitet, aber **nicht veröffentlicht**. Das entscheidet der Auftraggeber.

### 16:44 – Realismus-Block
Der HydraHive-Hauptagent, der für den Auftraggeber die Arbeit des Lead prüft, bewertet `media/02-stube.png` selbst
neutral (gpt-5 ohne Kontext, Skala 1–10): Realismus 3, Stimmung 7. Er beauftragt deshalb einen Realismus-Block für die
Hauptszene, denn der Auftraggeber hatte „3d realitätsnah“ verlangt. Die eigene Ausgangsmessung des Lead ergibt
Realismus 6 und Stimmung 9 (Median aus 3 Läufen). Um 16:50 startet der Lead vier Aufträge A bis D mit getrenntem
Dateibesitz. Der Block läuft bei Redaktionsschluss dieses Kapitels noch.

### 17:00 – „das repo ist noch nicht richtig ausgefüllt“
Der Auftraggeber meldet (N47): „das repo istz noch nicht richtig ausgefüllt die readme und beschreibungen achte bitte
darau“. Befund des Lead: Das README von Runde 2 fehlte. Haupt-README, Changelog und dieses Dokument kannten Runde 2 kaum.
Im Gesprächsprotokoll fehlten Nachrichten, sie sind als Nachtrag ergänzt. Ein Doku-Block läuft parallel zum Realismus-Block
und fasst nur Doku-Dateien an.

### 18:07 – „100 prozent protokollpflicht“
Der Auftraggeber (N50): „es fehlen ncoh daten, also den letzten auftrag mit dem projekt agenten alleine hat er sauberer in
der doku gearbeitet ich hoffe wir können das auch alles für die aufgabe nachvollziehen für die 100 prozent protokollpflicht“.
Befund: In Runde 2 lief der Auftraggeber über seinen Buddy (Ratatouille/Remy-Persona, anthropic/claude-sonnet-5-5). Dessen
15 Aufträge an den Lead und seine Entscheidungen (Autonomie-Linie, Kerzenspiel bleibt zufällig, Puzzle-Fehlerklasse,
Rücknahme des Noten-Gates, Realismus-Neuvergabe, Abschlussauftrag) standen nicht im Repo. Auch `07-media.md` war leer, und im
Gesprächsprotokoll fehlten N48–N51 und, seit Runde 1, N32. Alles ist jetzt wörtlich aus dem Chatverlauf der Plattform
nachgetragen (`runde-2-minigame/ai-log/buddy/`). `scripts/protokoll-check.sh` prüft die Spur seitdem automatisch.

## Nächster Schritt
- Realismus-Block bewerten und mergen (oder nach Regel verwerfen), danach Screenshots und Vorschaubild neu aufnehmen.
- Doku-Block mergen, Zahlen in `AI_PROCESS.md` per Skript auffrischen.
- Freigabe des Auftraggebers einholen, erst dann auf GitHub Pages veröffentlichen.
- Feature-Freeze Mi 09.12., 12:00. Abgabe Mi 09.12., 23:59.
