# Rückblick Runde 3 „Die Weihnachtsbäckerei“

Stand: 14.12.2026, nach der Abgabe (11:47 CET, N70). Grundlagen: `runde-3-webapp/ai-log/00-lead.md` (Lead-Einträge 001–036), `docs/GESPRAECH.md` (N62–N70), `git log r3-m0..r3-abgabe`, `scripts/r3-zahlen.sh`.

## Ergebnis
- **Abgegeben am 14.12. um 11:47**, gut zwei Tage vor der Frist (Mi 16.12., 23:59). Live: https://hydrahive.github.io/ShipIt-Advent/runde-3/ (Tags `r3-live`, `r3-abgabe`).
- Alle MUST-Punkte aus `runde-3-webapp/docs/ZIEL.md`:
  - Kochbuch zum Umblättern mit Zutaten, Zubereitung und Timer
  - Suche mit Filtern für Diabetes, vegan, die 14 Allergene und die Unverträglichkeiten
  - Backkorb mit Einkaufsliste und Backplan
  - Konami-Easter-Egg mit Nikolaus und Plätzchen-Klicker
  - offline nutzbar und installierbar
- Phase G nach N64–N66:
  - **118 Rezepte aus 35 Ländern** mit **118 KI-Fotos**
  - **echte 3D-Berghütte** (Three.js) mit Lesepult
  - altes Buch mit Zettel-Reitern
  - Ablauf-Timer
  - Klassik mit Streichern
  - Schnee nur draußen
- **KI-Nachweis:**
  - 398 Commits auf dem Pfad, alle mit `Agent:`/`Modell:`
  - 39 nummerierte Briefings, wörtlich
  - 311 Assets mit sha256
  - Protokoll-Check grün (N1–N70)
- **Arbeitsteilung laut Commit-Trailern:** Lead 108, Spezialisten 291 (engine 64, world 58, npc 46, realismus 37, audio 37, fx 33, rezepte 16).
- **Tests:** 14 Suiten im Gesamtlauf `tests/alle.sh`, zuletzt 14/14 grün (Lauf 27).

## Was gut lief
- **Tempo:**
  - Freigabe der Idee am 13.12. um 23:56
  - Durchstich `r3-m1` um 01:25
  - MVP `r3-m2` um 07:05
- **R019 (Checkliste und verblindeter A/B) konsequent angewandt.** Nicht übernommen, obwohl viel Arbeit drinsteckte:
  - Feuer-Umbau 036/036b (0/2, zweimal)
  - Buchauflage 037 (0/2)
  - kleinere Eier
  - Handy-Pult 039: verlor, weil die Bänder den Text verdeckten
- **Teilübernahmen statt Alles-oder-nichts:** Aus 036 kam nur die Ofentür, aus 037 alles außer der Auflage. Beides wurde vom Lead per eigenem A/B belegt (Lead-Log 032/033).
- **Lücken in Spezialisten-Abnahmen selbst geschlossen:**
  - „Schnee aus“ für den Hüttenschnee (S1, `307619a`)
  - Abnahme von 038 nach dessen Timeout aus den vorhandenen Commits
- **Inhaltsmenge:** Parallele Rezeptpakete mit vorab angelegten Index-Dateien (`welt-4.ts`, `welt-5.ts`) liefen ohne Merge-Konflikte.

## Was schlecht lief

| Problem | Beleg | Folge |
|---|---|---|
| **Ziel „Buch liegt auf dem Tisch“ auf dem Handy nicht erreicht** | Einzelprüfungen Lead-Log 030, 032, 034: Handy „schwebt frontal als flaches Overlay“; drei Anläufe (033, 037, 039) | Restmangel bei Abgabe; ein CSS-Buch vor einer 3D-Szene war der falsche Ansatz. Besser: Buch von Anfang an als Teil der 3D-Szene |
| **Feuer (N66) zweimal umsonst gebaut** | 036/036b, A/B 1/2 und 0/2, zwei Läufe | Ungefähr eine Stunde Spezialistenzeit; die Annahme „R1-Technik ist besser“ wurde erst im Auftrag geprüft, nicht vorher |
| **OpenRouter-Guthaben aufgebraucht** | HTTP 402 ab 06:40 (`in_flight_budget_exhausted`, dann `weight_exceeds_budget`), N68 | Gestaltungs-Freeze erzwungen; viele parallele Bildprüfungen und Fotopakete ohne Budgetplan |
| **A/B gegen den falschen Vergleichsstand** | 033: Basis `e80ed91` ohne 3D-Hütte (Lead-Log 030) | Ergebnis nicht aussagekräftig, Folgeauftrag 037 nötig |
| **Tests kippten durch den asynchronen 3D-Rückfall** | `buch`, `rezept`, `suche-absicht` rot nach dem Merge der 3D-Hütte (Lead-Log 029, 037) | Mehrere Lead-Fixes an Tests (Warten auf stabile `--buch-y`); Einzeltests liefen mit altem `dist` |

## Für die nächste Runde
1. **Bildbudget vorab festlegen** (Fotos, Bildprüfungen, A/B) und Bildanfragen grundsätzlich einzeln stellen.
2. **Wichtige Raumwirkung in einer einzigen Technik bauen:** kein DOM-Overlay vor einer 3D-Szene, wenn es „im Raum liegen“ soll.
3. **Annahmen des Auftraggebers zuerst mit einem Vergleichsbild prüfen**, bevor ein Umbau vergeben wird (wie „R1-Feuer ist schöner“).
4. **Den A/B-Vergleichsstand im Briefing mit Hash festlegen** und dabei prüfen, ob er die aktuelle Bühne enthält.
5. **Einzeltests immer erst nach `npm run build`** (preview nutzt `dist`).
