# Status Runde 2 „Nikolausabend“

Stand: 07.12.2026, Abend (Lead). **Bereit zur Freigabe** – lokal fertig und geprüft; was der Auftraggeber entscheiden muss, steht unten unter „Entscheidungen des Auftraggebers“.

| Meilenstein | Termin | Status |
|---|---|---|
| M0: Setup, Ziel, Plan, Werkzeuge | Mo 07.12., vormittags | ✅ Tag `r2-m0` (`eb88e12`), gesetzt 07.12. 11:47 CET |
| M1: Stube, Baum, Päckchen-Zoom und Schiebepuzzle | Mo 07.12., abends | ✅ Tag `r2-m1` (`99edbe2`), gesetzt 07.12. 12:40 CET |
| Lokale Testseite und Prüfliste | Di 08.12., vormittags | ✅ Vorgezogen: Projekt-Testseite in HydraHive, siehe [Prüfliste](PRUEFLISTE.md) |
| M2: spielbares MVP mit Minispielen, Leben im Raum und Audio | Di 08.12., abends | ✅ Tag `r2-m2` (`ab5a7e7`), gesetzt 07.12. 14:01 CET |
| Polishing und Stabilisierung | Mo 07.12. | ✅ Polishing `7010d8c`; letzter protokollierter Gesamtlauf auf `7eb4c12` |
| Realismus-Block A–D | Mo 07.12. | ✅ Nach Regel R019 (Checkliste + verblindeter A/B, [Lead-Log](../ai-log/00-lead.md) 019): A Raum bewohnt `854bb6c`, C Anhänger/Materialien `463ec46`, D Organik `409bfea` gemergt; **B Licht nicht übernommen** (Checkliste 0/4). Briefings [`039–042`](../ai-log/prompts/). |
| Doku-Block | Mo 07.12. | ✅ [037 Runde-2-Doku](../ai-log/prompts/037-doku-runde2.md), 038 Repo-Übersicht; Soundtrack ([Hörprobe](HOERPROBE.md)) und Trailer nach [047](../ai-log/prompts/047-media-trailer-soundtrack.md) |
| Feature-Freeze | Mi 09.12., 12:00 | ⏳ Offen |
| Abgabematerial | Mi 09.12., 18:00 | ✅ Vorgezogen: [Post-Entwurf](../media/POST.md), [16 GPU-Screenshots](../media/), [Trailer mit Ton (40 s)](../media/trailer.mp4), [KI-Nachweis](../AI_PROCESS.md) und [Credits](../CREDITS.md). Pages ist vorbereitet, **nicht veröffentlicht**. |
| Abgabe | Mi 09.12., 23:59 | ⏳ Veröffentlichung und Discord-Abgabe offen |

## Spielstand und Prüfbelege

- Alle fünf Spiele einschließlich „Stiefel füllen“ sind aktiv; der letzte Stern löst nach dem Schließen das Finale aus ([Spielhandbuch](../README.md)).
- Raumziele (Kerzen, Kugeln, Kamin, Katze, Stiefel, Spieluhr, Lichterkette, Fensterhauch) und linke Raumhälfte mit Sessel, Regal, Bildern, Kranz, Strümpfen, Kakao und Plätzchen ([Prüfliste](PRUEFLISTE.md)).
- Soundtrack: sieben Lyria-Arrangements nach gemeinfreien Vorlagen, eins je Szene ([Hörprobe](HOERPROBE.md)).
- Letzter Gesamtlauf `tests/alle.sh` auf `2a13046`: **20/20 Exit 0** (Build, 17 Suiten, Ausschnitt, Kaltstart) – `_work/qa/r2-gesamt-5/summary.txt`; GPU-Kaltstart 182 Draw Calls Desktop / 149 Handy, keine Konsolenfehler; Handy ≈ 60 FPS (t6-matrix).
- Prüfung der KI-Protokolle: `scripts/protokoll-check.sh` (Ergebnis im [Lead-Log](../ai-log/00-lead.md)).

## Entscheidungen des Auftraggebers (vor der Abgabe)

1. **Push und Pages-Freigabe:** `main` ist lokal und nicht gepusht; `.github/workflows/pages.yml` baut Runde 1 und 2 nach `/ShipIt-Advent/runde-2/` (lokal mit `tests/pages-base.mjs` geprüft). Erst danach gilt der Link im [Post](../media/POST.md).
2. **GitHub-Einstellungen** nach [`docs/REPO-SETTINGS.md`](../../docs/REPO-SETTINGS.md): About-Text, Social Preview, Pages-Quelle „GitHub Actions“ (manuell im Repo, für Agenten nicht möglich).
3. **Firefox- und Safari-Test** auf echten Geräten: nur Chromium (Desktop, Handy, Tablet emuliert) wurde automatisch geprüft.
4. **Hörprobe** des Soundtracks: Messwerte sind belegt, ob Melodien und Schleifen gut klingen, lässt sich nur per Gehör beurteilen ([Anleitung](HOERPROBE.md), Vergleich `?musik=synth`).
5. **Verzicht auf Paket B „Licht“** bestätigen: Kamin hellt den Boden davor stark auf, Lichterkette rechts am Fenster nicht sichtbar, linke Seite etwas dunkler. Zwei Versuche scheiterten an der Checkliste; ein weiterer Versuch wäre ein neuer Auftrag.

## Offen

- Fensterhauch-Zeichnung im Handy-Gesamtbild nur schwach erkennbar (Interaktion vorhanden).
- Veröffentlichung und Discord-Abgabe nach Freigabe.
