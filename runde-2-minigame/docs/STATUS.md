# Status Runde 2 „Nikolausabend“

| Meilenstein | Termin | Status |
|---|---|---|
| M0 Setup, ZIEL, PLAN, ARCHITEKTUR, Werkzeuge, Tag `r2-m0` | Mo 07.12. vormittags | ✅ 07.12. (siehe Lead-Log) |
| M1 Durchstich: Stube, Baum, 1 Päckchen mit Zoom, Schiebepuzzle | Mo 07.12. abends | ✅ 07.12. 12:45, Tag `r2-m1` (QA GPU: T1 T7 S1 S2 S4 P1 P2 G1 ✅) |
| Testseite für Auftraggeber (Port 18104) + Prüfliste | Di 08.12. vormittags | ✅ vorgezogen 07.12. (lokal, Stand `r2-m1`) |
| M2 MVP: alle MUST | Di 08.12. abends | ✅ Spiele/Leben/Audio 07.12. 13:50 (QA GPU 019: S3 L1 L2 L3 N1 G2 G3 G4 G6 A1 A2 ✅), Tag `r2-m2` |
| Polishing (Handy-Look, Titelkarte, Spieluhr/Lichterkette/Hauch, Puzzle, T4/T6) | Mo 07.12. | ✅ 15:15, main 7010d8c (Lead 015) |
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
| 07.12. | G5 „Stiefel füllen“ doch umgesetzt (Zeit da), boots-Päckchen = Spiel; Finale (G7) über `finale:start` nach dem letzten Stern | M2 schneller als geplant |
| 07.12. | Simon-Stern ab Folge 3, Fangen ab 5, Stiefel ab 5 Treffern (sonst nur Ergebnis) | Stern = „geschafft“, nicht „angeklickt“ |
| 07.12. | Leben im Raum: 6 MUST umgesetzt (Schlitten, Kerzen, Kugeln, Kamin, Katze, Stiefel); SHOULD 7–9 offen | L1 erfüllt |
| 07.12. | Handy-Look 020 nach Vorab-Regel nicht übernommen (Median 7); als Ausgangsstand 025 mit neuer Regel gegen main übernommen (7→8 Handy und Desktop) | R-Regel-vorab |
| 07.12. | Niedrig-Stufe mit 512er-Schatten statt ohne Schatten (Licht nicht flach, 60 FPS Handy-Format GPU) | Auftraggeber: realitätsnah |
| 07.12. | Tablets starten automatisch auf Niedrig (Chromium meldet pointer: coarse) – bewusst so gelassen | Leistung auf Tablets unbekannt, Knopf erlaubt Hoch |

## Offen nach Polishing (Reihenfolge)
1. Sterne über Päckchen im Handy-Gesamtbild nur 2/3 erkannt · 2. Hauch-Zeichnung im Vollbild dezent (Herz 6/10 im Ausschnitt) · 3. Kontaktschatten Beistelltisch/Stiefel/Päckchen, Kaminsockel überstrahlt · 4. Desktop-Draw-Calls 183/200 (Reserve 17) · 5. Abgabematerial (Post, KI-Nachweis, Trailer)

Ausführliche Prüfliste für den Auftraggeber: `docs/PRUEFLISTE.md`.

## Prüfliste für den Auftraggeber (Testseite, Stand M2)
1. Öffnet die Stube ohne Fehler (Fenster, Wände, Boden)? Nach dem ersten Tippen: leise Musik + Kaminknistern, Stumm-Knopf unten rechts.
2. Fliegt nach ein paar Sekunden der Nikolaus mit Schlitten am Fenster vorbei? Fenster antippen → er kommt sofort und winkt.
3. Raum antippen: Kerze am Baum (aus/an), Christbaumkugel (schwingt, klingt), Kamin (Scheit, Funken), Stiefel am Fenster (Mandarine hüpft), Katze auf dem Teppich (streckt sich, schnurrt; 3× → schaut zum Fenster).
4. Die fünf Päckchen: rot = Schiebepuzzle, grün = Memory, blau = Kerzen-Melodie (die echten Baumkerzen blinken mit), gold = Geschenke fangen, weiß = Stiefel füllen.
5. Jedes Spiel: verstanden in 5 s? Ergebnis, Bestwert, „Nochmal“? Danach goldener Stern auf dem Päckchen (auch nach Neuladen).
6. Alle fünf geschafft → Baum strahlt auf, goldener Schnee.
7. Handy hochkant: Baum, Päckchen, Katze und halbes Fenster im Bild (Kamin bewusst nicht).
