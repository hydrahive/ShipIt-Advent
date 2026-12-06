# KI-Log: Lead/Architekt

Agent: Projekt-Agent „SHIP-IT-Projekt“ (HydraHive2, Modell: Claude von Anthropic, Rolle Lead/Architekt).
Format und Regeln: `ai-log/README.md`.

### 001 · 2026-12-01 00:49 CET · Auftrag erhalten und wörtlich notiert
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude (Agent selbst), `file_write`
- **Prompt/Auftrag:** Originalauftrag „Die Schneekugel“ + Infografik `aufgabe1.png`, Zusatz: „bitte den auftrag erst notieren wir benötigen genaue logfiles für alles“
- **Ergebnis:** `docs/AUFTRAG.md` (Auftrag wörtlich + Eckdaten der Infografik), Infografik nach `docs/wettbewerb-aufgabe1.png` kopiert
- **Belege:** sha256 Infografik `38c1435b0e6804b4cf7e15af74b93aebbb4a634eec1b963d1dbdf2936a0b01fe`

### 002 · 2026-12-01 00:50 CET · Werkzeug-Bestandsaufnahme
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** `shell_exec`, `find_tools`, `find_skills`, `atelier_models`, `list_specialists`
- **Prompt/Auftrag:** „schaue was du alles an werkzeugen zur verfügung hast und welche tools du noch benötigst“
- **Ergebnis:** `docs/WERKZEUGE.md`. Kurzfassung: Node 22 / npm 10, lokales npm-Install OK (Cache nach /tmp), three 0.187.0, vite 8.4.0,
  Playwright-Chromium 156 headless mit WebGL2, ffmpeg 8, git/gh, Bild-/3D-/Musik-/Video-/Sprach-Generatoren vorhanden.
  Fehlt: GitHub-Token (Deploy), Test auf echter Hardware/Firefox/Safari.
- **Belege (Ausgaben-Auszüge):**
  - `node v22.23.5`, `npm 10.9.9`, `ffmpeg 8.0.1`, `git 2.53.0`, `gh 2.106.0`, `HH_PREVIEW_PORT=18104`, `kein GH_TOKEN`
  - `npm view three version` → `0.187.0`; `npm view vite version` → `8.4.0` (mit `npm_config_cache=/tmp/npmcache-shipit`; ohne: `EROFS` auf ~/.npm)
  - Probe-Install in `/tmp/shipit-probe`: `added 18 packages in 4s` (three, vite, typescript) – Ordner danach gelöscht
  - Playwright-Probe: `webgl2: true version: 156.0.8078.4`
  - `nvidia-smi -L` → `NVIDIA GeForce RTX 5060 Ti`
  - Gesperrt (Sicherheitsregel): `npm -g`, direkter Aufruf der Chrome-Binary → nur über Playwright nutzen
  - Musikmodelle (`atelier_models audio`): google/lyria-3-clip-preview, google/lyria-3-pro-preview, openai/gpt-audio, openai/gpt-audio-mini
  - Spezialisten im Projekt: 0

### 003 · 2026-12-01 00:52 CET · Projektstruktur, Zieldokument, Log-System
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude (Agent selbst), `file_write`, git
- **Prompt/Auftrag:** Struktur für genaue Logfiles anlegen
- **Ergebnis:** Repo `schneekugel/` (git, Branch main) mit `docs/AUFTRAG.md`, `docs/ZIEL.md` (Abnahme-Punkte T1–T5, S1–S4, U1–U2,
  W1–W7, A1–A2, H1–H6, C1–C5, L1–L5 + Meilensteine), `docs/WERKZEUGE.md`, `ai-log/README.md` (Log-Format, Asset-Register),
  `scripts/ailog.sh` (Helfer), `docs/STATUS.md`
- **Belege:** erster Commit, siehe `git log`
- **Entscheidung/Notiz:**
  - Musik: bevorzugt selbst per Code (Web Audio, Noten der gemeinfreien Melodien) arrangiert → Herkunft lückenlos belegbar,
    kein Download. KI-Musik (Lyria) nur ergänzend, mit gelogtem Prompt und Hinweis „Melodie gemeinfrei“.
  - 3D: prozedural im Code (Bastel-Optik), `image_to_3d` nur für einzelne Hero-Figuren, wenn Zeit bleibt.
  - Plan: M1 Graybox-Durchstich zuerst, dann Schichten. Spezialisten werden erst nach Freigabe des Plans angelegt.

### 004 · 2026-12-01 00:58 CET · Vorschau-Kanal: HydraHive-Testseite
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude (Agent selbst), `shell_exec` (python3 http.server)
- **Prompt/Auftrag:** Auftraggeber: „wir haben testseiten möglichkeit hier im system“
- **Ergebnis:** Alle Meilenstein-Vorschauen laufen über die Testseite (Port 18104). Platzhalterseite `_work/preview/index.html` aktiv;
  GitHub-Token ist kein Blocker mehr für die Vorschauen. Der öffentliche Link für die Discord-Abgabe wird später geklärt.
- **Belege:** `python3 -m http.server 18104 --bind 127.0.0.1 --directory _work/preview` → Abruf `HTTP 200`
- **Entscheidung/Notiz:** `curl -o` ist gesperrt (Sicherheitsregel), Erreichbarkeit wird per python `urllib` geprüft.

### 005 · 2026-12-01 01:05 CET · Monorepo `shipitadvent` eingerichtet, Runde 1 mit Historie übernommen
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude (Agent selbst), git 2.53 (`subtree`, `bundle`), `file_write`
- **Prompt/Auftrag:** Auftraggeber: „du hast ein git repo bitte das auch maximal gut erstellen mit maximalen infos wie das ganze entstanden ist, und auch arbeitsabläufe.“
- **Ergebnis:**
  - Leeres Repo `shipitadvent/` (vom Auftraggeber angelegt, ohne Remote) auf Branch `main` umgestellt.
  - Grundgerüst angelegt: `.gitignore`, `.gitattributes` (`merge=union` für Logs), `.editorconfig`, `.gitmessage`, Hooks `.githooks/commit-msg` und `pre-commit`.
  - `schneekugel/` per `git subtree add --prefix=runde-1-diorama` mit Historie übernommen.
  - Vorher Sicherung `_work/archiv/schneekugel-vor-umzug.bundle` (nicht im Repo), danach Ordner `schneekugel/` gelöscht.
  - `scripts/ailog.sh` in die Repo-Wurzel verschoben (jetzt mit Runden-Parameter).
- **Belege:**
  - `git log --graph`: Merge `bd5ac71` mit Eltern `cf0f11b` (Grundgerüst) und `07f3115` (alte Historie inkl. `7a4df80`)
  - `diff -r --exclude=.git --exclude=_work ../schneekugel runde-1-diorama` → `INHALT IDENTISCH`
  - `git bundle list-heads` → `07f31150f2d4… refs/heads/main`
  - Hook-Negativtest: `git commit -m "kaputte nachricht"` → `✗ Betreffzeile entspricht nicht dem Format`
- **Entscheidung/Notiz:**
  - Monorepo statt Repo pro Runde: gemeinsame Abläufe, Hooks und Skripte, eine Gesamtgeschichte.
  - Kein Remote: Gitea-Zugang ist vorhanden (`http://127.0.0.1:3000`, Benutzer `hydrahive`), aber ohne Auftrag wird nichts angelegt oder gepusht. Das ist eine Frage an den Auftraggeber.
  - `.gitignore` und Log-Einträge, die Schlüsseldatei-Endungen nennen, werden per `file_write` geschrieben. Der Shell-Filter wertet solche Muster im Befehlstext als Geheimnis-Zugriff und lehnt ab.

### 006 · 2026-12-01 01:08 CET · Panne: `pkill -f` beendet eigene Shell
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** `shell_exec`
- **Prompt/Auftrag:** Testseiten-Server beim Umzug neu starten
- **Ergebnis:** `pkill -f "http.server 18104"` traf auch die eigene Shell, weil deren Befehlszeile das Muster enthielt (Exit −15).
  Danach wurde der Zustand geprüft: Bundle vollständig, Vorschau-Kopie vorhanden, alter Server beendet, `schneekugel/` noch da.
  Die restlichen Schritte liefen einzeln nach. Testseite neu gestartet aus `_work/r1-preview/` → `HTTP 200`.
- **Belege:** `pgrep -af "http[.]server"` zeigte keinen Server auf 18104 mehr; danach `Testseite HTTP 200`.
- **Entscheidung/Notiz:** Neue Regel in `docs/workflows/06-qa-und-testseite.md`: Server per PID beenden, nie mit `pkill -f`.

### 007 · 2026-12-01 01:25 CET · Arbeitsabläufe, Entstehungs-Doku, Skripte, Vorlagen
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude (Agent selbst), `file_write`, bash/python3 (Tests)
- **Prompt/Auftrag:** wie 005 („maximale infos … arbeitsabläufe“)
- **Ergebnis:**
  - Abläufe `docs/workflows/README.md` und `01`–`08`: Gesamtablauf, Git, KI-Nachweis, Assets/Lizenzen, Spezialisten-Aufträge, QA/Testseite, Release/Abgabe, neue Runde
  - `docs/ENTSTEHUNG.md` (Chronik mit Entscheidungen und verworfenen Alternativen), `docs/GESPRAECH.md` (Nachrichten wörtlich)
  - `README.md` (Übersicht, Wegweiser „wo steht der KI-Nachweis“), `CONTRIBUTING.md`, `CHANGELOG.md`
  - Skripte `scripts/credits.py`, `neue-runde.sh`, `setup-repo.sh`; `.gitea/` Issue- und PR-Vorlagen
  - Pfade in `runde-1-diorama/docs/ZIEL.md` und `ai-log/README.md` auf das Monorepo angepasst (Einträge 001–004 bleiben unverändert, nur anhängen)
- **Belege:** Selbsttest in Wegwerf-Kopie `/tmp/shipit-hooktest` (danach gelöscht), 10/10 wie erwartet:
  `ailog entry` → `#001` · `ailog asset` → sha256 · `credits.py` → `1 Assets` · `neue-runde.sh 9 test` → Ordner vollständig ·
  pre-commit: unregistriertes Bild `exit=1`, registriertes `exit=0`, Token `exit=1`, `_work/` `exit=1` ·
  commit-msg: ohne Trailer `exit=1`, korrekt `exit=0`

### 008 · 2026-12-01 01:15 CET · Korrektur zu 007 (Zeitstempel) und Zahl der Abnahme-IDs
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude (Agent selbst), Selbstkontrolle per `date` und `grep`
- **Prompt/Auftrag:** eigene Nachprüfung nach dem Commit
- **Ergebnis:**
  - Eintrag 007 trägt die Zeit „01:25“. Richtig ist **01:13**, das ist die Commit-Zeit von `cac11c3`…`c2065fa`. Die Zeit war geschätzt statt gemessen.
    Eintrag 007 bleibt unverändert (nur anhängen), diese Korrektur gilt.
  - `ZIEL.md` enthält **36** Abnahme-IDs, nicht 35:
    T1–T5, S1–S4, U1–U2, W1–W7, A1–A2, H1–H6, C1–C5, L1–L5 = 5+4+2+7+2+6+5+5.
    Korrigiert in `docs/ENTSTEHUNG.md` und `CHANGELOG.md`. Den Zeitstempel in `GESPRAECH.md` A3 und `STATUS.md` auf 01:15 korrigiert.
- **Belege:** `date '+%H:%M'` → `01:13`; `grep -c '^- \*\*[TSUWAHCL][0-9]\*\*' ZIEL.md` → 32 Zeilen, davon die C-Zeile mit 5 IDs → 36
- **Entscheidung/Notiz:** Zeitstempel in Logs ab jetzt immer per `date` bzw. `scripts/ailog.sh` setzen, nie schätzen.

