# Rückblick Runde 2 „Nikolausabend“

Stand: 07.12.2026, nach der Abgabe (22:56 CET, N58). Grundlagen: `runde-2-minigame/ai-log/00-lead.md` (Lead-Einträge 001–024), `runde-2-minigame/ai-log/buddy/` (24 Buddy-Aufträge), `docs/GESPRAECH.md` (N44–N58), `git log r2-m0..r2-abgabe` (320 Commits), `scripts/r2-zahlen.sh`, `usage_report`.

## Ergebnis
- **Abgegeben am 07.12. um 22:56**, zwei Tage vor der Frist (Mi 09.12., 23:59). Spiel live seit 19:33: https://hydrahive.github.io/ShipIt-Advent/runde-2/ (Tag `r2-live`, Abgabe-Tag `r2-abgabe`).
- **Alle MUST-Punkte** aus `runde-2-minigame/docs/ZIEL.md` umgesetzt: Stube mit Kerzenbaum und Winterfenster, fünf Päckchen mit Zoom-Übergang, fünf Minispiele (auch das COULD „Stiefel füllen“), Finale, Leben im Raum, Touch.
- **Soundtrack** aus sieben Lyria-Arrangements gemeinfreier Lieder, eins je Szene (N52).
- **KI-Nachweis:** 44 Briefings wörtlich, 9 Rollen-Logs, 24 Buddy-Akten wörtlich aus der Plattform, 52 Assets mit sha256, alle 320 Commits mit `Agent:`/`Modell:`, `scripts/protokoll-check.sh` mit 7 Prüfungen (Aufträge und Nachrichten dynamisch aus der Plattform).
- **Arbeitsteilung laut Commit-Trailern:** Lead 132, Spezialisten 188 (engine 50, world 36, fx 32, npc 30, realismus 27, audio 12, endabnahme 1).
- **Tests:** 20 Suiten im Gesamtlauf `tests/alle.sh`, zuletzt 20/20 grün; 182 Draw Calls Desktop, ≈ 60 FPS im Handy-Format.

## Was gut lief
- **Tempo:** M0 bis M2 an einem Vormittag (11:47 → 14:01), alle MUST vor der ursprünglich geplanten Testseite.
- **Werkzeuge aus Runde 1 kopiert** (GPU-Seite, Testsperre, Kaltstart, Kachelvergleich): die Regeln R-GPU, R-Kachel und R-Kaltstart griffen von Beginn an.
- **Fehler N46 (Puzzlebilder fehlten)** auf GPU mit frischem Profil nachgestellt, Ursache belegt (relative `url()` in CSS-Variable), in einer halben Stunde behoben und mit einem Test abgesichert, der die aufgelöste Adresse prüft.
- **Ehrliche Rücknahmen nach vorab festgelegten Regeln:** Baum-Versuch 2, Handy-Look 020, Hauch-Zeichnung, Paket B „Licht“ und der Kombistand wurden nicht übernommen, obwohl sie „gut aussahen“.
- **Bisektion bei Regressionen:** Renderloop vor `load` (Suite `fangen`) und Raycast mit alten Matrizen (Suite `katze`) wurden auf den verursachenden Merge zurückgeführt, statt Prüfungen abzuschwächen.
- **Protokollpflicht dynamisch:** Seit Lead 021 prüft `protokoll-check.sh` die Buddy-Aufträge und die Nachrichten des Auftraggebers gegen die Plattform-Datenbank. Der Check fand zwei geglättete Nachrichten (N52) und neue Aufträge sofort.

## Was schlecht lief

