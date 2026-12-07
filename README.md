# ❄ Ship It Adventure – unsere Beiträge

**Repo:** https://github.com/hydrahive/ShipIt-Advent

Vier Wochen Advent, vier Aufgaben, ein KI-Wettbewerb auf Discord. Jeden Sonntag um 18:00 kommt eine neue Aufgabe.
Dieses Repo enthält **alle unsere Beiträge** und die **vollständige Spur, wie sie entstanden sind**: jede Nachricht,
jede Entscheidung, jeder Prompt, jedes erzeugte Asset mit Prüfsumme.

Gebaut wird von einem Team aus KI-Agenten in [HydraHive2](#wie-gearbeitet-wird), koordiniert von einem Lead-Agenten.
Ein Mensch ist der Auftraggeber.

## Runden
| Runde | Thema | Unser Beitrag | Abgabe bis | Status |
|---|---|---|---|---|
| 1 | Diorama, Thema Weihnachten | [**Die Schneekugel**](runde-1-diorama/) – begehbares 3D-Diorama im Browser | Mi 02.12., 23:59 | 🟢 [spielbar](https://hydrahive.github.io/ShipIt-Advent/runde-1/), abgegeben am 02.12. (Tag `r1-abgabe`) · [Status](runde-1-diorama/docs/STATUS.md) |
| 2 | Minigame, Thema Nikolaus | [**Nikolausabend**](runde-2-minigame/README.md) – 3D-Stube an Heiligabend, fünf Päckchen = fünf Minispiele, Soundtrack aus sieben Lyria-Arrangements ([Hörprobe](runde-2-minigame/docs/HOERPROBE.md)) | Mi 09.12., 23:59 | 🟡 bereit zur Freigabe: lokal fertig (M2, Realismus A/C/D, Soundtrack, 20 Testsuiten grün), Pages vorbereitet, nicht veröffentlicht · [Status](runde-2-minigame/docs/STATUS.md) · [Ablauf und Zahlen](runde-2-minigame/AI_PROCESS.md) · [Trailer](runde-2-minigame/media/trailer.mp4) |
| 3 | kommt So 13.12., 18:00 | – | Mi 16.12., 23:59 | – |
| 4 | kommt So 20.12., 18:00 | – | **Di** 22.12., 23:59 | – |

| Runde 1 · Die Schneekugel | Runde 2 · Nikolausabend |
|---|---|
| [![Runde 1: Dorf in der Schneekugel](runde-1-diorama/media/screenshot-2-dorf.png)](runde-1-diorama/) | [![Runde 2: Stube mit Baum und Päckchen](runde-2-minigame/media/02-stube.png)](runde-2-minigame/README.md) |

Wettbewerbsregeln: [Infografik Runde 1](runde-1-diorama/docs/wettbewerb-aufgabe1.png). Kurz gesagt:
- **Ergebnis + KI-Nachweis** im Post, sonst zählt die Abgabe nicht.
- Punkte: gültige Abgabe 1, Voting-Plätze 5/3/1, schnellste passende Abgabe +1.

## Wo finde ich was?
```
ShipIt-Advent/
├── README.md                ← du bist hier
├── CHANGELOG.md             ← Meilensteine und Releases aller Runden
├── CONTRIBUTING.md          ← Kurzregeln für alle, die (mit)arbeiten
├── docs/
│   ├── ENTSTEHUNG.md        ← die Geschichte: wer, wann, was, warum
│   ├── GESPRAECH.md         ← Nachrichten des Auftraggebers, wörtlich
│   ├── RETRO-R1.md          ← Rückblick Runde 1 und die Regeln daraus
│   └── workflows/           ← Arbeitsabläufe 01–08 (Ablauf, Git, KI-Nachweis, Assets, Aufträge, QA, Abgabe, neue Runde)
├── scripts/
│   ├── ailog.sh             ← Log-Einträge + Asset-Register schreiben
│   ├── credits.py           ← CREDITS.md aus dem Asset-Register erzeugen
│   ├── links-pruefen.py     ← relative Links im ganzen Repo prüfen
│   ├── neue-runde.sh        ← Ordner für eine neue Runde anlegen
│   ├── r2-zahlen.sh         ← Kennzahlen Runde 2 (für AI_PROCESS.md)
│   ├── r2-doku.sh           ← Doku-Zahlen Runde 2 einsetzen
│   ├── testseite.sh         ← bauen und Vorschau auf Port 18104 starten
│   ├── setup-repo.sh        ← Hooks + Commit-Vorlage aktivieren
│   └── dorf-pbr.py, seamless.py ← Textur-Helfer aus Runde 1
├── .githooks/               ← commit-msg (Format, Agent/Modell-Trailer), pre-commit (Größe, Geheimnisse, Asset-Register)
├── .github/                 ← Issue- und PR-Vorlagen, workflows/pages.yml (Pages-Deploy)
├── runde-1-diorama/
│   ├── docs/                ← AUFTRAG (wörtlich), ZIEL (Abnahme-IDs), WERKZEUGE, STATUS, Infografik
│   ├── ai-log/              ← KI-Nachweis: ein Log pro Rolle + assets.jsonl + prompts/
│   └── media/               ← Screenshots, Trailer, Post-Text
└── runde-2-minigame/
    ├── README.md            ← Spielbeschreibung, Steuerung, Bauen/Starten/Testen
    ├── docs/                ← AUFTRAG, ZIEL, PLAN, STATUS
    ├── ai-log/              ← KI-Nachweis: ein Log pro Rolle + assets.jsonl + prompts/
    ├── media/               ← Screenshots, Trailer, Post-Text
    ├── src/                 ← Stube, Päckchen-Übergang, fünf Minispiele, Audio
    └── tests/               ← Testsuiten und GPU-Werkzeuge
```

## KI-Nachweis: so ist die Spur aufgebaut
| Frage | Antwort steht in |
|---|---|
| Was wollte der Auftraggeber genau? | `docs/GESPRAECH.md`, `runde-N/docs/AUFTRAG.md` |
| Welche Entscheidungen wurden warum getroffen? | `docs/ENTSTEHUNG.md`, `runde-N/ai-log/00-lead.md` |
| Welcher Agent hat was mit welchem Modell gemacht? | `runde-N/ai-log/0X-<rolle>.md`, Commit-Trailer `Agent:`/`Modell:` |
| Mit welchem Prompt ist Datei X entstanden? | `runde-N/ai-log/assets.jsonl` (Prompt, Modell, Lizenz, sha256) |
| Welche Lizenz haben die Assets? | `runde-N/CREDITS.md` (aus dem Register erzeugt) |
| Kurzfassung für die Jury | `runde-N/AI_PROCESS.md` |

Jeder Commit nennt Agent und Modell:
```bash
git log --format='%h %ad %s%n   %(trailers:key=Agent,valueonly,separator=%x2C )| %(trailers:key=Modell,valueonly)' --date=format:'%d.%m. %H:%M'
```

## Wie gearbeitet wird
- **Lead-Agent** plant, schreibt Aufträge mit prüfbaren Abnahme-IDs, prüft die Ergebnisse an Belegen und merged.
- **Spezialisten-Agenten** arbeiten parallel auf eigenen Branches (`r1/<rolle>/<thema>`) in eigenen Worktrees.
- **Meilensteine** je Runde: M0 Eingang → M1 Durchstich → M2 MVP → Freeze → Abgabe, jeweils als Git-Tag (`r1-m0` …).
- **Vorschau:** HydraHive-Testseite (Port 18104) nach jedem Meilenstein.

Die Details stehen in [`docs/workflows/`](docs/workflows/README.md).

## Loslegen (für Agenten und Menschen)
```bash
scripts/setup-repo.sh "<Dein Name>" <rolle>      # Hooks + Commit-Vorlage
export npm_config_cache=/tmp/npmcache-shipit     # npm-Cache (Home ist read-only)
cd runde-1-diorama  && npm install && npm run dev -- --host 127.0.0.1 --port $HH_PREVIEW_PORT   # Runde 1
cd runde-2-minigame && npm install && npm run dev -- --host 127.0.0.1 --port $HH_PREVIEW_PORT   # Runde 2
python3 scripts/links-pruefen.py                 # relative Links im ganzen Repo prüfen
# Branches: rN/<rolle>/<thema>, z. B. r2/docs/repo
```

## Lizenz
- **Code:** vorerst alle Rechte beim Auftraggeber. Eine Lizenz wird vor der Veröffentlichung festgelegt.
- **Assets:** selbst erzeugt (prozedural oder KI), CC0 oder gemeinfrei. Die Herkunft jeder Datei steht in `runde-N/CREDITS.md`.
