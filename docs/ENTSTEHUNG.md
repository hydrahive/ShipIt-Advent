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

### Nächster Schritt
Warten auf Freigabe des Plans, dann M1: Graybox-Durchstich (Vite-Projekt, Zustandsautomat Schreibtisch → Einflug → Dorf,
Platzhalter für Häuser, Schlitten und NPCs) und Anlegen der Spezialisten.
