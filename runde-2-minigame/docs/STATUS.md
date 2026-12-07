# Status Runde 2 „Nikolausabend“

| Meilenstein | Termin | Status |
|---|---|---|
| M0 Setup, ZIEL, PLAN, ARCHITEKTUR, Werkzeuge, Tag `r2-m0` | Mo 07.12. vormittags | ✅ 07.12. (siehe Lead-Log) |
| M1 Durchstich: Stube, Baum, 1 Päckchen mit Zoom, Schiebepuzzle | Mo 07.12. abends | ✅ 07.12. 12:45, Tag `r2-m1` (QA GPU: T1 T7 S1 S2 S4 P1 P2 G1 ✅) |
| Testseite für Auftraggeber (Port 18104) + Prüfliste | Di 08.12. vormittags | ✅ vorgezogen 07.12. (lokal, Stand `r2-m1`) |
| M2 MVP: alle MUST | Di 08.12. abends | ⏳ |
| Feature-Freeze | Mi 09.12. 12:00 | ⏳ |
| Abgabematerial (Post, KI-Nachweis, Trailer) | Mi 09.12. 18:00 | ⏳ |
| Abgabe | Mi 09.12. 23:59 | ⏳ |

## Scope-Entscheidungen
| Datum | Entscheidung | Grund |
|---|---|---|
| 07.12. | G5 „Stiefel füllen“ ist COULD und fliegt zuerst raus | Zeit; fünftes Päckchen kann bis dahin „Finale“ zeigen |
| 07.12. | Leben im Raum: 6 MUST (Schlitten, Kerzen, Kugeln, Kamin, Katze, Stiefel), 3 SHOULD, 2 COULD (`PLAN.md`) | L1 verlangt ≥ 6 |
| 07.12. | Spiele 2–5 als Platzhalter im Päckchen (src/games/soon), damit alle 5 Päckchen glühen/öffnen (S4) | echte Spiele in M2 ersetzen je eine Zeile in registry.ts |
| 07.12. | Puzzle-Schlittenbild verworfen (Anatomie), Reservebild „Rentier“ genommen | Übernahmeregel vorab, prompts/006 |
| 07.12. | Baum-Versuch 2 nicht übernommen (Median 6 < 7) | R-Regel-vorab; Branch r2/realismus/baum2 bleibt als Nachweis |
| 07.12. | Autonomie (N45): keine Downloads, CC0 nur optional | Auftraggeber 11:55 |

## Offen für M2 (Reihenfolge)
1. Audio (Briefing 008 liegt bereit) · 2. Schlitten mit Nikolaus am Fenster, L3/N1 (009 bereit) · 3. Memory, Simon, Fangen (G2–G4) · 4. Leben im Raum MUST 2–6 (Kerzen, Kugeln, Kamin, Katze, Stiefel) · 5. Fortschritt/Stern/Finale (G6/G7) · 6. Handy-Look (QA: Kachelmuster, flaches Licht auf low), Baum-Realismus · 7. Titelkarte N4

## Prüfliste für den Auftraggeber (Testseite)
1. Öffnet die Stube ohne Fehler (Fenster, Wände, Boden)? 2. Glühen die fünf Päckchen beim Darüberfahren bzw. Antippen? 3. Rotes Päckchen: Packt es sich sichtbar aus und wächst das Puzzle heraus? 4. Puzzle per Finger lösbar, kommt der kleine Nikolaus? 5. Schließen per ✕, Esc oder Wisch: Zoomt es zurück? 6. Handy hochkant: sind Baum und alle Päckchen im Bild? 7. Andere Päckchen zeigen „Bald geht es hier los“ (gewollt).
