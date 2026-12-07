# Prüfliste für den Auftraggeber – „Nikolausabend“

**Testseite:** In HydraHive „Testseite öffnen“ wählen (Projekt-Port `18104`). Bitte am **Desktop** und **Handy hochkant** ansehen. Die öffentliche Pages-Version ist noch nicht veröffentlicht. Der letzte dokumentierte Prüfstand steht [unten](#prüfstand).

## Start und Ton

- [ ] Titelkarte „Nikolausabend“ mit Nikolaus-Silhouette. Nach dem ersten Klick oder Tipp blendet die Karte aus; leise Musik und Kaminknistern setzen ein.
- [ ] Stube ohne sichtbare Fehler: Wände, Boden, Kerzenbaum und Winterfenster mit Schnee, Mond und Wald. Der Nikolaus-Schlitten fliegt auch ohne Eingabe am Fenster vorbei.
- [ ] Stumm-Knopf in Stube und Spiel-Panel erreichbar. Bei offenem Spiel klingt das Raumambiente gedämpft.

## Leben im Raum

| Getestet | Ziel | Erwartete Reaktion |
|---|---|---|
| ☐ | Fenster | Antippen: Der Nikolaus kommt im Schlitten vorbei und winkt. |
| ☐ | Baumkerzen | Eine Kerze lässt sich aus- und wieder anzünden. |
| ☐ | Christbaumkugeln | Anstupsen lässt sie schwingen und erklingen. |
| ☐ | Kamin | Ein Scheit wird nachgelegt, Funken steigen auf (im Handy-Hochformat nicht im Bild). |
| ☐ | Nikolausstiefel am Fenster | Stiefel wackelt, Mandarine hüpft. |
| ☐ | Katze | Die Katze streckt sich und schnurrt. Nach wiederholtem Antippen schaut sie zum Fenster. |
| ☐ | Spieluhr | Der Deckel öffnet sich, die Figur dreht sich und eine Melodie erklingt. |
| ☐ | Lichterkette | Antippen wechselt zu warmem Licht, Funkeln, Lauflicht oder Aus. |
| ☐ | Fensterhauch | Wischen mit Maus oder Finger hinterlässt eine Spur, die wieder verblasst. Am Desktop prüfen; im Handy-Gesamtbild ist sie schwer zu erkennen. |

- [ ] Der Touch-Hinweis lässt Päckchen und mehrere Raumziele kurz aufleuchten, wenn niemand eingibt. Bei einer Überlappung lässt sich das Päckchen normal öffnen.
- [ ] Die Päckchen tragen die Anhänger „Von: Nikolaus“.

## Die fünf Päckchen

| Getestet | Päckchen | Darauf achten |
|---|---|---|
| ☐ | Rot – Nikolaus-Schiebepuzzle | Teil neben der Lücke antippen oder hineinschieben. Beim Lösen erscheint die Nikolaus-Animation. „Nächstes Bild“ wechselt das Motiv; Züge und Bestzeit werden angezeigt. |
| ☐ | Grün – Nikolaus-Memory | Karten paarweise aufdecken. Nach allen Paaren werden Ergebnis und Zugrekord angezeigt. |
| ☐ | Blau – Kerzen-Melodie | Die leuchtenden Kerzen in derselben Reihenfolge antippen. Die Folge wächst zufällig, nicht reihum; die ersten vier Töne enthalten jede Kerze einmal. Die Baumkerzen blinken mit. |
| ☐ | Gold – Geschenke fangen | Sack per Wischen oder Maus bewegen, Geschenke fangen und der Kohle ausweichen. Ergebnis und Bestwert ansehen. |
| ☐ | Weiß – Stiefel füllen | Auf Höhe des Stiefels tippen, um die pendelnde Leckerei loszulassen. Treffer, Ergebnis und „Nochmal“ prüfen. |

- [ ] Auspacken: Kamera fährt zum Päckchen, Deckel und Schleife öffnen sich, das Panel wächst heraus. Es bleibt bei einem offenen Spiel, auch bei schnellen Taps.
- [ ] Panel passt ohne Scrollen. Schließen mit ✕, Esc oder Wisch nach unten außerhalb der Bedienelemente. Die Kamera kehrt in die Stube zurück.
- [ ] Nach erfolgreichem Abschluss bleibt der goldene Stern auch nach Neuladen sichtbar. Die Schwellen für Sammelspiele stehen im [Spielhandbuch](../README.md#die-fünf-spiele).
- [ ] Alle fünf Spiele geschafft, letztes Panel geschlossen: Baum strahlt auf, goldener Schnee fällt, Nikolaus-Gruß erscheint.

## Einstellungen und Gerätematrix

- [ ] Über den Qualitätsknopf Niedrig, Mittel und Hoch ausprobieren. Auf dem Handy startet das Spiel automatisch mit Niedrig.
- [ ] Handy hochkant: Baum, Päckchen, Katze und ein Teil des Fensters sind sichtbar. Der Kamin liegt bewusst außerhalb des Ausschnitts.
- [ ] Handy quer und Tablet: HUD und Spielfeld bleiben bedienbar und werden nicht abgeschnitten.

| Gerät / Format | Chrome/Chromium | Firefox | Safari |
|---|---|---|---|
| Desktop | Auf Hardware-GPU geprüft | Nicht automatisch geprüft; Desktop-Testhinweis | Nicht automatisch geprüft; Mac-Testhinweis |
| Handy hochkant und quer | Auf Hardware-GPU mit Touch emuliert | Nicht automatisch geprüft; Android-Testhinweis | Nicht automatisch geprüft; iPhone-Testhinweis, Kippen ggf. freigeben |
| Tablet hochkant und quer | Auf Hardware-GPU mit Touch emuliert | Nicht automatisch geprüft | Nicht automatisch geprüft; iPad-Testhinweis |

## Prüfstand

Stand der Prüfliste: 07.12.2026, 17:00 CET. Letzter dokumentierter Gesamtlauf: `7eb4c12`, Build und alle 18 Suiten grün. Die [Chromium-Matrix](../tests/t6-matrix.mjs) meldete alle fünf Formate ohne Konsolenfehler nach GPU-Bereitschaft; Firefox und Safari/WebKit waren in dieser Umgebung nicht nutzbar. Die Prüfliste ist kein Prüfprotokoll des laufenden Realismus-Blocks. Siehe [Status](STATUS.md) und [Testübersicht](../tests/README.md).
