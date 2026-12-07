# Status Runde 2 „Nikolausabend“

**🟢 Live:** https://hydrahive.github.io/ShipIt-Advent/runde-2/ · veröffentlicht am **07.12.2026 um 19:33 CET** (Push `c88afcf`, GitHub-Actions-Lauf „Pages“ 47891926235 erfolgreich) · Tag `r2-live` · [Release](https://github.com/hydrahive/ShipIt-Advent/releases/tag/r2-live) · **Abgabe bis Mi 09.12.2026, 23:59** (Discord: Link + KI-Nachweis).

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
| Veröffentlichung GitHub Pages | – | ✅ 07.12. 19:33 CET, live: https://hydrahive.github.io/ShipIt-Advent/runde-2/ (Tag `r2-live`, Release „Runde 2 – Nikolausabend“) |
| Abgabematerial | Mi 09.12., 18:00 | ✅ Vorgezogen: [Post-Text](../media/POST.md), [16 GPU-Screenshots](../media/), [Trailer mit Soundtrack (40 s)](../media/trailer.mp4), [KI-Nachweis](../AI_PROCESS.md) und [Credits](../CREDITS.md) |
| Abgabe | Mi 09.12., 23:59 | ⏳ Discord-Post (Text fertig in [POST.md](../media/POST.md)) |

## Spielstand und Prüfbelege

- Alle fünf Spiele einschließlich „Stiefel füllen“ sind aktiv; der letzte Stern löst nach dem Schließen das Finale aus ([Spielhandbuch](../README.md)).
- Raumziele (Kerzen, Kugeln, Kamin, Katze, Stiefel, Spieluhr, Lichterkette, Fensterhauch) und linke Raumhälfte mit Sessel, Regal, Bildern, Kranz, Strümpfen, Kakao und Plätzchen ([Prüfliste](PRUEFLISTE.md)).
- Soundtrack: sieben Lyria-Arrangements nach gemeinfreien Vorlagen, eins je Szene ([Hörprobe](HOERPROBE.md)).
- Letzter Gesamtlauf `tests/alle.sh` auf `2a13046`: **20/20 Exit 0** (Build, 17 Suiten, Ausschnitt, Kaltstart) – `_work/qa/r2-gesamt-5/summary.txt`; GPU-Kaltstart 182 Draw Calls Desktop / 149 Handy, keine Konsolenfehler; Handy ≈ 60 FPS (t6-matrix).
- Prüfung der KI-Protokolle: `scripts/protokoll-check.sh` (Ergebnis im [Lead-Log](../ai-log/00-lead.md)).

## Offen

- **Discord-Post** absenden (Text und Anhänge in [media/POST.md](../media/POST.md)) – bis Mi 09.12., 23:59.
- **Firefox- und Safari-Test** auf echten Geräten: automatisch geprüft ist nur Chromium (Desktop, Handy, Tablet emuliert).
- **Hörprobe** des Soundtracks durch den Auftraggeber ([Anleitung](HOERPROBE.md)); Messwerte sind belegt, der Klang nur per Gehör beurteilbar.

Bewusst nicht umgesetzt: Paket B „Licht“ (Checkliste 0/4 in zwei Versuchen, [Lead-Log](../ai-log/00-lead.md) 019). Social-Preview-Bild muss im Repo manuell hochgeladen werden ([REPO-SETTINGS](../../docs/REPO-SETTINGS.md)), GitHub bietet dafür keine API.
