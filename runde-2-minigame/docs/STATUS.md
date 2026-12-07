# Status Runde 2 „Nikolausabend“

Stand: 07.12.2026, 17:00 CET (Beginn des Doku-Blocks). Neue Arbeiten und bestätigte Prüfstände sind getrennt aufgeführt.

| Meilenstein | Termin | Status |
|---|---|---|
| M0: Setup, Ziel, Plan, Werkzeuge | Mo 07.12., vormittags | ✅ Tag `r2-m0` (`eb88e12`), gesetzt 07.12. 11:47 CET |
| M1: Stube, Baum, Päckchen-Zoom und Schiebepuzzle | Mo 07.12., abends | ✅ Tag `r2-m1` (`99edbe2`), gesetzt 07.12. 12:40 CET |
| Lokale Testseite und Prüfliste | Di 08.12., vormittags | ✅ Vorgezogen: Projekt-Testseite in HydraHive, siehe [Prüfliste](PRUEFLISTE.md) |
| M2: spielbares MVP mit Minispielen, Leben im Raum und Audio | Di 08.12., abends | ✅ Tag `r2-m2` (`ab5a7e7`), gesetzt 07.12. 14:01 CET |
| Polishing und Stabilisierung | Mo 07.12. | ✅ Polishing `7010d8c`; letzter protokollierter Gesamtlauf auf `7eb4c12` |
| Realismus-Block A–D | läuft parallel | ⏳ Hauptszene: Dekor, Licht, Oberflächen und Raumleben. Stand und Vorab-Regel im [Lead-Log](../ai-log/00-lead.md), Eintrag 017; Briefings [`033–036`](../ai-log/prompts/). Kein Abschluss gemeldet. |
| Doku-Block | läuft parallel | ⏳ Auf Auftraggebermeldung um 17:00 gestartet (N47/A47 im [Gesprächsprotokoll](../../docs/GESPRAECH.md)): [037 Runde-2-Doku](../ai-log/prompts/037-doku-runde2.md), 038 Repo-Übersicht. |
| Feature-Freeze | Mi 09.12., 12:00 | ⏳ Offen |
| Abgabematerial | Mi 09.12., 18:00 | ✅ Vorgezogen: [Post-Entwurf](../media/POST.md), [16 GPU-Screenshots](../media/), [Trailer mit Ton (40 s)](../media/trailer.mp4), [KI-Nachweis](../AI_PROCESS.md) und [Credits](../CREDITS.md). Pages ist vorbereitet, **nicht veröffentlicht**. |
| Abgabe | Mi 09.12., 23:59 | ⏳ Veröffentlichung und Discord-Abgabe offen |

## Spielstand und Prüfbelege

- Alle fünf Spiele einschließlich des optionalen „Stiefel füllen“ sind aktiv. Der letzte erspielte Stern löst nach dem Schließen des Panels das Finale aus. Das [Spielhandbuch](../README.md) beschreibt Regeln und Sternbedingungen.
- Die Raumziele sind einschließlich Spieluhr, Lichterkette und Fensterhauch umgesetzt. Ob und wie sie zu sehen sind, steht in der [Prüfliste](PRUEFLISTE.md). Der Versuch, die Zeichnung im Handy-Gesamtbild deutlicher zu machen, wurde nicht übernommen; die Hauch-Interaktion selbst bleibt vorhanden.
- Auf `7eb4c12` meldete `tests/alle.sh` **18/18 Suiten grün, dazu Build grün**. Nachweis: `_work/qa/r2-gesamt-2/summary.txt` im Haupt-Repo; [Testübersicht](../tests/README.md).
- GPU-Kaltstart auf diesem Prüfstand: 184 Draw Calls am Desktop und 140 im Handy-Format, keine Konsolenfehler. Nachweis: `_work/qa/r2-gesamt-2/kaltstart.log` im Haupt-Repo, [Lead-Log](../ai-log/00-lead.md) Eintrag 016. Keine Abnahme des laufenden Realismus-Blocks.

## Offen

- Realismus-Block bewerten und nach Abschluss den GPU-Kaltstart sowie die Suiten auf dem integrierten Stand erneut laufen lassen.
- Sichtbarkeit des Fensterhauchs im Handy-Gesamtbild begrenzt. Firefox und Safari wurden nicht automatisch geprüft; Handy und Tablet wurden in Chromium emuliert.
- Pages wartet auf Freigabe. Der öffentliche Link im Abgabe-Post ist bis dahin nur das vorgesehene Ziel.
