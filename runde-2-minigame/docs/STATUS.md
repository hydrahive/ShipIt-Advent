# Status Runde 2 „Nikolausabend“

**🟢 Abgegeben am 07.12.2026 um 22:56 CET** (vom Auftraggeber gemeldet, Discord-Post im Format wie Runde 1, Text in [media/POST.md](../media/POST.md)) · Tag `r2-abgabe` · Release [r2-abgabe](https://github.com/hydrahive/ShipIt-Advent/releases/tag/r2-abgabe) · Spiel live seit 07.12. 19:33 CET: https://hydrahive.github.io/ShipIt-Advent/runde-2/ · Frist war Mi 09.12.2026, 23:59. Freeze für `src/` und `public/` seit der Abgabe (letzte Spieländerung `2a13046`, 18:58).

| Meilenstein | Termin | Status |
|---|---|---|
| M0: Setup, Ziel, Plan, Werkzeuge | Mo 07.12., vormittags | ✅ Tag `r2-m0` (`eb88e12`), gesetzt 07.12. 11:47 CET |
| M1: Stube, Baum, Päckchen-Zoom und Schiebepuzzle | Mo 07.12., abends | ✅ Tag `r2-m1` (`99edbe2`), gesetzt 07.12. 12:40 CET |
| Lokale Testseite und Prüfliste | Di 08.12., vormittags | ✅ Vorgezogen: Projekt-Testseite in HydraHive, siehe [Prüfliste](PRUEFLISTE.md) |
| M2: spielbares MVP mit Minispielen, Leben im Raum und Audio | Di 08.12., abends | ✅ Tag `r2-m2` (`ab5a7e7`), gesetzt 07.12. 14:01 CET |
| Polishing und Stabilisierung | Mo 07.12. | ✅ Polishing `7010d8c`; letzter protokollierter Gesamtlauf auf `7eb4c12` |
| Realismus-Block A–D | Mo 07.12. | ✅ Nach Regel R019 (Checkliste + verblindeter A/B, [Lead-Log](../ai-log/00-lead.md) 019): A Raum bewohnt `854bb6c`, C Anhänger/Materialien `463ec46`, D Organik `409bfea` gemergt; **B Licht nicht übernommen** (Checkliste 0/4). Briefings [`039–042`](../ai-log/prompts/). |
| Doku-Block | Mo 07.12. | ✅ [037 Runde-2-Doku](../ai-log/prompts/037-doku-runde2.md), 038 Repo-Übersicht; Soundtrack ([Hörprobe](HOERPROBE.md)) und Trailer nach [047](../ai-log/prompts/047-media-trailer-soundtrack.md) |
| Feature-Freeze | Mi 09.12., 12:00 | ✅ Mit der Abgabe am 07.12. 22:56 (letzte Spieländerung `2a13046`) |
| Veröffentlichung GitHub Pages | – | ✅ 07.12. 19:33 CET, live: https://hydrahive.github.io/ShipIt-Advent/runde-2/ (Tag `r2-live`, Release „Runde 2 – Nikolausabend“) |
| Abgabematerial | Mi 09.12., 18:00 | ✅ Vorgezogen: [Post-Text](../media/POST.md), [16 GPU-Screenshots](../media/), [Trailer mit Soundtrack (40 s)](../media/trailer.mp4), [KI-Nachweis](../AI_PROCESS.md) und [Credits](../CREDITS.md) |
| Abgabe | Mi 09.12., 23:59 | ✅ 07.12. 22:56 CET, Discord-Post ([POST.md](../media/POST.md)), Tag `r2-abgabe` |

## Spielstand und Prüfbelege

- Alle fünf Spiele einschließlich „Stiefel füllen“ sind aktiv; der letzte Stern löst nach dem Schließen das Finale aus ([Spielhandbuch](../README.md)).
- Raumziele (Kerzen, Kugeln, Kamin, Katze, Stiefel, Spieluhr, Lichterkette, Fensterhauch) und linke Raumhälfte mit Sessel, Regal, Bildern, Kranz, Strümpfen, Kakao und Plätzchen ([Prüfliste](PRUEFLISTE.md)).
- Soundtrack: sieben Lyria-Arrangements nach gemeinfreien Vorlagen, eins je Szene ([Hörprobe](HOERPROBE.md)).
- Letzter Gesamtlauf `tests/alle.sh` auf `2a13046`: **20/20 Exit 0** (Build, 17 Suiten, Ausschnitt, Kaltstart) – `_work/qa/r2-gesamt-5/summary.txt`; GPU-Kaltstart 182 Draw Calls Desktop / 149 Handy, keine Konsolenfehler; Handy ≈ 60 FPS (t6-matrix).
- Prüfung der KI-Protokolle: `scripts/protokoll-check.sh` (Ergebnis im [Lead-Log](../ai-log/00-lead.md)).

## Offen (nicht vom Agenten prüfbar)

- **Firefox- und Safari-Test** auf echten Geräten: automatisch geprüft ist nur Chromium (Desktop, Handy, Tablet emuliert).
- **Hörprobe** des Soundtracks: Lautheit und Überblendung sind gemessen, der Klang ist nur per Gehör zu beurteilen ([Anleitung](HOERPROBE.md)).
- **Social-Preview-Bild** des Repos: GitHub bietet dafür keine API, Upload nur von Hand ([REPO-SETTINGS](../../docs/REPO-SETTINGS.md) Abschnitt 2).

Bewusst nicht umgesetzt: Paket B „Licht“ (Checkliste 0/4 in zwei Versuchen, [Lead-Log](../ai-log/00-lead.md) 019). Rückblick: [`docs/RETRO-R2.md`](../../docs/RETRO-R2.md).
