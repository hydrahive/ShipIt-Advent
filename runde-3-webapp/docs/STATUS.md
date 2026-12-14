# Status Runde 3 „Web App · Kochen & Backen“

**✅ Abgegeben am 14.12.2026 um 11:47 CET** (N70, Tag `r3-abgabe`, [Rückblick](../../docs/RETRO-R3.md)) · fertig seit Tag `r3-live` (14.12. 09:55): Gestaltung eingefroren (OpenRouter leer, N68), abgeschlossen auf Wunsch des Auftraggebers (N69). Abgabe: Post-Text in [media/POST.md](../media/POST.md) (M0 ✅ `r3-m0` 14.12. 00:15 · M1 ✅ `r3-m1` 14.12. 01:25 · M2 ✅ `r3-m2` 14.12. 07:05) · Aufgabe eingegangen am 13.12.2026, 23:46 CET · Abgabe bis Mi 16.12.2026, 23:59 · [Auftrag wörtlich](AUFTRAG.md)

| Meilenstein | Termin | Status |
|---|---|---|
| M0: Auftrag, Idee, Ziel, Plan | So 13.12. / Mo 14.12. früh | ✅ Freigabe N63 (23:56), [ZIEL](ZIEL.md), [ARCHITEKTUR](ARCHITEKTUR.md), Tag `r3-m0` |
| M1: Durchstich (alle Ansichten verbunden) | Mo 14.12. | ✅ Tag `r3-m1` (`bf381af`), 14.12. 01:25 – alle Seiten echt: Kochbuch, Suche + Filter, 27 Rezepte mit Zutaten/Zubereitung/Timer/Geschichte, Backkorb, Einkauf, Backplan, Eieruhren, Offline, Easter Egg. Gesamtlauf 10/10 grün |
| M2: MVP, alle MUST | Di 15.12. | ✅ Tag `r3-m2` (14.12. 07:05): Inhalt komplett: **118 Rezepte aus 35 Ländern, 118/118 Fotos**; echte **3D-Berghütte** (Three.js) mit Kamin, Holzbackofen, Baum; altes Buch mit Fransen, Flecken, Stempeln; Ablauf-Timer; Klassik mit Streichern; Schnee nur draußen. 3D-Lesepult (038, A/B 2/2); Feinschliff Handy-Buch (039) |
| Freeze, Medien, Abgabe | Mi 16.12. | ✅ Freeze 14.12. 09:35, 7 Screenshots, Post-Text fertig, Tag `r3-live`. Auf Discord eingereicht 14.12. 11:47 (N70) |

## Stand 14.12. 07:00
- Live-Vorschau: https://hydrahive.github.io/ShipIt-Advent/runde-3/ (Stand nach Push)
- Gesamtlauf `tests/alle.sh`: **14/14 grün** (build, daten, ablauf, buch, deko, egg, huette, klang-pegel, planer, pwa, rezept, suche-absicht, suche, timer) auf `ebce9b0`, [Lead-Log 033](../ai-log/00-lead.md)
- Abnahme jeder Gestaltungsänderung per verblindetem A/B-Vergleich (R019). Was verliert, wird nicht übernommen: Feuer-Umbau 036/036b (0/2), Buch-Auflage 037 (0/2), Eier-Verkleinerung (Lead-A/B).
- Ehrlich offen: Einzelprüfung „Liegt das Buch auf dem Tisch? NEIN – schwebt frontal“. Lösung in Arbeit: 3D-Lesepult (038).

## Stand 14.12. 01:06
- Live: https://hydrahive.github.io/ShipIt-Advent/runde-3/ (installierbar, offline nutzbar nach erstem Besuch)
- Gesamtlauf `tests/alle.sh`: 10/10 grün (build, daten, buch, deko, egg, planer, pwa, rezept, suche, timer) – [Lead-Log 009](../ai-log/00-lead.md)
- Ehrliche Bildkritik des M1-Stands (GPU, Modellurteil): Desktop 6/10, Handy „noch wie ein Web-App-Prototyp mit Weihnachts-Theme“. Die Gestaltungsrunde 015–017 arbeitet eine Mängel-Checkliste ab, Abnahme per verblindetem A/B-Vergleich.