| Problem | Beleg | Folge |
|---|---|---|
| **Öffentliche Git-Darstellung erst nach Kritik** | N53–N55 („git ist immer noch nicht richtig ausgefüllt … das ist pfusch“); öffentlich stand bis 19:34 „bereit zur Freigabe: lokal fertig“, kein Demo-Link in der Rundenzeile | Der Auftraggeber musste die Außendarstellung einfordern; in Runde 1 hatte der Projekt-Agent das selbst geführt |
| **Maßstab war der lokale Stand** | Abnahmen prüften Checkout und Testseite 18104, nicht `raw.githubusercontent` | README/Status/Changelog hinkten dem Spiel hinterher |
| **Viele Zwischen-Aufträge des Buddys** | 24 Buddy-Aufträge an einem Tag, davon 9 Fortsetzungen mit `resume_token`; mehrfach Neuvergabe, weil der Lead den alten Auftrag statt des neuen abschloss (E11, Trailer 19:13) | Kontextwechsel, doppelte Arbeit, Lücken wie der vergessene Trailer |
| **Noten-Gate für Realismus unerreichbar** | Regel „Median ≥ 7“ (Lead 017/018): alle Pakete und der Kombistand blieben bei 6; dieselbe Szene bekam je nach Frage 6/10 oder 2/10 (E6) | Ein Block ohne Ergebnis (16:45–17:15); erst Regel R019 (Checkliste + verblindeter A/B) brachte A, C und D in den Stand |
| **Merges brachen Suiten** | Paket A/C → `fangen` und Spieluhr rot, Renderloop-Fix → `katze` rot (Lead 019) | Zwei Bugfix-Aufträge nach den Merges; der Gesamtlauf lief erst danach grün |
| **Timeouts und Iterationsgrenzen** | Pausen nach 60 Iterationen bzw. 60 min (E10), Aufträge 30cf6649, 6ac08d4d, d5e6c668 | Halbfertige Stände im Worktree, die der Lead einsammeln musste |
| **Doku-Zahlen veralteten schnell** | Post, AI_PROCESS, README mussten nach jedem Merge neu gezählt werden | Erst Skripte (`r2-zahlen.sh`, `r2-doku.sh`, `r2-verbrauch.py`) machten es zuverlässig |
| **Lead-Fehler** | Merges versehentlich auf `r2/media/neu` (Hauptcheckout stand dort), `git branch -f` hängte Log-Commits ab (sofort korrigiert), Commit-Betreff zu lang (Hook) | Jeweils korrigiert und im Log vermerkt |
| **Nicht prüfbar** | Firefox, Safari, echte Geräte, Klang der Musik | Bleibt beim Auftraggeber |

## Verbrauch Runde 2 (usage_report „heute“, 07.12. 22:57)
| Modell | Aufrufe | Ausgabe-Tokens | Kosten |
|---|---:|---:|---|
| Claude Opus 5.5 (Lead, Bildkritik) | 970 | 989 000 | 134,13 USD |
| Claude Fable 5.2 (Kritik/Recherche) | 67 | 287 973 | 22,48 USD |
| Claude Sonnet 5.5 (Buddy, QA, Audio) | 124 | 119 758 | 8,28 USD |
| Claude Sonnet 5 (QA/Recherche) | 47 | 30 678 | 2,25 USD |
| openai-codex/gpt-6.2-sol (Spezialisten) | 1 187 | 655 453 (56,7 Mio. Eingabe) | ohne Preis im System |
| **Summe mit Preis** | 2 395 | 2 082 862 | **167,15 USD** |

Bilder, Musik und Bildbewertung über OpenRouter sind nicht enthalten. Rohdaten: `_work/abgabe-r2/usage-2257.json`.

## Neue Regeln für Runde 3 (verbindlich ab M0)
- **R-Außen-zuerst:** In M0 legt der Lead die öffentliche Außendarstellung an, bevor Code entsteht: Rundenzeile in der Haupt-README (Thema, Abgabe, Status-Link), Runden-README mit Platzhalter für den Demo-Link, `docs/STATUS.md`, CHANGELOG-Abschnitt, Pages-Workflow für die neue Runde, Tag `rN-m0` gepusht. Jeder Meilenstein aktualisiert sie **öffentlich** (Push + Pages), nicht nur lokal.
- **R-Öffentlich:** Maßstab jeder Abnahme ist der öffentliche GitHub-Stand. Vor jeder Abnahme `python3 scripts/links-oeffentlich.py` und die Checkliste „Repo-Außendarstellung“ in [`workflows/07-release-und-abgabe.md`](workflows/07-release-und-abgabe.md), Vorbild ist die zuletzt abgegebene Runde.
- **R-Doku-dynamisch:** `scripts/protokoll-check.sh` (Buddy-Aufträge und Nachrichten aus der Plattform) läuft ab M0 nach jedem Merge, nicht erst am Ende; Zahlen in Post, README und AI_PROCESS nur per Skript.
- **R-Lead-allein:** Der Projekt-Agent führt die Runde von M0 bis zur Abgabe selbst: Planung, Briefings, Merges, Außendarstellung. Er arbeitet eine eigene Aufgabenliste je Meilenstein ab und meldet Zwischenstände, statt auf Anstöße zu warten.
- **R-Buddy-eng:** Der Buddy delegiert nur eng geschnittene, abgeschlossene Aufgaben (eine Sache, prüfbares Ziel, keine Sammelaufträge) und setzt pausierte Läufe nur mit dem verbleibenden Rest fort. Neue Aufträge kommen erst, wenn der laufende abgeschlossen oder bewusst abgebrochen ist.
- **R-Keine-Noten-Gates:** Sichtbare Verbesserungen werden per Checkliste sichtbarer Mängel plus verblindetem A/B-Vergleich abgenommen (R019), nicht per absoluter Modellnote.
- **R-Gesamtlauf-nach-Merge:** Nach jedem Merge, der `src/` ändert, läuft `tests/alle.sh`; bei Rot wird vor dem nächsten Merge repariert oder revertiert.