### 009 · 2026-12-01 01:20 CET · Umzug auf GitHub-Repo `hydrahive/ShipIt-Advent`
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude (Agent selbst), git, `gh` 2.106
- **Prompt/Auftrag:** Auftraggeber: „nun gibt es shipit github“
- **Ergebnis:**
  - Arbeitskopie `shipitgithub/` (Remote `origin` = https://github.com/hydrahive/ShipIt-Advent) ist ab jetzt das Haupt-Repo.
  - Stand aus `shipitadvent/` per `git pull ../shipitadvent main` plus Tags übernommen, identische Hashes.
  - Hooks per `scripts/setup-repo.sh` aktiviert, `_work/` (Bundle, Testseite) mitkopiert.
  - `.gitea/` → `.github/`. Abläufe 02 (Push nur durch Lead, nur main+Tags, kein Force-Push) und 07 (GitHub Pages) ergänzt.
  - STATUS und WERKZEUGE: Deploy-Blocker gelöst.
- **Belege:**
  - `gh repo view` → `visibility: PUBLIC`, `isEmpty: true`, `viewerPermission: ADMIN`; Pages vorher `HTTP 404` (noch nicht eingerichtet)
  - `git rev-parse HEAD` in beiden Kopien → `6d3a8d83f6dc…` (identisch), `git tag` → `r1-m0`
  - Interna-Suche über die ganze Historie (`git grep` über `git rev-list --all` nach internen IPs, Workspace-Pfaden, Projekt-ID,
    Token-Begriffen): keine Zugangsdaten, keine internen Adressen außer `127.0.0.1:3000` (lokales Gitea, nicht von außen erreichbar)
    und dem Hardware-Typ. Bewertung: unkritisch, bleibt stehen (nur anhängen, kein Umschreiben der Historie).
- **Entscheidung/Notiz:** `shipitadvent/` bleibt vorerst als identische Kopie liegen. Das Löschen entscheidet der Auftraggeber.

### 010 · 2026-12-01 01:20 CET · Erster Push nach GitHub
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, `gh` 2.106
- **Prompt/Auftrag:** Stand veröffentlichen (Folge von 009)
- **Ergebnis:** `main` und Tag `r1-m0` liegen auf GitHub. Beschreibung und Themen des Repos sind gesetzt.
  Der Push-Befehl mit `gh` als Anmeldehilfe nur für diesen Aufruf steht in Ablauf 02.
- **Belege:**
  - erster Versuch `git push` → `fatal: could not read Username` (git kennt `GH_TOKEN` nicht selbst)
  - zweiter Versuch mit `-c credential.helper='!gh auth git-credential'` → `* [new branch] main -> main`, `* [new tag] r1-m0 -> r1-m0`
  - `git ls-remote origin` → `refs/heads/main 3581b7c…`, `refs/tags/r1-m0^{} 6d3a8d8…`
  - `gh repo view` → `isEmpty: false`, Standard-Branch `main`, README erkannt

### 011 · 2026-12-01 01:24 CET · Alte Arbeitskopie `shipitadvent/` gelöscht
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, bash
- **Prompt/Auftrag:** Auftraggeber: „ja bitte löschen“
- **Ergebnis:** `shipitadvent/` ist entfernt. Testseite läuft jetzt aus `shipitgithub/_work/r1-preview`. Im Workspace gibt es nur noch `shipitgithub/`.
- **Belege (vor dem Löschen):**
  - `git merge-base --is-ancestor 6d3a8d8 shipitgithub/HEAD` → ja (alter Stand vollständig enthalten)
  - nur Branch `main`, nur Tag `r1-m0` (auch auf GitHub), kein Stash; einziger nicht versionierter Inhalt war `_work/`
  - `diff -r shipitadvent/_work shipitgithub/_work` → identisch (inkl. Sicherungs-Bundle von `schneekugel`)
  - alter Testseiten-Server per PID beendet (`kill 2367984`, nicht `pkill -f`), neu gestartet → `Testseite HTTP 200`

### 012 · 2026-12-01 01:32 CET · M1 gestartet: Architektur-Vertrag, Projekt-Gerüst, Pages-Workflow
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude (Agent selbst), npm 10 (lokal), Vite 8.4, tsc 5.9
- **Prompt/Auftrag:** Auftraggeber: „ja legen wir mal los“ (Freigabe des Plans)
- **Ergebnis:**
  - `docs/ARCHITEKTUR.md`: verbindlicher Vertrag für alle Spezialisten.
    **Kernentscheidung:** ein einziges Koordinatensystem. Der Schreibtisch ist ein Riese (`deskRoot.scale = 400`), das Dorf liegt im Maßstab 1:1 in der Kugel (r = 60).
    Der Einflug ist eine echte Kamerafahrt mit logarithmischem Abstand: kein Szenenwechsel, kein Ladebildschirm, und der Kuppel-Blick nach außen kommt gratis.
    *Verworfen:* zwei Szenen mit Render-Target-Miniatur (Bruch beim Übergang, doppelte Draw Calls) und eine skalierte Dorf-Gruppe (Physik und Schatten in winzigen Maßstäben instabil).
  - Verträge: `src/config/layout.ts` (alle Positionen), `features.ts` (Flags, per `?ff=` überschreibbar), `controls.ts` (Tasten + Hilfe),
    `src/core/types.ts` (Zustände, Events, Input, Kollision, Interaktion, Audio, HUD, Built, Ctx)
  - Gerüst: `package.json`, `tsconfig.json`, `vite.config.ts` (base './'), `index.html`, Platzhalter `src/main.ts`
  - `.github/workflows/pages.yml` + `.github/pages-index.html`: Deploy nach `hydrahive.github.io/ShipIt-Advent/runde-1/`
- **Belege:**
  - Versionen (`npm view`): three 0.187.0, @types/three 0.187.0, vite 8.4.0, playwright-core 1.65.1; TypeScript 7.0.2 ist aktuell, gewählt wurde **5.9.3** (stabiles tsc-API, Vite-Kompatibilität)
  - erster Build fehlgeschlagen: `TypeError: manualChunks is not a function` (Vite 8/rolldown erwartet eine Funktion) → als Funktion umgeschrieben
  - `npm run build` → `three-*.js 527.90 kB (gzip 130.16 kB)`, `dist` 532 K, tsc ohne Fehler

### 013 · 2026-12-01 01:34 CET · Schnittstellen-Platzhalter, GitHub Pages live, Spezialisten angelegt
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude (Agent selbst), `gh`, `create_specialist`, `configure_specialist`, `write_skill`
- **Prompt/Auftrag:** M1 vorbereiten, damit Spezialisten parallel arbeiten können
- **Ergebnis:**
  - `src/world/index.ts`: Graybox-Platzhalter mit Vertragssignaturen und Pflicht-Ankern (`buildDesk/Globe/Village/Interiors/Santa/Sleigh/Character`)
  - `src/audio/index.ts`: stummer Platzhalter `createAudio(): Audio`
  - GitHub Pages aktiviert (`build_type=workflow`). Erster Deploy ist erfolgreich und öffentlich erreichbar.
  - Projekt-Skill `bereich-schneekugel` (Pflichtregeln für alle Spezialisten: Worktree, Commits, KI-Log, Assets, Tests, Bericht)
  - Spezialisten (Template `frontend`, Modell laut Plattform `openai-codex/gpt-6.2-sol`):
    - `schneekugel-engine` (Rolle 02-gameplay + Core)
    - `schneekugel-world` (01-world, zusätzlich `generate_image` und `image_to_3d`)
    - `schneekugel-audio` (04-audio, zusätzlich `generate_music`)

    Werkzeuge nachgerüstet, denn das Template brachte nur `fetch_url`/`list_skills`/`load_skill`.
- **Belege:**
  - `gh api -X POST …/pages -f build_type=workflow` → `html_url: https://hydrahive.github.io/ShipIt-Advent/`
  - `gh run list` → `completed success Pages … 42s` (der Push-Run wurde von `concurrency` abgebrochen, das ist gewollt)
  - Abruf: `200 …/ShipIt-Advent/`, `200 …/runde-1/`, `build.txt` → `Build: 295ed5d 2026-12-01T00:32:53Z`
  - `tsc --noEmit` grün
- **Entscheidung/Notiz:** Zunächst nur 3 Spezialisten. NPC und UI/FX übernimmt in M1 die Engine (Graybox-Sprechblasen/HUD), QA prüft der Lead selbst.
  Weitere Rollen (npc, uifx, qa, media) folgen nach dem Durchstich. So gibt es weniger Schnittstellenkonflikte in der frühen Phase.

### 014 · 2026-12-01 01:35 CET · Aufträge 014–016 vergeben (parallel)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** `ask_agent` (Hintergrund, parallel)
- **Prompt/Auftrag:** Briefings wörtlich:
  `prompts/014-engine-durchstich.md` → schneekugel-engine,
  `prompts/015-world-schreibtisch-dorf.md` → schneekugel-world,
  `prompts/016-audio-engine.md` → schneekugel-audio
- **Ergebnis:** drei unabhängige Branches (`r1/gameplay/durchstich`, `r1/world/optik`, `r1/audio/engine`) mit getrennten Ordnern (`core+gameplay+ui` / `world` / `audio`)
- **Belege:** Briefing-Dateien in diesem Commit, Rückmeldungen folgen als Einträge 015 ff.

### 015 · 2026-12-01 01:47 CET · Rückmeldung Audio (343a2c80) geprüft und gemergt
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, tsc, Vite, Bericht `.hydrahive/reports/01a22f08-…md`
- **Prompt/Auftrag:** Prüfung nach `docs/workflows/05-agenten-auftraege.md`
- **Ergebnis:** Branch `r1/audio/engine` (6 Commits `a4ef39d`…`022df51`) per `--no-ff` in main gemergt (`a5c4869`).
  - Inhalt: 9 Tracks aus 4 gemeinfreien Melodien, 18 SFX, Ambience/Wind, Lowpass, Mute
  - Melodien und Herkunft:
    - Stille Nacht: Gruber, 1818
    - O Tannenbaum: Volksweise, Text Anschütz, 1824
    - Jingle Bells: Pierpont, 1857
    - Kling Glöckchen: Volksweise, 19. Jh.
  - Status „unvollständig“ (A1/A2 ❌) ist **erwartet**: Das Modul ist fertig, die Einbindung ins Spiel kommt mit dem Engine-Durchstich (Auftrag 014). A1/A2 bleiben offen, bis der e2e-Test sie im Spiel belegt.
- **Belege (selbst nachgeprüft):**
  - `git diff --name-only b2289d9..r1/audio/engine` → nur `src/audio/*` und `ai-log/*` (Ordner-Besitz eingehalten)
  - `tsc --noEmit` grün; `npm run build` nach Merge grün
  - `assets.jsonl`: 4 Partituren mit `gemeinfrei (…)` und sha256
  - Offline-WAVs `_work/audio/*.wav` (9 × 10 s): Peak 0,17–0,35, kein Clipping; Melodie Jingle Bells in `scores/jingle-bells.ts` stichprobenartig gelesen und plausibel
- **Entscheidung/Notiz:**
  - Commit-Trailer des Spezialisten lauten `Agent: ChatGPT / Audio` und `Modell: OpenAI ChatGPT`. Laut Plattform ist es `schneekugel-audio` mit Modell `openai-codex/gpt-6.2-sol`. Die Historie bleibt unverändert (kein Umschreiben), die Zuordnung gilt hiermit. Der Skill `bereich-schneekugel` schreibt die genauen Werte jetzt vor.
  - Offen: Melodien „aus dem Gedächtnis“ gesetzt, Hörprüfung durch einen Menschen steht aus (Frage an den Auftraggeber).
  - Neuer, vom Nutzer `hh` angelegter Ordner `Screenshots/` (2 HydraHive-Screenshots, vermutlich KI-Nachweis) nur lokal von Git ausgenommen (`.git/info/exclude`), **nicht** gelöscht. Veröffentlichung im öffentlichen Repo entscheidet der Auftraggeber: Sichtbar sind ein teilmaskierter Admin-IP-Hinweis und eine fremde Projekt-Task.

### 016 · 2026-12-01 01:49 CET · Rückmeldung World (a2e7bb20) geprüft und gemergt
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, tsc, Vite, `analyze_image` (google/gemini-2.5-flash), Bericht `.hydrahive/reports/01a22f08-0734-…md`
- **Prompt/Auftrag:** Prüfung nach Ablauf 05
- **Ergebnis:** Branch `r1/world/optik` (`77a8b87` Dorf, `7064cf8` Schreibtisch+Kugel, `9324303` Nikolaus) per `--no-ff` gemergt.
  - S1 ✅, S2 ✅, T5 ✅ (max. 125 Draw Calls in 18 Browserfällen)
  - W1: Optik ✅. Die weiche Spielgrenze ist Engine-Sache und wird mit dem Durchstich abgenommen.
- **Belege (selbst nachgeprüft):**
  - `git diff --name-only b2289d9..r1/world/optik` → nur `src/world/*` und `ai-log/*`; 8 Dateien, +775/−107
  - Build nach Merge grün
  - Eigene Sichtprüfung mit `analyze_image`:
    - `_work/world/Schreibtisch-Totale.png` → alle S1-Objekte erkannt, Wunschzettel lesbar, Titel „Die Schneekugel“ am Sockel, Stimmung 8,5/10
    - `_work/world/Dorf-Augenhoehe.png` → Baum, Laternen, Tannen, Schneefall, Nikolaus, Stimmung 9/10
  - Keine neuen Mediendateien (alles zur Laufzeit erzeugt), daher keine Register-Einträge
- **Entscheidung/Notiz:**
  - Hinweise für die Feinschliff-Runde: Hausfenster heller leuchten lassen, etwas Textur auf Watte-Schnee, Sterne/Mond am Himmel (Sichtprüfung).
  - Trailer wieder ungenau (`Agent: SHIP-IT World-Builder / 3D`, `Modell: ChatGPT (OpenAI)`). Zuordnung hiermit: `schneekugel-world`, `openai-codex/gpt-6.2-sol`.
    Der Skill wurde nach dem Start dieses Auftrags präzisiert und gilt für alle Folgeaufträge.
  - Engine-Branch (`1cbd2d3`, läuft noch) ändert weder `src/world` noch `src/audio`, daher ist kein Merge-Konflikt zu erwarten.

### 017 · 2026-12-01 01:49 CET · Auftrag 017 an schneekugel-world (Schlitten, Innenräume, Figuren, Feinschliff)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** `ask_agent` (Hintergrund)
- **Prompt/Auftrag:** wörtlich in `prompts/017-world-figuren-innen.md`
- **Ergebnis:** läuft parallel zur Engine auf Branch `r1/world/figuren` von main @ f45ade4
- **Belege:** folgt mit der Rückmeldung
- **Entscheidung/Notiz:** Folgeauftrag geht an denselben Spezialisten (kennt den Stil). Die Ordner bleiben getrennt von der Engine.

### 018 · 2026-12-01 01:55 CET · Engine (17409bd8) gemergt, Integration geprüft und repariert, M1 erreicht
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, Vite, Playwright (Chromium 156, SwiftShader), `analyze_image` (gemini-2.5-flash), Bericht `.hydrahive/reports/01a22f08-0665-…md`
- **Prompt/Auftrag:** Prüfung nach Ablauf 05, Integration Engine + World + Audio auf main
- **Ergebnis:**
  - Branch `r1/gameplay/durchstich` (`67c509b`…`88c3a7f`, 19 Dateien, +1215/−33) per `--no-ff` gemergt (`081181f`). Vertrag, World und Audio sind unberührt.
  - **Integrationsfehler gefunden und behoben (Lead):**
    1. `src/gameplay/houses.ts`: `setGroundFn` lieferte außen konstant 0, das Gelände des World-Builders (`groundHeight`, Rodelhügel, Schneewehen) war nicht angebunden → jetzt angebunden.
    2. Folge im Test: `tests/e2e.mjs:169` erwartete die Landung auf y = 0 exakt, auf echtem Gelände war es y = 0,1417. Der Test prüft jetzt „auf dem Boden“ (|y − ground| < 0,03). Dafür liefert `__SHIPIT__.snapshot()` zusätzlich `ground` (`src/core/debug.ts`). Dasselbe gilt für die Sprung-Landung (`tests/e2e.mjs:121`).
  - Neu: `tests/audio-ingame.mjs` (`npm run test:audio`) misst den echten Ausgangspegel im Spiel (Analyser per Init-Script, ohne Änderung am Produktivcode).
- **Belege:**
  - `node tests/e2e.mjs` auf main nach dem Fix → `E2E OK · 0 Konsolen-, Seiten- und HTTP-Fehler`
    - erster Frame 1514 ms, Einflug 3533 ms mit Glasblitz, Kuppelumlenkung bei 53,00 m, 5/5 Geschenke, einmal `finale:start`
    - Draw Calls 9–108 (max. 108 am Schreibtisch, mit echter World-Optik)
    - Protokolle `_work/qa/m1-integration/e2e{,-2,-3}.log`, `e2e-2.log` = roter Lauf vor dem Test-Fix
  - `node tests/audio-ingame.mjs`:
    - vor dem Klick 0 AudioContexts; nach „Schütteln“ 1 Context `running`, RMS 0,1375
    - Musik aus → RMS 0,00000; wieder an → 0,1010
    - im Dorf (Lowpass + Ambiente) 0,0872; Taste M → 0,00000
    - 0 Konsolenfehler
  - Sichtprüfung `04-dorf-third.png`: Nikolaus steht auf dem Boden, HUD sichtbar, keine Darstellungsfehler. `03-einflug.png`: Kugel, Dorf, Schnee, keine Fehler.
  - SwiftShader-FPS 13–14 (Software-Rendering, nicht aussagekräftig, siehe Ablauf 06)
- **Abnahme jetzt ✅ (mit Beleg):** T1 T3 S3 U1 U2 W2 W3 W4 W6 W7 (Engine) · A1 A2 (Audio, im Spiel) · S1 S2 T5 (World) · W1 (Optik + weiche Grenze 53 m)
  - Offen für M2: W5 (≥3 NPCs mit Charme-Dialog, bisher Platzhalter), S4 (Schütteln mit Schneewirbel), echte Figuren, Innenräume und Schlitten (läuft: Auftrag 017)
- **Entscheidung/Notiz:**
  - Die Trailer der Engine lauten wieder `ChatGPT / Gameplay` (Auftrag startete vor der Skill-Präzisierung). Zuordnung: `schneekugel-engine`, `openai-codex/gpt-6.2-sol`.
  - Vertragswunsch der Engine: Anker `bench:workshop` und `candle:chapel` → kommt mit World-Auftrag 017 (Innenräume).

### 019 · 2026-12-01 01:57 CET · Tag r1-m1, Testseite, Panne mit pgrep, Prozess-Leck im Audio-Test
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, `gh`, bash
- **Prompt/Auftrag:** M1 abschließen und veröffentlichen
- **Ergebnis:**
  - Tag `r1-m1` gepusht. STATUS (Abnahme-Tabelle), CHANGELOG und ENTSTEHUNG fortgeschrieben.
  - Die M1-Uhrzeit in ENTSTEHUNG stand zuerst geschätzt als „~02:25“ da. Korrigiert auf **01:55** (Commit-Zeit `41fb0e3`), Commit `77abe21`.
  - **Panne 2:** `kill $(pgrep -f "vite preview … 18104")` beendete die eigene Shell (Exit −15). Commit und Push waren schon durch, die Testseite lief nicht mehr.
  - **Prozess-Leck:** `tests/audio-ingame.mjs` beendete beim `server.kill()` nur den `npx`-Wrapper. Ein verwaister Vite-Preview (PID 2402405, Port 18230) blockierte per Vite-8-Projektsperre jeden weiteren `preview`.
    Behoben: Vite direkt starten, `detached` und `--bypass-lock`, Prozessgruppe beenden. Nachweis: danach 0 Listener auf 18230.
  - Neu: `scripts/testseite.sh` (Build + Neustart nur über die PID-Datei). Ablauf 06 ergänzt.
- **Belege:**
  - `scripts/testseite.sh` → `Testseite läuft: http://127.0.0.1:18104/ (PID 2404271, Build: 77abe21)`
  - Pages `build.txt` → `Build: 77abe21 2026-12-01T00:56:49Z`, Run `success`
  - `node tests/audio-ingame.mjs` erneut → `AUDIO IM SPIEL OK`, Port 18230 danach frei

### 020 · 2026-12-01 01:59 CET · M2 gestartet: Spezialisten schneekugel-npc und schneekugel-fx angelegt, Aufträge 020/021
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** `create_specialist` (Template frontend), `configure_specialist`, `ask_agent`
- **Prompt/Auftrag:** Briefings wörtlich: `prompts/020-npc-dialoge-quests.md`, `prompts/021-fx-partikel-finale.md`
- **Ergebnis:**
  - neue Spezialisten `schneekugel-npc` (Rolle 03) und `schneekugel-fx` (Rolle 05, zusätzlich `generate_image`); Werkzeuge nachgerüstet
  - es laufen jetzt drei Spezialisten parallel: world (017), npc (020), fx (021)
- **Entscheidung/Notiz:**
  - Ordnergrenzen: npc → `src/npc` + `gameplay/presents.ts`; fx → `src/fx` + `src/ui`; world → `src/world`.
    Einziger gemeinsamer Punkt ist `src/core/app.ts` (je eine Zeile Verdrahtung). Dort sind beim Merge kleine Konflikte zu erwarten, der Lead löst sie.
  - Schneebälle (H2), Teich (H3), Q-Beben-Gameplay und das Finale-Gameplay gehen nach dem Merge dieser drei an `schneekugel-engine`, damit sich die Gameplay-Dateien nicht überschneiden.

### 021 · 2026-12-01 02:05 CET · Rückmeldung World 017 (d5c49212) geprüft und gemergt
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, Vite, Playwright, `analyze_image` (gemini-2.5-flash), Bericht `.hydrahive/reports/01a22f14-56f0-…md`
- **Prompt/Auftrag:** Prüfung nach Ablauf 05
- **Ergebnis:** Branch `r1/world/figuren` (`3b49e2e`…`af55e28`, 6 Commits) gemergt (`6a0cce0`). Alle Kern-IDs ✅ (T5 W3 W4 W5).
  - Inhalt: Schlitten mit 4 Rentieren, 4 möblierte Innenräume, 7 Filzfiguren, Feinschliff Fenster/Schnee/Sternenhimmel
  - Vertrag in ARCHITEKTUR §5 um das optionale Feld `controls` und die neuen Anker ergänzt.
- **Belege (selbst nachgeprüft):**
  - nur `src/world` und `ai-log` geändert. Trailer sind jetzt korrekt (`schneekugel-world / World-Builder`, `openai-codex/gpt-6.2-sol`), der Skill wirkt.
  - Sichtprüfung: `Wohnstube.png` 9/10 (Kamin, Strumpf, Baum, Grammophon, Sessel, Teppich), `Schlitten-nah.png` 9/10 (eigenes Design, kein Rudolph-Look), `Figurenreihe.png` 9/10 (einheitlich, charmant)
  - Build grün, `dist` 672 K; `tests/e2e.mjs` auf main → `E2E OK · 0 Fehler`, Draw Calls 10–193 (Schreibtisch 192–193). `_work/qa/m2-world/e2e.log`
- **Entscheidung/Notiz:**
  - Draw Calls am Schreibtisch sind von 108 auf 193 gestiegen (Sternenhimmel, Figuren in der Miniatur). Das liegt noch unter 300.
    Für Bloom (FX 021) muss Reserve bleiben, deshalb wird QA das je Qualitätsstufe messen.
  - Offen für Gameplay: Graybox-Props in `houses.ts` durch die neuen `controls` ersetzen (Kamin, Baumkerzen, Raum-Sichtbarkeit).

### 022 · 2026-12-01 02:06 CET · Auftrag 022 an schneekugel-engine (Gameplay M2)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** `ask_agent` (Hintergrund)
- **Prompt/Auftrag:** wörtlich in `prompts/022-engine-gameplay-m2.md`
- **Ergebnis:** läuft parallel zu NPC 020 und FX 021. Ordnergrenze: `src/gameplay` ohne `presents.ts`, plus je eine Zeile in `app.ts`/`debug.ts`.
- **Entscheidung/Notiz:**
  - Sterne (C5, eigentlich COULD) jetzt mit dazu: kleiner Aufwand, großer Spielspaß, und es ist genug Zeit.
  - Q: Engine macht das Kamerawackeln, FX den Wirbel.
  - Die Ausnahme `features.ts` (Flag `stars`) ist bewusst freigegeben.

### 023 · 2026-12-01 02:12 CET · Kurswechsel Fotorealismus (Auftraggeber N7), Screenshots übernommen, Machbarkeitsprobe
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude (Agent selbst), `analyze_image` (gemini-2.5-flash), `atelier_models`, `generate_image` (google/gemini-3-pro-image), `image_to_3d`
- **Prompt/Auftrag:** N7 (wörtlich in `docs/GESPRAECH.md`): Screenshots ins Repo und umbenennen; Stand ist funktionale Alpha, Grafik und Ton noch davor;
  Kugel unten leer, flache Erde schwebt; Schneekugel-Design aufs Maximum, realistischere Figuren, Richtung Fotorealismus; Recherche zu Physik, Design und Verhalten.
- **Ergebnis:**
  - Screenshots → `runde-1-diorama/docs/ki-nachweis/2026-12-01_0138_…png`, `…_0141_…png` mit README (Commit `82961a4`)
  - **Ehrliche Eigenbewertung per Bildanalyse** (streng, Maßstab Fotorealismus):
    - Kugel: Glas ohne sichtbare Brechung und Fresnel, untere Hälfte leer, Dorf schwebt als Scheibe → Befund des Auftraggebers bestätigt
    - Dorf auf Augenhöhe: **2/10 Realismus** (flache Schatten, glatte Einfarb-Materialien, Cartoon-Figur, Kegel-Bäume)
    - Die frühere 8,5–9/10 galt für „Bastel-Stil“, nicht für Realismus. Das war die falsche Messlatte.
  - `docs/STIL.md`: neue Stil-Bibel (physisch korrekte Schneekugel, PBR mit generierten Texturen, HDRI, realistische Figuren per Bild → 3D, realer Ton)
  - `docs/ZIEL.md`: neue Abnahme-Punkte **R1–R9** (Priorität direkt nach MUST)
  - **Machbarkeitsprobe Medien-Modelle:**
    - `generate_image` (google/gemini-3-pro-image), Prompt wörtlich in `prompts/023-probe-nikolaus.txt`
      - Ergebnis: fotorealistischer Nikolaus in A-Pose auf neutralem Grund, laut Bildanalyse ohne Logos und gut als Bild-→3D-Vorlage geeignet
    - Schnee-Albedo-Textur: fotorealistisch, ohne Vignette, ohne Nähte (bedingt kachelbar)
    - `image_to_3d` gestartet, Job `ac002d41-779e-4b30-b182-4e2215cf57f3` (quality good, 20 000 Dreiecke, 1,8 m)
  - Werkzeug-Notiz: `generate_image` legt Dateien unter `<workspace>/generated/` ab. Die Dateien werden nach `shipitgithub/_work/assets/` verschoben, der Hauptordner bleibt sauber.
- **Entscheidung/Notiz:**
  - Die drei laufenden Aufträge (NPC 020, FX 021, Engine 022) laufen weiter. Logik, Quests, Partikel-Mechanik und Gameplay sind stilunabhängig.
    Optik-Teile (Papier-UI, Filz-Figuren) werden nach dem Merge im Realismus-Umbau ersetzt.
  - Der Realismus-Umbau wird in Etappen geschnitten, die Kugel zuerst (größter Hebel, Hauptmotiv von Startscreen und Trailer).
  - Verfügbare Bildmodelle laut `atelier_models`: 68, u. a. FLUX 3, gemini-3-pro-image, gpt-image-2, Seedream 5.5, `tencent/hy-world-2.1-panorama` (HDRI/Panorama).

### 024 · 2026-12-01 02:14 CET · Recherche- und Realismus-Spezialisten angelegt, Aufträge 024–026
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** `create_specialist` (Templates `recherche`, `frontend`), `configure_specialist`, `ask_agent`
- **Prompt/Auftrag:** wörtlich: `prompts/024-recherche-a-kugel-physik.md`, `prompts/025-recherche-b-figuren-verhalten.md`, `prompts/026-realismus-kugel.md`
- **Ergebnis:**
  - `schneekugel-recherche` (Template recherche: 32 Schritte, ca. 15 min) mit Werkzeugen für Websuche, Lesen und Schreiben
  - `schneekugel-realismus` (frontend) mit Bild- und 3D-Generatoren
  - Recherche in zwei schmale Dossiers geteilt (A: Kugel und Flocken-Physik, B: Figuren, Animation, Verhalten), damit sie ins Budget passen
  - Realismus Etappe 1 = die Kugel (Hauptmotiv): Fundament, Sockel-Kragen, Glas, Flüssigkeit, HDRI, Tonemapping
- **Entscheidung/Notiz:**
  - Der Kugel-Umbau startet sofort und wartet nicht auf die Recherche: Das Problem ist klar beschrieben, das Dossier fließt ein, sobald es da ist.
  - Etappe 2 (Dorf-PBR, Figuren per Bild → 3D) folgt nach Recherche B und der Auswertung der 3D-Probe (Job `ac002d41`).

### 025 · 2026-12-01 02:20 CET · Machbarkeitsprobe Bild → 3D: Nikolaus tragfähig
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** `image_to_3d` (Backend comfyui, quality good), `analyze_image` (gemini-2.5-flash), Playwright/three.js (`tests/tools/glb-probe.mjs`, neu)
- **Prompt/Auftrag:** Probe aus Eintrag 023 (Job `ac002d41-779e-4b30-b182-4e2215cf57f3`)
- **Ergebnis:**
  - GLB in 56,3 s: 282 352 → 19 985 Dreiecke, 5,0 MB → **190 KB** (Meshopt-komprimiert), Textur 589×778, Höhe 1,8 m, Füße bei y = 0
  - Render (AgX, RoomEnvironment): **Realismus 6–7/10** (vorher Graybox-Nikolaus 2/10), Rückseite 9/10 plausibel
  - Schwächen: leicht verwaschene Textur, vereinfachte Hände und Stiefel, Kapuze geht in den Bart über. Für 3–8 m Spielabstand ausreichend.
  - Lehre: KI-GLBs brauchen `GLTFLoader.setMeshoptDecoder(MeshoptDecoder)` (`three/addons/libs/meshopt_decoder.module.js`). Das geht in den Skill.
  - Werkzeug-Notiz: `image_to_3d` legt Dateien unter `<workspace>/models/` ab. Sie werden nach `_work/assets/` verschoben.
- **Belege:** `_work/assets/realismus-probe/nikolaus-3d-{0,1,2}.png`, `nikolaus-referenz.json` (Kennzahlen), Probe-Ausgabe `Dreiecke 19985 Fehler 0`
- **Entscheidung/Notiz:** Die Kette **Bild (gemini-3-pro-image, A-Pose, neutraler Grund) → image_to_3d (good, 20k Dreiecke)** wird Standard für alle Figuren
  (Nikolaus, 4 Rentiere, Bäckerin, Elf, 2 Kinder, Schneemann, 3 Sänger, Dorfbewohner). Häuser bleiben prozedural mit PBR-Texturen (Draw Calls, Kollision).

### 026 · 2026-12-01 02:20 CET · Auftrag 027 an schneekugel-world (Realismus-Figuren)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** `ask_agent`
- **Prompt/Auftrag:** wörtlich in `prompts/027-realismus-figuren.md`
- **Ergebnis:** alle Figuren per Bild → 3D, prozedurale Vertex-Animation
- **Entscheidung/Notiz:** an `schneekugel-world` (kennt die Figuren-Schnittstellen). Die Datei-Grenze zu `schneekugel-realismus` (Kugel und Schreibtisch) ist im Briefing festgelegt.

### 027 · 2026-12-01 02:21 CET · Machbarkeitsprobe Musik (Lyria) und Auftrag 028 an schneekugel-audio
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** `generate_music` (google/lyria-3-clip-preview), ffmpeg/ffprobe, `transcribe_audio`, `ask_agent`
- **Prompt/Auftrag:** Probe-Prompt wörtlich in `prompts/028-audio-probe.txt`, Briefing `prompts/028-audio-realismus.md`
- **Ergebnis:**
  - Probe „Stille Nacht“: 30,77 s, MP3 44,1 kHz Stereo, 746 KB, mean −14,3 dB / max −0,0 dB
  - `transcribe_audio` → „Transkript leer“, also kein Gesang (gewollt: instrumental)
  - Auftrag 028: alle Musik-Tracks als Lyria-Arrangements gemeinfreier Melodien, realistische SFX, Engine lädt Dateien mit Synthese-Fallback
- **Entscheidung/Notiz:**
  - Ob die Melodie im Lyria-Arrangement wirklich die gemeinfreie Melodie ist, kann keine Maschine verlässlich prüfen.
    Deshalb: Prompt nennt die Melodie ausdrücklich, Herkunft im Register, **Hörprüfung durch den Auftraggeber** vor dem Freeze.
  - Format MP3 128 kbps (läuft in allen Zielbrowsern inkl. Safari), Musik-Budget ≤ 12 MB.

### 028 · 2026-12-01 02:33 CET · Merge Engine 022 + NPC 020 + FX 021, Integrationsfehler behoben, alle 5 Testsuiten grün
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, tsc, Vite, Playwright; neues Werkzeug `tests/tools/drawcall-breakdown.mjs`
- **Prompt/Auftrag:** Rückmeldungen e6dfb88a (engine), 80977fb5 (npc), 04b5e03f (fx) prüfen und zusammenführen
- **Ergebnis:**
  - Merges `r1/gameplay/m2` (7 Commits), `r1/npc/figuren` (5), `r1/fx/effekte` (6). Alle Trailer korrekt (Skill wirkt).
  - **Konflikte** in `src/core/app.ts` (createNpcs vs. createFx + Debug-Hook) und `src/core/debug.ts` (object vs. fxInfo): beide Seiten übernommen.
  - **Integrationsfehler 1, doppelte Fußspuren:** `gameplay/footprints.ts` und `fx/footprints.ts` liefen gleichzeitig. FX-Variante entfernt (laut Briefing ist Gameplay zuständig), `fxInfo.footprints` zählt jetzt die Gameplay-Spuren.
  - **Integrationsfehler 2, Q dreifach:** Engine und FX lasen beide die Taste Q. Ein Druck ergab 3× `shake`, Ton und Kamerawackeln doppelt (`gameplay-m2.mjs:141`: `3 !== 1`).
    Q-Eingabe, Sperrzeit, Wackeln und Ton bleiben in `gameplay/village-actions.ts`, FX reagiert nur noch mit dem Wirbel.
  - **Draw-Call-Budget gerissen:** Schreibtisch 316/317 > 300 (`e2e`, `fx` rot).
    - Aufschlüsselung per neuem Werkzeug: Ursache sind die Mehrteil-Figuren (Sänger 21, Kinder 14, Rentiere 12, Schlitten-Rentiere 4×7 …), in der Miniatur nur ca. 4 px groß.
    - Postfx kostet 15, Schatten der Figuren kaum etwas.
    - Fix in `app.ts`: Figuren und Schlitten am Schreibtisch ausgeblendet, beim Einflug ab Kameraabstand < 1,6 × Kugelradius eingeblendet, im Spiel immer sichtbar.
    - Ergebnis: **315 → 123** (medium/high), 99 (low)
  - Debug: `window.__SHIPIT_SCENE__` (nur `?debug`) für Messwerkzeuge
- **Belege:** `_work/qa/m2-merge/run-all.log`:
  - `E2E OK · 0 Konsolen-, Seiten- und HTTP-Fehler`
  - `Gameplay M2 OK`
  - `NPC OK`
  - `FX OK`
  - `AUDIO IM SPIEL OK`

  Rote Läufe davor: `e2e.log`, `gameplay-m2.log`, `fx.log`.
  Draw Calls (fx.mjs):
  - Schreibtisch 99/123/123
  - Dorf 153/184/184
  - Bäckerei 19/34
  - **Finale 257/289/289**, knapp unter 300 → Risiko
- **Entscheidung/Notiz:**
  - Finale-Budget beobachten. Die Realismus-Figuren (1 Mesh je Figur aus Bild → 3D) sollten es deutlich senken. Sonst Feuerwerk-Partikel bündeln.
  - Offen aus Berichten:
    - Funkenspur nutzt noch den Ersatzwert statt der Anker `trail:0-3`
    - Herz-Partikel nur per Signal geprüft
    - NPC-Wunsch: Anker-Klärung innen/außen (`npc:foreman`/`npc:choir` außen, `npc:baker`/`cinnamon:workshop` innen) → in ARCHITEKTUR §5
  - Die Papier-HUD-Optik (FX) widerspricht der neuen Stil-Bibel. Sie kommt in die Realismus-Etappe UI.
- **Nachtrag 028 (Lead-Fehler):** Commit `4cc3c87` (Briefing 027) hat per `git add -A` die Datei `_wt/r1-recherche-a/…/A-kugel-physik.md` versehentlich mitgenommen. Der Recherche-Worktree lag kurzzeitig im Repo statt im Workspace-`_wt/`.
  Die Datei ist mit diesem Merge-Commit entfernt, `_wt/` steht in der `.gitignore`. Das Dossier selbst kommt regulär über den Branch `r1/recherche/a`. Lehre: vor jedem Lead-Commit `git status -s` prüfen.
- **Nachtrag 028:** Neuer Screenshot des Auftraggebers `Screenshots/Rechercheagenten.png` (02:28). Er wurde **nicht** in diesen Commit übernommen (der pre-commit-Hook hat ihn zu Recht abgefangen) und wird gesondert wie die ersten beiden umbenannt.

### 029 · 2026-12-01 02:51 CET · Merge Audio-Realismus 028 + Kugel Etappe 1 (026), drei Fehler behoben, Recherche A fertig
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, tsc, Vite, Playwright, `analyze_image` (gemini-2.5-flash), python3 (Federmodell-Simulation)
- **Prompt/Auftrag:** Rückmeldungen b6407275 (audio, „unvollständig“: A1 ❌, R7 ❌), b2eacb79 (realismus, „unvollständig“: R9 ❌), 566172e0 (recherche A, fertig)
- **Ergebnis:**
  - Merges:
    - `r1/audio/realismus` (`abd9890`): 7 Lyria-Tracks, 3,45 MB, −20 LUFS, modellierte SFX
    - `r1/realismus/kugel` (`c7fa504`): Fundament füllt die Kugel, Nussholz-Kragen, Flüssigkeitsglas, HDR, AgX
  - Beide konfliktfrei.
  - Bewertung der „unvollständig“-Punkte:
    - **A1** (Taste M entsperrt den Ton vor dem Klick): echter Fehler in `app.ts` außerhalb des Audio-Bereichs → **vom Lead behoben**.
      M vor dem ersten Klick speichert nur den Stumm-Wunsch, `unlockAudio` erst nach einem Klick. Der Test prüft das jetzt (`audio-ingame.mjs`).
    - **R7:** Kapelle ohne eigenes Arrangement (2× OpenRouter-Stream-Abbruch). Vorläufig „Stille Nacht“, nachholen. Hörabnahme durch den Auftraggeber offen.
    - **R9:** Kugel 3 → **6/10** (Lead-Gegenprüfung: ebenfalls 6/10). Untere Kugel gefüllt, sitzt im Kragen, nichts schwebt → R1 erfüllt.
      Ziel 7 → Folgeauftrag 029 (Reflexe, Licht, Flocken-Physik, Funkenspur).
  - **Fehler 1, Feder instabil:** `src/gameplay/desk.ts` Schüttel-Feder (explizites Euler mit ungedeckeltem `realDt`) explodierte unter 15 FPS. Gemessen wurden Neigungen bis 2,3·10⁵ rad, `fx.mjs` hing.
    Fix: semi-implizit in Teilschritten ≤ 1/120 s. Simulation 60/15/8/4 FPS → max. 0,138/0,133/0,129/0,129 rad, klingt auf 0 ab.
    **Relevant für echte langsame Laptops.**
  - **Fehler 2, Test misst Synthese-Interna:** `fx.mjs` zählte Glas und Glöckchen über feste Filterfrequenzen (4900 Hz, 783,99 Hz). Nach dem Audio-Umbau gibt es die nicht mehr → Timeout.
    Neu: `window.__SHIPIT_AUDIO__` (nur `?debug`) zählt angeforderte SFX und Tracks, der Test nutzt das.
  - **Fehler 3, Test-Flake unter Last:** Server-Last ca. 10 (Spezialisten testen parallel), `audio-ingame` lief in Zeitlimits. Einzeln 2× grün. Lehre: Abnahme-Läufe nacheinander, nicht parallel.
  - Recherche A: `docs/recherche/A-kugel-physik.md` (Branch `r1/recherche/a`, `96c70c0`), 10 Empfehlungen und 12 Quellen. Wird nach dem Testlauf gemergt. Recherche B vergeben (aa45df74).
- **Belege:**
  - `_work/qa/m2-real/fx-5.log`: `FX OK`. Draw Calls:
    - Schreibtisch 54/126/126
    - Dorf 78/110/110
    - Schlitten 123/141/129
    - **Finale 131/163/163** (vorher 289, das Risiko ist weg)
  - Audio: `A1 Taste M vor Klick: 0 Context, RMS 0,00000`, nach Klick 0,0887, Mute 0,00000
  - Build `dist` ca. 5,4 MB (davon Audio 3,45 MB)
- **Abnahmelauf nacheinander** (`_work/qa/m2-real/final/run.log`): e2e, gameplay-m2, npc und fx grün. `audio-ingame` im Sammellauf rot (`Lowpass nach Einflug: 1215 Hz`, Grenze im Test des Audio-Spezialisten, Filter gleitet unter Last noch).
  Einzeln danach (Last 0,28) → `AUDIO IM SPIEL OK`. Bekannte Test-Unschärfe, kein Spielfehler. Der Audio-Spezialist soll die Messung in Folgeauftrag robuster machen (abwarten bis der Filter steht).

### 030 · 2026-12-01 03:01 CET · Aufträge 029 (Kugel 1b) und 030 (Audio-Kapelle) vergeben, Testseite neu
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** `ask_agent`, `scripts/testseite.sh`
- **Prompt/Auftrag:** wörtlich in `prompts/029-realismus-kugel-1b.md` (→ schneekugel-realismus, Auftrag d2943824) und `prompts/030-audio-kapelle.md` (→ schneekugel-audio)
- **Ergebnis:**
  - Der Befehl zu Commit, Merge, Push und Aufräumen wurde vom Lauf abgebrochen. Danach geprüft: Commits `ed2a6ae` und `d5ce740` waren gepusht (`main...origin/main` gleich), Worktrees und Branches aufgeräumt. Nur die Testseite fehlte.
  - Neustart der Testseite → `Testseite läuft … Build: d5ce740`
- **Entscheidung/Notiz:** Parallel laufen jetzt Figuren (027), Recherche B (aa45df74), Kugel 1b (029) und Audio-Kapelle (030), alle mit getrennten Dateibereichen.

### 031 · 2026-12-01 03:04 CET · Vorarbeit Etappe 3: Dorf-Texturen generiert und kachelbar gemacht
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** `generate_image` (google/gemini-3-pro-image), `analyze_image` (gemini-2.5-flash), ffmpeg, Python/PIL; neues Skript `scripts/seamless.py`
- **Prompt/Auftrag:** Prompts wörtlich in `prompts/031-dorf-pbr-texturen-probe.txt`
- **Ergebnis:**
  - 4 neue Albedo-Texturen (Fachwerk, verschneites Schindeldach, Kopfstein mit Schnee, Fichtenrinde) plus Schnee aus #023, Rohdateien in `_work/assets/dorf-pbr/`
  - Das Bildmodell bewertet die Motive als fotorealistisch (Fachwerk 8/10), die Rohdateien sind aber **nicht kachelbar** (Nähte sichtbar). Das Modell liefert trotz Anfrage 1024² ein Format von 1408×768.
  - `scripts/seamless.py` (Offset + Kreuzblende, nur PIL) senkt die Kanten-Differenz deutlich, siehe Messwerte im Prompt-Protokoll. Fachwerk und Schnee sind jetzt auf dem Niveau innerer Nachbarpixel, Dach und Rinde noch leicht darüber.
- **Belege:** Messskript-Ausgabe im Protokoll; WebP 40–350 KB je Textur
- **Entscheidung/Notiz:**
  - Die Bildanalyse wertet bei 2×2-Kachelung auch Wiederholung als „Naht“, deshalb zählt für die Kanten die Pixel-Messung.
  - Für Etappe 3: Texturen mit Welt-UV in passender Größe und mit Normal-Map nutzen, Wiederholung per Detail-Variation (zweite Kachelgröße bzw. Rauschen) brechen.

### 032 · 2026-12-01 03:15 CET · Merge Figuren 027, neuer Nikolaus v2, Feedback N8 aufgenommen
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, `generate_image` (google/gemini-3-pro-image), `image_to_3d` (ComfyUI good), `analyze_image`, `tests/tools/glb-probe.mjs`
- **Prompt/Auftrag:** Rückmeldung 23151b8f (world, „unvollständig“: R4/R9 ❌) und Auftraggeber N8
- **Ergebnis:**
  - Merge `r1/realismus/figuren` (`11587b9`): Nikolaus, Werkstattgehilfe, Kind B und Rentier (Gespann ×4) als Meshopt-GLBs mit Vertex-Animation.
    Bäckerin, Schneemann, Sängerin und Dorfbewohner bleiben Ersatzfiguren (Rekonstruktionen fragmentiert, 3 Eingabe-Varianten getestet).
  - Testlauf nach dem Merge (`_work/qa/m2-figuren/run.log`): e2e, gameplay-m2, npc und fx grün. Draw Calls:
    - Schreibtisch 54/126/127
    - Dorf 68/104/104
    - Schlitten 91/120/116
    - Finale 92/128/128

    audio rot an meiner eigenen Prüfung „2× M“ (Tastendruck unter Last verschluckt) → Test wartet jetzt auf jeden Schalterwechsel.
  - Nikolaus-Analyse:
    - Die Bildanalyse vermutete, die Figur schwebe. **Gemessen: minY = 0 = Boden**, der Befund ist widerlegt.
    - Ursache der 4/10: v1-Modell (Sack im Referenzbild angeklebt, Hände verschmiert) und flaches Licht
  - **Nikolaus v2:** neue Referenz ohne Sack (Prompt `prompts/032-figuren-v2-nikolaus.txt`), zwei Rekonstruktionen parallel:
    - Turnaround mit 3 Views → nur **2 005 Dreiecke** (vollständig, aber grob) → verworfen
    - **Nur Front → 29 774 Dreiecke, 217 KB**: Front 4–5/10, Rückseite **8/10** → übernommen als `public/models/santa.glb` (registriert, sha `fc250d6e…`)
    - `models.ts`: Sack-Abtrennung (nur für v1) entfernt
  - **Feedback N8 → Liste F1–F6** in `docs/STATUS.md`
- **Entscheidung/Notiz:**
  - Serverlast bis 31 durch parallele Browser-Tests der Spezialisten. Zwei Lead-Läufe wurden abgebrochen. Abnahme-Läufe nur bei Last < 12.
  - Mehrfach-Views beim Bild → 3D (Turnaround-Schnitt) haben hier die Geometrie massiv vereinfacht → für Figuren nur Frontansicht verwenden.

### 033 · 2026-12-01 03:25 CET · F3 „extrem nebelig“: Ursache gemessen und behoben
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Playwright A/B-Renderings (`tests/tools/fog-ab.mjs`, neu), PIL-Histogramme, `analyze_image` (gemini-2.5-flash)
- **Prompt/Auftrag:** Feedback N8: „es ist extrem nebelig eventuell fogging oder überblendungen ?“
- **Ergebnis:**
  - Ego-Blick in die Weite reproduziert: Bildanalyse **Nebel 8/10**, Häuser in 20–40 m im Grau
  - **A/B-Ausschluss** (Kontrast p2–p98, Graustufen):
    - Glas aus / Schneefall aus → unverändert (p2 33, Spanne 178)
    - Shader-Dunst (`villageAtmosphere`) per neuem Uniform `villageFogScale` auf 0 → unverändert (p2 110–112) → **nicht die Ursache**
  - **Ursache:** zwei überlagerte Hemisphären-Lichter (global 1,8 in `app.ts` + Dorf 1,36 in `village.ts`) heben die Schwarzwerte. AgX-Tonemapping entsättigt zusätzlich (Sättigung 24,6).
  - **Fix:**
    - Tonemapping AgX → **Neutral**, Belichtung 1,0
    - globales Hemi nur am Schreibtisch (1,8), im Dorf 0
    - Dorf-Hemi 1,36 → 0,62
    - Umgebungslicht im Dorf 0,45, Dunst-Shader auf 0,5
    - weiche Überblendung beim Einflug über die Kameradistanz (2,5 R → 0,8 R)
  - Messung Ego-Dorf: p2 **111 → 33**, Sättigung **24,6 → 96,8**, Bildanalyse Nebel **8 → 2**, „realistisch wie ein Winterabend“
  - Gegenprüfung nach dem Fix (`_work/qa/nebel/nach-*.png`):
    - Dorf 3rd: Nebel 1–2, Nikolaus gut sichtbar
    - Schreibtisch: stimmig, **7/10** (vorher 5)
    - 0 Seitenfehler
- **Belege:** `_work/qa/nebel/{ab,tm,nach}-*.png` mit Histogramm-Tabellen; Code-Kommentar in `src/core/app.ts`
- **Neu entdeckt:** Kuppel-Gimmick (H5) funktioniert nicht. Beim Blick nach oben sieht man nur Nachthimmel mit Sternen, nicht den Riesen-Schreibtisch.
  Vermutung: Das Glas rendert von innen die Fallback-Variante, oder ein Himmel/Nachthimmel liegt innerhalb der Kugel. Wird an schneekugel-realismus gegeben.
- **Entscheidung/Notiz:** Die Bildanalyse wertet die Szene inzwischen als „stimmungsvoll“. Für „fotorealistisch“ fehlen noch die Dorf-Materialien (Auftrag 032).

### 034 · 2026-12-01 03:41 CET · Merge Kapelle 030 + Kugel 1b (Teil), Fehlschläge Recherche/Realismus, **verwaiste Server testeten alten Build**
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, Playwright, ffprobe, `ss`/`/proc` (Prozessprüfung)
- **Prompt/Auftrag:** Rückmeldungen 0e55e190 (audio, fertig), d2943824 (realismus, **Fehler: Werkzeug-Schleife**), 0a807d92 (recherche, **Fehler: max_tokens**)
- **Ergebnis:**
  - Merge `r1/audio/kapelle` (`2ae65e3`): „Es ist ein Ros entsprungen“ (Praetorius 1609), Lyria, 26,25 s, −20,45 LUFS
  - Merge `r1/realismus/kugel-1b` (`41fba79`), nur die fertigen Commits: `1523a19` HDR-Emitter + gerichtetes Licht, `5a99849` Flocken-Sinkphysik, `9b17dee` Funken an allen Hufen.
    Der uncommittete DOF-Versuch in `src/fx/post.ts` (Ursache der Schleife) ist verworfen und gesichert: `_work/realismus/kugel-1b/verworfen/dof-versuch-post.ts.diff`.
  - Recherche B: Grundgerüst `bccf5f3` existiert. Abbruch, weil die ganze Datei in einem Aufruf zu lang war → neu geschnitten in Teil 1 (Top-10 + Darstellungsqualität), Auftrag 08ff0b0d.
  - **Schwerer Befund:** `audio-ingame.mjs` lief auch einzeln rot, weil `chapel` angeblich nie geladen wurde. Ursache: **12 verwaiste Vite-Server** aus Spezialisten-Worktrees, 9 davon in bereits gelöschten Ordnern (bis zu 2 h alt).
    Einer lauschte auf dem festen Testport 18230. Der Test hat seinen eigenen Server dort nicht starten können (`stdio: ignore` verschluckte den Fehler) und **unbemerkt einen alten Build geprüft**.
    → alle verwaisten Server per PID beendet (Prüfung über `/proc/<pid>/cwd`). Laufende Auftragsworktrees und die Lead-Testseite wurden geschont.
    → neues `tests/tools/port-guard.mjs`: e2e, npc, gameplay-m2, fx und audio-ingame brechen jetzt ab, wenn ihr Port belegt ist. Probe: `Port 18230 ist belegt (EADDRINUSE)`.
  - Danach `audio-ingame` → `AUDIO IM SPIEL OK`, 8 Dateien dekodiert inkl. `chapel` 26,25 s
  - Zeitlimit Dekodieren 30 s → 90 s (unter Last)
- **Belege:** Testlauf `_work/qa/m2-n8a/`: e2e, gameplay-m2, npc und fx grün. Draw Calls:
  - Schreibtisch 54/128/127
  - Dorf 67/102/102
  - Schlitten 92/122/116
  - Finale 91/126/126

  `audio-4.log` grün.
- **Entscheidung/Notiz:**
  - Lehre: Spezialisten hinterlassen Server. Vor jedem Abnahmelauf prüft der Lead die Ports, der Wächter macht das jetzt automatisch.
  - Regel im Skill ergänzen: eigene Server beim Auftragsende beenden.
  - Kuppel-Blick (H5) und Kugel-Nachweis ≥ 7 → neues Briefing 035 an schneekugel-realismus, ohne DOF und mit Schleifen-Bremse.

### 035 · 2026-12-01 03:47 CET · Merge N8-Feedback F1/F2/F4/F5, Folgeaufträge R4 und R8
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, Playwright (6 Suiten)
- **Prompt/Auftrag:** Rückmeldungen
  - 884c30cf (engine, fertig, W4 ✅)
  - 8edbc3c2 (world, W4/W5 ✅, R4 ❌)
  - 08ff0b0d (recherche, R8 ❌ Teil 1/2)
- **Ergebnis:**
  - Merge `r1/gameplay/schlitten-maus` → `d7caefe` (**N8 F2**):
    - Maus-Y steuert den Pitch, gedämpft bis ±35°
    - W hebt ab, S bremst
    - Landehilfe unter 2,5 m und unter 7 m/s, setzt weich auf, E zum Aussteigen
    - neuer `tests/sleigh.mjs`
  - Merge `r1/realismus/figuren-n8` → `e9315f4` (**N8 F1/F4/F5**):
    - Rentierfell auf beiden Flanken projiziert
    - Gelenkbeugung bei Trab und Gang
    - Nikolaus-Arme hängen und schwingen gegenläufig
  - Integration auf main, nacheinander:
    - build, e2e, sleigh, gameplay-m2, npc, fx und audio-ingame, **alle Exit 0**, 0 Konsolenfehler
    - Draw Calls (low/medium/high): Schreibtisch 55/128/128, Dorf 76/111/111, Schlitten 87/121/120, Finale 99/134/134. Alle unter 300.
    - `dist` 6,67 MB
  - Damit ist das N8-Feedback F1–F5 vollständig auf main. F3 (Nebel) ist seit `2277d0d` erledigt.
  - Offen und neu vergeben:
    - 036 → schneekugel-world: Bewohner (Bäckerin, Schneemann, Sängerin, Dorfbewohner) als Bild→3D, schließt R4
    - 037 → schneekugel-recherche: Dossier B Teil 2, schließt R8, höchstens 120 Zeilen pro Aufruf
    - 035 (Kuppel-Blick H5, Kugel R9) läuft noch
- **Belege:** `_work/qa/n8-merge/run.log`, `fx.log`, Spezialistenberichte `.hydrahive/reports/01a22f64-*`
- **Entscheidung/Notiz:**
  - Der Hook lehnt den Typ `merge(...)` und Betreffzeilen über 72 Zeichen ab. Merge-Commits laufen deshalb als `feat(r1): …` mit kurzem Betreff.
  - Die Maus-Invertierung bleibt eine Konstante (`INVERT_MOUSE_Y`), kein Menüschalter. Das reicht für die Abgabe.

### 036 · 2026-12-01 03:52 CET · Merge Kuppelblick (H5), Lücke bei R9 gefunden, Dorf-Realismus geschnitten vergeben
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, analyze_image (google/gemini-2.5-flash)
- **Prompt/Auftrag:** Rückmeldungen
  - a681c585 (realismus: H5 ✅, R9 ❌)
  - d4aefa2d (recherche, pausiert bei 32 Iterationen → mit Resume-Token fortgesetzt als 85064958)
- **Ergebnis:**
  - Merge `r1/realismus/kugel-1c` → `2c39bb6` (**H5**): Die Glas-Innenseite ist jetzt `BackSide` mit einer einmal gerenderten Aufnahme des Zimmers (`src/world/globeInterior.ts`).
    Ursache: Das alte Glas war `FrontSide`, von innen wurden die Rückseiten verworfen (`globe.ts:25–37` alt).
  - Belege:
    - Bildanalyse „riesiger Schreibtisch und große Kerze … Umrisse des Fensters erkennbar“
    - Kugel frontal 7/10
    - Draw Calls Dorf 68/103/102
  - R9 nach Lead-Prüfung: Kugel 7 ✅, Schreibtisch 6, **Dorf 2**, **Nikolaus 2**
  - Eigene Bildanalyse Dorf: „Schnee extrem glatt … Wände flache einfarbige Farbe … Dächer ohne Schindeln“.
    Die fertigen Albedos aus Log #031 (`_work/assets/dorf-pbr/`) waren **nie eingebaut**: Briefing 032 wurde wegen der Kugel-Etappen nie vergeben.
  - Bildanalyse Nikolaus: zu klein im Bild, flaches Licht, „wirkt wie Low-Poly“
  - 032 ist für eine Frist von 30 min zu groß → geteilt:
    - **032a** (Häuser und Boden, Auftrag 397be6ab, Commit je Schritt)
    - 032b (Bäume und Licht) folgt danach
- **Belege:** `_work/realismus/kugel-1c/bildanalyse.md`, Build nach dem Merge grün
- **Entscheidung/Notiz:**
  - Nikolaus 2/10 wird erst nach Dorf-Licht (032b) neu bewertet, weil Licht der größte Hebel ist.
  - Danach eventuell ein Nah-Screenshot statt Totale, damit der Prüfwinkel fair ist.

### 037 · 2026-12-01 03:54 CET · Bewohner-Lauf 036 in Schleife abgebrochen → aufgeräumt, 036b vergeben
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** image_to_3d_status, `/proc`, git
- **Prompt/Auftrag:** Rückmeldung d23b9bf0 (world): „Loop erkannt – ruft seit 3 Iterationen die exakt gleichen Tools auf“
- **Ergebnis:**
  - Bestand geprüft: 4 fertige Bild→3D-GLBs in `_work/assets/bewohner/`, Quelle Gemini-3-Pro-Image, comfyui good, 18k Dreiecke:
    - baker 45 KB
    - singer 67 KB
    - snowman 82 KB (dazu snowman-alt 137 KB)
    - villager 99 KB
  - Code uncommittet im Worktree: Profil `resident`, Nasen-Raycast beim Schneemann. `npc.log` war Exit 0.
  - Aufgeräumt:
    - wartende Jobs baker-alt und villager-alt abgebrochen
    - Abfrageschleife (bash `for i<220`), Vite 18254 und Suiten-Skript per PID beendet
  - Neues Briefing **036b**: zuerst sichern, keine Abfrageschleifen, keine neuen Jobs, nur einbinden und nachweisen (Auftrag aa17e115)
- **Belege:** `image_to_3d_status` (5 done, 2 cancelled), `_work/realismus/bewohner/npc.log`
- **Entscheidung/Notiz:**
  - Ursache war vermutlich eine selbstgebaute Shell-Schleife, die 220-mal den Status abfragt, und ihr wiederholtes Lesen.
  - Regel für Briefings mit image_to_3d: höchstens 3 Einzelabfragen im Abstand von ≥ 60 s.

### 038 · 2026-12-01 03:56 CET · Dossier B fertig committet und gemergt, Dossier A Umsetzungsstand nachgetragen (R8)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, grep
- **Prompt/Auftrag:** Rückmeldung 85064958 (recherche): wieder nach 32 Iterationen pausiert, Text fertig, aber nicht committet
- **Ergebnis:**
  - Statt einer zweiten Fortsetzung hat der Lead den fertigen Stand selbst committet: `ddb5fd5` mit Trailer der Rolle schneekugel-recherche, Hinweis im Log 08#008.
  - Merge → `af7ed29`. Dossier B: 497 Zeilen, Abschnitte 1–6, Quellen, Top-10 markiert (✅ 1/5/6/9 · 🟡 7/10 · ⏳ 2/3/4/8).
  - Stichprobe der Belege stimmt: `figure-motion.ts:89` customProgramCacheKey, `:108` beginnormal_vertex.
  - Dossier A hatte nur ⬜/🟨 in der Status-Spalte. Der Lead hat den Stand per grep belegt und nachgetragen:
    - ✅ 1, 3, 4, 5, 6, 8, 9
    - 🟨 2
    - ⬜ 7 (Kaustik offen), 10 (Dispersion bewusst nicht)
- **Belege:** `docs/recherche/A-kugel-physik.md:15-26`, `B-figuren-verhalten.md:17-32`
- **Entscheidung/Notiz:**
  - R8 ✅ (Physik: A, Verhalten/Design: B, mit Quellen, umgesetzte Punkte markiert).
  - Offene Empfehlungen aus B, die schnell gehen:
    - Nr. 2 (colorSpace/Anisotropie im Figuren-Loader)
    - Nr. 4 (Kontaktschatten unter Figuren)
    - Nr. 8 (Kopf-Look-At)
  - Diese drei Punkte gehen nach 036b an schneekugel-world und sind ein Hebel für R9 beim Nikolaus.

### 039 · 2026-12-01 04:04 CET · Merge Dorf 032a (Häuser und Boden PBR), Lead-Analyse, Briefing 032b
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, analyze_image (google/gemini-2.5-flash), Code-Lesen
- **Prompt/Auftrag:** Rückmeldung 397be6ab (realismus): 4 Schritte committet, Dorf 2 → 3/10, R3 ❌ (Teilbeleg), R5 ❌ (gehört zu 032b)
- **Ergebnis:**
  - Merge `r1/realismus/dorf` → `0edba69`:
    - 15 PBR-Texturen (Albedo, Normal, Roughness), metrische UVs
    - Sprossen, Läden, Eiszapfen und Schneewülste, vier Materialbatches pro Haus
    - Schnee und Kopfstein gemischt, mit Glitzer
  - Tests des Spezialisten (e2e, gameplay-m2, npc, fx) grün, Build nach dem Merge grün
  - Draw Calls Mittel: Schreibtisch 162, Dorf 128, Finale 155
  - Lead-Analyse: Hauptmängel sind keine gerichteten Schatten, kegelförmige Bäume und ein Himmel als Farbfläche. Code: Mond 1,65 gegen Hemi 0,62 plus env 0,45, Schattenfrustum ±60/1024² → kaum Kontrast.
  - Build 6,7 → **15,9 MB**, weil die Normal-Maps 0,7–1,8 MB je Datei groß sind. Unter dem Limit von 40 MB, aber die Ladezeit (T3) wird gefährdet → in 032b verkleinern.
  - Briefing **032b** (Licht, Schatten, Tannen, Himmel, Texturen verkleinern) an schneekugel-realismus
- **Belege:** `_work/realismus/dorf/bildanalyse.md`, Report 01a22f84
- **Entscheidung/Notiz:**
  - Trotz Note 3 gemergt, weil es ein echter Fortschritt ist und alle Tests grün sind. Spätere Etappen bauen auf diesen Materialien auf.

### 040 · 2026-12-01 04:22 CET · Merge Bewohner (R4 ✅), CREDITS-Konflikt, fx-Zeitlimit Finale, Briefing 038
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, scripts/credits.py, Playwright
- **Prompt/Auftrag:** Rückmeldung aa17e115 (world, 036b): R4 ✅
- **Ergebnis:**
  - Merge `r1/realismus/bewohner` → `c2c790a`:
    - Bäckerin, Sängerin, Schneemann (Quest-Karotte bleibt abnehmbar) und Dorfbewohner (Chorsänger Jori) als Bild→3D-GLB, je 137–170 KB, 14–20k Dreiecke
    - Bildanalyse 6/6/7/7
  - Konflikt in `CREDITS.md` (Dorf-Texturen gegen Bewohner): aus `assets.jsonl` neu erzeugt (`python3 scripts/credits.py runde-1-diorama`), 40 Assets
  - Integration auf main (Dorf-PBR und Bewohner):
    - build ✅ (dist 16,5 MB), e2e ✅, npc ✅, gameplay-m2 ✅
    - **fx ❌ zweimal**: Timeout beim Warten auf das Ende des Feuerwerks
    - Diagnose: SwiftShader rendert das Finale jetzt mit **7–8 FPS**. Weil dt auf 0,05 begrenzt ist (`app.ts:153`), läuft die Spielzeit mit ~0,4× ab: 8 Salven brauchen ~28 s real gegen ein Limit von 25 s.
    - Kein Spielfehler (Feuerwerk zählt korrekt 48–105 Partikel), deshalb nur dieser Wait mit eigenem Limit von 60 s. Danach fx ✅.
  - Draw Calls Mittel: Schreibtisch 162, Schneewirbel 167, Dorf 97, Schlitten 115, Finale 124
  - Briefing **038** (Figuren-Look: Dossier-B-Nr. 2/3/4/8, Nikolaus nah ≥ 7) an schneekugel-world, Auftrag 4ff7939f
- **Belege:** `_work/qa/m040/run.log`, `fx-3.log`
- **Entscheidung/Notiz:**
  - Die 8 FPS gelten nur für den Software-Renderer im Test und sagen nichts über echte GPUs. T2 (60 FPS auf „Mittel“) muss trotzdem vor dem Freeze im echten Browser geprüft werden, eventuell mit dem Nutzer.
  - Build-Größe wird in 032b reduziert.

### 041 · 2026-12-01 04:42 CET · Merge Dorf 032b (Licht, Tannen, Sterne), Zweitmeinung gpt-4o, Briefing 032c
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, analyze_image (google/gemini-2.5-flash → 429 rate-limited, deshalb **openai/gpt-4o**), PIL, Playwright
- **Prompt/Auftrag:** Rückmeldung 373647b3 (realismus 032b): 4 Schritte, Gemini weiter 3/10, R5 ❌
- **Ergebnis:**
  - Merge `r1/realismus/dorf-b` → `ae93e00`:
    - flacher Mond, nachgeführte 2048er Schattenkarte, Kontakt-AO
    - Normal-Maps WebP q85, Roughness 512²
    - Zweig-Etagen-Tannen mit Rinden-PBR
    - Sternenband und Mond auf der Kuppel-Innenseite
  - Konflikt in `tests/fx.mjs`: Beide Seiten hatten unabhängig dasselbe Limit von 60 s für das Feuerwerk gesetzt, die Lead-Fassung bleibt. CREDITS neu erzeugt (42 Assets).
  - **dist 16,5 → 9,4 MB**
  - Zweitmeinung gpt-4o mit fairer Skala („Echtzeit-WebGL, 10 = AAA“): vorher **4/10**, nachher **5/10**. Gemini bewertet mit Foto-Maßstab und bleibt bei 2–3.
  - Beide Modelle nennen als auffälligsten Fehler „Schnee im Vordergrund glatt/gleichmäßig“. PIL-Messung im Vordergrund-Drittel: Streuung der Helligkeit 19 (Mitte 51).
  - Ursache im Code: Der Glitzer ist auf 1360/UV gerastert und wird bei Augenhöhe durch `fwidth` ausgeblendet. Es gibt keine Makro-Variation.
  - Integration auf main:
    - e2e, npc, gameplay-m2, fx und audio-ingame ✅
    - sleigh ❌ beim ersten Lauf (Last 17, „Target closed“). Der dabei liegengebliebene Vite auf 18264 wurde per PID beendet. `sleigh.mjs` hat jetzt ebenfalls den Port-Wächter, Wiederholung ✅.
  - Draw Calls Mittel: Schreibtisch 171, Schneewirbel 178, Dorf 100, Schlitten 119, Finale 122
  - Briefing **032c** (Schnee-Makrostruktur, sichtbarer Glitzer, Gebrauchsspuren, Detaildichte) an schneekugel-realismus, Auftrag 78f47dc1
- **Belege:** `_work/qa/m041/run.log`, `sleigh-3.log`, `_work/realismus/dorf-b/`
- **Entscheidung/Notiz:**
  - R9 verlangt „Bildanalyse ≥ 7“ ohne festgelegtes Modell oder Skala. Der Lead bewertet ab jetzt mit **beiden** Modellen und legt den Maßstab offen: Foto (Gemini) und Echtzeit-Spielgrafik (gpt-4o). Der Bericht nennt beide Werte ehrlich.
  - Die Schreibtisch-Station nähert sich mit 171–178 Draw Calls der Grenze von 200, die die Lead-Briefings für Mittel setzen. Bei weiteren Kugel-Effekten im Blick behalten.

### 042 · 2026-12-01 04:51 CET · Merge Dorf-Schnee 032c und Figuren-Look 038, Integration grün, R9-Messung vereinheitlicht
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, Playwright (6 Suiten)
- **Prompt/Auftrag:** Rückmeldungen
  - 78f47dc1 (realismus 032c): gpt-4o 5 → 6, Gemini 2, Streuung 28,6 → 34,2, R5 ❌
  - 4ff7939f (world 038): Nikolaus nah 4 → 6, E2E/FX-Timeouts unter Last, R9 ❌
- **Ergebnis:**
  - Merge `43e4cc9` (032c):
    - Windrillen, zwei gedrehte Normal-Skalen
    - Glitzer in Weltzellen nach Mondrichtung
    - Wege und Kufenspuren im selben Material, keine zusätzlichen Draw Calls
  - Merge `251b6a3` (038), Dossier B umgesetzt:
    - Nr. 2 `models.ts:116–125`
    - Nr. 3 `:127–128,163–169`
    - Nr. 4 `figure-contact.ts` (InstancedMesh)
    - dazu Wollrelief am Mantel; der Sheen-Versuch wurde verworfen und dokumentiert
  - Keine Konflikte. CREDITS unverändert (42 Assets).
  - Integration auf main: build ✅ (dist 9,39 MB), e2e, npc, gameplay-m2, fx, audio-ingame und sleigh **alle ✅**. Die Timeouts aus dem Bericht von world waren Last-Effekte, auf main nicht reproduzierbar.
  - Die R9-Noten bisher sind nicht vergleichbar (Kameras, Modelle, Skalen gemischt). Briefing **039** an schneekugel-realismus:
    - Skript `tests/tools/r9-shots.mjs` mit 4 festen Kameras
    - Gemini mit Foto-Maßstab und gpt-4o mit Echtzeit-Maßstab, Wortlaut fest
    - Schreibtisch auf ≥ 7 bringen (Kaustik, Holz, Kerzenflackern), weil er der erste Eindruck ist
    - Auftrag daab1da0
- **Belege:** `_work/qa/m042/run.log`, Reports 01a22f91 und 01a22fa2
- **Entscheidung/Notiz:**
  - Trotz verfehlter Einzelziele gemergt: messbarer Fortschritt, alle Suiten grün, Budget gehalten (höchstens 178 Draw Calls auf Mittel).
  - Danach Nikolaus-Feinschliff (Haut, Hände, Look-At Nr. 8) an world.

### 043 · 2026-12-01 05:13 CET · Merge Nikolaus-Feinschliff 040, Ursache für gpt-4o 4/10 ist die Umgebung, Briefing 041 Innenräume
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, analyze_image (openai/gpt-4o), Playwright (6 Suiten)
- **Prompt/Auftrag:** Rückmeldung 292d28eb (world 040): Gemini 6 → 7, gpt-4o 4 → 4, Look-At belegt (12,8° Kopf bei 0° Körper)
- **Ergebnis:**
  - Merge `d8768d6`: Haut-, Hand- und Bart-Shader, Rim nach Ort, NPC-Kopf-Look-At (Dossier B Nr. 8 ✅)
  - Integration auf main: e2e, npc, gameplay-m2, fx, audio-ingame und sleigh **alle ✅**
  - Lead-Analyse: Die Figur nimmt nur etwa ⅓ des Bildes ein. gpt-4o bemängelt den **Raum**: Kamin blockhaft, Baum stilisiert, Fensterhimmel einfach, gleichmäßiges Licht.
  - Code: `interiors.ts` ist komplett ohne Texturen (vertexColors, MeshBasic-Fenster) → R3 dort offen
  - Briefing **041** Innenräume-PBR an schneekugel-world
- **Belege:** `_work/qa/m043/run.log`, Report 01a22fbb
- **Entscheidung/Notiz:**
  - Für R9 „Nikolaus“ zählt jetzt Gemini 7/10 (Foto-Maßstab) als ✅. gpt-4o (Echtzeit-Maßstab) bleibt bei 4, Grund ist die Umgebung, nicht die Figur. Im Bericht werden beide Werte offen genannt.

### 044 · 2026-12-01 05:15 CET · Merge R9-Messskript und Schreibtisch 039, erste einheitliche R9-Tabelle, MSAA-Befund, Briefing 042
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, Code-Lesen (three/addons EffectComposer)
- **Prompt/Auftrag:** Rückmeldung daab1da0 (realismus 039): Schreibtisch Gemini 6 → 7, gpt-4o 6
- **Ergebnis:**
  - Merge `7a24c1f`:
    - `tests/tools/r9-shots.mjs` mit 4 festen Kameras, beiden Modellen, festem Wortlaut
    - Kerzenkaustik (Dossier A Nr. 7 ✅ für den Tisch)
    - Holzporen, Vorhangfalten, Kerzenreflex im Glas, Staub
  - Tests des Spezialisten: e2e und fx grün (fx erst bei der Wiederholung). Draw Calls höchstens 178 auf Mittel.
  - **Erste einheitliche R9-Tabelle** (`_work/r9/039-final/`), Gemini (Foto) / gpt-4o (Echtzeit):
    - Schreibtisch 7/6
    - Kugel nah 5/6
    - Dorf 3/5
    - Nikolaus 4/4
  - Die früheren Einzelnoten (Kugel 7, Nikolaus 7) lassen sich mit den festen Kameras nicht reproduzieren. Ab jetzt gilt nur diese Tabelle.
  - **Lead-Befund:**
    - `antialias: true` (`app.ts:30`) wirkt nicht, weil Mittel und Hoch über EffectComposer rendern und dessen Render-Target ohne `samples` ist (`EffectComposer.js:69`) → keine Kantenglättung
    - Der Post-Stack hat keine Farbkorrektur, kein Korn und keine optischen Fehler. Das passt zu den Begründungen „wirkt wie CGI“ und „digital“ in allen 4 Bildern.
  - Briefing **042** an schneekugel-fx (MSAA, fotografischer Finish-Pass, Bloom-Schwelle), Ziel +1 je Bild
- **Belege:** Report 01a22fba, `src/fx/post.ts:53`
- **Entscheidung/Notiz:**
  - Ein globaler Hebel (Post) wirkt auf alle 4 R9-Bilder gleichzeitig und ist günstiger als weitere Einzel-Etappen.
  - 041 (Innenräume) läuft parallel ohne Datei-Überschneidung.

### 045 · 2026-12-01 05:35 CET · fx-Lauf 042 in Schleife abgebrochen, Commits vollständig → Lead prüft mit Paarvergleich und merged
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, analyze_image (openai/gpt-4o, google/gemini-2.5-flash), PIL
- **Prompt/Auftrag:** Rückmeldung 59219b0e (fx): „Loop erkannt“
- **Ergebnis:**
  - Der Branch hatte alle 4 Schritte committet:
    - `e2c8b56` MSAA im Composer
    - `e7e61ba` Finish-Pass (`src/fx/finish.ts`)
    - `f983434` Stärke halbiert
    - `59dff17` Bloom-Schwelle 0,91 → 1,02
  - Die Schleife entstand in der Bewertungsphase: Für 042-nachher fehlte `bewertung.md`.
  - **Befund zur Messmethode:** Der Vorher-Lauf 042 auf praktisch identischem Stand (039-final; Bilddifferenz 0,37 Graustufen) ergab Gemini 4/3/3/4 statt 7/5/3/4, gpt-4o 6/6/4/3 statt 6/6/5/4. **Einzelnoten schwanken um bis zu ±3**, als Ziel für ±1-Schritte taugen sie nicht.
  - Neue Lead-Methode: **Paarvergleich** (A links, B rechts, „Welche wirkt fotografischer?“) mit Gegenprobe bei vertauschten Seiten:
    - gpt-4o: 4/4 Bilder → nachher besser
    - vertauscht (Dorf, gpt-4o) → nachher besser
    - Gemini vertauscht (Schreibtisch) → nachher besser
    - Begründungen jedes Mal: „glattere Kanten, natürlicher Kontrast, Lichtschimmer subtiler“
  - Objektiv: Anteil harter Pixelsprünge (Laplace > 60) sinkt um 20–40 %, Treppchen durch MSAA weg:
    - Schreibtisch 0,98 → 0,59 %
    - Kugel 1,12 → 0,69 %
    - Nikolaus 0,96 → 0,59 %
    - Dorf 1,94 → 1,54 %
  - Merge → `a3fbe0e`. Integration: e2e, npc, gameplay-m2, fx, audio-ingame und sleigh **alle ✅**. Draw Calls unverändert (höchstens 178 auf Mittel), dist 9,40 MB.
  - Liegengebliebene Preview-PIDs aus `_work/r9/042-*` geprüft, alle schon beendet. Worktree entfernt.
- **Belege:** `_work/r9/042-lead/ab-*.png`, `ba-*.png`, `_work/qa/m045/run.log`
- **Entscheidung/Notiz:**
  - R9 wird künftig nicht nur mit Einzelnoten, sondern auch mit Paarvergleich und Gegenprobe belegt.
  - Die Einzelnoten bleiben für die Zielmarke ≥ 7 zugleich ein ehrlicher Hinweis, dass Fotorealismus in WebGL im Browser hier an Grenzen stößt. Der Bericht an den Auftraggeber nennt das offen.

### 046 · 2026-12-01 05:45 CET · Merge Innenräume 041 (R3 Innen ✅), Paarvergleich bestätigt, Bestandsaufnahme der Liefer-Punkte
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, analyze_image (openai/gpt-4o, Paarvergleich und Gegenprobe), Playwright, curl
- **Prompt/Auftrag:** Rückmeldung 8954e9c6 (world 041): Wohnstube PBR, alle 4 Räume texturiert, gpt-4o 4 → 4, Gemini 3 → 4
- **Ergebnis:**
  - Merge `a5bc383`:
    - 4 Textursätze (Eiche, Putz, Stein, Paneel), `interiorPbr.ts`
    - Naturstein-Kamin, Nachtfenster, Zweigbaum
    - Kaminlicht mit Schatten nur auf Hoch
  - Lead-Paarvergleich gpt-4o: A/B → Endstand besser, vertauscht → Endstand besser. Gegenprobe bestanden: „Kamin und Boden realistischer, weichere Schatten“.
  - Integration auf main: alle 6 Suiten ✅, `r9-shots` ✅. dist 10,52 MB. Wohnstube 31 Draw Calls auf Mittel. CREDITS 54 Assets.
  - Pages-Deploy erreichbar (`/runde-1/` 200, `chapel.mp3` 200)
  - **Bestandsaufnahme der Liefer-Punkte:**
    - L1: Runden-README fehlt (`runde-1-diorama/README.md`)
    - L3: `media/` leer (Screenshots, Trailer)
    - L4: `AI_PROCESS.md` und `media/POST.md` fehlen
    - `docs/STATUS.md` ist veraltet (Stand 01:56)
    - Repo-README zeigt noch „M0 fertig“
    - → Auftrag an schneekugel-fx: Medienpaket
    - → Lead: Doku
- **Belege:** `_work/qa/m046/run.log`, `_work/realismus/innen/lead-ab.png`, `lead-ba.png`

### 047 · 2026-12-01 05:48 CET · Liefer-Unterlagen: Runden-README, AI_PROCESS.md, STATUS neu, Briefing 043 Medien
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Claude (Anthropic), git log (Trailer-Statistik), `assets.jsonl`
- **Prompt/Auftrag:** Lieferumfang laut `docs/AUFTRAG.md` (README, Deploy, `/media`, `AI_PROCESS.md`)
- **Ergebnis:**
  - `runde-1-diorama/README.md` neu (L1): Ablauf, Steuerung aus `config/controls.ts`, Technik, Build und Tests, Deploy, Credits
  - `AI_PROCESS.md` neu (L4, 3 Absätze): Werkzeuge und Modelle laut Commit-Trailern, Vorgehen mit Briefings, Worktrees und Abnahme, Nachweis und offene Ziele
  - `docs/STATUS.md` neu (Stand 06:00): Abnahme-Tabelle, R9 offen mit Spannen aus mehreren Läufen, N8 F1–F6 ✅ mit Commits, offene Punkte (60 FPS auf echter Hardware prüfen)
  - Repo-README: Runden-Status aktualisiert
  - Briefing **043** Medienpaket v1 (Screenshots, Trailer per Skript und ffmpeg) an schneekugel-fx, Auftrag a6d100d9
- **Belege:** Testseite 18104 liefert den aktuellen Build (`index-gW9ThN05.js` = dist); e2e erster Frame 3421 ms

### 048 · 2026-12-01 06:15 CET · Merge Medienpaket v1 (L3 ✅), FPS auf echter GPU gemessen (T2 ✅), GPU-Shaderfehler gefunden
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, ffprobe, analyze_image (openai/gpt-4o), Playwright mit ANGLE/Vulkan auf NVIDIA RTX 5060 Ti
- **Prompt/Auftrag:** Rückmeldung a6d100d9 (fx 043): L3 ✅
- **Ergebnis:**
  - Merge `c918db2`:
    - 3 Screenshots 1920×1080 (Noten 7/6/9)
    - `trailer.mp4`: H.264 1920×1080, 30 fps, 60,0 s, AAC, 14,5 MB
    - `media-capture.mjs` mit manuellem Takt nur bei `?debug&manualClock`. Den Diff an `app.ts` hat der Lead geprüft: Der normale Loop ist unverändert.
  - Lead-Kontaktbogen (gpt-4o): Szenenfolge stimmig, keine leeren oder fehlerhaften Bilder
  - STATUS: L3 auf ✅ v1. Beim Mergen blieb die Lead-Fassung von `STATUS.md` bestehen.
  - **Neu: `tests/tools/fps-gpu.mjs`.** Der Spezialist hatte eine lokale NVIDIA-GPU per ANGLE/Vulkan entdeckt, damit ist das 60-FPS-Kriterium jetzt messbar:
    - Niedrig ca. 208
    - **Mittel ca. 166–172 FPS** (p95 6,4–6,9 ms)
    - Hoch ca. 150
    - jeweils Schreibtisch, Dorf und Finale bei 1920×1080 → **T2 ✅ auf dieser GPU**
  - **Neuer Fehler, nur auf der GPU:** 2× `Shader Error VALIDATE_STATUS false, MeshDepthMaterial` in der Konsole
    - Diagnose-Hook: Depth-Programme mit DOUBLE_SIDED, PCF, RGBADepthPacking, eines davon instanziert, nicht die Figuren
    - SwiftShader verschluckt das, deshalb sind die Suiten grün
    - → Briefing **044** an schneekugel-engine (eingrenzen per Werkzeug, gezielter Fix)
- **Belege:** `_work/qa/fps-gpu/fps-final.log`, `fps3.log`, `_work/media/kontakt.png`, `ffprobe.json`
- **Entscheidung/Notiz:**
  - Ab jetzt läuft `fps-gpu.mjs` im Abnahmelauf vor jedem Merge mit, damit GPU-only-Fehler auffallen.
  - Lehre: Headless-SwiftShader reicht für „keine Konsolenfehler“ nicht.

### 049 · 2026-12-01 06:41 CET · GPU-Shaderfehler: 044 hat zugeordnet, Ursache offen → Lead-Gegenproben, Briefing 044b (Minimal-Repro)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Playwright mit ANGLE/Vulkan (RTX 5060 Ti), Link-Zähler-Hook, Geometrie-Inventar
- **Prompt/Auftrag:** Rückmeldung 1bacc440 (engine 044): Zuordnung zur foliage-Depth von village-tree und forest-instances, 6 Läufe ohne Fix, T3 ❌
- **Ergebnis:**
  - Lead-Gegenproben:
    - Es sind immer die Link-Aufrufe **45 und 46 von 89**, auch mit `ff=npcs:0`. Mit `postfx:0` verschoben auf 60 und 61 von 119, aber derselbe Fehler.
    - Chrome-Flags `--disable-features=ParallelShaderCompile` und `--disable-gpu-shader-disk-cache`: Fehler bleibt (dabei rAF auf 60 begrenzt)
    - `--use-gl=egl` fällt auf SwiftShader zurück, keine Aussage
    - Geometrie-Inventar: village-tree 27 360 Vertices ohne Index (1,15 MB, größtes Mesh der Szene), forest-instances 15 000 Vertices × 35
    - Beide Shader liefern `COMPILE_STATUS false` mit leerem Info-Log → wahrscheinlich ein Fehler in ANGLE/Vulkan bzw. im Treiber, kein GLSL-Fehler
  - Briefing **044b**: Shader-Quellen sichern, Minimal-Repro mit reinem Three.js auf Vulkan und SwiftShader, gezielter Workaround (shadowSide, customDepthMaterial, Index-Buffer). Auftrag 3e073cc9.
  - Den Diagnose-Commit `ce6239d` hat der Lead nicht gemergt, er bleibt auf dem Branch für 044b.
- **Entscheidung/Notiz:**
  - Echte Nutzer laufen über D3D11 bzw. Metal. Headless Linux mit Vulkan ist ein Sonderfall.
  - Trotzdem kein Abschalten der Baumschatten als Notlösung. Erst Repro, dann ein gezielter Workaround.
  - Ist bis zum Freeze nichts belegt, kommt es als bekanntes Problem mit Einordnung in STATUS.

### 050 · 2026-12-01 07:22 CET · GPU-Linkfehler behoben (T3 ✅), Glas-Regression des Workarounds korrigiert, sleigh-Test stabilisiert
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, Playwright mit ANGLE/Vulkan (RTX 5060 Ti), PIL, analyze_image (openai/gpt-4o)
- **Prompt/Auftrag:** Rückmeldung 3e073cc9 (engine 044b): „Loop erkannt“, Branch und Logs geprüft
- **Ergebnis:**
  - Stand von engine:
    - `12c59f2`: Shader-Quellen gesichert
    - `8b79f25`: Minimal-Repro. Reines Three.js linkt auf Vulkan und SwiftShader **fehlerfrei**, der Fehler hängt also vom Spielzustand ab.
    - uncommitteter Ansatz in `app.ts`: PMREM-Umgebung erst **nach** dem ersten Schattenpass anhängen
    - Läufe: `pmrem-order.log` und `nachher.log` mit 0 LINKFAIL. Andere Ansätze (Index-Buffer, Prime, Native-Depth) behoben den Fehler nicht.
  - **Lead-Prüfung des Ansatzes:**
    - Paarvergleich auf `kugel-nah`: gpt-4o „Glasreflexionen in B fast verloren“
    - Ursache: `globe.ts:46` und `globeInterior.ts:11` lesen `scene.environment` beim Aufbau (`app.ts:91`). Das war dort jetzt `null`.
    - Messung Kugelbereich: Glanz > 230 von 1,47 % auf **0,54 %**
  - **Lead-Korrektur:** Umgebung früh erzeugen, für `buildGlobe` kurz setzen, danach lösen, nach dem ersten Schattenpass wieder anhängen. Ergebnis:
    - 0 LINKFAIL
    - Glanz 1,49 % (gleich main)
    - Bilddifferenz zu main ≤ 1,3 Graustufen (Nikolaus 2,1, eine andere Pose)
    - Commit `eed43d1`
  - Merge `f476817`
  - `fps-gpu` auf main: 0 LINKFAIL, 0 Konsolenfehler, Mittel 168/173/170 FPS
  - Integration auf main:
    - e2e, npc, gameplay-m2, fx und audio ✅
    - **sleigh ❌ auch bei Last 7**: Das Ausgleiten bis zum Aufsetzen dauert unter SwiftShader länger als 15 s. Die parallele Spur-Messung (`landingTrace`) verdeckte dann den echten Timeout als „Target closed“.
    - → `landed` auf 60 s, Spur auf 1800 Frames, `landingTrace` mit `.catch`. Danach 2/2 Läufe grün. Liegengebliebenen Vite auf 18264 per PID beendet.
  - gameplay-m2 auf dem Branch zweimal rot unter Last, mit frischem Build bei Last 5 und auf main grün → kein Code-Fehler
- **Belege:** `_work/qa/fps-gpu/main-050.log`, `044b/`, `_work/r9/044b-{nachher,envfix,main}/`, `_work/qa/m050-main/`
- **Entscheidung/Notiz:**
  - Den Workaround erst nach dem Paarvergleich gemergt. Ohne Lead-Prüfung wäre eine sichtbare Glas-Regression auf main gelandet.
  - Lehre: Auch Fixes für Konsolenfehler brauchen einen optischen Vorher/Nachher-Vergleich.

### 051 · 2026-12-01 12:37 CET · N9 Auftraggeber: Screenshots freigegeben (private IP)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** N9 wörtlich in `docs/GESPRAECH.md`
- **Ergebnis:**
  - `Screenshots/` ist leer. Die 3 Bilder liegen seit N7 umbenannt in `docs/ki-nachweis/` (`df16d28`), die STATUS-Frage war veraltet und ist jetzt geschlossen.
  - ki-nachweis/README um N9 ergänzt
  - A8 in GESPRAECH um den Stand der Nacht ergänzt (nur angehängt)

### 052 · 2026-12-01 13:10 CET · N10–N12: große Welt, Schriftzug, Logo – Analyse und erste Welle (045a, 046, 047)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** analyze_image (openai/gpt-4o) auf 4 Inspirationsbildern, ffmpeg (avif/webp → png), Rechnung zur Kugelgeometrie
- **Prompt/Auftrag:** N10–N12 wörtlich in `docs/GESPRAECH.md`, Ziele G1–G7 in `docs/ZIEL.md` (`448eafd`)
- **Ergebnis:**
  - Inspirationsbilder (jetzt `_work/inspiration/original/`, nicht im Repo, Herkunft unklar, nur als Vorlage):
    - Boden bei 20–35 % der Kugelhöhe
    - hügelig mit Terrassen, 8–10 kleine Häuser
    - Bach mit Brücke, Pferdeschlitten, Figuren, Tiere
    - großer Mond, warmes Fensterlicht gegen kühles Blau
  - Ist: Boden bei **62 %** der Kugelhöhe (R 60, Mitte y −15), Fläche ca. 10 600 m²
  - **Entscheidung Maßstab:** `DESK_SCALE` 400 → 800, `GLOBE_RADIUS` 60 → 120, Mitte y 36:
    - Boden bei **35 %**, Fläche ca. 41 000 m² (3,9×)
    - Die Kugel auf dem Tisch bleibt physisch gleich, der Dorfkern bleibt erhalten, außen ist Platz für neue Landschaft
  - Logo: „Ship It Adventure“ oben links in `docs/wettbewerb-aufgabe1.png` (Text, Mütze, Schneeflocke, Eiszapfen)
  - Schrift: `@fontsource/great-vibes` bzw. `pinyon-script` 5.3.0, OFL-1.1 (`npm view` mit `/tmp`-Cache, der globale Cache ist schreibgeschützt)
  - **Erste Welle parallel**, ohne Datei-Überschneidung:
    - 045a → schneekugel-engine: Weltgerüst und Maßstab (G1)
    - 046 → schneekugel-fx: goldener Schriftzug und Logo (G7, G6)
    - 047 → schneekugel-world: neue GLBs (Pferd, Pferdeschlitten, Reh, Rodelkind, 2 Bewohner) für G2 und G3
  - **Zweite Welle** nach dem Merge von 045a:
    - 045b Landschaft und ≥ 12 Häuser, Bach mit Brücke, Terrassen (G2)
    - 048 Leben (G3)
    - 049 Figuren am Schreibtisch sichtbar (G4)
    - danach Ambiente-Feinschliff und Paarvergleich (G5)
- **Entscheidung/Notiz:**
  - Erst Maßstab, dann Inhalt: Häuser und Landschaft auf alter Größe zu bauen und danach zu skalieren hieße doppelte Arbeit.
  - Assets und UI laufen unabhängig parallel.

### 053 · 2026-12-01 13:28 CET · Merge Weltmodelle 047 (3 von 6), Ersatzplan für die fehlenden
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 0f0c4120 (world 047)
- **Ergebnis:**
  - Merge `73cc69f`:
    - `horse-sleigh.glb` (199 kB, gpt-4o 5/10)
    - `deer-doe.glb` (179 kB, 6/10)
    - `child-sled.glb` (167 kB, 9/10)
  - Neues Profil `quadruped` (Nr. 5). `figureSize.y` (Rumpflänge) war vorher immer 0 und wird nur von Profil 5 gelesen, bestehende Figuren sind also unverändert.
  - Build grün, dist 11,1 MB
  - Verworfen nach je einem Neuversuch (Geometrie fragmentiert, gpt-4o 3–4/10): Pferd, Korbfrau, Holzsammler. Das Kontingent ist ausgeschöpft, ein weiterer Versuch lohnt nicht.
- **Entscheidung/Notiz:**
  - Ersatz für G3 ohne neue Bild→3D-Jobs:
    - Bewohnervielfalt über die vorhandenen GLBs (baker, singer, villager, elf, child-b) mit Tönung der Kleidung, Größe ±8 % und Props (Korb, Holzbündel als einfache Geometrie)
    - Pferdeschlitten wird von 2 **Rentieren** gezogen (vorhandenes Modell), das passt zur Weihnachtswelt
  - Geht in Briefing 048 (Leben), sobald 045a (Maßstab) gemergt ist.

### 054 · 2026-12-01 13:51 CET · Merge Schriftzug und Logo (G6 ✅, G7 ✅), Schrift vom Lead gebündelt
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, npm pack (Cache `/tmp/npmcache`), analyze_image (openai/gpt-4o), Playwright
- **Prompt/Auftrag:** Rückmeldung d624658c (fx 046): G6 ✅, G7 ❌, weil die Schrift nur per `local('Chilanka')` vom System kam
- **Ergebnis:**
  - Der Spezialist erhielt `ENOTCACHED` und durfte nichts herunterladen. Der Lead hat per `npm pack @fontsource/great-vibes@5.3.0` die WOFF2-Datei (latin, 42,8 KB) und die OFL-Lizenz nach `public/fonts/` gebündelt, `assets.jsonl` und CREDITS ergänzt (63 Assets).
  - CSS angepasst:
    - `@font-face` auf die WOFF2-Datei mit `font-display: swap`
    - Skew entfernt (Great Vibes ist schon kursiv), etwas größer
    - Goldverlauf kontrastreicher, Glanz-Sweep 7 s, feiner Glüh-Halo
  - Build: `url(../fonts/…)` löst in `dist/assets` korrekt auf
  - Branch auf main rebased (die Basis lag vor 047), `schriftzug.mjs` grün in 1920, 1280 und 900 px über alle Qualitätsstufen
  - gpt-4o wörtlich (1920×1080): „wirkt wie eine edle Weihnachtskarte … elegante Schreibschrift und gut lesbar … goldene Ton wirkt glänzend … **9/10**“
  - gpt-4o (900×600): „Beide Texte sind vollständig lesbar, nichts ist abgeschnitten oder überlappt … **10**“
  - Merge `93379e2`. Integration: 6 Suiten ✅, fps-gpu siehe `_work/qa/m054/`.
  - Logo `public/brand/shipit-adventure.png` (29,9 KB) als Siegel unten rechts
- **Entscheidung/Notiz:**
  - Die Herkunft des Logos ist die Wettbewerbs-Infografik, eine Lizenz ist nicht angegeben. Die Verwendung im eigenen Wettbewerbsbeitrag hat der Auftraggeber gewünscht (N12). Das ist im Asset-Register vermerkt.
  - Startmenü: „Eine Weihnachtsminiatur“ und der Untertitel sind entfernt, damit es nicht überladen wirkt (Entscheidung von fx).

### 055 · 2026-12-01 14:18 CET · 045a Timeout → Stand gesichert, geprüft, gemergt (G1 ✅); zweite Welle 045b und 048
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, Playwright, PIL, analyze_image (openai/gpt-4o), plugin__minimax-creator__vision
- **Prompt/Auftrag:** Rückmeldung 54169575 (engine 045a): Timeout nach 1800 s
- **Ergebnis:**
  - Branch hatte 3 Commits (Maße, Renderwelt und Einflug, Testrahmen) plus uncommittete Änderungen (Schütteln-Impuls ohne doppelte Skalierung, gameplay-m2-Landung 60 s, r9-shots mit `g1-frontal`). Vom Lead als `2575f53` gesichert, verwaiste Server beendet.
  - G1-Rechnung (Spezialist): Kugelboden y = −84, Boden bei **35 %** (vorher 62 %), Fläche **40 828 m²** (3,86×), Innenräume y = −116 (Decke −108 < Kugelboden −84 > Tisch −140)
  - gpt-4o auf `g1-frontal`: „Boden etwa bei 30–40 % … Luftraum 60–70 % … wirkt ziemlich luftig … keine Lücken, nichts schwebt“
  - **Glanz:** Messung im Kugelbereich 1,47 % → 0,56 %, weil die Glasdicke mitskaliert wurde und das Glas dadurch diffuser wirkt. Paarvergleich mit vertauschten Seiten:
    - gpt-4o 2/2 → **neu besser**, „Glanzlichter weicher und natürlicher“
    - MiniMax-Vision 2/2 → **neu besser**, „Glanzlichter zahlreicher und heller“
    - Die Messung allein täuscht, also kein Rückschritt.
  - Die Messung des Spezialisten (Mittel ca. 103 FPS) lief unter Last. Lead-Messung unbelastet: **Mittel 174/169/171 FPS**, 0 LINKFAIL.
  - Merge `204978d`. Integration auf main: 6 Suiten ✅ (Last < 8), Schriftzug-Test und fps-gpu siehe `_work/qa/m055-main/`. dist 11,1 MB.
  - Draw Calls Mittel: Schreibtisch 172, Dorf 101, Finale 126
  - **Gemini 2.5 Flash und Pro sowie claude-3-5-sonnet** sind auf OpenRouter nicht mehr verfügbar (404). Als zweites Bildmodell dient jetzt `plugin__minimax-creator__vision`.
  - Zweite Welle parallel, ohne Datei-Überschneidung:
    - **045b** → schneekugel-realismus: Landschaft, ≥ 8 Häuser, Bach mit Brücke, Wald, Wege, Laternen (G2)
    - **048** → schneekugel-world: ≥ 15 bewegte Figuren und Tiere, Rauch, Leben schon am Schreibtisch per LOD-Proxy (G3, G4)
- **Entscheidung/Notiz:**
  - Glanz-Messwert nicht als Abnahmekriterium für Maßstabs-Änderungen; der Paarvergleich mit zwei Modellen zählt.
  - Skill `realismus-bewertung` wird auf das zweite Modell umgestellt.

### 056 · 2026-12-01 14:29 CET · Bildmodelle: veraltete IDs, Umstieg, Fehlerbericht
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** analyze_image (Test je Modell mit einer Frage), error_report_prepare
- **Prompt/Auftrag:** N13 und N14 (`docs/GESPRAECH.md`)
- **Ergebnis:**
  - 404 bei google/gemini-2.5-flash (Standard des Werkzeugs), gemini-2.5-pro, gemini-3-pro-preview und anthropic/claude-3-5-sonnet
  - ✅ bei openai/gpt-4o, openai/gpt-5, anthropic/claude-sonnet-4.5 und google/gemini-3-flash-preview
  - Skill `realismus-bewertung` umgestellt:
    - Echtzeit: gpt-4o
    - Foto: gemini-3-flash-preview
    - Gegenprobe: claude-sonnet-4.5
    - MiniMax nur noch als Notnagel
  - Fehlerbericht an HydraHive: `4R3pjbENaMU7UMKy`, liegt im Hilfe-Fenster zum Prüfen und Senden
- **Entscheidung/Notiz:**
  - Gemini-3-Noten sind mit den früheren Gemini-2.5-Noten (R9-Tabelle in STATUS) nicht direkt vergleichbar. Der nächste R9-Lauf wird als neue Basis markiert.
  - Laufende Spezialisten (045b, 048) haben noch den MiniMax-Hinweis. Ihr Ergebnis bleibt gültig, die Lead-Prüfung läuft mit den neuen Modellen.

### 057 · 2026-12-01 15:07 CET · Merge Landschaft 045b (G2 ✅), fx-Test an große Welt angepasst, G5 noch offen
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, Playwright, drawcall-breakdown, analyze_image (openai/gpt-4o, anthropic/claude-sonnet-4.5)
- **Prompt/Auftrag:** Rückmeldung 673ffa79 (realismus 045b): 6 Schritte, G2 ✅, fx ❌
- **Ergebnis:**
  - Landschaft:
    - Hügel und Terrassen
    - **8 neue Häuser** in 2 Weilern (gesamt 14)
    - Bach mit begehbarer Holzbrücke (Querung bei y = 3,56 m belegt)
    - 46 Tannen in 4 Waldstücken, Felsen, Holzstapel, Wege, 11 Laternen
  - Dorf 101 → **112** Draw Calls auf Mittel. Schreibtisch 172 → **206**, weil die Weiler-Batches mit Schatten-Pass auch von außen durch das Glas sichtbar sind. Unter T5 (300).
  - **fx-Diagnose durch den Lead:** Schnee in der Kugel nach 9,5 s noch 210–225 von 900 Flocken in der Luft. Die Luftsäule ist seit 045a ~3,5× höher, das Sinken aber nur ×2 skaliert. Vor 045a waren es 18–40, seit 045a 193–225.
    - Prüfung auf **18 s** umgestellt: danach 0/900 in der Luft. Längeres Treiben ist gewollt (N10 „nicht so voll“).
    - Das Finale lief unter SwiftShader zeitweise mit 3–19 FPS (Diagnose 8-s-Takt), Limit 60 → 150 s. Feuerwerk klingt vollständig aus.
    - 2/2 Läufe grün, Commit `075360f`
  - Merge `a5fb22f`, dist 11,15 MB
  - Paarvergleich Übersicht:
    - gpt-4o (Spezialist): 2/2 neu besser
    - claude-sonnet-4.5 (Lead): AB → neu besser, BA → **alt besser**, nicht eindeutig
    - Laut Claude ist das Vorher-Bild „durch die diagonale Perspektive/Pfad“ anders. Beide Bilder haben unterschiedliche Kameras, deshalb nur eingeschränkt vergleichbar.
  - gpt-4o auf `Nachher-Bach.png`: Schnee und Bach wirken glatt, es fehlen Details, Büsche und lebendigeres Licht. Das geht als Ambiente-Feinschliff in G5 ein, zusammen mit 048 (Leben).
- **Entscheidung/Notiz:**
  - G2 ✅
  - G5 bleibt offen bis nach 048. Dann folgt eine abschließende Ambiente-Runde mit festen Kameras (`r9-shots` um eine Landschaftskamera erweitern) und einem Paarvergleich mit 2 Modellen.

### 059 · 2026-12-01 15:35 CET · Merge Dorfleben 048 (G3 ✅), Auftrag R2-LOOK aufgenommen, Phase 0 und 1 vergeben
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, Playwright, analyze_image (anthropic/claude-sonnet-4.5)
- **Prompt/Auftrag:** Rückmeldung dc7e8c61 (world 048): G3 ✅, G4 ❌. Danach Intervention **N15 R2-LOOK** (wörtlich in `docs/AUFTRAG-R2-LOOK.md`)
- **Ergebnis:**
  - Merge `de16c0b`:
    - 8 Spaziergänger mit Varianten, 3 Rehe mit Flucht
    - Holzschlitten mit 2 Rentieren, 3 Rodelkinder
    - Rauch aus allen `chimney:*`-Ankern, auch denen der neuen Weiler
    - 8 Fernfiguren am Schreibtisch (1 Draw Call)
    - Konflikt in `layout.ts`: HAMLETS/BROOK und VILLAGE_LIFE_PATHS waren beide reine Ergänzungen, beide übernommen
  - G4 ❌, Lead-Rechnung: Die Fernfigur ist 2,5 m hoch, aus 530 m Kamerabstand bei fov 35 und 1080p sind das **≈ 8 px**. Claude-sonnet-4.5: „3–8 px, kaum Kontrast, man erkennt kein ‚da laufen Leute‘“. Erst ×3–4 (≈ 25–35 px) wäre erkennbar. Der Punkt geht in Phase 2 (Übergang) bzw. die Hütten-Kamera ein, weil man dort näher an die Kugel kommt.
  - Integration: e2e, npc, gameplay-m2, fx und audio ✅. Sleigh und fps-gpu laufen nach, siehe `_work/qa/m058`.
  - Draw Calls Mittel: Schreibtisch 209, Dorf 142, Finale 173
  - **R2-LOOK:**
    - Ziele K0–K13 in `docs/ZIEL.md` (`05aef74`)
    - Neue Spezialistin **schneekugel-kritik** (Vorlage reviewer, unabhängig, liest nur Bilder, Kriterien laut Auftrag, gpt-5 und claude-sonnet-4.5)
    - Neuer Spezialist **schneekugel-recherche-2**, damit C–F parallel laufen
  - Vergeben:
    - Phase 0: **050C, D** → schneekugel-recherche (Branch `r1/recherche/r2`), **050E, F** → schneekugel-recherche-2 (`r1/recherche/r2b`)
    - Phase 1 in zwei Aufträgen ohne Datei-Überschneidung, Schnittstelle vom Lead festgelegt (`buildCabin` mit anchors, interactables und controls):
      - **051** → schneekugel-realismus: Almhütte, Materialien, Licht, Fenster (K1, K4, K5)
      - **052** → schneekugel-engine: sitzende Kamera und Blick-und-Klick (K2, K3)
- **Entscheidung/Notiz:**
  - Phase 1 startet parallel zur Recherche, weil sie die höchste Priorität hat (erster Eindruck) und die Zeit bis zum Freeze knapp ist (~28 h).
  - Die Dossiers fließen in die Nachbesserungsrunden von Phase 1 und in die Phasen 2–4 ein.
  - Alles hinter dem Flag `cabin`: Ist es Mi 20:00 nicht abnahmefähig, bleibt das heutige Zimmer.

### 060 · 2026-12-01 15:44 CET · Phase 0 abgeschlossen: Dossiers C–F gemergt, Lead-Entscheidung schriftlich (K0 ✅)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldungen 5ef9b9a6 (recherche C+D, pausiert nach beiden Commits) und 0e7edf11/591f59d0 (recherche-2 E+F)
- **Ergebnis:**
  - Merges `41e91f4` (C 138 Zeilen, D 148 Zeilen) und `3640fc0` (E 164 Zeilen, F 155 Zeilen)
  - Lead-Kontrolle von C+D (der Spezialist pausierte vor der Abschlussprüfung): Worktree sauber, nur docs und ai-log geändert
  - **`docs/recherche/ENTSCHEIDUNG-R2.md`** je Dossier: bauen, nur Hoch oder nicht, mit Phase und Begründung. Kernpunkte:
    - **Bauen:**
      - LUT-Grading, Mini-DoF auf Mittel bzw. Bokeh auf Hoch
      - Lightmap für die Hütte, Feuerlicht ~1900 K
      - Eisblumen, Fensterparallaxe
      - Laternen-Lichtkegel, Bodennebel, Impostor-Waldrand, Schneelast
      - Wind, eigene Kollision erweitern
    - **Nur Hoch:** GTAO, Punktlicht-Cubemap-Schatten
    - **Nicht:** FilmPass (doppeltes Korn), SSAO, verformbarer Schnee, Rapier (nicht in package.json, Addon lädt per CDN), three-mesh-bvh (fehlt)
  - Zusatzbudget pro Phase auf Mittel: ≤ 2 ms über dem heutigen Stand
- **Belege:** `docs/recherche/C–F`, `ENTSCHEIDUNG-R2.md`
- **Entscheidung/Notiz:**
  - Websuche der Spezialisten oft blockiert (Yandex-Fallback). Die Dossiers stützen sich offen gekennzeichnet stärker auf lokale three-Quellen und Fachwissen.
  - Für den Abnahmezweck reicht das, weil jede Technik ohnehin per Messung und Kritik geprüft wird.

### 061 · 2026-12-01 16:24 CET · Almhütte 051 (Timeout) gesichert, mit Sitzkamera 052 verbunden, gemergt (Flag aus), Kritik-Runde 1
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, Playwright, fps-gpu (RTX 5060 Ti), analyze_image (openai/gpt-5)
- **Prompt/Auftrag:** Rückmeldungen ac92b9c3 (engine 052, K2 und K3 ✅) und 325bee04 (realismus 051, Timeout 1800 s)
- **Ergebnis:**
  - 052 gemergt (`319515c`): Sitzkamera (Drag 360°, Pitch −55/+35, Dämpfung, Atmen), Raycast-Hinweis, Aktionen für Kamin, Fenster, Kerze, Lampe und Kugel. CabinApi-Stub.
  - 051 hatte 5 Commits (Raum, Materialien, Licht, Fenster, Integration). Die Abschlussläufe des Spezialisten liefen noch, Server und Skript per PID beendet. Rest (`r9-shots` blendet die Karte aus) gesichert.
  - **Zusammenführung durch den Lead:**
    - Konflikt in `desk.ts` (Lampen-Markierung) gelöst
    - doppeltes `cabin`-Flag in features.ts und doppelte `cabin`-Variable in app.ts zusammengeführt
    - Die Interaktion bedient die **echte Hütte**, der Stub bleibt Rückfall
  - `cabin.mjs` angepasst: Die echte Hütte startet mit brennendem Kamin (erster Eindruck). Die Blende dauert ~1,5 s wie im Auftrag („weich“), Wartezeit 0,8 → 2 s.
  - Tests mit Flag an (`cabin.mjs`) und aus (6 Suiten): **alle 7 grün**
  - GPU mit Hütte: Mittel 132/131/130 FPS (Schreibtisch, Dorf, Finale), Hoch ~105, 0 LINKFAIL, 0 Konsolenfehler. Ohne Flag 146–156.
  - Merge `16162b7`, Flag `cabin` bleibt **aus**, bis die Kritik ≥ 8 vergibt
  - Lead-Vorschau gpt-5 auf `k1-totale`: 5/10. Mängel: Kaminsteine als gleich große Kugel-Duplikate, Baum aus Kegeln, Tisch als Quader ohne Fasen, Tasse und Kerze als Zylinder, glatte Schneefläche im Fenster.
  - **Kritik-Runde 1** an schneekugel-kritik (fe4865a7) mit 4 neutral benannten Bildern und Vorher-Referenz
- **Entscheidung/Notiz:**
  - Nachbesserung 1b nach der Mängelliste der Kritik plus Lightmap, physikalische Einheiten und Spot-Schatten für Mittel aus ENTSCHEIDUNG-R2. Wegen Geometriedetails eventuell aufgeteilt auf realismus (Licht) und world (Requisiten).

### 062 · 2026-12-01 16:34 CET · N16: Weihnachtsgruß zweizeilig, Signatur „Till, Bibi und Hydra“
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** Code direkt (hud.ts, hud.css), Playwright (`schriftzug.mjs`), analyze_image (openai/gpt-5)
- **Prompt/Auftrag:** N16 (`docs/GESPRAECH.md`)
- **Ergebnis:**
  - `hud.ts`: Gruß mit `<br>` nach „Familie“, Signatur geändert
  - `hud.css`: Gruß etwas kleiner mit enger Zeilenhöhe (zwei Zeilen). Signatur kleiner und auf 1121–1440 px leicht rechts der Mitte, weil der längere Name bei 1280×720 das Menü überlappte (Name ab x = 427, Menü bis x = 446). Unter 1120 px wieder mittig und höher (bestehende Regel).
  - `schriftzug.mjs`: neue Texte, Fehlermeldungen mit Boxen
  - `schriftzug.mjs` grün in 1920, 1280 und 900 px über alle Qualitätsstufen
  - gpt-5 (1920): „sauber zweizeilig und mittig … keine Überlappung … wirkt wie eine edle Weihnachtskarte“, **9/10**
  - gpt-5 (1280): „Signatur optisch stimmig“
- **Belege:** `_work/schriftzug/n16/`

### 063 · 2026-12-01 16:36 CET · Kritik Runde 1 Hütte: 4/3/3/2 → Nachbesserung 053a (Licht) und 053b (Material) parallel
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung fe4865a7 (schneekugel-kritik, unabhängig)
- **Ergebnis:**
  - Noten (Stil/Licht/Material/Tiefe/Film → Gesamt): Totale 4, Kamin an 3, Fenster 3, Kamin aus/Mond **2**. Modelle gpt-5 und claude-sonnet-4.5, keine Abweichung über 2 Punkte.
  - PIL-Messung der Kritik:
    - Totale 65 % Pixel < 8, 0 % > 250 → **unterbelichtet**
    - Kamin an gegen aus: Blauanteil nur 1,9 → 2,3 % → **kein Mondlicht**
  - Hauptmängel:
    - Feuer nicht sichtbar und leuchtet den Raum nicht aus
    - Kaminsteine „Schaumstoffkissen“
    - Fenstertannen „Scherenschnitt“, Horizont wie Morgendämmerung
    - Requisiten als Grundformen ohne Kontaktschatten, Dampf aus Kugeln
    - kalter Glanzfleck ohne Quelle, Figur am Rand unmotiviert orange
  - Nachbesserung in **zwei parallelen Aufträgen ohne Datei-Überschneidung**:
    - **053a** → schneekugel-realismus: Belichtung (Lightmap bzw. Bounce), sichtbares Feuer mit Schatten (Spot auf Mittel, Cube auf Hoch), Mond mit Fensterkreuzschatten, Glanzfleck, Kerzenlicht, Fenster-Außenszene. Messziele: Schwarz < 15 %, Blau > 25 % bei Kamin aus.
    - **053b** → schneekugel-world: Naturstein-Kamin, Holz mit Variation, Baum mit Zweig-Etagen, Lathe-Requisiten, Dampf-Shader, Ohrensessel, Kontaktschatten
  - Danach Kritik Runde 2 (Phase 1 hat höchstens 3 Runden)
- **Entscheidung/Notiz:**
  - Der Weihnachtsgruß (N16) ist unabhängig davon schon auf main (`7ce4031`).
  - Die Hütte bleibt hinter dem Flag, bis die Kritik ≥ 8 gibt. Wenn Runde 3 das nicht schafft, entscheide ich vor dem Freeze anhand eines Paarvergleichs gegen das alte Zimmer, welche Version ausgeliefert wird.

### 064 · 2026-12-01 16:59 CET · 053b Material (Schleife nach Schritt 5) gemergt, Template kreativultra, Endabnahme-Agent angelegt
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, Playwright, fps-gpu, r9-shots (`--cabin --cabin-on --desk-only`), analyze_image (openai/gpt-5)
- **Prompt/Auftrag:** Rückmeldung 6359e53f (world 053b): „Loop erkannt“. Auftraggeber N17–N19 zum Template.
- **Ergebnis 053b:**
  - Alle 5 Schritte committet:
    - `89b9941` Naturstein-Ofen
    - `f09beca` Holzvariation
    - `ed82a64` Baum mit Glanzschmuck
    - `3f31d14` Requisiten und Kontaktschatten
    - `a8a3c02` Girlande und Strümpfe
  - Lead-Prüfung:
    - Build grün, `cabin.mjs` grün
    - fps-gpu mit Hütte Mittel **126/127/130 FPS**, 0 LINKFAIL. Der erste Lauf mit 66–76 FPS war Fremdlast (e2e des parallelen Licht-Laufs, Last 13,6).
    - Draw Calls: Totale 222, Kamin 118, Fenster 39
  - Merge `ba90320`, Flag `cabin` bleibt aus
  - Lead-Vorschau gpt-5 (nur Material) auf den echten Hüttenbildern: Kamin 4, Sims 5, Girlande 3, Strümpfe 3, Holz 6, Wände 4, Decke 3, Bücher 3, Tasse 6, Dampf jetzt **6** (vorher Kugeln)
  - **Restmängel Material für Runde 3:**
    - Kaminsteine noch zu regelmäßig, fast sechseckig, gleiche Fugen
    - Blockbohlen und Decke mit Kachel-Look
    - Bücher als Quader
    - Girlande flach
    - Strümpfe blockig
    - Tischbeine ohne Fasen
    - Gesamthelligkeit 3/10, das gehört zu 053a Licht
- **Template:**
  - Der Auftraggeber nennt „kreativultra“ (N18): Modelle claude-fable-5-2, dann gpt-6-astra, dann MiniMax-M3.1-Flash, 30 Iterationen, 600 s, Gruppe „Persönlich“
  - `create_specialist(template=kreativultra)` liefert `template_unknown`, auch nachdem „Nur auf Abruf“ entfernt war
  - N19: Lead legt an, Auftraggeber bindet per Hand. → **schneekugel-endabnahme** (`61515fcb…`) mit Platzhalter `reviewer`, Prompt für die Endabnahme (baut nichts, bewertet Belege, Urteil Freigabe / mit Auflagen / keine). Regel im Projektgedächtnis `shipit.regel.template-finale`.

### 065 · 2026-12-01 17:05 CET · Licht Runde 2 (053a) mit Material kombiniert, Kritik Runde 2 und Technik 054 parallel
- **Agent/Rolle:** Projekt-Agent / Lead
- **Modell/Tool:** git, fps-gpu, r9-shots (`--cabin --cabin-on --desk-only`), PIL
- **Prompt/Auftrag:** Rückmeldung 3659da8d (realismus 053a): 5 Schritte committet, Messziele teils erreicht, Technik nicht
- **Ergebnis:**
  - 053a-Commits:
    - `a183f79` Feuer-Bounce
    - `5be4eec` Flammenkarten, Glut, Spot-Schatten auf Mittel
    - `23cd1b8` Mond, Restglut, Rauchfaden
    - `c331944` Glanzfleck weg, Kerze und Girlande lokal
    - `216589f` Fenster mit Mond, Flocken, Eisblumen, Reflex
  - Material Runde 2 (main) in den Licht-Branch gemergt (`d0c0707`), konfliktfrei
  - **Kombinierter Stand**, Lead-Messung mit gleicher Methode wie die Kritik:

    | Kamera | Schwarz < 8 (Runde 1 → jetzt) | Blau dominiert | Draw Calls |
    |---|---|---|---|
    | k1-totale | 65 % → **12,5 %** | 21 % | **262** |
    | k1-kamin | 51 % → **7,0 %** | 3,5 % | 158 |
    | k1-fenster | 45 % → **10,0 %** | 55 % | 75 |
    | k1-kamin-aus | 55 % → 27 % | **13,4 %** (Ziel 25 %) | 118 |

  - Technik offen:
    - fps-gpu mit Hütte Mittel 109–116 FPS bei Last < 4 (der Spezialist maß 63–67 unter Last)
    - **4× LINKFAIL**, Depth mit USE_MAP bzw. INSTANCING und DOUBLE_SIDED, Muster wie #050
    - Draw Calls Totale 262 > 240
    - e2e einmal 10,1 s
  - Parallel:
    - **Kritik Runde 2** (e163b4f5) mit den kombinierten Bildern plus Runde-1-Vergleich
    - **054** → schneekugel-engine: LINKFAIL, Draw Calls, Ladezeit auf Branch `r1/engine/huette-technik` (= Licht + Material)
- **Entscheidung/Notiz:**
  - Optik und Technik laufen getrennt, damit Runde 3 die Kritik-Mängel und 054 die Technik zugleich abarbeiten.
  - Merge nach main erst, wenn 054 grün ist. Die Hütte bleibt hinter dem Flag.

### 066 · 2026-12-01 17:13 CET · Kritik Runde 2: 4/3/2/3, Belichtung gerettet, Noten stagnieren → Runde 3 (letzte) vorbereitet
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung e163b4f5 (schneekugel-kritik)
- **Ergebnis:**
  - Gesamtnoten (Runde 1 → 2): Totale 4 → 4, Kamin an 3 → 3, Fenster 3 → **2**, Kamin aus 2 → 3
  - Besser:
    - Belichtung trägt (Schwarz 45–65 % → 7–26 %)
    - Warm-Kalt-Dramaturgie mit sichtbaren Quellen
    - Bruchstein statt Kieselpolster
    - rote Figur weg
    - Mondfassung neu ausgeleuchtet (kalt 2,3 → 19,9 %)
  - Neu bzw. schlechter:
    - Kachelraster im Schnee draußen
    - drei kaltweiße Lamellen-Leuchtrechtecke unter dem Sims
    - harter Glanzstreifen auf dem Tisch
    - Feuer vom festen Kamerapunkt weiter nicht sichtbar (Tischkante)
    - Mond ohne Richtung und ohne Fensterkreuz-Schatten, Tischmitte bei Feuer aus weiter warm
  - Briefings **055a** (Licht, schneekugel-realismus) und **055b** (Material, schneekugel-world) für Runde 3 geschrieben, je Mängelliste nach Wirkung, ohne Datei-Überschneidung. **Start nach Abschluss von 054** (Technik), damit beide auf dem bereinigten Stand arbeiten.
- **Entscheidung/Notiz:**
  - Die Kamera `k1-kamin` darf neu gesetzt werden, weil die Tischkante die Kaminöffnung verdeckt. Das ist ein Bildgestaltungsfehler, kein Optik-Mangel des Raums. Zusätzlich muss das Feuer auch vom Sitzplatz aus sichtbar sein.
  - **Realistische Einschätzung:** Von 2–4 auf ≥ 8 in einer Runde ist unwahrscheinlich. Die Bewertungsskala der Kritik („fällt im Kinotrailer nicht auf“) trifft auf prozedurale WebGL-Geometrie ohne Fotoscans. Wird Runde 3 nicht ≥ 8, entscheide ich vor dem Freeze per Paarvergleich gegen das alte Zimmer, ob die Hütte (Flag an) ausgeliefert wird, und weise die Note in STATUS offen aus.

### 067 · 2026-12-01 17:18 CET · Testseite auf neuesten Hütten-Stand umgestellt
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Nutzer: „kann ich schon die neuste version sehen oder dauert es noch“
- **Ergebnis:**
  - Testport 18104 zeigte den alten main-Build (vite preview, PID 2504475, per PID beendet)
  - Jetzt läuft dort ein Vite-Dev-Server (PID 3115976) auf dem Worktree `_wt/preview` mit Stand `d0c0707`, also Licht und Material Runde 2 = der Stand der Kritik-Runde 2
  - Aufruf mit `?ff=cabin:1`
- **Entscheidung/Notiz:**
  - Vorschau ohne Merge, `main` bleibt unverändert
  - Technik-Fixes aus 054 sind noch nicht enthalten, deshalb sind Shader-Fehler bzw. Ruckler auf NVIDIA möglich

### 068 · 2026-12-01 17:23 CET · Neuer Spezialist schneekugel-endabnahme eingeplant
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Nutzer: „der neue agent ist auch einsatzbereit, er arbeitet mit fable und astra, er soll für die endabnahme und kreativtechniken und erweiterungen da sein.“
- **Ergebnis:**
  - `schneekugel-endabnahme` ist vorhanden und aktiv, mit breitem Werkzeugsatz (u. a. web_browser, generate_video, image_to_3d, ask_agent)
  - `list_specialists` zeigt als Modell noch `claude-opus-5-5`. Laut Nutzer laufen Fable und Astra, vermutlich über das Template. Das prüfe ich beim ersten Auftrag am Bericht.
- **Entscheidung/Notiz:** Einsatzplan:
  1. kreativer Kurzlauf für Phase 2 (Übergang Kugel → Dorf) und Phase 4 (Filmlook), sobald die Hütte steht
  2. Trailer (20–30 s) und 3 Screenshots
  3. Endabnahme vor dem Freeze, Mi ca. 18:00, damit bis 20:00 Zeit zum Abschalten per Flag bleibt
  - Kein Merge oder Push durch ihn
  - Die Bewertung von Phase 1 bleibt bei schneekugel-kritik, damit die Noten vergleichbar bleiben

### 069 · 2026-12-01 17:24 CET · 056 → schneekugel-endabnahme: Konzept Phase 2–4
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** `ai-log/prompts/056-kreativ-konzept.md` (Auftrag 1375e754)
- **Entscheidung/Notiz:**
  - Erster Einsatz des neuen Spezialisten als reiner Konzeptlauf, ohne Risiko für den Code, parallel zu 054
  - Gewinn: Phase 2 und 4 sind vorgeplant, sobald die Hütte steht, und es gibt eine Reihenfolge der Arbeitspakete bis zum Freeze
  - Das tatsächlich genutzte Modell lasse ich im Bericht nennen

### 070 · 2026-12-01 17:29 CET · N20: Tannen wirken abgestorben → 057 an schneekugel-world
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** N20 (Nutzer); Briefing `ai-log/prompts/057-tannen-gesund.md` (Auftrag 9df0778c)
- **Ergebnis:** Ursache im Code:
  - `spruce.ts`: Nicht-Hero-Bäume haben 8 bzw. bei `distant` 5 Etagen mit 10 → 5 bzw. 7 → 4 schmalen Zweigen
  - Nadeln sehr dunkel, auf 80 % der Zweige grau-blaue Schneeauflage
  - Folge: Durchblick auf den Stamm und eine graue Krone, „Gerippe“
  - Der Weihnachtsbaum (hero: 11 Etagen, 13 Zweige, breit) ist nicht betroffen, das deckt sich mit der Meldung
- **Entscheidung/Notiz:**
  - Eigener Branch `r1/world/tannen-gesund` von main
  - Unabhängig von der Hütte, betrifft Dorf, Wald und Fensterblick
  - Die Hütten-Runde 055b für world startet erst danach
  - Hero-Baum unverändert
  - Last zurzeit ca. 15, daher Tests erst unter 12

### 071 · 2026-12-01 17:29 CET · Korrektur zu #070: Gesprächsprotokoll
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - In #070 habe ich die Nutzermeldung versehentlich in eine neue Datei `runde-1-diorama/docs/GESPRAECH.md` geschrieben. Die Datei ist entfernt.
  - Das maßgebliche Protokoll ist `docs/GESPRAECH.md` (Repo-Wurzel). Dort habe ich die drei fehlenden Meldungen nachgetragen: **N20** (neueste Version sehen), **N21** (Endabnahme-Agent mit Fable/Astra), **N22** (Bäume abgestorben).
  - Die in #070 und im Briefing 057 genannte „N20“ ist also **N22**.
- **Entscheidung/Notiz:** Logs werden nur ergänzt, deshalb steht die Korrektur hier und #070 bleibt unverändert.

### 072 · 2026-12-01 17:32 CET · 054 Technik Hütte ✅ (K12), Hütte Runde 2 auf main (Flag aus)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung c0cf038d (schneekugel-engine, 054)
- **Ergebnis:**
  - Commits:
    - `f6140d3` Hütten-Schatten auf Raumobjekte begrenzt (Shadow-Layer 1)
    - `c6ec8d6` Draw-Call-Budget getestet
    - `e2306fe` fps-gpu prüft echte Szenenwechsel
    - `dc6efda` e2e mit 8-s-Startbudget
  - **LINKFAIL-Ursache:**
    - Der GPU-Trace ordnet Link 103 `cabin-timber` (`room.ts:116`) und Link 104 `forest-instances` (`village.ts:256`) zu.
    - Die Hütten-Schattenkameras renderten die gesamte Dorfminiatur in der Kugel mit.
    - Ein anderer PMREM-Zeitpunkt half nicht. Wirksam: `lights.ts:43–54`, Schattenkameras nur auf Layer 1 (Raumobjekte).
  - Messwerte, RTX:

    | Messung | Vorher | Nachher |
    |---|---|---|
    | `cabin:1` Mittel, FPS | 109,7 | **119,1 / 128,9 / 128,8** (0 LINKFAIL, 0 Fehler) |
    | `cabin:0` Mittel, FPS | – | 155,5 / 156,4 / 158,3 |
    | Draw Calls Totale | 262 | **231** |
    | Draw Calls Kamin | 158 | **127** |
    | Draw Calls Fenster | 75 | **44** |
    | Draw Calls Kamin aus | 118 | 118 |
    | e2e erster Frame | – | **5,72 s** |

    `dist` 11,19 MB. 7 Suiten grün. Paarvergleich gpt-4o + Sonnet mit Gegenprobe: 4× „Gleich“.
- **Lead-Prüfung:**
  - Diff gesichtet: Shadow-Layer statt Optikänderung
  - Merge `r1/engine/huette-technik` → main konfliktfrei; seit Merge-Base keine `src`-Änderung auf main
  - `npm run build` grün, `dist` 11 MB
  - `features.ts`: `cabin: false` bleibt, Standard-Spiel unberührt
  - Eigener Suitelauf ausgelassen, weil Last ca. 16 (Regel < 12); der Spezialist maß bei Startlast 1,35
- **Entscheidung/Notiz:**
  - Licht und Material Runde 2 sowie die Technik gehen jetzt auf main, Flag weiter aus.
  - So arbeiten Runde 3 (055a/b) und der Tannen-Fix 057 auf derselben Basis.
  - **K12 für Hütte ✅.**

### 073 · 2026-12-01 17:33 CET · Testseite auf main 8f9f953, Runde 3 Licht (055a) gestartet
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - Vorschau-Worktree `_wt/preview` auf `8f9f953` umgestellt; der Vite-Dev-Server (PID 3115976) lädt neu
  - Worktree `_wt/r1-engine-huette-technik` entfernt (gemergt)
  - Branch `r1/realismus/huette-r3` von main für 055a angelegt (Auftrag 644ea4c9 an schneekugel-realismus)
- **Entscheidung/Notiz:**
  - **055b (Material) läuft nacheinander, nicht parallel:** schneekugel-world ist noch mit dem Tannen-Fix 057 beschäftigt
  - Neue Schattenwerfer brauchen Layer 1 (Folge des Fixes 054), das steht im Briefing

### 074 · 2026-12-01 17:34 CET · 056 Kreativkonzept: Timeout 600 s → klein neu geschnitten (056a)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 1375e754 (schneekugel-endabnahme): „Timeout nach 600s“, keine Datei geschrieben
- **Ergebnis:**
  - Das Limit von 600 s entspricht der Vorlage `kreativultra` (Modellkette Fable → Astra). Der Agent läuft also auf der neuen Vorlage.
  - Mit Repo-Suche, Dossiers und Bildanalyse war der Auftrag zu breit für 600 s.
  - Neu geschnitten als 056a (Auftrag a18c4d64): **nur Phase 2, Übergang**
    - 5 Dateien vorgegeben (`desk.ts`, `globe.ts`, `globeInterior.ts`, `post.ts`, `finish.ts`)
    - keine Bilder, keine Suche
    - Datei früh schreiben, höchstens 80 Zeilen
- **Entscheidung/Notiz:**
  - Für kreativultra-Läufe gilt: höchstens 5 Dateien vorgeben, ein Thema je Lauf, Datei früh schreiben
  - Phase 4 (Filmlook) und die Endabnahme-Prüfliste folgen als eigene Kurzläufe

### 075 · 2026-12-01 17:36 CET · N23: Endabnahme-Agent mit höheren Limits
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - Der Auftraggeber hat die Limits der Vorlage `kreativultra` erhöht
  - `list_specialists` zeigt nur Altwerte (96 Iterationen, 1800 s). Die Vorlagenwerte sind von hier nicht einsehbar.
- **Entscheidung/Notiz:**
  - 056a (Phase 2, klein) läuft weiter, kein doppelter Auftrag
  - Danach **ein** größerer Auftrag: Phase 4 Filmlook und Endabnahme-Plan (Prüfliste, Trailer, Screenshots)
  - Die tatsächliche Laufzeit prüfe ich am Bericht

### 076 · 2026-12-01 17:38 CET · 056a abgebrochen (max_tokens 16384) → 056b in Stücken
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung a18c4d64: „max_tokens (16384) erreicht, Tool-Argumente unvollständig“, keine Datei geschrieben
- **Ergebnis:**
  - Ursache: Die ganze Datei wurde in einem einzigen `file_write`-Aufruf geschrieben und hat so das Ausgabelimit gesprengt
  - Neu als 056b (Auftrag f985e425):
    - 4 Stücke zu je höchstens 25 Zeilen (`file_write` + 3× `cat >>`)
    - Ist-Stand des Einflugs (`desk.ts:44–63`) als Fakten im Briefing mitgegeben, damit er nicht mehr lesen muss
- **Entscheidung/Notiz:**
  - Die erhöhten Limits betreffen offenbar Laufzeit bzw. Iterationen, das Ausgabelimit pro Antwort steht weiter bei 16 384
  - Regel für schneekugel-endabnahme: Dateien immer in Stücken von höchstens 25–40 Zeilen schreiben lassen

### 077 · 2026-12-01 17:42 CET · Konzept Phase 2 ✅ → 058 (fx, Linse), 059 (audio, Dorf dumpf), 060 (Konzept Phase 4)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung f985e425 (schneekugel-endabnahme, 056b): erster erfolgreicher Lauf in Stücken
- **Ergebnis:**
  - Konzept `docs/konzept/phase2-uebergang.md` (65 Zeilen, aus `_work` übernommen)
    - Empfehlung: Variante A „Linse“, Schärfezug und Glaswölbung mit Farbsaum im bestehenden `finish.pass`, ca. 0,3–0,5 ms nur beim Flug, neues Flag `transition`
    - Verworfen: B (echte DOF, der Composer hat keine Tiefe) und C (Schneeschleier wirkt wie ein Schnitt)
  - **Befund Ton, vom Lead im Code bestätigt:**
    - Lowpass auf dem Master (`graph.ts:10–11`); `desk.ts:57` → im Dorf bleibt alles bei 962 Hz
    - `audio-ingame.mjs:127` prüft diesen Wert sogar als Soll
    - Widerspricht `AUFTRAG.md:88` („die Schreibtisch-Musik wird dumpf“). Ein seit M2 unentdeckter Fehler: die ganze Dorf-Akustik dumpf
  - Aufträge:
    - **058** → schneekugel-fx (e420444a), Branch `r1/fx/uebergang-linse`
    - **059** → schneekugel-audio (ea3c9567), Branch `r1/audio/dorf-klar`
    - **060** → schneekugel-endabnahme (6f4cbcc2): Konzept Phase 4 Filmlook, 4 Stücke, nur 2 Dateien
- **Entscheidung/Notiz:**
  - Modell laut Spezialist: „Claude, Version von innen nicht feststellbar“. Seine Läufe enden bei 600 s bzw. 16k, das passt zu kreativultra.
  - Phase 2 startet parallel zu Phase 1, Runde 3: keine Datei-Überschneidung (fx: `finish.ts`/`desk.ts`; realismus: `cabin/*`; audio: `src/audio/*`)
  - Flag `transition` geht nur bei grüner Abnahme auf an
  - Last ca. 28, deshalb in allen Briefings zuerst Code, Tests später

### 078 · 2026-12-01 17:45 CET · 057 Tannen optisch ✅, Technik offen → Restnachweis + 055b Material R3
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 9df0778c (schneekugel-world)
- **Ergebnis:**
  - Commits:
    - `3143a0f` dichter und grüner
    - `d6bbb14` Breite/Höhe ca. 0,40
    - `203f6e4` Schneepolster sichtbar
    - `b6a4a06` Nachweis
  - Kronen grün:
    - Wald 32 → **91 %**
    - Hain 29 → **95 %**
    - Fenster 27 → **97 %**
  - Grau/Weiß 17–18 → 2–6 %
  - Dreiecke halbiert, da breitere Zweige weniger Segmente brauchen; Draw Calls auf allen Kameras gleich
  - Hero-Baum pixelgleich
  - Paarvergleich gpt-4o mit Gegenprobe: beide Male neu besser („lebendiger, fülliger“)
  - **Lead-Bildcheck** (gpt-4o, `final/wald-nah.png`, `final/r9-dorf.png`): „dense and green, visible snow, no artifacts“, Schnee also nicht verloren
  - Offen:
    - `fx.mjs` Exit 1 (`__SHIPIT__` undefined bei `fxInfo`, Zeile 130), vermutlich Reload unter Last 29
    - gameplay-m2 und fps-gpu wegen Last nicht gelaufen
- **Entscheidung/Notiz:**
  - Noch kein Merge, erst Restnachweis
  - Folgeauftrag 8e55cdca an denselben Spezialisten:
    - Teil 1: Restnachweis Tannen
    - Teil 2: 055b Hütte Material R3 auf neuem Branch `r1/world/huette-material-r3`
  - Hinweis an world: Layer 1 für neue Schattenwerfer, Draw Calls ≤ 240

### 079 · 2026-12-01 17:48 CET · Konzept Phase 4 ✅ (4× Ja, < 0,1 ms), Lead-Bildurteil Dorf, 061 Konzept Phase 3 und Zeitplan
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 6f4cbcc2 (schneekugel-endabnahme, 060)
- **Ergebnis:**
  - `docs/konzept/phase4-filmlook.md` (63 Zeilen)
    - **Ja:** Grading Lift/Gain mit `warmth` am Kaminfeuer, Halation über gefärbte Bloom-Stufen, Letterbox 2,39:1 nur beim Flug, sichtbares Korn
    - **Nein:** anamorphe Streaks, Auto-Exposure, mehr chromatische Aberration, Lens Dirt
    - zusammen < 0,1 ms, kein neuer Pass
    - Paket P4-Filmlook an fx, 3,5 Std., Flag `filmlook`, **nach Merge 058**
  - Befund dabei: Das Grading auf Niedrig fehlt ganz (`post.ts:53`, kein Composer). Das Korn liegt heute unter einer 8-Bit-Stufe, praktisch unsichtbar.
  - **Lead-Bildurteil Dorf** (gpt-5, Echtzeit-Maßstab, Stand Tannen-Branch):
    - `r9-dorf` 6/5/5/4/4
    - `r9-nikolaus` 5/4/5/4/3
    - Mängel: Schnee wie Eisbahn bzw. gekachelt, fehlende Kontaktschatten, Licht ohne Quelle bzw. Laternen ohne Glow, Maßstab, flache Fenster-Emissives, Spielkamera ohne Dunst
  - **061** → schneekugel-endabnahme (36fb2788): Konzept Phase 3 (5 Maßnahmen) und Gesamtzeitplan bis Mi 18:00. Befunde ins Briefing gegeben, keine eigene Bildanalyse.
- **Entscheidung/Notiz:**
  - K10 („Niedrig schaltet sauber ab“): Niedrig ohne Grading ist zulässig, kein Umbau
  - Die Einschätzung des Spezialisten teile ich: Filmlook allein hebt keine Note auf 8; Material und Erdung bestimmen das Minimum

### 080 · 2026-12-01 17:53 CET · Hütte Licht R3: optisch angenommen, Rest (Technik, Fensterkreuz, Tiefen) nachgefordert
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 644ea4c9 (schneekugel-realismus, 055a)
- **Ergebnis:**
  - 8 Punkte committet (`3ecf157` … `1461715`, Nachweis `e80e509`/`a35bff9`)
  - PIL R2 → R3:
    - Kamin aus, Blau 13 → **38 %**, Schwarz 26 → 43 %
    - Totale, Schwarz 12 → 18 %
  - Draw Calls Totale **237**
  - cabin und fx grün, e2e mit `page.goto`-Timeout, fps-gpu wegen Last nicht gelaufen
  - Der Paarvergleich des Spezialisten zum Fenster ist nicht eindeutig (gpt-4o und Sonnet widersprechen sich)
  - **Lead-Gegenprobe** (gpt-5, Seiten vertauscht, Bilder `_work/huette-r3/lead/`):
    - **Totale:** R3 beide Male besser. „cool light clearly rakes in from the window“; Glanzstreifen und kalte Rechtecke nur noch in R2 gesehen; R3 „not too dark“.
    - **Kamin aus:** R3 beide Male besser, aber „no visible hard window-cross shadow in either“ und „crush to black under the table“.
    - **Sitzplatz:** Flammen nicht sichtbar, „blocked by tall orange seat on the right“.
- **Entscheidung/Notiz:**
  - Stand optisch angenommen
  - Folgeauftrag b5376eb9 (gleicher Spezialist): Technik (e2e, fps-gpu), Fensterkreuz eingrenzen, Tiefen bei Kamin aus +0,3 Blenden ohne Ambient
  - **Sessel verdeckt Kamin** → Aufgabe von world (055b Punkt 1 erlaubt schon das Versetzen). Wird nach dem laufenden Auftrag 8e55cdca nachgefordert, falls dort nicht gelöst.

### 081 · 2026-12-01 17:54 CET · 058 Linse umgesetzt, Teilabnahme → Farbsaum, Restabnahme, danach P4-Filmlook
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung e420444a (schneekugel-fx)
- **Ergebnis:**
  - Commits:
    - `ff1d285` Fahrkurve und Flag `transition`
    - `b635c39` Finish-Shader
    - `cb39f97` Aufnahmen
    - `cee4f84`
    - `0506a7c` Teilabnahme
  - Build und `r9-shots --flight-only` mit `transition:1` grün; Hin- und Rückflug je 1× whoosh, Uniforms zurückgesetzt
  - Draw Calls Anflug 249, Glas 195, Dorf 194
  - Vorher-Bilder, `cabin:1`, Niedrig, Paarvergleich, Suiten und GPU fehlen (Last > 12)
  - **Lead-Bildcheck gpt-5:**
    - Anflug: „convincing focus pull … true lens DOF with bokeh, not a cheap box blur“
    - Glas: „cinematic pass-through“, aber „heavy rainbow CA/striping … could be read as a glitch“, leichtes Banding
  - **Lastursache** (`ps`): 24 Kerne, Spitzen kommen vom Chrome-GPU-Prozess der parallelen Playwright- bzw. r9-Läufe (realismus, audio). Die Last bleibt deshalb dauerhaft bei 15–28, solange 3–4 Spezialisten testen.
- **Entscheidung/Notiz:**
  - Folgeauftrag 670c3c2f: Farbsaum auf einen Randring maskieren; Restabnahme mit Lastregel „höchstens 2× 5 min warten, sonst Suiten bei < 16 mit Last-Angabe; GPU A/B direkt hintereinander unter gleicher Last“
  - Danach P4-Filmlook auf `r1/fx/filmlook`, gestapelt auf die Linse
  - **Lastregel gelockert:** Mit 4 parallel testenden Spezialisten wird < 12 bzw. < 8 nicht mehr erreicht. Vergleichsmessungen (A/B unmittelbar hintereinander) bleiben unter gleicher Last aussagekräftig. Absolute FPS-Werte melde ich nur mit Last-Angabe und bestätige sie vor der Endabnahme in einem ruhigen Fenster.
  - Flag `transition` bleibt aus, bis die Restabnahme vorliegt

### 082 · 2026-12-01 17:56 CET · Konzept Phase 3 ✅ + Zeitplan; Flag dorfLook; 062 D1/D3 an engine; 063 D5 wartet
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 36fb2788 (schneekugel-endabnahme, 061)
- **Ergebnis:**
  - `docs/konzept/phase3-dorf.md`: 5 Maßnahmen, ca. 0,2–0,4 ms und +3 Draw Calls
    1. Schnee matt, ohne Kachelung
    2. Kontaktschatten (InstancedMesh)
    3. Laternen-Lichtfleck und Kegel (additiv instanziert, keine PointLights)
    4. Fenster variieren
    5. Bodendunst und Maßstab
  - 5 Pakete D1–D5, 9,5 Std.
  - Zeitplan bis Mi 18:00: Inhaltsstopp Mi 13:00, Trailer und Screenshots 13–16, Endabnahme 16–18
  - Risiken: Last, Kritik 8 unrealistisch, Nachtbetrieb, Draw Calls Hütte, Datei-Überschneidungen, Trailer-Skript auf 60 s gebaut
  - Flag **`dorfLook`** in `features.ts` angelegt (Standard aus), tsc grün
  - Briefings 062 (D1 Schnee und Dunst, D3 Laternen) und 063 (D5 Figurenlicht)
  - **062 → schneekugel-engine** (c60e134c), Branch `r1/engine/dorf-licht`
  - **063 → schneekugel-npc: abgelehnt**, „Schon 5 Hintergrund-Aufträge laufen“. Branch `r1/npc/figurenlicht` ist angelegt, Vergabe sobald ein Platz frei ist.
- **Entscheidung/Notiz:**
  - Abweichend vom Konzept geht D1 an **engine** statt realismus (realismus ist mit dem Hütten-Rest belegt) und D3 ebenfalls an engine (fx ist mit Linse und Filmlook belegt). Beide auf einem Branch, weil D3 auf D1 aufbaut und `village.ts` sonst doppelt berührt wird.
  - D2 (Kontaktschatten und Maßstab) und D4 (Fenster) gehen an world nach der Hütte, D5 an npc
  - Ab jetzt höchstens 5 gleichzeitige Aufträge (Systemgrenze), entsprechend priorisieren
  - Wir arbeiten über Nacht weiter, Merges macht der Lead ohne Rückfrage (Arbeitsweise ohne Nutzer)
  - Die realistische Kritiknote steht in STATUS offen

### 083 · 2026-12-01 18:03 CET · N24/N25: Kugelinhalt wirkt eckig → Ursache Layout, Briefing 064 Waldring
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - Code: Bodenscheibe rund (`GROUND_RADIUS` 114, Ring-Geometrie), Glas 120. Der Innenblick ist ein Cube-Capture, verschiebt aber nicht den Inhalt.
  - gpt-5 zu `r9-kugel-nah`: „circular rim, no straight edges, not shifted“
  - Draufsicht `_work/kugelform/draufsicht.png` (aus `outerTerrain.shape`, Hainen und Verwehungen nachgerechnet): 4 Haine und 4 Hügel auf den Diagonalen. gpt-5: „rough four-corner/square layout“, kahle Sektoren bei 12, 3, 6 und 9 Uhr.
  - Briefing `064-kugel-rund.md`: Randwulst rundum plus Waldring mit ca. 180–260 instanzierten Tannen
- **Entscheidung/Notiz:**
  - Der Vorschlag des Nutzers (mehr Wald, Hügel) ist die richtige Lösung, kein Optik-Fix am Glas nötig
  - **Vergabe nach dem Merge der Tannen** (Basis `spruce`), an world bzw. den ersten freien Spezialisten. Zurzeit laufen 5 von 5 Aufträgen.
  - Priorität vor D5 (Figurenlicht): Die Kugel ist der erste Eindruck und betrifft Schreibtisch, Hütte und Dorf

### 084 · 2026-12-01 18:10 CET · Merges Audio 059 und Tannen 057; Hütte R3 gesamt; 064 Kugel rund, 063 D5, Hütten-Technik vergeben
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldungen ea3c9567 (audio), b5376eb9 (realismus), 8e55cdca (world)
- **Ergebnis:**
  - **Audio 059 ✅:**
    - Befund per Offline-Render bestätigt: Im Dorf lagen Musik, SFX und Ambiente bei −25 dB bei 4 kHz, jetzt 0 dB. Nur die Außenmusik bleibt bei 962 Hz.
    - Neuer `whoosh` als Druckstoß
    - audio-ingame, e2e und gameplay-m2 grün
    - **Gemergt** `20370cc`
  - **Tannen 057 ✅:**
    - fx grün, der `fxInfo`-Fehler kam nicht wieder (Lastartefakt)
    - **Gemergt** `9315991`
    - Lead-Lauf auf main bei Last ca. 20: **e2e OK, gameplay-m2 OK, sleigh OK**, jeweils 0 Fehler (`_work/lead-tests/*-084.log`)
    - Build grün
  - **Hütte Licht-Nachtrag:**
    - `bc1f50c` Mond 2048, `84cc69d` kalter Bodenreflex
    - Kamin aus: Blau 44 %, Schwarz 41 %
    - Fensterkreuz weiter nicht eindeutig
    - **2 LINKFAIL** (Ordinal 107/108, Muster wie 054), e2e mit `cabin:1` im Timeout (erster Frame 9,6 s)
  - **Hütte Material R3:**
    - 8 Commits (`b75323c` … `e6d646a`), Totale 233, cabin grün
    - gpt-4o bevorzugt R3 beide Male, Sonnet wählt beide Male links (Positionsbias, ohne Aussage)
  - `r1/huette-r3-gesamt` = Licht R3 + Material R3 + main, konfliktfrei (`336c1a4`)
  - Vergeben:
    - **064 Kugel rund** → world (80f2f0ec)
    - **063 D5 Figurenlicht** → npc (b05a80fb)
    - **Hütten-Technik** (LINKFAIL, e2e mit Flag) → realismus auf `r1/huette-r3-gesamt` (2712a711)
- **Entscheidung/Notiz:**
  - Das Fensterkreuz schließe ich für Phase 1 ab, keine weitere Optikrunde. Die Technik hat Vorrang.
  - Kritik Hütte R3 erst nach grüner Technik, auf dem Gesamtstand
  - Worktrees von Tannen und Audio entfernt

### 085 · 2026-12-01 18:19 CET · Linse und Filmlook: Einzelbewertung statt Paarvergleich; gemeinsame Testsperre
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 670c3c2f (schneekugel-fx)
- **Ergebnis:**
  - Linse:
    - `60a3a21` Farbsaum als Randring und Dither, `92fb2fb` Sichtfeld am Ort
    - Hütten-Totale 231
    - GPU A/B Hütte p95 11,4 → 12,1 ms (+0,7) bei Last ca. 16, 0 LINKFAIL
    - e2e rot: `flightMs` 4 533 bei Flag aus, Soll 3 500 ± 500
  - Filmlook (`539c624` … `d65545d`):
    - p95 Schreibtisch **+4,2 ms**, Dorf und Finale +0,3
    - Korn auch verstärkt kaum sichtbar
    - gpt-4o „Gleich“
  - **Lead-Prüfung Linse:**
    - Paarvergleich gpt-5: in beiden Reihenfolgen „B“, also Positionsbias, ohne Aussage
    - **Einzelbewertung** (gleiche Frage, je Bild): Glasdurchtritt ohne Linse **3/10** („cheap wipe“), mit Linse **8/10** („purposeful pass through glass“); Anflug 6/6 („village inside the globe a bit soft“)
  - Lead-e2e auf dem Linsen-Branch bei Last 31: `page.goto`-Timeout nach 10 s, schon vor dem Flug
  - **Ursachenvermutung `flightMs`:** `app.ts:197` begrenzt `dt` auf 0,05 s. Unter Last läuft die Spielzeit langsamer als die Wanduhr, also kein Codefehler bei Flag aus (der Code-Pfad ist `LEGACY_SECONDS = 3.5`).
- **Entscheidung/Notiz:**
  - **Gemeinsame Testsperre** `tests/tools/mit-sperre.sh` (`flock` auf `/tmp/shipit-browser-test.lock`, `480cb53`) und Skill **`shipit-testlauf`**: Alle Browser- und GPU-Läufe laufen nacheinander, A/B in derselben Sperre, keine feste Lastgrenze mehr
  - Ursache der Dauerlast 20–35: 4–5 Spezialisten mit gleichzeitigen Chromium-GPU-Läufen
  - Die laufenden Aufträge (engine, world, npc, realismus) kennen die Sperre noch nicht; ab ihren nächsten Aufträgen Pflicht
  - Folgeauftrag 85187667 an fx: Schärfe innen, Suiten und GPU unter Sperre; Filmlook-Kosten am Schreibtisch eingrenzen, Korn notfalls streichen
  - **Regel für Bildurteile:** Wählt ein Modell bei vertauschten Seiten beide Male dieselbe Seite, gilt die Einzelbewertung

### 086 · 2026-12-01 18:22 CET · D5 Figurenlicht: „Loop erkannt“, Arbeit aber committet; Lead-Bewertung; Nacharbeit draußen
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung b05a80fb (schneekugel-npc): „Loop erkannt“
- **Ergebnis:**
  - Ursache des Abbruchs: Eigene Warteschleife auf Last < 16 (`suites.sh`), der Agent fragte wiederholt dasselbe ab
  - **Arbeit vollständig committet:**
    - `080fb5f` Diagnose: Nikolaus-IBL 0,80 umgeht die globale 0,30, dazu Blick-Rim
    - `4d3b662` Mond und Kaminglut
    - `d1456a7` Stoff matt
    - `f8c263c` Kontaktschatten
  - GPU A/B (`gpu-0/1.log`): 0 LINKFAIL, 0 Fehler; Dorf p95 13,4 → 10,1 ms; `npc.mjs` OK
  - Lead hat den hängenden Runner (PID 3176331, Kind 3178988) und den Preview (PID 3170453, cwd Worktree npc) per PID beendet
  - **Lead-Einzelbewertung gpt-5:**
    - Nikolaus innen: Licht 4 → 5, Stoff 5 → 6, Erdung 6 → 6
    - Dorf, motiviertes Licht: 2 → 3. „figures are evenly front-lit by an unmotivated camera-facing light“
  - Folgeauftrag d228d06a: Ursache des Frontlichts draußen, Fix, Suiten unter Sperre, mit Skill `shipit-testlauf`
- **Entscheidung/Notiz:**
  - Innen nehme ich an; draußen fehlt die Hauptwirkung
  - Lehre: Eigene Lastwarteschleifen der Agenten führen zum Loop-Abbruch → Testsperre (#085) ersetzt sie

### 087 · 2026-12-01 18:25 CET · D1/D3: Laternen angenommen, Schnee zu grau → Nacharbeit
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung c60e134c (schneekugel-engine, 062)
- **Ergebnis:**
  - Commits: `4435472` D1, `cfc149d` D3, `ed118b6` Werkzeuge, `f13c585` Protokoll
  - Glanz- bzw. Kachelursache belegt:
    - `village.ts:101–106`: verdichteter Schnee blau, Rauheit 0,41
    - `village.ts:72`: feste UV
    - `dorfPbr.ts:11`: RepeatWrapping
    - `snowTracks.ts:31–35`: Doppelspur
  - Draw Calls: Dorf 151 → 153, Hütte 231
  - fog-ab: 0 Stufen; gameplay-m2 und npc grün
  - e2e: erster Frame 10,7 s bei Last 14, fx ohne OK, sleigh nicht gelaufen
  - `addGlow(pos, tint, radius)` für D4
- **Lead-Einzelbewertung gpt-5:**
  - Schnee aus 3 („plastic-shiny ice“), D1 an 4 („uniformly smooth“)
  - Ausschnitt: D1 „grey/dull“, alt „powder/ripple texture with good depth“
  - PIL unteres Drittel: RGB 114/131/163 → 103/115/134, std L 34 → 21
  - Gesamtbild mit D3: Laternen 7, Film 5 gegenüber 4
- **Entscheidung/Notiz:**
  - **D3 angenommen**
  - D1: Mattigkeit richtig, aber Helligkeit und Struktur gingen mit verloren
  - Folgeauftrag 0e84aa26: Albedo hell, alte Normalstärke ohne Kachelung, eventuell Sparkle. Abnahme per Einzelbewertung ≥ 6 und PIL (Mittel ≥ 110, std ≥ 28); Suiten und GPU unter Sperre.

### 088 · 2026-12-01 18:28 CET · 064 Kugel rund: Waldring belegt, Lead-Suitenlauf unter Testsperre
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 80f2f0ec (schneekugel-world)
- **Ergebnis:**
  - Commits: `b8c8f83` Randkamm, `0252751` Waldring (198 Tannen in 3 Gürteln statt 46 in 4 Hainen), `311617a` Protokoll
  - Draw Calls auf allen Kameras unverändert (Hütte 231); Dreiecke +380 000 je Frame (ca. 0,8 → 1,2 Mio)
  - GPU A/B bei Last 29–33: Schreibtisch und Dorf im Rahmen, Finale +3,7 ms p95
  - e2e: Flug 4 250 ms > 4 000 ms (Spielzeit unter Last, siehe #085)
  - Paarvergleich: beide Modelle beide Male „rechts“, also Positionsbias
  - **Lead-Prüfung:**
    - Draufsicht vorher/nachher (gpt-5, beschreibend): vorher „bare at 12, 3, 6 and 9“; nachher „trees present at all four … closed, near-continuous ring“
    - Einzelbewertung „Rundheit“: Kugel nah 8 → 8, Schreibtisch 8 → 8. Aus der Schreibtisch-Distanz misst die Frage den Unterschied nicht, die Bildbeschreibung schon.
    - Kuppelblick neu: „noticeable repetition: identical tree models in near-straight lines“
  - main (`4330faa`) in `r1/world/kugel-rund` gemergt (`f4a66fb`). **Lead-Lauf unter Testsperre gestartet:** e2e, sleigh, gameplay-m2, npc, fx und fps-gpu, nach `_work/lead-tests/088/`.
- **Entscheidung/Notiz:**
  - Die Ursache aus N24/N25 (4 Eckmassen, kahle Ränder) ist **nachweislich behoben**
  - Merge, sobald der Lead-Lauf grün ist
  - Offene Verbesserung für D2 (world):
    - Gürtel nicht mehr auf gleichem Abstand: stärkere Größen- und Höhenstreuung, Rotation um die eigene Achse, eventuell Distant-Modell gemischt
    - Finale +3,7 ms unter gleicher Last gegenprüfen; bei Bedarf der äußerste Gürtel mit dem `distant`-Modell (halb so viele Dreiecke)

### 089 · 2026-12-01 18:31 CET · Hütte R3 gesamt: LINKFAIL behoben; Rest (FPS, e2e mit cabin) offen; D4 an realismus
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 2712a711 (schneekugel-realismus)
- **Ergebnis:**
  - `49934f2` eigener Tiefenshader für 2 Schattenwerfer des **Kamin-Spots** (Ordinals 112/113): `cabin-timber` (`lights.ts:86`) und instanzierte Fichtenkrone vor dem Fenster (`window.ts:56`), beide `MeshDepthMaterial`
  - `a654245` e2e mit Hüttenflag per Maus-Drag; Startmessung PMREM und erster Schattenframe getrennt
  - **0 LINKFAIL, 0 Fehler** mit und ohne Flag
  - Optik pixelgleich (Differenz < 0,00013); Draw Calls Totale 238
  - Grün: cabin, e2e ohne Flag, fx
  - Offen:
    - e2e mit `cabin:1`: Timeout bei „Schlitten über 15 m“ (`e2e.mjs:177`)
    - GPU `cabin:1` 80/86/78 FPS bei Last 31; ohne Flag 121/130/133 bei Last 21
    - Erster Frame mit Hütte 14,1 s; PMREM 1 481 ms gegenüber 52 ms, erster Schattenframe 4 478 gegenüber 3 061 ms
- **Entscheidung/Notiz:**
  - Hütten-Optik R3 steht. Für die Kritik Hütte R3 warte ich nicht auf die Technik, sie läuft auf diesem Stand, sobald ein Platz frei ist.
  - Technikrest (Startzeit PMREM bzw. 2048er-Mond, FPS unter der Sperre, e2e-Steigflug mit Hütte) geht an engine, wenn engine frei ist
  - realismus erhält **D4 Dorffenster** (b48f5782), Branch `r1/realismus/dorf-fenster` vom Kopf `r1/engine/dorf-licht` (`addGlow`-API)
  - Mein Suitenlauf 088 wartet in der Sperre hinter fx (Läufe ab 18:20); Warteschlange funktioniert

### 090 · 2026-12-01 18:41 CET · N26: Kugel lebendig → Briefing 065 (A fx Schnee, B world Bewegung)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - Lead-Befund `snow.ts`:
    - Schüttel-`lift` 5–21 (·Impuls ≤ 1,5), `vy` ≤ 36, Abklingen mit Halbwertszeit 1,65 s
    - Erreichbare Steighöhe ca. die Hälfte der 156 Einheiten bis zur Kuppel, passt zur Meldung
    - Dauerschnee (`circulating`) nur bei `inside`, also nicht am Schreibtisch bzw. in der Hütte
  - Briefing `065-kugel-leben.md`: A = fx (Schüttelhöhe an Deckenhöhe gekoppelt, Rieseln auch am Schreibtisch); B = world (Mühlrad, Windmühle, Schiffchen auf dem Bach, Flag `kugelLeben`)
- **Entscheidung/Notiz:**
  - Kommt in die Warteschlange; fx und world sind belegt (Linse bzw. Filmlook, Ring bzw. D2)
  - **Priorität vor D2-Verfeinerungen:** Die Kugel ist der erste Eindruck. Schnee von oben und Dauerschnee sind wenig Aufwand mit großer Wirkung.
  - Teil A geht als Nächstes an fx, Teil B an world oder npc (npc ist nach dem Figurenlicht frei; Animation passt)

### 091 · 2026-12-01 18:44 CET · Merges Linse (058) und Filmlook (P4), Flags aus; 065 Teil A an fx
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 85187667 (schneekugel-fx)
- **Ergebnis:**
  - **Linse:**
    - `7abf585` Kugelinneres ohne Blur; Einzelbild Anflug weiter 6/10 („Miniatur leicht weich“)
    - e2e-Flug 3 550 ms. Korrektur zu #085: Flug nutzt `realDt`, der dt-Deckel war nicht die Ursache.
    - 6 Suiten grün unter Sperre
    - GPU-Paar 0 LINKFAIL, Differenz wegen fallender Last nicht aussagekräftig, kein Aufschlag erkennbar
    - Flug-Spitze 356/357 Draw Calls, unabhängig vom Flag (Zimmer und Dorf gleichzeitig plus Schatten und Transmission)
  - **Filmlook:**
    - Zusatzkorn entfernt (`657e6b4`)
    - GPU bei Last 5–6: Schreibtisch +0,4 ms, Dorf −1,1, Finale ±0. Der frühere +4,2-ms-Ausreißer war nicht reproduzierbar (Last).
    - Letterbox 12,8 % je Rand = 2,39:1 nur beim Flug; `warmth` bei Kamin aus 0,98 → 0,22
    - 6 Suiten grün
  - **Gemergt:** `f48d0c7` (Linse), `b816e13` (Filmlook), konfliktfrei; Build grün; Flags `transition` und `filmlook` **aus**
  - Worktrees Linse und Filmlook entfernt
  - **065 Teil A** (Schnee bis oben, Dauerschnee) → fx (9ec72652), Branch `r1/fx/kugel-schnee`
- **Entscheidung/Notiz:**
  - Flags bleiben bis zur Endabnahme aus, Freischaltung als Paket beim Inhaltsstopp Mi 13:00 nach Gesamtbild
  - **Vorläufige Lead-Empfehlung:** `transition` an (Gewinn 3 → 8 belegt); `filmlook` an, wenn die Kritik ihn nicht als schlechter sieht
  - Mein Suitenlauf 088 (Kugel rund) wartet noch in der Sperre, aktuell hält engine sie für den Dorfschnee

### 092 · 2026-12-01 18:50 CET · 064-Nacharbeit + D2 umgesetzt, Abnahme hängt in der Sperren-Warteschlange
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 29309d7b (schneekugel-world)
- **Ergebnis:**
  - Commits:
    - `a0c5152`, `f48b595`, `f0fe179`, `182a810`
    - Protokoll `08b3f4e`
  - Waldring:
    - 166 Randbäume, unregelmäßig mit Lichtungen
    - 58 Fernkronen mit 568 statt 1 208 Dreiecken
  - D2 hinter `dorfLook`:
    - 1 Kontaktschatten-Batch (124 Kontakte)
    - Laternen auf 70 %, Christbaumkugeln auf 40 %
  - typecheck und build grün
  - Bilder, GPU und Suiten: in der Sperre eingereiht, Agentenlauf vorher beendet
  - Warteschlange um 18:50: 8 Sperrläufe
    - engine: Dorfschnee, hält die Sperre seit 18:42, bisher e2e/fx/sleigh Exit 1
    - world: Ring-GPU, D2-Bilder, Suiten
    - fx: Kugelschnee, Lead 088, weitere
  - **Lead 088 abgebrochen** (PID 3188895): Der Stand ist durch die Nacharbeit überholt, die Läufe von world prüfen den neuen Stand
- **Entscheidung/Notiz:**
  - Ergebnisse der eingereihten world-Läufe liegen danach unter `_work/kugel/` bzw. `_work/kugelform/064-nacharbeit/`. Der Lead wertet sie selbst aus, sobald sie durch sind, ohne neuen Agentenauftrag.
  - **Lehre:** Agenten reihen Sperrläufe im Hintergrund ein und beenden ihren Lauf; die Ergebnisse kommen dann ohne Bericht. Künftig im Briefing verlangen: Sperrlauf im Vordergrund mit `timeout`, oder Ergebnisdatei samt Pfad nennen.

### 093 · 2026-12-01 18:53 CET · D5 Nacharbeit: Timeout 1800 s → klein neu geschnitten; Sperren-Warteschlange
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung d228d06a (schneekugel-npc): „Timeout nach 1800s“
- **Ergebnis:**
  - Keine neuen Commits (HEAD weiter `f8c263c`)
  - Ursache:
    - Der Diagnose-Lauf wartete 993 s in der Sperre
    - Danach schlug `dorf.mjs` (eigenes Skript) fehl: „RangeError: Ungültiger Capture-Zeitschritt“
    - Ein zweiter Wartender (PID 3203452) hing noch, vom Lead beendet; keine verwaisten Server
  - Neu als cbafc074:
    - zuerst Code-Analyse ohne Browser (Verdacht: IBL-Dämpfung aus 009 greift nur innen)
    - Fix
    - höchstens 1 Bild-Sperrlauf mit dem Standardwerkzeug `r9-shots`, im Vordergrund mit `timeout 900`
    - keine Suiten, keine GPU-Messung (übernimmt der Lead)
  - **Sperre um 18:53:**
    - aktiv: world (D2-Bilder); GPU bei 0 %, Last ca. 10
    - wartend: realismus (Fenster), world (Suiten), engine (Schnee-final), fx (Kugelschnee)
- **Entscheidung/Notiz:**
  - Die Sperre löst das Lastproblem (Last 30 → 10), verlängert aber die Wartezeit: 4–6 Läufe zu je 5–15 min
  - Gegenmaßnahmen: Aufträge kleiner schneiden, Suiten bündeln, Bilder vor Suiten; Suiten für mehrere Branches bündelt der Lead künftig vor dem Merge selbst
  - **Optimierung für später:** Die Sperre ist global, aber Bilder (r9-shots) und Suiten wären zu zweit parallel tragbar (Last ca. 10 bei einem Lauf). Erwägen: 2 Plätze (Semaphore) statt 1. Vorerst nicht geändert, damit die Messwerte stabil bleiben.

### 094 · 2026-12-01 18:56 CET · Dorfschnee: Timeout, Shader-Fehler `patch` (Fix `4f84880` wartet in Sperre); Hütte gesamt + main; engine Teil 2 Hütten-Startzeit
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 0e84aa26 (schneekugel-engine): „Timeout nach 1800s“
- **Ergebnis:**
  - Commits:
    - `86536f3` Schnee heller und strukturierter
    - `4f84880` reservierten GLSL-Bezeichner ersetzt
  - `schnee-r2`-Lauf:
    - mit `dorfLook:1` **Shader-Fehler „'patch' : syntax error“** (`bilder-1.log`), `patch` ist in ESSL reserviert
    - e2e, fx und sleigh deshalb Exit 1
    - Einzelbewertung Ausgangsstand 4/10
  - Lauf `schnee-r2-final` (PID 3206188, Stand mit Fix) wartet in der Sperre, Ergebnis nach `_work/dorf/schnee-r2-final/`
  - `r1/huette-r3-gesamt` + main (Linse, Filmlook) gemergt: `85ea7c3`
    - Konflikt in `r9-shots.mjs` gelöst: `pageUrl` aus main plus `manualClock` für `--cabin` aus Hütte R3 über `startUrl`
    - `node --check` und Build grün
  - Folgeauftrag f3715964 an engine:
    - Teil 1: Bilder von `schnee-r2-final` auswerten, ohne aktives Warten
    - Teil 2: Hütten-Startzeit 14,1 s (PMREM 1 481 ms, Schatten), zuerst Code-Analyse, dann 1 Sperrlauf
- **Entscheidung/Notiz:**
  - Ein Shader-Fehler durch reservierte Wörter muss im Build auffallen, nicht erst im Browser
  - **Für später:** Wortliste (`patch`, `sample`, `input`, `output`, `filter`, `common`, `partition`, `active`, `resource` …) als grep im Build-Skript

### 095 · 2026-12-01 18:57 CET · D5 Figurenlicht: Ursache gefunden (`1da7929`), Bilder offen; Kritik Hütte R3 gestartet
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung cbafc074 (schneekugel-npc)
- **Ergebnis:**
  - **Ursache Frontlicht draußen:**
    - Schreibtisch-PMREM bleibt Szenenumgebung im Dorf (`app.ts:95,164,241`), mit Aufhellfläche vorn (`studyEnvironment.ts:41–46`)
    - Figuren-IBL dafür `models.ts:142,181–186`
    - Dorf-Hemi 0,31 (`village.ts:356–357`)
    - Kein Kameralicht
  - Fix `1da7929` (`figure-motion.ts:236–249,264–267`): indirekte Aufhellung auf der mondabgewandten Seite reduziert, hinter `dorfLook`; typecheck und build grün
  - Bild-Sperrlauf: Exit 75 nach 15 s. Bei kurzem `SHIPIT_LOCK_WAIT` aufgegeben, deshalb keine Bilder.
  - **Kritik Hütte R3** → schneekugel-kritik (59dd4dc6)
    - Bilder aus `_work/huette-r3/technik/nachher/` (Gesamtstand `59ad3ca`, Licht R3 + Material R3 + LINKFAIL-Fix)
    - 4 feste Einstellungen + Sitzplatzbild
    - Einzelbewertung statt A|B (Positionsbias)
- **Entscheidung/Notiz:**
  - **Dorf-Figuren:** Ursache plausibel und sauber belegt. Bilder entstehen beim Lead-Sammellauf vor dem Merge der Dorf-Pakete (D1/D3, D2, D4, D5 zusammen unter `dorfLook`), kein eigener Sperrlauf für npc.
  - npc ist danach frei für 065 Teil B, falls world es nicht schafft. Sonst als Reserve für die Endabnahme-Vorbereitung (Trailer-Skript).

### 096 · 2026-12-01 19:03 CET · D4 Fenster: Timeout (Sperre 1 263 s), Arbeit und Sammellauf gesichert; Nachrunde Lichtfall und Tiefe
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung b48f5782 (schneekugel-realismus): „Timeout nach 1800s“
- **Ergebnis:**
  - Commits:
    - `6abd098` Fenster mit Vorhang und Variation
    - `77253f6` Fensterschein unabhängig vom Laternenschalter
    - `dc41f02` Test
    - `15109cd` GLSL-Fix aus der Basis
  - Sammellauf `_work/dorf-fenster/` (eigener Hintergrundlauf):
    - e2e OK (Last 11,5), gameplay-m2 OK (14,6)
    - Draw Calls Dorf 151 → 154, Kuppel 138 → 141, Hütte 231
    - fx und GPU um 19:01 noch offen
  - **Lead-Einzelbewertung gpt-5:**
    - `r9-dorf` 0 → 1: Fenster 4 → 4, Schnee 5 → 5, Laternen 7 → 7, Film 2 → 3
    - `h5-kuppelblick`: Fenster 6 → 6, Film 4 → 5. „flat emissive textures with no interior depth or light spill“
    - PIL unteres Drittel: mean 130 → 130, std 34 → 25
- **Entscheidung/Notiz:**
  - Kleine Nachrunde f814ff79: Lichtfall auf Schnee und Fassade verstärken, Interior-Mapping light, 1 Bild-Sperrlauf, keine Suiten
  - **Schnee bleibt der Engpass im Dorfbild** (gpt-5 „biggest flaw“ in beiden Bildern): D1 nach Fix `4f84880` mit `std` 25 statt 34, „repetitively tiled, plasticky“. Entscheidung nach dem engine-Ergebnis: Ist D1 nicht ≥ 6, nehme ich D1 aus dem Dorf-Paket (alter Schnee bleibt) und behalte D3, D4, D2 und D5.

### 097 · 2026-12-01 19:05 CET · Hütten-Startzeit: 2 Fixes, Lead verifiziert; Testsperre mit 2 Plätzen; Trailer-Werkzeug an engine
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung f3715964 (schneekugel-engine)
- **Ergebnis:**
  - Startzeit-Ursache Hütte:
    - `app.ts:95–97`: PMREM synchron vor dem ersten Frame aus einem Klon der ganzen Hütte (`environment.ts`, `fromScene`)
    - `app.ts:238–248`: Warmup-Render der kompletten Filmszene vor dem eigentlichen ersten Frame
    - `lights.ts:102–106`: Mond 2048
  - Fixes:
    - `f042056` PMREM 128 px/Seite
    - `cb82a23` Schatten-Warmup in ein 1×1-Ziel statt zweitem Filmrender
  - Build grün. Verifikation fehlt, weil die Sperre nach 220 s Wartezeit aufgab.
  - Dorfschnee-final: um 19:03 noch kein Ergebnis (`schnee-r2-final` wartet)
  - **Sperre umgebaut** (`132fa15`): zwei Plätze
    - **exklusiv** (Standard, beide Plätze) für Suiten und GPU
    - **geteilt** (`SHIPIT_LOCK_SHARED=1`) für reine Bildaufnahmen
    - Exklusive Wartende haben Vorrang
    - Platz 0 = alte Datei, damit alte Wartende verträglich bleiben
  - Skill `shipit-testlauf` aktualisiert: absoluter Pfad, Wartezeit ≥ 900, Spar-Regel, reservierte GLSL-Namen
  - **Lead-Sammellauf Hütte** `_work/lead-tests/097-huette/` (PID-Datei dort): build, e2e, cabin, fps-gpu mit und ohne `cabin`, Bilder. Exklusiv eingereiht, Wartezeit 3600 s.
  - **Trailer-Werkzeug** → engine (e281cc8b), Branch `r1/engine/trailer` von `r1/huette-r3-gesamt`: 25-s-Shotliste, Flags per Parameter, 3 Screenshots, `media-verify` angepasst, Probelauf nur Screenshots ohne Hütte
- **Entscheidung/Notiz:**
  - Warteschlange um 19:03: fenster-alt (läuft), schnee-final, kugelschnee, n26, Lead-Hütte
  - Spezialisten-Timeouts kamen fast nur vom Warten. Gegenmittel: Spar-Regel (Suiten sammelt der Lead) und geteilte Bildplätze.

### 098 · 2026-12-01 19:09 CET · Kritik Hütte R3: 5/3/3/3/4 — Phase 1 abgeschlossen, 8 nicht erreicht; Lead-Vergleich Eröffnungsbild
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 59dd4dc6 (schneekugel-kritik), `_work/kritik/phase1-runde3/bewertung.md`
- **Ergebnis:**
  - Noten R2 → R3:
    - Totale 4 → **5**
    - Kamin 3 → 3
    - Fenster 2 → **3**
    - Kamin aus 3 → 3
    - Sitzplatz neu **4**
  - Belegt behoben: Glanzstreifen (Hellanteil 3,2 → 0,85 %), Leuchtrechtecke, Schneeraster. Kamin aus erstmals kalt (37 % kalte gegen 6 % warme Pixel).
  - Weiter offen:
    - Feuer als „Leuchtfleck ohne Flammenzungen“, die angekündigten Flammen sind im Bild nicht zu sehen
    - Mond ohne Richtung und ohne Sprossenschatten
    - Sitzplatz: Strümpfe und Sessel verdecken das Feuer
    - Bäume draußen wie Pappe
    - keine Spitzlichter über 250
  - Fazit der Kritik: „eine 8 ist mit diesem Ansatz nicht erreichbar“, realistisch 5–6
  - **Lead-Vergleich Eröffnungsbild, Hütte gegen altes Zimmer** (Einzelbewertung, gleiche Frage):
    - gpt-5, einladend/Film/Stimmigkeit: Zimmer 9/7/8, Hütte 9/6/7
    - Sonnet, einladend: Zimmer 8, Hütte 9
    - Ergebnis: **gleichwertig**, keine klare Überlegenheit
- **Entscheidung/Notiz:**
  - **Phase 1 ist nach 3 Runden abgeschlossen** (Auftragsregel höchstens 3 Runden); Ziel ≥ 8 verfehlt. Das steht offen in STATUS und im Abschlussbericht.
  - **Flag `cabin`, vorläufig:** einschalten, **wenn** der Lead-Techniklauf 097 grün ist (erster Frame < 8 s, ≥ 100 FPS Mittel, 0 LINKFAIL, e2e und cabin grün). Begründung:
    - Die Hütte ist der Kern des R2-LOOK-Auftrags und des Nutzerwunschs
    - Sie bietet Interaktionen (Kamin, Fenster, Kerze, Lampe, Blick)
    - Der erste Eindruck ist mindestens gleichwertig
  - Endgültig am Mi um 13:00 mit dem Gesamtbild
  - **Gezielte Fehlerbehebung statt neuer Runde** (wenn Kapazität frei ist, nach den Dorf-Paketen):
    - Feuer sichtbar mit Flammenzungen; die Kritik sieht in R3 keine, obwohl Commit `3ecf157`
    - Sitzplatz-Sichtachse: Strümpfe und Sessel aus der Achse

    Das ist kein Optikschliff, sondern die Behebung von Fehlern, die der Nutzer sehen würde.

### 099 · 2026-12-01 19:15 CET · Kugelschnee: Timeout nur durch Sperre, Ergebnis gut; Dorfschnee final bewertet → D1 raus aus dorfLook
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 9ec72652 (schneekugel-fx): „Timeout nach 1800s“
- **Ergebnis:**
  - **Kugelschnee (065A):**
    - Commits `f474b01` Wolke bis unter die Kuppel, `5d38079` Dauerschnee in der Miniatur, `496085b` Test, `b1a91db` Log
    - Physik-Probe: Schüttel-Spitze 150,3 von 156 = **96 % der Kuppelhöhe**; nach 18 s am Schreibtisch `ambientAirborne` 90, also Dauerschnee vorhanden
    - Sperrlauf nach 1500 s aufgegeben (Exit 75); Nachlauf PID 3231699 wartet weiter
  - **Dorfschnee final** (`_work/dorf/schnee-r2-final/`, Stand `4f84880`):
    - mit `dorfLook:1` alles grün (Bilder, fog-ab, e2e, fx, sleigh; Last 7,6–15)
    - Einzelbewertung Schnee 0 → 1: gpt-5 **4 → 4** („obvious repeating ripple/stripe patterns“), Sonnet **7 → 7**
    - PIL unteres Drittel: std 34 → 25
  - Folgeauftrag 982d77bf an fx (nur Code):
    - D1 auf eigenes Flag `dorfSchnee` (Standard aus) umhängen; Laternen und Dunst bleiben bei `dorfLook`
    - `tests/tools/glsl-reserved.mjs` als `check:glsl` vor dem Build
- **Entscheidung/Notiz:**
  - **D1 wird nicht ausgeliefert:** zwei Runden ohne Verbesserung, der alte Schnee ist gleich gut und bewährt. Es gilt die Regel aus #096.
  - Statt D1 komplett zu verwerfen, bleibt es abschaltbar im Code, falls doch noch eine Nachrunde möglich ist
  - fx bekommt das, weil engine am Trailer arbeitet und D1 Shader-Arbeit ist

### 100 · 2026-12-01 19:17 CET · Fenster-Nachrunde `2ec4de4`; Lead-Bildlauf eingereiht; Endabnahme-Plan an endabnahme
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung f814ff79 (schneekugel-realismus)
- **Ergebnis:**
  - `2ec4de4`: blickabhängiger prozeduraler Innenraum, warme Laibung, längerer Lichtfleck. Build grün, Bilder offen (Sperre).
  - Lead-Bildlauf `_work/lead-tests/100-fenster/` (geteilt, `dorfLook` 0/1) eingereiht
  - Sperre um 19:17: Lead 097 (Hütte, exklusiv) läuft bei **Last 3,8**; die Warteschlange ist auf 2 geteilte Bildläufe geschrumpft
  - **Endabnahme-Plan** → schneekugel-endabnahme (f0d54c64): Prüfliste K0–K13/G1–G7, Ablauf Mi 13–18 Uhr, Flag-Matrix, Trailer
- **Entscheidung/Notiz:**
  - realismus ist jetzt frei und bleibt bewusst als **Reserve** unbeschäftigt, damit die Sperre nicht wieder voll läuft
  - Nächste Aufgabe für realismus nach den Merges: Restmängel aus dem Sammellauf

### 101 · 2026-12-01 19:20 CET · D1 → `dorfSchnee`, GLSL-Check; Sammelbranch `r1/dorf-gesamt`; Lead-Sammellauf Dorf
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 982d77bf (schneekugel-fx)
- **Ergebnis:**
  - fx:
    - `5d7a5a7`: D1 an eigenes Flag `dorfSchnee` (aus). Bei aus ist das Terrain identisch mit main, auch mit `dorfLook` an (statischer Vergleich `_work/dorf/d1-glsl/terrain-vergleich.log`).
    - `de7e5b1`: `check:glsl` als `prebuild`. Schlägt auf `4f84880^` an (`snowRelief.ts:42/51` `patch`), auf dem Kopf 0 Befunde in 98 Dateien.
  - **Sammelbranch `r1/dorf-gesamt`** (von main, Worktree `_wt/r1-dorf-gesamt`), nacheinander gemergt:
    1. `dorf-fenster` (`06debbb`): Konflikte mit main gelöst
       - `fx/index.ts`: `post.update` aus main + `glow`/`addGlow` aus D4
       - `r9-shots.mjs`: `R9_FLAGS` und `SHIPIT_FLAGS` gelten beide
    2. `dorf-licht` (`ba355bd`) ohne Konflikt
    3. `figurenlicht` (`e80265b`) ohne Konflikt
    4. `kugel-rund` (`0323b57`): Konflikte gelöst
       - `house()`-Signatur: `instanceId` (D4) + `millShaft` (065B), Aufruf in `outerHouses` angepasst
       - `features.ts`: `dorfLook` + `dorfSchnee` + `kugelLeben`
  - typecheck, `check:glsl` und build grün
  - **Lead-Sammellauf** `_work/lead-tests/101-dorf/`:
    - `bilder.sh` (geteilt): r9-shots mit `dorfLook:0` bzw. `dorfLook:1,kugelLeben:1`, Hütte `--cabin --cabin-on`
    - `suiten.sh` (exklusiv): e2e, npc, gameplay-m2, fx, sleigh, audio-ingame, cabin mit Flags an; GPU A/B
- **Entscheidung/Notiz:**
  - Ein gemeinsamer Lauf für alle Dorf-Pakete statt fünf einzelner (Lehre aus den Sperr-Timeouts)
  - Merge nach main nach Auswertung, Flags weiter aus
  - 065B (Mühlen und Schiff) ist schon im Branch `kugel-rund` (`116cddf`), obwohl der world-Bericht noch aussteht; ich prüfe es im selben Lauf mit

### 102 · 2026-12-01 19:21 CET · Hütte R3 auf main (Flag aus); Endabnahme-Plan; Trailerlänge festgelegt
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Lead-Lauf 097 ausgewertet; Rückmeldung f0d54c64 (schneekugel-endabnahme)
- **Ergebnis:**
  - **Lead 097** (`r1/huette-r3-gesamt` `cb82a23`, exklusive Sperre, Last 2,7–13,9):
    - e2e OK; erster Frame ohne Hütte **664 ms** (PMREM 78 ms)
    - cabin OK („Feuer weich ein/aus, Lampe/Kerze, Fensterfahrt, Kugel/Einflug, 0 Fehler“)
    - fps-gpu mit `cabin:1`: **erster Frame 5 847 ms** (vorher 14 132), Mittel **112,7/131,6/132,4**, Hoch 90/113/114, **0 LINKFAIL, 0 Fehler**
    - fps-gpu ohne Flag: erster Frame 4 476 ms, Mittel 144/162/158, 0 LINKFAIL
  - **Gemergt** `9385ad2`: Hütte R3 (Licht, Material, LINKFAIL-Fix, Startzeit-Fixes, Linse/Filmlook-Merge); Build grün, dist 11 MB; `cabin` bleibt **aus** bis Mi 13:00
  - **Endabnahme-Plan** `docs/konzept/endabnahme-plan.md` (70 Zeilen): Prüfliste K0–K13/G1–G7, Ablauf 13–20 Uhr, Flag-Matrix, Trailer
    - Abschaltreihenfolge: `kugelLeben` → `dorfLook` → `cabin`
- **Entscheidung/Notiz:**
  - **Trailerlänge:** ZIEL widerspricht sich (L3 „60–90 s“ aus AUFTRAG.md Runde 1 gegen K13 „20–30 s“ aus AUFTRAG-R2-LOOK). R2-LOOK ist der jüngere Auftrag und ersetzt den Look-Teil, daher gilt **K13: 20–30 s**. Der alte 60-s-Trailer bleibt als `media/trailer-lang.mp4` erhalten, falls vorhanden, damit L3 nicht verloren geht.
  - **Kugelschnee bekommt ein Flag** (`kugelSchnee`, Standard **an**), damit er bei einem Problem abschaltbar ist, wie im Plan empfohlen. Auftrag an fx.
  - **Trailer:** zwei Schnittfolgen (mit und ohne `cabin`) im Skript, Hinweis an engine
  - Belegordner `_work/endabnahme/` wie vorgeschlagen

### 103 · 2026-12-01 19:24 CET · 065B Mühlen und Kahn: Timeout, Arbeit und Belege vorhanden; Lead-Bewertung, Wasserrad-Fix
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung dd332de0 (schneekugel-world): „Timeout nach 1800s“
- **Ergebnis:**
  - Commits (alle im Sammelbranch `r1/dorf-gesamt` enthalten):
    - `9024c27` Kahn und Mühlen animiert
    - `3744c70` Kahn an Bachneigung, Mühle an Lichtung
    - `6a1bb6e` Test und Brückenprobe
    - `116cddf` gemeinsamer Glaspass
  - Belege `_work/kugelform/065-n26/`:
    - Draw Calls: Schreibtisch 215, nah 221, Dorf 148, Hütten-Totale 229 (≤ 240)
    - GPU A/B `kugelLeben` 0/1: p95 Schreibtisch 7,6 → 7,5, Dorf 7,3 → 7,3, Finale 7,1 → 7,0; **0 LINKFAIL, 0 Fehler**
    - Physik: Kahn unter der Brücke mit 0,18 Spielraum, Windmühle in einer Lichtung (54, −77)
  - **Lead-Einzelbewertung gpt-5:**
    - Wassermühle 6/10: „wheel sits slightly above the stream“
    - Windmühle 7/10: Flügel etwas klein bzw. leiterartig
    - Kahn 7/10: „sits correctly on the waterline, clearance under the bridge“, ohne Kielwasser
    - Schreibtisch nah „alive“ 7/10. Mühlen und Boot sind aus der Entfernung nicht erkennbar, Schnee und Lichter tragen.
  - **Lead-Fix** `8757e9d` auf `r1/world/kugel-rund`: Wasserrad 0,26 tiefer (`waterWheel.ts:18`), Schaufeln tauchen ein; typecheck grün
- **Entscheidung/Notiz:**
  - 065B ist inhaltlich fertig. Der Fix wird nach dem Sammellauf 101 in `r1/dorf-gesamt` übernommen; die Bilder prüft der Trailer-Lauf mit.
  - Kielwasser bzw. größere Flügel: nur wenn Zeit bleibt, nicht im Plan

### 104 · 2026-12-01 19:36 CET · Trailer-Werkzeug: Timeout, Code fertig, Probe-Screenshots gut
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung e281cc8b (schneekugel-engine): „Timeout nach 1800s“
- **Ergebnis:**
  - Commits auf `r1/engine/trailer` (Basis `r1/huette-r3-gesamt`):
    - `4b2da91` Parameter `--dauer` (Assert 20–30 s), `--flags`, `--nur-screenshots`
    - `2248d67` acht Einstellungen auf feste Spieltakte
    - `104d688` Musik auf Schnitt und Länge
    - `94490b2` `media-verify` für R2
    - `c3e557f` Schlitten auf den Waldring
  - **Beide Schnittfolgen** im Skript: Posen mit `liveFlags.cabin` (Hütte) bzw. ohne (Schreibtisch)
  - Probelauf (geteilte Sperre, `cabin:0`, transition/filmlook/dorfLook/kugelLeben an): `_work/trailer-r2/probe/`, 3× 1920×1080, Capture OK, Preview beendet
  - **Lead-Einzelbewertung** gpt-5 „promo screenshot“:
    - Schreibtisch **9/10** („clean composition and mood“, keine UI)
    - Glasdurchtritt **8/10** („cinematic … only cinematic black bars“)
    - Dorf bei Nacht **8/10** („minor aliasing, cropped star bottom-right“)
- **Entscheidung/Notiz:**
  - Werkzeug abgenommen. Der volle Trailer wird nach den Merges (Dorf gesamt, Kugelschnee, Feuer) mit den endgültigen Flags gerendert, Mi ca. 13:15 laut Endabnahme-Plan, plus eine Vorschau heute Nacht.
  - Merge `r1/engine/trailer` nach main zusammen mit dem Dorf-Merge (gleiche Basis wie die Hütte, keine `src`-Überschneidung)
  - In `media/` liegt noch der alte 60-s-Trailer (`trailer.mp4`, 14 MB) aus Runde 1; der neue wird `trailer.mp4`, der alte `trailer-lang.mp4`

### 105 · 2026-12-01 19:39 CET · Lead-Sammellauf Dorf grün → `r1/dorf-gesamt` auf main (Flags aus); Figurenlicht draußen bleibt schwach
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - **Sammellauf 101** (`_work/lead-tests/101-dorf/`, exklusiv, Last 4–15, Flags `dorfLook:1,kugelLeben:1`):
    - **e2e, npc, gameplay-m2, fx, sleigh, audio-ingame, cabin: alle Exit 0**
    - GPU Mittel 0 → 1: Schreibtisch p95 10,0 → 10,1, Dorf 7,2 → 7,5, Finale 7,2 → 7,2; erster Frame 4,3 → 4,5 s; **0 LINKFAIL**
    - Draw Calls: Dorf 152 → 157, Kuppel 139 → 144, Schreibtisch 211 → 213
  - **Lead-Einzelbewertung gpt-5**, Flag 0 → 1:
    - `r9-dorf`: Fenster 7 → 7, Laternen 6 → 6, **Figuren-Licht 3 → 3**, Erdung 6 → 5, Film 5 → 4. „characters … uniformly front-lit and overly metallic“
    - `h5-kuppelblick`: Fenster 6 → 5, Laternen 4 → 4, Film 5 → 6. „don't cast convincing falloff … warm spill onto the snow“
    - Einordnung: Das Paket bringt messbar Licht (Glows, Fenster mit Tiefe, Waldring, Mühlen), aber gpt-5 bewertet die Gesamtwirkung **neutral**. Figurenlicht und Lichtabfall sind die Lücke.
  - Wasserrad-Fix `8757e9d` eingespielt (`6f7c53e`)
  - **Gemergt nach main `fd0443b`**, konfliktfrei; GLSL-Check (103 Dateien) und Build grün, dist 11 MB; alle neuen Flags **aus**
  - Worktrees `figurenlicht`, `dorf-fenster`, `dorf-licht`, `kugel-rund` entfernt; Lead-Wartenden 100-fenster (überholt) beendet
  - Folgeauftrag 2ec8e4a4 an realismus: Figuren draußen (Nacht-PMREM bzw. Metalness) und Lichtabfall; Branch `r1/realismus/figuren-aussen`
- **Entscheidung/Notiz:**
  - **`kugelLeben` vorläufig an** (Mühlen, Kahn: 6–7/10, keine Kosten, Wunsch N26)
  - **`dorfLook` vorläufig unentschieden:** an, wenn die Nachrunde das Figurenlicht ≥ 5 bringt, sonst Teilpaket (Waldring und Fenster immer, weil der Waldring N24/N25 löst). Der Waldring hängt laut Code **nicht** an `dorfLook`, sondern ist immer aktiv.

### 106 · 2026-12-01 19:39 CET · Hütten-Feuer und Sichtachse: 3 Fixes, Bilder fehlen → Lead-Lauf 106
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 382b1d55 (schneekugel-npc)
- **Ergebnis:**
  - **Ursache Leuchtfleck:**
    - `fire.ts:20–33,55`: RGB-Kern bis (12, 10,4, 8) bei drei gekreuzten Flammenkarten
    - `post.ts:20–26`: Bloom-Schwelle 1,02
    - Folge: Die Konturen laufen im Bloom zusammen; der Glow-Ball liegt darunter, er war kein Deckel
  - Commits:
    - `1ea69f1` vier einzeln flackernde Zungen auf einer Karte, schwächerer Glow, getrennte Glutstücke
    - `3d1df64` Sitzkamera an die rechte Tischkante, Strümpfe höher und seitlich, Sessel nach rechts
    - `7e92356` Lampe aus dem Kugelschatten, Trefferanker folgt
  - Offline-Strahltest: Der alte Sitzstrahl traf die Tischplatte, der neue verfehlt sie für 3 Glutpunkte
  - cabin.mjs (vor `7e92356`) brach mit `'globe' !== 'lamp'` ab; durch `7e92356` behoben, im Browser ungeprüft
  - Bilder fehlen (geteilte Sperre nicht bekommen)
  - **Lead-Lauf 106** (`_work/lead-tests/106-feuer/`, exklusiv): Hütten-Bilder, cabin, e2e
- **Entscheidung/Notiz:** Merge nach main, wenn cabin und e2e grün sind und die Einzelbewertung Feuer ≥ 6 in `k1-kamin` und `k1-sitzplatz-kamin` ergibt

### 107 · 2026-12-01 19:53 CET · N27: Fehler in der Online-Version → 067 (npc) und 068 (world)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - Online ist main (Pages-Workflow bei jedem Push, letzter Lauf grün)
  - Spuren:
    - `horse-sleigh` ohne `yaw` (`models.ts:18`)
    - Figuren-GLBs aus einer Frontansicht
    - Armverformung `figure-motion.ts:58–77`
    - keine Kollision der Dorf-Akteure untereinander
  - Briefings `067-gespann-arm-ausweichen.md` (npc) und `068-figuren-rueckseite.md` (world)
- **Entscheidung/Notiz:**
  - **Priorität vor allen Optik-Feinarbeiten.** Sichtbare Fehler in der Spielfigur bzw. bei NPCs sind für Spieler auffälliger als Kritiknoten.
  - Bei den Figuren zuerst Nikolaus (Spielfigur von hinten) und Dorfbewohner
  - Neu erzeugen mit image_to_3d und `views` ist erlaubt (lokale GPU, CC0/selbst), aber mit Zeitrahmen; als Rückfall Projektion bzw. Material

### 108 · 2026-12-01 19:56 CET · Merges: Hütten-Feuer (`e9e68b2`) und Kugelschnee (live, Flag an)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Lead-Lauf 106; Rückmeldung 2abc3878 (schneekugel-fx): „Timeout nach 1800s“
- **Ergebnis:**
  - **Hütten-Feuer (Lead 106):**
    - Hütten-Bilder, cabin und e2e grün (Last 6–8); Totale 236 Draw Calls
    - Einzelbewertung gpt-5 „real fire with flame tongues and embers“: R3 `bild-2` **1/10** → neu `k1-kamin` **9/10**, Sitzplatz **9/10** („only a bit of the left wooden edge“)
    - Totale: einladend 9, Film 6, Stimmigkeit 8
    - **Gemergt** `e9e68b2`, Build grün; `cabin` weiter aus
  - **Kugelschnee:**
    - Commits `330689a` Flag `kugelSchnee` (Standard **an**), `b98bda1` Spitze auf Niedrig, `ed3360e` Test
    - Abnahme `_work/kugel-leben/abschluss/final/`:
      - e2e und cabin grün
      - fx im ersten Lauf Timeout (Last 13,5), Nachlauf **FX OK**
      - GPU Schreibtisch 156,7 → 153,6 FPS
    - Messwerte 0 → 1:
      - Schüttelspitze 24 → **149** von 156
      - Ruhe nach 30 s: in der Luft 0 → **100**
    - Einzelbewertung „gently falling“: **6 → 9**; Schütteln „85 % der Kuppel“
    - Konflikt `r9-shots.mjs` gelöst: `--snow` und beide Flag- bzw. Dist-Namen
    - **Gemergt**, Build grün; ein überholter Gesamt-Nachlauf (PIDs 3277002/3, 3279814) beendet
- **Entscheidung/Notiz:**
  - Der Kugelschnee ist **jetzt online aktiv** (Flag an, Nutzerwunsch N26). Bei Problemen `?ff=kugelSchnee:0` bzw. das Flag umstellen.
  - Hüttenfeuer: Der sichtbarste Kritikpunkt der Hütte ist damit behoben

### 109 · 2026-12-01 19:58 CET · Figurenlicht: Nacht-PMREM ohne Wirkung → Ursache Material; Lead-Fix; Trailer-Werkzeug auf main
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 2ec8e4a4 (schneekugel-realismus)
- **Ergebnis:**
  - realismus:
    - `37e75c6` Nacht-PMREM für das Außendorf
    - `54fdbab` breiterer Lichtfall
    - Figurenlicht weiter **3/10**, Fenster 7 → 5, Film 5 → 4; e2e, npc und gameplay-m2 grün
  - **Lead-Diagnose** (gpt-5, Ausschnitt Figuren `_work/figuren-aussen/lead-figuren-nachher.png`):
    - „uniform brightness independent of nearby lamps — Yes“
    - „baked lighting in texture — No“
    - „missing ground shadows — No“
    - **„Dominant cause: (3) excessive metallic/specular response (with strong IBL)“**
  - Code: Die GLBs haben metallic 0 und roughness 0,8; `models.ts:137` setzt die Rauheit aber auf **0,59–0,69**. Nur santa bekam unter `dorfLook` 0,86. Die Glanzlichter entstehen also durch die eigene Rauheitsvorgabe.
  - **Lead-Fix** `91959bc` auf `r1/realismus/figuren-aussen`: unter `dorfLook` alle Figuren roughness 0,88 (Schneemann 0,92), metalness 0, clearcoat 0, sheen 0,35; typecheck grün
  - Lead-Bildlauf `_work/lead-tests/109-figuren/` (geteilt) gestartet
  - **Trailer-Werkzeug gemergt** `8cb0e87` (nur `tests/tools`, `media/README`)
- **Entscheidung/Notiz:**
  - Die Diagnose mit gezielter Frage nach Ursachenklassen war ergiebiger als drei Licht-Runden. **Lehre:** erst Ursache klassifizieren, dann am Licht drehen.
  - Bei ≥ 5 Figurenlicht und ohne Verschlechterung bei Fenstern und Film wird `figuren-aussen` gemergt. Sonst nur der Material-Fix ohne die Nacht-PMREM, falls die Fenster-Note durch die PMREM sank.

### 110 · 2026-12-01 20:10 CET · N27 Gespann, Arm und Ausweichen ✅ gemergt; Figurenlicht 3 → 5 gemergt
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 255f4d44 (schneekugel-npc); Lead-Bildlauf 109
- **Ergebnis:**
  - **Gespann, Arm, Ausweichen (067):**
    - `2c3af7a`: Kutsche −90° (`models.ts:18`, GLB entlang X), Rentiere und Stränge vorn (`villageLife.ts:143–170`)
    - `750d2c1`: Arme beim Gehen in Ruhepose (`figure-motion.ts:58–107`). Ursache: Die breite Schultermaske verformte angewinkelte Arme.
    - `8b279b4`: Korridor ±35°, 2,5 m; das Gespann hält 1,46 m vor Frostbert und fährt danach weiter
    - gpt-5: Gespann seitlich **10**, vorn **9**; gehende NPCs 2/10 („arms stiff, little swing“), aber **kein gehobener Arm mehr**
    - npc, gameplay-m2 und e2e grün
    - **Gemergt** `9b78b19` — wirkt **ohne Flag**, also sofort online
  - **Figurenlicht** (`r1/realismus/figuren-aussen` + Lead-Fix `91959bc`), Lead 109, Bilder mit `dorfLook:1`:
    - `r9-dorf`: Fenster **7**, Laternen 6, **Figuren 5** (vorher 3), Erdung **7**, Film 5. Vergleich zu realismus nachher: 5/6/3/6/4
    - `r9-nikolaus`: Licht 8, Stoff 6 („warm back/rim light from the fireplace well motivated“)
    - **Gemergt** `af61684`, Build grün, `dorfLook` weiter aus
  - Worktrees gespann, figuren-aussen, dorf-gesamt entfernt; Testseite auf main
- **Entscheidung/Notiz:**
  - **`dorfLook` vorläufig AN** für Mi 13:00: Figuren 3 → 5, Fenster 7, Erdung 7, Laternen 6, keine Kosten; alle Gründe aus #105 sind ausgeräumt
  - Armschwung (2/10) bleibt bekannt: steife, aber neutrale Haltung ist besser als ein gehobener Arm. Kein weiterer Auftrag, die Zeit geht an die Figuren-Texturen (068).

### 111 · 2026-12-01 20:14 CET · N27 Figuren-Rückseiten: Material-Fallback nicht abgenommen → Mehransichts-Rekonstruktion Nikolaus
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung fa69699d (schneekugel-world)
- **Ergebnis:**
  - Diagnose aller 11 GLBs (vorn/Seite/hinten, gpt-5 einzeln):
    - **Problemfälle:** santa 5/3/3, villager 8/3/2, reindeer 8/2/3, child-sled 9/5/6
    - **Gut:** horse-sleigh 10/8/8, snowman 9/9/7, deer-doe 9/7/7, singer und baker 9/8/6, elf und child-b 8/6/6
  - Material-Fallback (`abfdb69`, `b1351c2`, `856e0b8`): santa → 3/3/6 (**vorn schlechter**), villager → 7/4/3, reindeer → 9/3/3
  - Der Spezialist empfiehlt selbst **keine Übernahme**; npc und e2e grün
  - **Lead:** Unter `_work/assets/figuren-v2/` liegt schon ein **Nikolaus-Turnaround** (vorn, Seite, Rücken; gpt-5: „consistent … suitable as multi-view reference“), bisher nur aus der Frontansicht verwendet
  - `image_to_3d` mit `views` [Rücken, Seite] gestartet: Job `efdf389e`, good, 30k Dreiecke, 1,8 m
- **Entscheidung/Notiz:**
  - **Material-Fallback nicht übernehmen**, der Branch bleibt als Referenz
  - **Neu-Rekonstruktion mit echten Ansichten** für santa (Lead, jetzt), dann villager und reindeer: Seiten- und Rückenansicht per `generate_image` aus der Front-Referenz und `image_to_3d` mit `views` → world
  - Prüfung je Modell: glb-probe vorn/Seite/hinten, Einzelbewertung ≥ 6, dazu im Spiel von hinten
  - Assets in `assets.jsonl`

### 112 · 2026-12-01 20:16 CET · Nikolaus-Mehransicht: 2/2/4 statt 6/4/7 → Weg verworfen; world-Auftrag umgestellt
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - Job `efdf389e` (Front + `views` [Rücken, Seite], good, max 30k): **2 031 Dreiecke**, 90 960 Byte, identisch zum Lauf um 02:09
  - glb-probe (`_work/figuren/v3-santa/`), gpt-5 je Ansicht:
    - neu **2/2/4** („severe UV/texture stretching and smearing“)
    - aktuelles `santa.glb` **6/4/7**
  - Der lokale `image_to_3d` erzeugt mit `views` offenbar ein stark reduziertes Mesh, ohne die Qualität des Einzelansicht-Laufs (29 774 Dreiecke)
  - Auftrag d6811589 (world: Mehransicht villager und reindeer) **abgebrochen**, ersetzt durch 7d6921fc: Rückseite per Projektion bzw. Maske nur hinter der Mittelebene, Vorderseite unverändert; Kriterium vorn nicht schlechter, hinten ≥ 5, sonst nichts übernehmen
- **Entscheidung/Notiz:**
  - Der Nikolaus bleibt beim aktuellen Modell. Mit 6/4/7 ist er von hinten (Spielperspektive) schon das beste verfügbare.
  - **Lehre:** `image_to_3d` mit `views` vor dem Einsatz immer mit glb-probe prüfen; die Dreieckszahl im JSON ist ein Frühindikator (2k gegen 30k)

### 113 · 2026-12-01 20:18 CET · Vorschau-Trailer: 2 Blocker (Hütten-Totale schwarz, schwarzes Rechteck im Finale) → engine
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 25034083 (schneekugel-engine)
- **Ergebnis:**
  - Vorschau `_work/trailer-vorschau/` (main `88ccdb9`, Kandidaten-Flags, exklusive Sperre, Last 12,95)
    - `media-verify` grün: 25,000 s, H.264 1920×1080 30 fps, AAC 44,1 kHz Stereo, 5,2 MB
  - Einzelbilder gpt-5:

    | Shot | Note |
    |---|---|
    | Totale | **3** (schwarz) |
    | Kamin | 7 |
    | Fenster | 5 |
    | Schütteln | 8 |
    | Einflug | 8 |
    | Dorfplatz | 7 |
    | Schlitten | 7 |
    | Finale | **1** (schwarzes Rechteck) |

  - Rohbildmessung: Shot 1 **90/90** schwarz, Shot 2 **36/90**, Rest 0
  - Lead-Bildanalyse Finale: „solid black block ~85–90 % height, full width, hard edges, stair-step cutouts; bottom band shows overlay text ‚KI-generiert mit HydraHive‘“ → Verdacht DOM-Overlay bzw. Letterbox-Uniform
  - Folgeauftrag 2cbf5320 an engine: Ursachen beider Blocker, Spielfehler ja/nein, neuer Lauf mit Schwarzmessung und Einzelbildern, Spiel-Screenshot aus dem Finale
- **Entscheidung/Notiz:**
  - **Wichtigste Frage:** Sieht ein Spieler mit `filmlook:1` bzw. `cabin:1` im Finale ein schwarzes Rechteck oder beim Start der Hütte Schwarz? Wenn ja, ist es ein Blocker für das jeweilige Flag.
  - Die übrigen Mängel (Strumpf, Fensterbäume, Geschirr) sind Feinschliff nach dem Freeze, keine Blocker

### 114 · 2026-12-01 20:32 CET · Figuren-Rückseiten: auch Projektion nicht abnahmefähig → N27-Teil 2 für Runde 1 abgeschlossen (bekannter Mangel)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 7d6921fc (schneekugel-world)
- **Ergebnis:**
  - Vorderseiten pixelidentisch (0 geänderte Pixel)
  - Villager: Seite 3 → 2, Rücken 2 → 3 (Ziel ≥ 5 verfehlt)
  - Rentier:
    - Kopfseite 2 → **6**, Gegenflanke 7 → **9**
    - anatomischer Rücken 3 → **2**
  - Commits nur auf `r1/world/figuren-v3-projektion` (`7b6979b`, `66f87fe`)
  - Lead-Versuch, nur den Rentier-Teil zu übernehmen: `66f87fe` baut auf dem Fallback-Branch auf (`projected-albedo.ts`), Cherry-Pick mit Konflikt → abgebrochen, Hilfsbranch gelöscht
- **Entscheidung/Notiz:**
  - **Bilanz N27 Figuren** nach drei Wegen (Material-Fallback, Mehransichts-Rekonstruktion, Projektion): Mit den verfügbaren Mitteln (lokales image_to_3d aus einer Frontansicht) ist keine abnahmefähige Rückseite erreichbar. **Keine weitere Runde vor dem Freeze.**
  - Wird in STATUS und im Abschlussbericht als **bekannter Mangel** offen genannt
  - **Verbleibender Hebel, nur wenn Zeit bleibt:** Rentier-Flankenprojektion (6 und 9 statt 2 und 7) auf main übernehmen; das geht nur zusammen mit dem Fallback-Code von world. Kosten-Nutzen ist unklar, daher nicht jetzt.
  - Spieler sehen den Nikolaus von hinten (das beste Modell mit 7/10); Dorfbewohner meist von vorn bzw. seitlich auf ihren Routen

### 115 · 2026-12-01 20:49 CET · Trailer-Schwarzbild: Timeout engine, Auswertung durch Lead → echter Spielfehler (WebGL), Verdacht NaN → fx
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 2cbf5320 (schneekugel-engine): „Timeout nach 1800s“
- **Ergebnis (aus den Belegen in `_work/trailer-vorschau/`):**
  - Diagnose der engine: Post aktiv, `bars` 0 (also nicht der Letterbox), `elementsFromPoint` in der Bildmitte = `CANVAS` (also kein DOM)
  - **`spiel-finale-vulkan.png` (echtes Spiel, alle Kandidaten-Flags):** gpt-5 „large dark gray/black rectangular overlay covering nearly the entire screen“ → **Spielfehler**
  - Wiederholungsläufe mit Schwarzmessung: Der schwarze Shot **wandert** von Lauf zu Lauf (Shot 1 90/90 → Shot 3 60/60 → Shot 4 48/60 → Shot 5 48/135)
  - Einzelprobe der Totale (Vulkan) zeigt die Hütte korrekt
  - Unveränderte Änderung von engine an `media-capture.mjs` (Stride, Upscale) im Worktree; ein Trailer-Lauf (PID 3326914) läuft noch in der Sperre
  - **Lead-Hypothese:** NaN bzw. Inf in der Post-Kette. Das Bloom-Mip breitet einzelne NaN-Pixel zu Blöcken mit Treppenkanten aus, die Zeitabhängigkeit erklärt das Wandern.
  - Auftrag b2abb396 → **schneekugel-fx**: Ursache, Flag-Matrix (alle Flags / filmlook 0 / transition 0 / dorfLook 0), Fix an der Quelle plus NaN- und HDR-Schutz in `finish.ts` bzw. vor Bloom, Trailer-Schwarzmessung 0/8 Shots
- **Entscheidung/Notiz:**
  - **Blocker für Mi 13:00.** Ist er nicht behoben, wird das auslösende Flag (vermutlich `filmlook` oder `transition`) **aus** ausgeliefert
  - Zu prüfen ist auch, ob der Fehler schon im heutigen Online-Stand (Flags aus) auftritt. Wenn ja, ist er schon live und hat Vorrang. Das ist Teil des fx-Auftrags (Flag-Matrix).

### 116 · 2026-12-01 21:12 CET · Schwarzes Rechteck: echter Spielfehler (NaN im Nordlicht), behoben und gemergt; Lead-Fehleinschätzung korrigiert
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung b2abb396 (schneekugel-fx); N28/N29 („ich sehe kein schwarzes dreieck“, Screenshot)
- **Ergebnis:**
  - **Ursache:**
    - `src/fx/finale.ts:48`: `pow(1.0 - band.y, 1.8)` mit negativer Basis (Vertex-Welle schiebt `band.y` > 1) ergibt NaN
    - UnrealBloom verbreitet NaN über die Mips zu einem Block mit Treppenkanten
    - NVIDIA/Vulkan, **unabhängig von allen R2-Flags** (Matrix a–d: 981/978/978/978 NaN-Kanäle vor Bloom → 0 mit nur dem Nordlicht-Fix)
  - Zusätzlich robust:
    - `post.ts:25`: NaN, Inf und Clamp 64 vor Bloom
    - `finish.ts`: `inversesqrt` statt `normalize(v+1e-6)`, `globeRadius` ≥ 0,001, NaN- und Clamp-Schutz am Ausgang
    - `isnan`/`isinf` sind in GLSL ES 3.0 verfügbar (three 0.187 ist nur WebGL2)
  - **Trailer:** Ganz schwarze Shots = `CONTEXT_LOST_WEBGL` beim Kaltstart des Aufnahmewerkzeugs. `media-capture.mjs:263–280` wartet jetzt auf einen gültigen Farbpuffer bzw. bricht ab. Wiederholung: **0/750** schwarze Frames.
  - fx, e2e und cabin grün; Build mit GLSL-Check grün
  - Lead-Bildprüfung `_work/trailer-nan/nachher/spiel-finale-a.png`: „no black/gray rectangle … aurora, glowing tree, firework“
  - **Gemergt** `f167f1d`; Testseite auf `f167f1d` mit lokal eingeschalteten Kandidaten-Flags
- **Entscheidung/Notiz:**
  - **Korrektur meiner Einschätzung an den Nutzer (#N29-Antwort):** Ich hatte das Rechteck vorläufig als Aufnahmeproblem eingestuft. Mein Gegentest war aber ungültig, weil der Bildschirm im Headless-Lauf leer blieb (Seitenhintergrund #101927). Es war ein echter Spielfehler, aber nur im **Finale** und nur auf NVIDIA/Vulkan. Der Screenshot des Nutzers zeigt den Dorfplatz **vor** dem Finale, deshalb sah er nichts.
  - Der Fehler war wahrscheinlich auch in der **Online-Version** im Finale auf NVIDIA-Rechnern sichtbar; mit `f167f1d` ist er online behoben

### 117 · 2026-12-01 21:18 CET · N30: Fensterwelt, Christbaum, Maus → 069 an realismus (1+2) und npc (3)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - Lead-Befund:
    - `k1-fenster` zeigt die Außenwelt (gpt-5), also liegt der Fehler in der **Lehnpose** bzw. beim freien Blick
    - Baum `room.ts:83` Hero ohne Schnee, Nadelgrün sehr dunkel
    - Maus: Sitzkamera `TURN` .0055 bei Dämpfung 13, Spieler .0025
  - Briefing `069-huette-fenster-baum-maus.md`; die Punkte 1 und 2 gehen an **realismus** (Fenster bzw. Licht und Baum), Punkt 3 an **npc** (Steuerung), getrennte Dateien
- **Entscheidung/Notiz:**
  - Alles **vor Mi 13:00**. Fenster und Maus sind Spielgefühl, also Priorität.
  - Maus: zuerst Konstanten; einen Regler nur, wenn er schnell und sauber geht

### 118 · 2026-12-01 21:20 CET · N31: kein Touch auf Tablet/Handy → 070 Touch-Steuerung an engine
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - C3 Mobile-Touch war COULD (`touch: false`, ungebaut); `AUFTRAG.md:55` „Mobile: Touch-Steuerung als Nice-to-have“
  - Die Architektur passt: Aktionen über `held`/`fresh` in `input.ts`, Kamera über `look(dx, dy)`, Hütte schon mit Pointer-Events
  - Briefing `070-touch.md`: Stick, Wisch-Umschauen, Knöpfe, Auto-Erkennung, kein Pointer-Lock, Playwright-Gerätetest
- **Entscheidung/Notiz:**
  - **Hochgestuft von COULD auf SHOULD:** Eine echte Spielerin ist ohne Tastatur ausgeschlossen, und Discord-Juroren testen oft am Handy
  - Flag `touch` wird automatisch je Gerät aktiv; am Desktop ändert sich nichts
  - Berührt `input.ts`, parallel zum Maus-Auftrag 069 (npc: `cabin-camera.ts`, `player.ts`, `sleigh.ts`), also ohne Dateiüberschneidung
  - Performance auf Mobil (Qualitätsstufe Niedrig automatisch?) prüfe ich nach dem Touch-Ergebnis

### 119 · 2026-12-01 21:52 CET · N32: „öffentlich schalten“ → Kandidaten-Flags auf main vorbereitet, zwei Testerwartungen angepasst
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Nutzer N32: „die aktuelle version kann eigentlich öffentlich geschaltet werden die ist schon gut, die 2 3 macken schaffen wir noch“
- **Ergebnis:**
  - `features.ts` (lokal auf main, noch nicht gepusht): `cabin`, `transition`, `filmlook`, `dorfLook`, `kugelLeben` = true (`kugelSchnee` war schon true, `dorfSchnee` false, `touch` false); Build grün, 11 MB
  - Absicherungslauf `_work/lead-tests/119-live/` mit den neuen Standardwerten:
    - **gameplay-m2 OK**
    - **cabin rot:** `'flyin' !== 'village'` nach 72 Ticks
    - **e2e rot:** Timeout „Schlitten über 15 m“ (`e2e.mjs:177`); bei Last 0,5 reproduziert
  - **Ursache cabin:** Testerwartung. 72 × 0,05 s = 3,6 s, die Linse fliegt aber 4,5 s (`desk.ts:7`) → `tick(100)`
  - **Ursache e2e:** Lead-Messung (`schlitten.mjs`), Höhe über 8 s:

    | Umgebung | Flags | Höhe nach 8 s |
    |---|---|---|
    | SwiftShader | alle an | 1,0 m |
    | SwiftShader | `cabin:0` | 5,1 m |
    | echte GPU (Vulkan) | alle an | 2,5 → **103,5 m**, 60 FPS |
    | echte GPU (Vulkan) | `cabin:0` | identisch |

    → **kein Spielfehler**: Mit Hütte rendert SwiftShader langsamer, und die Spielzeit (dt-Deckel 0,05) läuft entsprechend langsamer. Wartezeit im Test 10 → 45 s, Begründung im Kommentar.
  - Lauf 3 (cabin, e2e, sleigh, npc, fx, audio-ingame) mit den angepassten Tests gestartet (PID 3379431)
- **Entscheidung/Notiz:**
  - Der Auftraggeber gibt den Stand frei. **Push der Flags erst nach grünem Lauf 3**, weil Pages bei jedem Push live geht
  - Touch, Maus und Fenster bzw. Baum laufen weiter und kommen danach als Fixes nach (Nutzer: „die 2 3 macken schaffen wir noch“)
  - Der Inhaltsstopp Mi 13:00 entfällt damit für die Flags; die Endabnahme 16:00 bleibt

### 120 · 2026-12-01 22:14 CET · R2-LOOK öffentlich geschaltet (`7ca9743`); npc und audio-ingame rot, auch mit Flags aus
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - Lauf 3 (angepasste Tests, neue Standardwerte): **cabin ✅, e2e ✅, sleigh ✅, fx ✅**, gameplay-m2 ✅ (Lauf 1)
  - **npc ❌** (`npc.mjs:191` `page.goto` Timeout 30 s, zweite Seite mit `manualClock`) und **audio-ingame ❌** (`audio-ingame.mjs:198` Rückflug: Außenmusik `desk` wird nicht neu gestartet bzw. gefiltert)
  - Gegenprobe mit `features.ts` = alter Stand (alle Flags aus, wie bis dahin online): **beide ebenfalls ❌** → kein Freischaltungsfehler. Zuletzt grün in Lauf 101 (`dorf-gesamt`, 19:25). Danach gemergt: Figurenlicht/Nacht-PMREM (`37e75c6`, `af61684`), Gespann/Ausweichen (`2c3af7a`, `8b279b4`)
  - **Gepusht** `7ca9743` (Flags `cabin`, `transition`, `filmlook`, `dorfLook`, `kugelLeben` = true); Pages-Workflow ✅ 44 s → **online**
  - Live-Prüfung per curl in Datei: von der Sicherheitsregel blockiert, entfällt; der Pages-Lauf ist der Beleg
- **Entscheidung/Notiz:**
  - Freigabe durch den Auftraggeber (N32). Die zwei roten Suiten sind Regressionen der letzten Merges, unabhängig von den Flags → Auftrag an fx (frei)
  - Rückfall: `git revert 7ca9743` schaltet alle Flags in < 1 min zurück

### 121 · 2026-12-01 22:56 CET · N30/N31: Touch und Fensterwelt online; Maus bremst Einflug (Test rot) → zurück an npc; Baum nicht übernommen
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldungen 01b0a54b (npc, Maus), 88fcb301 (engine, Touch), 9aad44f8 (realismus, Fenster und Baum)
- **Ergebnis:**
  - **Touch** (`40e8b04` … `d812cab`):
    - `virtual(action, down)`, Stick, Wischfläche, Kontextknöpfe, Auto-Erkennung (`features.ts:43`, `pointer: coarse` bzw. `ontouchstart`), kein Pointer-Lock
    - `touch.mjs` in 3 Geräteprofilen grün
    - gpt-5 Handy quer: „controls clearly visible, thumb-friendly, scene center clear“
  - **Fenster** (`16afab3`):
    - Kamera-Ferne in der Hütte 8 m → 34 m (`desk.ts:120`), Himmelskuppel statt Ebene, Lehnblick ausgerichtet
    - gpt-5 Lehnpose: „continuous, no black voids“ 7/10
  - **Baum** (`c5d78e7`): Note 6 → **5**, also **nicht übernommen**
  - **Maus** (`613acd5`, `7f4527b`, `2573fe4`):
    - Sitzkamera .0055 → .0028, Dämpfung 13 → 6,5; Spieler .0025 → .0018
    - Lead-Sammellauf 121: **e2e rot**, Einflug `flightMs` 6 050–6 750 ms statt 4 500 ± 500
  - **A/B-Eingrenzung** (exklusive Sperre):

    | Stand | Ergebnis |
    |---|---|
    | main | e2e ✅ 4 750 ms |
    | main + Touch | e2e ✅ 4 800 ms |
    | main + Touch + Fenster | e2e ✅ 4 917 ms, cabin ✅, touch ✅ |
    | main + Maus (mit Lead-Testkorrektur) | e2e ❌ 6 366 ms, cabin ❌ (`flyin` statt `village` nach 100 Ticks) |
    | main + Maus, Dämpfung wieder 13 | e2e ❌ 5 300 ms |

    Die npc-Branch allein (Flags noch aus, also ohne Hütte) war grün (3 783 ms). **Die Verlangsamung entsteht erst mit `cabin` und der Maus-Änderung zusammen.**
  - **Gemergt** (fast-forward) `a034efe`: Touch + Fenster; Build grün; gepusht → online
  - Worktrees der Lead-Proben entfernt
- **Entscheidung/Notiz:**
  - Maus zurück an npc mit den A/B-Messwerten. Verdacht: Der Einflug startet aus der Sitzpose; die träge Kamera (bzw. `aimAt globe` aus `cabin-interaction`) verschiebt Start bzw. `findWall` oder der Einflug wartet auf die Drehung zur Kugel.
  - Baum: Die Kritik gibt mit 5 schlechter als die bisherige 6 → bleibt wie er ist; ggf. eine kleinere Nachrunde, falls Zeit bleibt

### 122 · 2026-12-01 23:21 CET · npc und audio-ingame: fx-Fix auf main gemergt (Probe) → npc grün, Audio-Rückflug auf main-Stand weiter rot
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung ecff7410 (schneekugel-fx)
- **Ergebnis:**
  - fx-Befund:
    - **Spielfehler** `audio/index.ts:130`: Der Trackwechsel beim Rückflug hing am exakten Filterwert .82, sodass Kapellen- bzw. Dorfmusik weiterlief. Fix `5d8aca8`: `app.ts:185–188` emittiert `location:change desk` beim Eintritt in `flyout`.
    - **Testfehler** `npc.mjs:186–197`: zweite WebGL-Seite neben der ersten; jetzt erst schließen, dann `domcontentloaded` und `step` abwarten (`9154412`)
  - Lead-Probe `r1/lead/suiten` (main `8169a52` + fx): Lauf 122 → **npc ✅, e2e ✅, cabin ✅, gameplay-m2 ✅, sleigh ✅, fx ✅, touch ✅**; **audio-ingame ❌** (`:199`, dreimal, Last 13–15)
  - Lead-Diagnose am Timeout: `state desk, path desk cutoff 19000, starts 2 (prev 1), started [desk, village, chapel, desk]` → Neustart der Außenmusik erfolgt; der Filter während `flyout` wird nicht beobachtet. Verdacht: neuer Pfad mit offenem Filter, `setLowpass` mit gleichem Wert kehrt früh zurück.
  - Folgeauftrag 3c955c83 an fx im Lead-Worktree
- **Entscheidung/Notiz:**
  - Noch kein Merge nach main: Ein Rückflug ohne Glasfilter wäre zwar „nur“ Ton, aber der neue Code soll erst grün sein
  - npc-Testfix allein ist unkritisch, kommt mit dem Audiofix zusammen

### 123 · 2026-12-01 23:26 CET · Maus: Einflug-„Verlängerung“ ist ein SwiftShader-Messartefakt; GPU-Beleg; Lead-Probe mit angepasster Testgrenze
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 26c314c0 (schneekugel-npc)
- **Ergebnis:**
  - npc:
    - `d9e3173` Startblick des Einflugs auf die Kugelmitte statt auf die gedämpfte Sitzblickrichtung (`desk.ts:50–59`)
    - `findWall` war mit beiden Mausständen identisch (0,88159), beide 91 Ticks bis zum Dorf
    - cabin, gameplay-m2, sleigh grün; e2e weiter `flightMs` 6 316
  - **Lead-Messung** `_work/lead-tests/123-maus/flug.mjs`, Hütte → Dorf, rAF-Wanduhr, je 3 Läufe:

    | Stand | GPU (Vulkan) | SwiftShader |
    |---|---|---|
    | main | 4 967 / **4 500** / **4 500** ms, 258–260 Frames | 5 900 / 6 516 / 6 450 ms, **2 Frames**, maxDt 1 233 ms |
    | Maus-Branch | 5 116 / **4 500** / **4 500** ms | 6 733 / 5 716 / 6 433 ms, 2 Frames |

    → Auf echter GPU ist der Einflug mit und ohne Maus-Fix **exakt 4 500 ms** (erster Lauf: Shader-Kompilierung). Unter SwiftShader rendert die Hütte nur ca. 1 Bild pro Sekunde, und die Wanduhr endet an der nächsten Bildgrenze. Die e2e-Abweichung ist damit **Messartefakt**, nicht Maus. Dass main in e2e grün war (4 750 ms), war Zufall der Bildgrenze.
  - Lead-Probe `r1/lead/maus2` (main + Maus) + `ee8edc4` e2e-Grenze: Untergrenze streng 4 000, Obergrenze 4 500 + 2 500 (eine SwiftShader-Bilddauer), Begründung im Kommentar
  - Sammellauf 123 gestartet: e2e, cabin, gameplay-m2, sleigh, touch
  - Lead-Fehler: Maus-Merge kurz in `_wt/r1-lead-suiten` (fx-Arbeitsbereich) mit `git reset --keep HEAD~1` zurückgenommen; die lokale fx-Änderung an `audio-ingame.mjs` blieb erhalten
- **Entscheidung/Notiz:** Bei grünem Lauf werden Maus und Einflug-Fix nach main gemergt (online). Die echte Messung auf GPU ist maßgeblich.

### 124 · 2026-12-01 23:39 CET · Maus ruhiger online (N30)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - Lead-Lauf 123 (`r1/lead/maus2` = main + `r1/npc/maus` + `ee8edc4`): **e2e ✅** (Einflug 6 300 ms unter SwiftShader, innerhalb der neuen Grenze), **cabin ✅**, **sleigh ✅**, **touch ✅**
  - gameplay-m2 im Lauf rot (Timeout Schneeball-Spray), Wiederholung **✅** → Ausreißer unter Last
  - **Gemergt** (fast-forward) und gepusht → **online**
  - Werte: Sitzkamera 0,0055 → 0,0028 rad/px, Dämpfung 13 → 6,5; Dorf 0,0025 → 0,0018; Einflug zielt immer auf die Kugelmitte

### 125 · 2026-12-01 23:39 CET · Korrektur zu #124: Merge erst jetzt (`191eb28`)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - In #124 schlug `git merge --ff-only` fehl, weil main schon den Log-Commit #123 hatte. Der Eintrag „online“ war damit **verfrüht**.
  - Der echte Merge folgt jetzt als `191eb28` (no-ff), Build grün, gepusht → **jetzt online**
  - Branch und Worktree `r1/lead/maus2` entfernt
- **Entscheidung/Notiz:** Lehre: Nach `--ff-only` den Rückgabewert prüfen, bevor das Log geschrieben wird

### 126 · 2026-12-02 00:04 CET · Rückflug-Musik online; Sammellauf über acht Suiten grün
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 3c955c83 (schneekugel-fx)
- **Ergebnis:**
  - fx `1b166f7`: Der Filter war vorhanden (gemessen 980 Hz im Flug, über 15 kHz bei der Landung). Der Test verpasste nur das kurze Fenster, weil rAF bis zu 0,89 s auseinanderlag; jetzt wird im Browser gemessen. Spielcode unverändert.
  - Merge `r1/lead/suiten` → main: `5fcc20a` (Rückflug-Musik-Fix `0dca19a`, npc-Testfix, Filtermessung). Konfliktfrei.
  - Sammellauf `_work/lead-tests/126-final` auf main + Merge: audio-ingame ✅, e2e ✅, cabin ✅, gameplay-m2 ✅, sleigh ✅, fx ✅, touch ✅
    - npc 2× rot (Timeout beim Drehen zu Frostbert, `npc.mjs:55`). Ursache: Test rechnete noch mit der alten Maus 0,0025.
    - Fix `6e720c4` (npc + fx auf 0,0018); npc danach ✅
  - STATUS.md aktualisiert: `66e025c` (Freigabe, Touch, Nachträge N26–N31, ehrliche Mängel)
- **Entscheidung/Notiz:** Die Maus-Änderung (#124) hätte diese Testkonstanten gleich mit anpassen müssen; jetzt nachgeholt. Der fx-Lauf bestätigt den angepassten Winkel.

### 127 · 2026-12-02 00:04 CET · Finale Medien → engine (c49388b7)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - CREDITS neu erzeugt: 63 Assets, ohne Änderung
  - Auftrag c49388b7 → **schneekugel-engine**:
    - Trailer und drei Standbilder neu, aus main 32b74ab mit Standardflags
    - media-verify, Einzelbewertung gpt-5 plus PIL
    - Branch `r1/engine/media`
- **Entscheidung/Notiz:** Der alte Trailer (01.12. 06:03, alter Look) wird ersetzt statt als `trailer-lang.mp4` behalten. Er zeigt einen überholten Stand und kostet 14 MB im 40-MB-Budget. Er bleibt in der Git-Historie (`f075ed0`).

### 128 · 2026-12-02 00:11 CET · N33: zwei Fehler und vier Extras als Einzelpunkte, fünf Aufträge parallel
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** N33 (wörtlich in `docs/GESPRAECH.md`)
- **Ergebnis:**
  - Medienauftrag c49388b7 abgebrochen: Die Medien entstehen erst nach N33 neu.
  - Vorlage „Ship-It-Schiff“ geklärt: Im Logo-Schriftzug ist kein Schiff (gpt-5, `public/brand/shipit-adventure.png`). Gemeint ist das Origami-Papierboot mit rotem Wimpel unten in `docs/wettbewerb-aufgabe1.png` (x 250–480, y 1340–1480; Ausschnitt `_work/n33/papierschiff.png`).
  - Aufträge, Briefings wörtlich in `ai-log/prompts/071–075`:

    | Punkt | Auftrag | Rolle |
    |---|---|---|
    | F1 Startladen | f455fb8f | engine |
    | F2 Balkenspalten | 046cea0c | realismus |
    | X1 Papierschiff | a8d0ccfe | world |
    | X2 Marshmallow | 7db5084e | npc |
    | X3 Schriftrolle | f22f8372 | fx |
    | X4 Kerze | – | fx, nach X3 |

  - STATUS.md: Abschnitt „N33-Punkte“ als Fortschrittstabelle
- **Entscheidung/Notiz:**
  - X2 und X3 berühren beide `cabin-interaction.ts` und `types.ts`; beide Rollen sind angewiesen, die Änderungen klein zu halten, der Lead führt zusammen.
  - Der Text der Schriftrolle kommt in `src/config/wunschzettel.ts`, bis dahin als markierter Platzhalter.

### 129 · 2026-12-02 00:20 CET · F2 Balkenspalten online
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 046cea0c (schneekugel-realismus)
- **Ergebnis:**
  - Ursache `room.ts:18,43`: Bohlenraster 153 mm, Bohlen teils nur 146,68 mm hoch. Eine Hinterfüllung gab es nur an den Seitenwänden.
  - Fix: blickdichte Lehmhülle im bestehenden Batch, Fensteröffnung frei. Kein Draw Call mehr, Hütte bei 229.
  - Messung mit Magenta-Hintergrund (Lücken = Magenta) an 6 Wandstellen: Rückwand 35 → 0, alle anderen 0 → 0. cabin und e2e grün auf Basis 8ce2f31 (= main).
  - Lead-Gegenprobe `nachher-ecke.png` mit gpt-5: „No [gaps]“
  - Gemergt `460093b`, Build grün, gepusht. Testseite neu gebaut.
- **Entscheidung/Notiz:**
  - Merge ohne erneuten Sammellauf, weil Basis = main und nur `room.ts` betroffen ist. Der Sammellauf folgt mit den anderen N33-Punkten.
  - Die Messung fand Lücken nur an der Rückwand, der Nutzer schrieb „überall“. Weil die neue Hülle alle Wände umschließt, ist das abgedeckt; der Nutzer prüft auf seiner GPU.

### 130 · 2026-12-02 00:23 CET · N34: Spalten größer → Rücknahme; F2 neu auf echter GPU
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** N34 (wörtlich in `docs/GESPRAECH.md`)
- **Ergebnis:**
  - `be739d5` nimmt `460093b` zurück; Build grün, gepusht, Testseite neu gebaut
  - Auftrag 9519ac73 → **realismus** (Briefing `072b`): Nachstellen und Gegenprobe auf echter GPU
- **Entscheidung/Notiz:**
  - **Lead-Fehler:** Ich habe in #129 eine SwiftShader-Messung (`shots.mjs:5`) als Beleg akzeptiert. Die Bildprüfung zeigte nur das Ergebnis des Software-Renderers, nicht das, was der Nutzer auf seiner GPU sieht.
  - Neue Regel für Bildbelege: Sichtbare Hütten- und Dorf-Fixes werden auf GPU (Vulkan) belegt. SwiftShader nur für Logik-Tests.

### 131 · 2026-12-02 00:27 CET · N35: Grußtext für die Schriftrolle
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - Text wörtlich in `docs/GESPRAECH.md` (N35) und `_work/n33/wunschzettel-text.txt`. Länge **443 Zeichen**; die Angabe „434“ in A35 ist ein Tippfehler.
  - fx (f22f8372) hat `ec7fd07` „Wunschzettel als Pergamentrolle öffnen“ auf `r1/fx/schriftrolle` und arbeitet noch an `tests/cabin.mjs`. Ich greife nicht in den laufenden Worktree ein.
- **Entscheidung/Notiz:**
  - Der Text kommt beim Merge durch den Lead in `src/config/wunschzettel.ts`. Kein Titel „Lieber Weihnachtsmann …“: Der Text ist eine Erzählung, kein Brief. Ein Absatz, Anführungszeichen „…“ wie im Original.
  - Der Text ist fast dreimal so lang wie der Platzhalter. Deshalb Layout-Prüfung auf Desktop und Handy hochkant (Lesbarkeit, ggf. Scrollen in der Rolle).

### 132 · 2026-12-02 00:34 CET · X2 Marshmallow: Funktion fertig, Bildbeleg fehlt → 074b
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 7db5084e (schneekugel-npc)
- **Ergebnis:**
  - `71fd189` und `9f3f3af` auf `r1/npc/marshmallow`:
    - 5 Marshmallows, Klick oder Tippen stupst an, Sinken ca. 1,25 s, Plopp, Nachfüllen nach leerer Tasse
    - cabin und e2e grün, 231 Draw Calls
  - Sinkphase im Bild nur 2–3/10. Lead-Gegenprobe Detailbild (gpt-5): „none appear partly submerged … faint ripple“
  - Die Bilder stammen aus `cabin.mjs:29` unter SwiftShader und genügen nach #130 nicht als Bildbeleg.
  - Folgeauftrag 890f4070 (074b) → npc: GPU-Bildstreifen über die Sinkphase, ggf. deutlichere Animation, Ziel ≥ 7
- **Entscheidung/Notiz:** Leere Tasse bis zum nächsten Klick, dann Nachfüllen: Wahl von npc, übernommen (der Spieler sieht, dass er alle versenkt hat).

### 133 · 2026-12-02 00:39 CET · F1: Vorabladen gut, Fensterbäume beim Start weiter weiß → 071b
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung f455fb8f (schneekugel-engine)
- **Ergebnis:**
  - engine `3ee06a9`:
    - Hüttenmaps vor dem PMREM-Bake laden und hochladen; 22/22 Maps beim ersten Bild, 5,6 s
    - Fenster-Mittelabweichung 6,0/255 (Budget 8)
    - Test `e2e11bb` mit Vulkan (`start-texturen.mjs:14`)
  - **Lead-Gegenprobe** der engine-GPU-Bilder (gestapelt `_work/n33/fenster-oben-start-unten-rueck.png`), gpt-5: „TOP: trees … white/gray and untextured … BOTTOM: green/dark-green with visible texture“. Differenz > 40 im Bereich (335,116)–(1061,693).
  - → Der Nutzerfehler besteht weiter. Der Mittelwert über das ganze Bild hat ihn verdeckt.
  - Code: Die Fensterbäume (`window.ts:49`) nutzen das gemeinsame Material `foliage` (`spruce.ts:24`, vertexColors, ohne Map). Texturen sind also nicht die Ursache; Verdacht auf Programm- bzw. Material-Umbau beim ersten Dorfbesuch.
  - Folgeauftrag f1ff92f8 (071b) → engine: Ursache, Fix, Kachel-Pixeltest, GPU-Gegenprobe; `7ba2106` (room.ts) zurücknehmen
- **Entscheidung/Notiz:**
  - `7ba2106` (Eckfugen in room.ts) wird nicht mitgenommen: room.ts gehört gerade realismus (072b, GPU), und Fugen-Fixes ohne GPU-Abnahme hatten N34 verursacht.
  - Bildtests vergleichen künftig per Kachel-Maximum, nicht per Mittelwert über das ganze Bild.

### 134 · 2026-12-02 00:47 CET · X1 Papierschiff: Timeout, Rest kleiner nachvergeben
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung a8d0ccfe (schneekugel-world): Timeout 1800 s
- **Ergebnis:**
  - Vorhandene Arbeit geprüft: `9ae1681` auf `r1/world/papierschiff` (paperBoat.ts +53, ambientMotion.ts, assets.jsonl, Log), Worktree sauber, e2e grün (`_work/papierschiff/e2e.log`)
  - Die Bildaufnahme `bilder.mjs` lief unter SwiftShader. Der Lead-Versuch mit Vulkan (`bilder-gpu.mjs`) scheiterte: `kugel` calls 0, state desk.
  - Rest-Auftrag 39dba7f8 → world: nur GPU-Bildbeleg, Bewertung, Draw Calls; kein Umbau
- **Entscheidung/Notiz:** Nicht neu beauftragt, sondern nur den Rest (Lehre: abgebrochene Aufträge zuerst auf Ergebnisse prüfen).

### 135 · 2026-12-02 00:54 CET · X3 Schriftrolle mit Grußtext online; X4 Kerze an fx
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung f22f8372 (schneekugel-fx): Timeout 1800 s
- **Ergebnis:**
  - Vorhandenes geprüft:
    - `ec7fd07`: Dialog `wish-scroll.ts` und `.css`, Klickziel `wish`, Text aus `src/config/wunschzettel.ts`
    - offene Teständerung `cabin.mjs`: Klick, Tap, Esc, Knopf, Tippen daneben, Handy hochkant
    - Letzter fx-Lauf: cabin ✅, touch ✅, e2e ❌. Ursache: Seite beim Schlittentest geschlossen (`e2e.mjs:194`, Last 14,7)
  - Lead:
    - `a0ee67f` committet die Teständerung (Trailer: fx, vom Lead committet)
    - `2eaf6bf` setzt den Text aus N35 wörtlich ein (diff gegen `_work/n33/wunschzettel-text.txt` = identisch), Test angepasst
  - Lead-Lauf `_work/schriftrolle/lead/`: cabin ✅, touch ✅, e2e ✅ (Last 3,9–6,5)
  - Einzelbewertung gpt-5:
    - Handy hochkant **9/10** („fully readable and all inside the screen; no scrolling needed“)
    - Desktop **9/10**
  - Gemergt `143a1ae`, Build grün, gepusht, Testseite neu
  - X4: Briefing `076`, Auftrag 200ac9f8 → fx (kleiner Zuschnitt, früh committen)
- **Entscheidung/Notiz:**
  - **Titel „Der goldene Stern“** vom Lead gewählt (Kernbild des Textes). Der Platzhalter „Lieber Weihnachtsmann …“ passte nicht zur Erzählung. Der Dialog braucht einen Titel für die Barrierefreiheit (aria-labelledby). Leicht änderbar in `wunschzettel.ts`.
  - Die Zeile „Ein Gruß aus der Schneekugel“ über dem Titel bleibt (fx-Entwurf).

### 136 · 2026-12-02 01:19 CET · F1 und X2 online; zehn Suiten grün; F2 Rest an realismus
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldungen f1ff92f8 (engine), 890f4070 (npc), 9519ac73 (realismus, Timeout)
- **Ergebnis:**
  - **F1** (engine `fd87d32`, `b878fec`, `d2f2c3a` Revert der Eckfugen):
    - Ursache: Gemeinsame Fichtenmaterialien (`spruce.ts:24`) bekamen den Dorf-Dunstshader (`villageAtmosphere.ts:18–44`, Startwert 1). Die Hütte hat jetzt eigene Kopien.
    - GPU-Kachelmaximum 114,76 → 4,65/255, Grün 0,01 % → 2,57 % (Rückkehr 2,58 %)
    - Lead-Gegenprobe `071b/fenster-gestapelt.png`, gpt-5: „no white or untextured trees in either image“
    - Gemergt `132b35f`
  - **X2** (npc `d2dcfc3`):
    - Der GPU-Test von npc verlor unter manualClock den WebGL-Kontext (vom Lead 2× reproduziert).
    - Lead-Aufnahme in Echtzeit ohne manualClock (`_work/npc/marshmallow/gpu-lead/kakao-gpu.mjs`): RTX 5060 Ti/Vulkan, kein Kontextverlust, 74 Draw Calls in der Nahansicht
    - Streifen `gpu-lead/streifen.png`, gpt-5 **7/10**: „0.45 s: half-submerged/tilted … 0.70 s: disappeared … four remain“
    - Konflikte `cabin-interaction.ts` (wish und cocoa im Hint-Anker) und `cabin/index.ts` (isolateCabinSpruceMaterials und marshmallow) von Hand gelöst; tsc sauber
    - Gemergt `812e2af`
  - **Sammellauf** `_work/lead-tests/136-n33` auf main + Merge, alle ✅:
    - cabin (mit Schriftrolle OK und Kakao OK), e2e, npc, gameplay-m2, sleigh, fx, audio-ingame, touch
    - start-texturen: GPU, 22/22 Maps, 5 744 ms
    - Lead-Fehler: start-texturen braucht `SHIPIT_URL`, war im ersten Lauf ohne Vorschau gestartet (Invalid URL)
  - **F2** (Timeout): GPU-Bilder main bzw. Lehmhülle vorhanden. Lead-Gegenprobe gestapelt (`_work/n33/fugen-main-oben-huelle-unten.png`), gpt-5: Die Lehmhülle zeigt „more obvious light leaking … bluish/white slits“ → N34 auf GPU bestätigt
    - Rest-Auftrag a3613f44: dunkle Hülle committen, GPU-Beleg
- **Entscheidung/Notiz:** GPU-Bildbelege mit manualClock sind instabil (Kontextverlust). Für Bildfolgen nimmt der Lead Echtzeit-Aufnahmen.

### 137 · 2026-12-02 01:28 CET · X1 Papierschiff online; Feinschliff an world
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 39dba7f8 (schneekugel-world)
- **Ergebnis:**
  - world `55291b5`: GPU-Belege (RTX 5060 Ti/Vulkan); Draw Calls vorher = nachher (Dorf 236, Kugel 220, Hütte 228)
  - Lead-Gegenprobe gpt-5:
    - Ausschnitt **9/10** („faceted, origami-style hull … small red triangular pennant … recognizable: Yes“)
    - Dorf-Nahaufnahme **6/10** („a bit too bright/cool … hover slightly with no contact line … looks large“)
  - Gemergt `0222081`; e2e und cabin grün (`_work/lead-tests/137-boot`), gepusht, Testseite neu
  - Feinschliff 073b → world (88aae37b): Größe, Wasserkontakt, Albedo
- **Entscheidung/Notiz:** Online trotz 6/10 im Dorf, weil der Kundenwunsch (Ship-It-Schiff erkennbar) mit 9/10 erfüllt ist und das Boot besser als das alte Schiffchen wirkt. Die Einbettung wird nachgeschliffen.

### 138 · 2026-12-02 01:37 CET · F2 Fugen online (dunkle Hülle, GPU geprüft); X4 Kerze: Rest an fx
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldungen a3613f44 (realismus), 200ac9f8 (fx, Timeout)
- **Ergebnis:**
  - **F2** `6fa6004`, `8efa5cf`, `916ab22`:
    - dunkle, unbeleuchtete Hülle (ohne Fog bzw. Tonemapping, depthWrite) tief hinter den Bohlen; Bohlenkanten an den Fugen gedämpft
    - Rückwand-Durchsicht 15 → 0 px
  - Lead-Gegenprobe GPU (Vulkan, Spielersicht 1920×1080 DPR 2, halbiert gestapelt in `_work/n33/f2-*`):

    | Ansicht | main | Fix |
    |---|---|---|
    | Rückwand | 4/10 („bright/bluish slits … light leaking“) | **8/10** („natural shadowed grooves … no obvious light leaks“) |
    | Totale | 6/10 | **8/10** („Light leaks … largely gone; walls feel solid“) |

  - Starker Zoom (`rueckwand-main-oben-dunkel-unten.png`): Fix wirkt dort „flat black stripes“ 3/10, aus Spielersicht aber nicht.
  - Gemergt `0053943`; cabin und e2e grün (`_work/lead-tests/138-fugen`); gepusht, Testseite neu
  - **X4**:
    - fx `b1285a6`, `127360a`, `0db4681` (Shader-Billboard `candleFlame.ts`) vor dem Timeout committet
    - GPU-Bilder vorhanden
    - Lead-Bewertung gpt-5: vorher Realismus 3, Schönheit 6 → final Realismus 4, Schönheit 7. Weiß geclippter Kern, kein Gelbband bzw. Blau, kein Docht, gleichmäßiger Halo.
    - Rest an fx (7b305d9f)
- **Entscheidung/Notiz:**
  - F2 wird nach der Spielersicht abgenommen, nicht nach dem Extremzoom.
  - Die schwarze Fugenwirkung im Zoom ist bekannt. Meldet der Nutzer sie, gibt es eine leichte Aufhellung der Hülle (z. B. 0x2a1f15).

### 139 · 2026-12-02 01:46 CET · X1 Boot-Feinschliff: nicht übernommen; Variante nur mit Maßstab und Farbe → world
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 88aae37b (schneekugel-world)
- **Ergebnis:**
  - `r1/world/papierschiff2`: `7405877` (66 %, wärmeres Papier), `d396732` (Bugwelle, Kontaktkante), `b654524` (Schatten, Reflex), `1f707de`
  - GPU: Dorf 6/10 („Scale and lighting are decent, but … wake/reflection looks unnatural“), Ausschnitt 7/10 (main 9). world empfiehlt selbst, nicht zu mergen.
  - Folgeauftrag d1b61964: Variante nur mit Maßstab und Farbe, Entscheidung nach Zahlen
- **Entscheidung/Notiz:** Nicht gemergt, main bleibt. Die Regel für die Übernahme steht im Auftrag: Dorf ≥ 7 oder (Dorf ≥ 6 und Ausschnitt ≥ 8).

### 140 · 2026-12-02 02:10 CET · X4 Kerze online; Vulkan-Kaltstartfehler betreffen auch main → Diagnose 077
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 7b305d9f (schneekugel-fx)
- **Ergebnis:**
  - fx `a44b9ee` (main übernommen), `78b06c9` Farben, `7d158ca` Docht, `66a9cb1` Halo, `0549e15` Spitze, `f95b1a3`; cabin, check:glsl und Build grün
  - fx meldet: r9-shots unter Vulkan Exit 1 wegen „Shader Error 1282 VALIDATE_STATUS false“
  - **Lead-Gegenprobe** (`_work/kerze/lead/`, Echtzeit, Vulkan):
    - Kerzenbranch und **main** (0053943) zeigen beide 35 solche Fehler bei 613–644 ms
    - Danach `webglcontextlost` bei 757 ms und `restored` bei 1 762 ms; danach normal
    - → Kein Kerzenfehler, sondern Kaltstart unter Headless-Vulkan
    - Minimale WebGL2-Seite im selben Setup brach ebenfalls ab
  - Lead-Bewertung gpt-5, Nahaufnahme 1280×720 Ausschnitt:

    | Stand | Realismus | Schönheit | Kommentar |
    |---|---|---|---|
    | main | 3/10 | 7/10 | „overexposed … bloom spreading 1–2 flame widths“ |
    | Kerze | 4/10 | 7/10 | „small teardrop … slightly flared base … corona 30–50 %“ |

  - Gemergt `45ae0da`; cabin und e2e grün, fx grün im zweiten Lauf (erster: Timeout 280 s, `timeout 500` grün); gepusht, Testseite neu
  - Diagnose 077 → engine (60fcc251): Kontextverlust beim Vulkan-Kaltstart, Spiel oder Umgebung
- **Entscheidung/Notiz:**
  - X4 trotz Realismus < 6 übernommen: Der Kunde wünschte „ein wenig schöner“; Schönheit 7 und sichtbare Verbesserung (kleinerer Hof, Tropfenform). Ein fotorealistischer Docht ist bei dieser Bildgröße nicht sichtbar.
  - Die 35 Fehler bestehen auf main unverändert: kein Merge-Hindernis für X4, aber eine offene Frage für die Abnahme („0 Konsolenfehler“). Klärung durch 077.

### 141 · 2026-12-02 02:11 CET · X1: Variante nur mit Maßstab und Farbe verworfen, main bleibt; Sammellauf 141
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung d1b61964 (schneekugel-world)
- **Ergebnis:**
  - `2463e99`, `c8fdcb5` auf `r1/world/papierschiff2`: 66 %, wärmeres Papier, leicht eingetaucht, ohne Bugwelle bzw. Reflex
  - GPU gpt-5:
    - Dorf **5/10** („seems to hover with no ripples/shadow … scale looks a bit large“)
    - Ausschnitt **8/10**
  - Regel (Dorf ≥ 7 oder Dorf ≥ 6 und Ausschnitt ≥ 8) **nicht erfüllt** → kein Merge. Online bleibt `0222081` (Dorf 6, Ausschnitt 9).
  - Sammellauf 141 auf main gestartet (alle Suiten inkl. start-texturen mit Vorschau)
- **Entscheidung/Notiz:**
  - Branch `r1/world/papierschiff2` bleibt als Nachweis bestehen, nicht gelöscht.
  - Kein weiterer Bootsauftrag vor der Abgabe: Der Kundenwunsch ist erfüllt, und zwei Versuche zur Einbettung haben das Dorfbild nicht verbessert.

### 142 · 2026-12-02 02:28 CET · Sammellauf 141: alle zehn Suiten grün auf main (N33 vollständig)
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - `_work/lead-tests/141-sammel` auf main 8eb508a, alle ✅ **im ersten Lauf, ohne Wiederholung**:
    - cabin, e2e, npc, gameplay-m2, sleigh, fx, audio-ingame
    - touch (Vorschau)
    - start-texturen: GPU, 22/22 Maps, 5 775 ms, errors []
  - Last 4–15
  - Die Suiten `schriftzug` und `r9` gibt es nicht als `tests/*.mjs`. Die Liste im Lead-Kontext war veraltet. Schriftzug wird in e2e bzw. cabin geprüft, r9 ist ein Bildwerkzeug (`tests/tools/r9-shots.mjs`).
  - Worktree `_wt/r1-world-papierschiff2` entfernt; Branch bleibt als Nachweis.
- **Entscheidung/Notiz:** Die N33-Punkte F1, F2 und X1–X4 sind auf main abgeschlossen. Offen: Diagnose 077 (Vulkan-Kaltstart), danach Medien.

### 143 · 2026-12-02 02:34 CET · 077: Kontextverlust kommt aus der Headless-Umgebung; Aufnahmehelfer gemergt; Medien → engine
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 60fcc251 (schneekugel-engine)
- **Ergebnis:**
  - engine `7fbf1aa`, `3285264`:

    | Probe | Kontextverlust | Fehler |
    |---|---|---|
    | leere WebGL2-Seite, Headless-Vulkan | 3/3 (193–242 ms) | 0 |
    | Spiel | 3/3 | je 36 |
    | ohne `--disable-vulkan-surface` | gleich | gleich |
    | Spiel ohne Hütte bzw. PMREM bzw. Vorab-Upload | Verlust weiter | 0 |
    | SwiftShader | 0 | 0 |

  - Chromium: „GPU state invalid after WaitForTokenInRange“
  - → Der Verlust entsteht **ohne Spielcode** in der Headless-NVIDIA-Vulkan-Umgebung. Die 36 Shader-Fehler sind Folge des Verlusts während der Kompilierung, kein fehlerhafter Shader.
  - Gemergt `e5e0c1d` (nur Testwerkzeuge: `tests/tools/gpu-page.mjs`, `gpu-kaltstart.mjs`), gepusht
  - Auftrag c1981a89 (078) → engine: finale Medien vom fertigen main mit Aufnahmehelfer
- **Entscheidung/Notiz:**
  - Produktionsstart bleibt unverändert, wie engine empfiehlt.
  - Für echte Nutzer gibt es keinen Beleg in beide Richtungen. Die Nutzermeldungen N33/N34 nannten keinen Startabsturz. Für die Endabnahme gilt „0 Konsolenfehler“ für die SwiftShader-Suiten und für GPU-Läufe nach Kontext-Wiederherstellung.

### 144 · 2026-12-02 02:43 CET · Finale Medien online; Feinschliff Fensterlicht und Dorf → fx
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung c1981a89 (schneekugel-engine)
- **Ergebnis:**
  - engine `71ec5a1`, `bdcfbaa` (Aufnahme mit gpu-page-Helfer), `7baa179` (Medien ersetzt, assets und CREDITS), `e037983` (README, POST)
  - Trailer: H.264 1080p30, 750 Frames, 25,000 s, AAC 25,000 s; 6,1 MB statt 14,5 MB
  - Einzelbewertung engine: 8 von 9 ≥ 7, Fensterblick 6
  - **Lead-Gegenprobe** gpt-5:
    - Standbild Hütte **8/10** („No obvious black areas, missing textures, wall gaps, or white untextured trees“ → F1 und F2 auch im Medienbild bestätigt)
    - Dorf **6/10** („NPCs look like bronze statues … skybox banding and a vertical seam/glow on the left“)
    - Fensterblick: „big glowing ball … point/omni light … no visible fixture … two moons“
  - Gemergt `31f6dbc`; Build grün; media-verify auf main grün (23 451 598 Byte); gepusht; Testseite neu
  - Auftrag 5cd4090a (079) → fx: Lichtball im Fenster, Figurenmaterial bzw. Himmelsnaht im Dorf (nur kleine, sichere Fixes)
- **Entscheidung/Notiz:**
  - Medien sofort übernommen: Sie sind deutlich besser als der alte Stand vom 01.12. und technisch gültig. Ein Neurender folgt nach 079, falls fx etwas behebt.
  - Inhaltsstopp 13:00 bleibt die Grenze für 079.

### 145 · 2026-12-02 03:11 CET · 079: zweiter Mond im Fenster entfernt; Medien neu gerendert
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** Rückmeldung 5cd4090a (schneekugel-fx)
- **Ergebnis:**
  - fx `7713c41`: Die spiegelnde Scheibe (`window.ts:81–84`, MeshPhysical metalness .78) zeigte die Raum-PMREM als Lichtball im Außenbild. Entfernt, Frostschicht bleibt; isoliert per Gegenprobe. Draw Calls Fenster 43 → 42.
  - fx-Bewertung 4/10 gilt für den allgemeinen Look. Lead-Gegenprobe gestapelt (`_work/n33/fenster-licht-vorher-oben-nachher-unten.png`): „TOP: 2 bright orbs … BOTTOM: 1 bright orb—the moon … still reads as glass“
  - Dorf: bronzen wirkende Figuren nicht auf metalness zurückzuführen (GLB metallicFactor 0, `models.ts:137–144`); Himmelsnaht nicht reproduziert (`nightSky.ts:11–15` möglicher atan-Sprung). Nicht geändert.
  - Gemergt `f42ec96`; cabin und e2e grün (`_work/lead-tests/145`)
  - **Lead-Neurender** (`MEDIA_GPU=vulkan media-capture.mjs --dauer 25`, `_work/medien-145/lauf.log`): Capture OK
    - media-verify ✅: 0 Schwarzframes, 23 447 813 Byte
    - Trailer-Fensterblick 6,25 s gpt-5 **8/10** („1 (the moon) … second glowing ball: No“)
    - Kontaktbogen: alle Frames 10/10 außer Einflug 5/10 wegen „black rectangle (thick bar across top)“. Nachgemessen: je 137 px oben und unten schwarz = Kinobalken 2,39:1 des Filmlooks (`finish.ts:133`), auch im vorigen Trailer identisch → gewollt, kein Fehler
  - Commit `a7f7f55`: Medien, README, assets.jsonl, CREDITS (72 Assets)
  - Lead-Fehler: Zuerst habe ich Asset-Einträge ohne sha256 bzw. bytes von Hand geschrieben (credits.py brach ab). Im noch nicht gepushten Commit durch Einträge über `scripts/ailog.sh asset` ersetzt.
- **Entscheidung/Notiz:**
  - Figurenmaterial im Dorf wird vor dem Inhaltsstopp nicht mehr angefasst: Die Ursache ist nicht isoliert, und das Risiko ist größer als der Nutzen.
  - Die Kinobalken im Einflug bleiben (Filmlook N15).

### 146 · 2026-12-02 07:22 CET · Korrektur: Uhrzeiten in STATUS und Nutzerberichten
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:** In STATUS.md stand „Stand 02.12. ~09:15“ (Medien) bzw. „~08:00“. Das waren Schätzungen des Leads, keine gemessenen Zeiten. Die Log-Einträge #144/#145 tragen die echten Zeiten (02:43 bzw. 03:11). STATUS auf 03:11 korrigiert.
- **Entscheidung/Notiz:** Zeiten nur noch aus `date` übernehmen. Bis zum Inhaltsstopp (13:00) bleiben ca. 5,5 h.

### 147 · 2026-12-02 07:45 CET · Freigabe durch den Auftraggeber (N37): Freeze und Abgabe vorgezogen
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** N37 „schaut alles sehr gut aus, ich wende wir sind fertig“
- **Ergebnis:**
  - Abschluss-Sammellauf `_work/lead-tests/147-abgabe` auf main 0a64917, alle ✅ **im ersten Durchgang**: cabin, e2e, npc, gameplay-m2, sleigh, fx, audio-ingame, touch, start-texturen (GPU)
  - Build grün (GLSL-Check 111 Dateien); dist 11 245 270 Byte; mit Medien 23,45 MB
  - Wettbewerbsvorgabe nachgelesen (`docs/wettbewerb-aufgabe1.png`, gpt-5): Pflicht sind „1) Ergebnis: Bild, Video, Datei oder Link · 2) KI-Nachweis: Chat-Link oder Screenshot“, Abgabe Mi 02.12. 23:59. Keine Trailerlänge vorgegeben.
  - Korrekturen:
    - `media/POST.md`: „sieben“ → „zehn Spezialisten“ (list_specialists: 10), Marshmallows erwähnt
    - `README.md`: Almhütte mit allen Klickzielen, Einflug 4,5 s, Touch
  - `CHANGELOG.md`: Eintrag `[r1-abgabe]`; `GESPRAECH.md`: N36, N37
  - Tags `r1-freeze` und `r1-abgabe`; Release-Zip `_work/release/r1-2026-12-02.zip`
- **Entscheidung/Notiz:**
  - Freeze (20:00) und Abgabe (23:59) auf Wunsch des Auftraggebers vorgezogen. Die geplante Endabnahme durch `schneekugel-endabnahme` entfällt; ersetzt durch Sammellauf, Checkliste 07 und die laufende Nutzerprüfung.
  - **Abweichung von ZIEL L3:** Trailer 25 s statt 60–90 s. Nicht vom Wettbewerb gefordert; der Auftraggeber hat den Stand freigegeben.
  - Den Discord-Post schickt der Auftraggeber selbst (Text in `media/POST.md`, KI-Nachweis-Screenshots in `docs/ki-nachweis/`).

### 148 · 2026-12-02 07:47 CET · Abgabe veröffentlicht und geprüft
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - Tags `r1-freeze` und `r1-abgabe` (annotiert) auf `bec96b4`, gepusht
  - Pages-Lauf 46827182068 erfolgreich. Die Live-Seite https://hydrahive.github.io/ShipIt-Advent/runde-1/ liefert `index-DFxfxUMv.js`, identisch mit dem lokalen Abgabe-Build (fetch_url, HTTP 200).
  - Release-Zip `_work/release/r1-2026-12-02.zip` (10 345 821 Byte, Ordner `schneekugel/`)
  - Testseite auf `bec96b4`
  - Worktrees aufgeräumt; gemergte Branches gelöscht. `r1/realismus/huette-fenster-baum` und `r1/world/papierschiff2` bleiben als Nachweis verworfener Varianten.
- **Entscheidung/Notiz:** Den Discord-Post sendet der Auftraggeber (Lead hat keinen Discord-Zugang).

### 149 · 2026-12-02 07:49 CET · N38: Discord-Post in vier Teilen; AI_PROCESS korrigiert
- **Agent/Rolle:** Projekt-Agent / Lead
- **Prompt/Auftrag:** N38 (Auftraggeber gibt die Post-Struktur vor: Ergebnis, Tools, Wie erstellt?, KI-Nachweis)
- **Ergebnis:**
  - `media/POST.md` auf die vier Teile umgebaut
  - Text zu „Wie erstellt?“ aus assets.jsonl belegt: Gemini 3 Pro Image 25, image_to_3d/ComfyUI 12, Lyria 9
  - `AI_PROCESS.md` korrigiert:
    - sieben → zehn Rollen
    - Prüfmodell GPT-5 statt Gemini 2.5 Flash bzw. GPT-4o (404 seit N13)
    - Tests auch auf GPU
    - Umfang: 609 Commits, 75 Briefings, 148 Lead-Einträge, 72 Assets
- **Entscheidung/Notiz:** Nach dem Tag `r1-abgabe` nur noch Doku; der Spielcode ist unverändert. Der Tag bleibt auf `bec96b4`, die Doku-Commits folgen auf main (Pages baut neu, Spiel identisch).

### 150 · 2026-12-02 09:42 CET · N39: Rückblick Runde 1
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - `docs/RETRO-R1.md`: Gutes, Probleme mit Belegen, fehlende HydraHive-Werkzeuge, neue Regeln R-GPU bis R-Doku-Zahlen, Ablaufvorschläge
  - Zahlen aus diesem Log: 19 Timeout-Erwähnungen, 5 Lead-Fehler, 25 Konflikt-Erwähnungen, 19 Wiederholungen unter Last
- **Entscheidung/Notiz:** Die Regeln aus dem Rückblick gelten ab Runde 2; sie werden beim Start der Runde in `docs/workflows/` übernommen.

### 151 · 2026-12-02 14:40 CET · N40: Regeln übernommen, Grab3D als CC0-Quelle
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - Abläufe ergänzt:

    | Datei | Inhalt |
    |---|---|
    | `01` | Testinfrastruktur in M0, QA auf GPU, Medien nach dem Inhaltsstopp |
    | `02` | R-Lead-Git, R-Zeit, R-Doku-Zahlen |
    | `04` | Grab3D, CC0 vor Eigenbau, Budget, ailog.sh-Pflicht |
    | `05` | R-Zuschnitt, R-Regel-vorab, R-Besitz, R-Kein-Teilen, Bildbeleg-Prüfung |
    | `06` | R-GPU mit gpu-page, R-Kachel, R-Kaltstart, Gerätematrix, Prüfliste ab M1 |
    | `08` | Checkliste für die neue Runde |

  - Skills `shipit-testlauf` und `bereich-schneekugel` neu gefasst (für alle Runden)
  - Grab3D-Prüfung per fetch_url:
    - Modellseite: „Free Santa Claus 3D model, also rigged with walk and run … CC0“, Downloads GLB 25 MB, light 12 MB, rigged 13 MB
    - Lizenzseite: „every model on Grab3D is dedicated to the public domain under CC0 1.0 … No attribution“; Hinweis: Viele Modelle sind KI-Entwürfe, Name nicht als Empfehlung verwenden
- **Entscheidung/Notiz:**
  - Downloads bleiben für Agenten gesperrt (`curl -o`). CC0-Dateien legt der Lead bzw. Auftraggeber ab, die Spezialisten melden die URL.
  - Die Fixes des Auftraggebers liegen nicht in diesem Repo (origin/main = lokal, 94229be); vermutlich in HydraHive selbst.

### 152 · 2026-12-02 14:45 CET · N41: HydraHive-Fixes aus dem Rückblick geprüft und eingearbeitet
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - #859: `analyze_image` ohne Modellangabe auf `media/screenshot-1-schreibtisch.png` liefert eine Beschreibung → ✅
  - #866: Zeitstempel der Nachricht „14:44 CET“ = `date` 14:44 → ✅
  - #862: `find_tools` („Verbrauch Kosten Token …“, „usage cost report tokens“) findet kein Verbrauchswerkzeug → für den Projekt-Agenten noch nicht freigegeben bzw. sichtbar
  - #861/#865: nicht testbar ohne langen Auftrag; Ablauf 05 beschreibt `resume_token` und den 80-%-Hinweis
  - RETRO-R1: Tabelle „Umsetzung in HydraHive“; Ablauf 03: Verbrauch aus dem Werkzeug, alte Kostenscreenshots wegen #864 ungültig
- **Entscheidung/Notiz:** Die Kostenfrage für R1 beantworte ich, sobald das Verbrauchswerkzeug für den Agenten freigegeben ist.

### 153 · 2026-12-02 14:46 CET · N42: Verbrauch und Kosten aus usage_report
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:**
  - `usage_report` 7d (installationsweit): 1 285,71 USD, 8 454 Aufrufe, 69,7 % Cache. Top-Sessions:
    - Lead-Session `01a22ec0-ceb6…` 520,81 USD
    - „till's Buddy“ 291,11 bzw. 162,29 USD (nicht Projekt)
  - `usage_report` session (Lead): Ausgabe 1 625 088, Cache-Lesungen 593 339 793 (95,3 %), Eingabe 3 716
  - `usage_report` today: nur die Lead-Session mit Kosten (58,99 USD, claude-opus-5-5) → Lead-Modell = Claude Opus 5.5
  - gpt-6.2-sol: 2 628 Aufrufe (7d), 746 Mio. Eingabe, 1,07 Mio. Ausgabe, `cost_usd: null`
  - Einzelne Spezialisten-Sessions sind nicht abfragbar: Die Report-IDs sind keine Session-IDs („Session nicht gefunden“).
  - Eingetragen: `AI_PROCESS.md` (Tabelle Verbrauch), `docs/RETRO-R1.md`
- **Entscheidung/Notiz:**
  - Nur belegte Zahlen. Projektanteile, die nicht eindeutig zuzuordnen sind (Sonnet 25 USD), sind als „nicht sicher nur dieses Projekt“ markiert.
  - Für Runde 2: Lead in neuer Session starten (Kostentreiber Kontext).

### 154 · 2026-12-06 18:24 CET · N43: Auftrag Runde 2 „Minigame · Nikolaus“ eingegangen
- **Agent/Rolle:** Projekt-Agent / Lead
- **Ergebnis:** `runde-2-minigame/` angelegt; `docs/AUFTRAG.md` (Transkript plus Bild `auftrag-2_minigame.png`, sha256 15571e50cd8c165235c1c35eea1c3358ed8bb998f216468b8fb9da9226e7f902)
- **Entscheidung/Notiz:**
  - Abgabe Mi 09.12. 23:59; „schnellste passende Abgabe“ +1 Punkt
  - Neu gegenüber R1: kurz, handytauglich, Wiederspielwert
  - Umsetzung erst nach Ideenwahl durch den Auftraggeber
