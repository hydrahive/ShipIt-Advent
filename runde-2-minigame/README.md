# 🎁 Nikolausabend

> **Jetzt spielen: https://hydrahive.github.io/ShipIt-Advent/runde-2/** · abgegeben am 07.12.2026, 22:56 (Tag `r2-abgabe`)

Unser Beitrag zu Runde 2 („Minigame“, Thema Nikolaus) von *Ship It Adventure* spielt in einer ruhigen Heiligabend-Stube mit Kerzenbaum und Winterlandschaft. Unter dem Baum liegen fünf Päckchen vom Nikolaus. Beim Öffnen wächst das jeweilige Minispiel aus dem Päckchen – ohne Ladebildschirm.

[![Spielbar auf GitHub Pages](https://img.shields.io/badge/spielbar-GitHub%20Pages-2ea44f)](https://hydrahive.github.io/ShipIt-Advent/runde-2/) [![Status](https://img.shields.io/badge/Status-abgegeben%2007.12.-success)](docs/STATUS.md) [![Trailer](https://img.shields.io/badge/Trailer-40%20s%20mit%20Musik-orange)](media/trailer.mp4)

**▶ Spielen:** https://hydrahive.github.io/ShipIt-Advent/runde-2/
(Chrome, Edge oder Firefox am Desktop, Ton an. **Die Musik startet erst nach dem ersten Klick oder Tipp.** Auf Handy und Tablet mit Touch: tippen und wischen.)

**Trailer:** [media/trailer.mp4](media/trailer.mp4) (40 s, mit Soundtrack) · **Status:** [docs/STATUS.md](docs/STATUS.md) · **KI-Nachweis:** [AI_PROCESS.md](AI_PROCESS.md) · **Hörprobe:** [docs/HOERPROBE.md](docs/HOERPROBE.md)

## Bilder

![Heiligabend-Stube mit Kerzenbaum, Päckchen, Sessel und Kamin](media/02-stube.png)

| Puzzle | Memory | Kerzen-Melodie |
|---|---|---|
| ![Nikolaus-Schiebepuzzle](media/03-puzzle.png) | ![Nikolaus-Memory](media/04-memory.png) | ![Kerzen-Melodie](media/05-simon.png) |
| **Geschenke fangen** | **Stiefel füllen** | **Finale** |
| ![Geschenke fangen](media/06-catch.png) | ![Stiefel füllen](media/07-stiefel.png) | ![Finale mit Nikolaus-Gruß](media/08-finale.png) |

| Titelkarte (Handy) | Stube (Handy) | Puzzle (Handy) |
|---|---|---|
| <img src="media/h1-titel.png" width="200" alt="Titelkarte Handy"> | <img src="media/h2-stube.png" width="200" alt="Stube Handy"> | <img src="media/h3-puzzle.png" width="200" alt="Puzzle Handy"> |

Alle Bilder sind GPU-Aufnahmen aus dem Spiel (NVIDIA, Vulkan). [Trailer (40 Sekunden, mit Soundtrack)](media/trailer.mp4) · [Medien und Aufnahmeverfahren](media/README.md) · [Post-Text zur Abgabe](media/POST.md)

## Die fünf Spiele

| Päckchen | Spiel und Bedienung | Bestwert |
|---|---|---|
| Rot | **Nikolaus-Schiebepuzzle:** Schiebe im 3×3-Feld ein Teil neben der Lücke per Klick, Tipp oder Wisch hinein. Das vollständige Bild löst eine kleine Nikolaus-Animation aus; „Nächstes Bild“ wechselt zwischen den vier Nikolaus- und Wintermotiven. | Bestzeit und Zugrekord je Motiv |
| Grün | **Nikolaus-Memory:** Decke zwei Karten per Klick oder Tipp auf. Finde alle acht Weihnachtspaare mit möglichst wenigen Zügen. | Wenigste Züge |
| Blau | **Kerzen-Melodie (Lichter-Simon):** Starte und tippe die Kerzen in der vorgespielten Reihenfolge an. Pro Runde kommt ein zufälliger Ton hinzu; unter den ersten vier Tönen kommt jede Kerze einmal vor, danach sind Wiederholungen möglich. | Längste richtig wiederholte Folge; Stern und Bestwert ab drei Tönen |
| Gold | **Geschenke fangen:** Bewege den Sack mit Maus oder Finger, fange Nikolaus’ Geschenke und weiche der Kohle aus. | Gefangene Geschenke; Stern und Bestwert ab fünf |
| Weiß | **Stiefel füllen:** Klicke oder tippe, wenn die Leckerei über dem Stiefel pendelt, um sie loszulassen. | Treffer; Stern und Bestwert ab fünf |

Bestwerte und goldene Sterne werden lokal in diesem Browser gespeichert (`localStorage`). Den Stern gibt es fürs Schaffen, nicht fürs Öffnen. Nach dem letzten Stern und der Rückkehr in die Stube leuchtet der Baum auf, goldener Schnee fällt und die Nikolaus-Grußkarte erscheint.

## Im Raum anklickbar

Außer den Päckchen gibt es neun Arten von Raumzielen:

| Ziel | Reaktion |
|---|---|
| Fenster | Nikolaus kommt im Schlitten vorbei und winkt. |
| Baumkerzen | Auspusten oder wieder anzünden. |
| Christbaumkugeln | Schwingen und erklingen beim Anstupsen. |
| Kamin | Ein Scheit wird nachgelegt, Funken steigen auf (im Handy-Hochformat außerhalb des Bilds). |
| Nikolausstiefel am Fenster | Wackelt und lässt eine Mandarine hüpfen. |
| Katze | Streckt sich und schnurrt; nach wiederholtem Antippen schaut sie zum Fenster. |
| Spieluhr | Der Deckel öffnet sich, die Figur dreht sich und eine Melodie erklingt. |
| Lichterkette | Schaltet zwischen warmem Leuchten, Funkeln, Lauflicht und Aus um. |
| Fensterhauch | Per Wisch mit Finger oder Maus auf die Scheibe zeichnen; die Spur verblasst. Im Handy-Gesamtbild ist sie schwer zu erkennen. |

Auch ohne Eingabe flackern die Kerzen, fällt Schnee, bewegt sich die schlafende Katze und der Nikolaus fliegt am Fenster vorbei.

## Steuerung

- **Maus:** Über ein Päckchen fahren, um es hervorzuheben; klicken zum Öffnen. Mausbewegungen ändern leicht den Blickwinkel.
- **Touch:** Titelkarte und Päckchen antippen, in den Spielen tippen oder wischen. Päckchen und mehrere Raumziele geben nach etwa acht Sekunden ohne Eingabe einen kurzen Hinweis-Puls. Auf Geräten mit Bewegungssensor ist leichtes Kippen möglich, sofern der Browser es erlaubt.
- **Tastatur:** Die Titelkarte lässt sich mit **Enter** schließen; in Panels erreichst du Schaltflächen mit **Tab**.
- **Zurück in die Stube:** ✕ im Panel, **Esc** oder im Panel außerhalb der Spielbedienelemente nach unten wischen. Der Stumm-Schalter bleibt auch beim Spielen erreichbar.

## Qualitätsstufen

**Niedrig**, **Mittel** und **Hoch** ändern die maximale Pixelratio, Schattenauflösung, Partikelmenge und Nachbearbeitung. Niedrig behält Schatten, reduziert aber die Auflösung und spart Effekte. Ohne gespeicherte Wahl startet das Spiel bei Touch oder in kleinen Fenstern auf Niedrig, sonst auf Hoch. Der Qualitätsknopf speichert die Wahl; `?q=low`, `?q=medium` oder `?q=high` in der URL hat Vorrang.

## Gerätematrix

| Gerät / Format | Chrome/Chromium | Firefox | Safari |
|---|---|---|---|
| Desktop | Auf Hardware-GPU geprüft | Nicht automatisch geprüft | Nicht automatisch geprüft |
| Handy hochkant und quer | Geräteformat mit Touch auf Hardware-GPU emuliert | Nicht automatisch geprüft | Nicht automatisch geprüft |
| Tablet hochkant und quer | Geräteformat mit Touch auf Hardware-GPU emuliert | Nicht automatisch geprüft | Nicht automatisch geprüft |

Der [Matrix-Test](tests/t6-matrix.mjs) und das [Lead-Log](ai-log/00-lead.md) dokumentieren den Chromium-Lauf. Die Emulation ersetzt keinen Test auf echten Handys oder Tablets. Hinweise für Firefox und Safari stehen in der [Prüfliste](docs/PRUEFLISTE.md).

## Technik

- **Grafik und Build:** Three.js 0.187.0, TypeScript und Vite 8.4.0. Statischer Build mit relativer Basis für GitHub Pages; `dist/` rund 1,64 MB.
- **Renderlast:** Im letzten protokollierten GPU-Kaltstart 184 Draw Calls am Desktop und 140 im Handy-Format (siehe [Lead-Log](ai-log/00-lead.md), Eintrag zur Stabilisierung). Das sind Messwerte dieses Stands, keine garantierten Werte für jedes Gerät.
- **Audio:** Soundtrack aus sieben Lyria-3-Arrangements nach gemeinfreien Vorlagen, eins je Szene (Stube „Es ist ein Ros entsprungen“, Praetorius 1609; Puzzle „Lasst uns froh und munter sein“; Memory „O Tannenbaum“, Anschütz 1824; Kerzen „Stille Nacht“, Gruber 1818; Fangen „Jingle Bells“, Pierpont 1857; Stiefel „Ihr Kinderlein, kommet“, Schulz 1794; Finale „O du fröhliche“, Falk 1816), Überblendung 1,2 s beim Öffnen und Schließen eines Päckchens. Musik startet erst nach dem ersten Klick oder Tipp, Stumm-Schalter unten rechts und im Panel. Kaminambiente und Effekte synthetisiert Web Audio; im Spiel-Panel klingt der Raum gedämpft. Titel, Fassungen und eine Anleitung zum Hören: [docs/HOERPROBE.md](docs/HOERPROBE.md) (Vergleich mit der alten Browser-Synthese über `?musik=synth`).

## Bauen, starten, testen

Aus `runde-2-minigame/`. `npm install` ist nur bei einer frischen lokalen Einrichtung nötig, wenn die Projektabhängigkeiten noch fehlen.

```sh
npm install
npm run dev         # lokale URL steht in der Terminalausgabe
npm run build       # GLSL- und Typprüfung, dann statischer Build nach dist/
npm run preview     # gebauten Stand lokal ansehen
```

Für Browser-Tests die gemeinsame Sperre verwenden. Einzeltest: `npm run test:e2e`; Serienlauf: `bash tests/alle.sh <Ausgabeordner>` – jeweils unter `mit-sperre.sh`. Befehle, Voraussetzungen und alle Suiten stehen in der [Testübersicht](tests/README.md).

## KI-Nachweis

- [AI_PROCESS.md](AI_PROCESS.md): Vorgehen, Werkzeuge und Zahlen aus den Quellen
- [ai-log/](ai-log/): Rollen-Logs und Arbeitsaufträge; [Asset-Register mit SHA-256](ai-log/assets.jsonl)
- [CREDITS.md](CREDITS.md): Herkunft und Lizenz der Assets
- [Auftrag](docs/AUFTRAG.md) · [Ziel und Abnahmepunkte](docs/ZIEL.md) · [Plan](docs/PLAN.md) · [Status](docs/STATUS.md) · [Gesprächsprotokoll](../docs/GESPRAECH.md)

## Lizenz

- **Code:** Alle Rechte beim Auftraggeber, bis er eine Lizenz festlegt (Entscheidung offen, siehe [Status](docs/STATUS.md)).
- **Assets:** Selbst erzeugt (prozedural oder KI), CC0 oder gemeinfrei. Herkunft und Lizenz stehen in [CREDITS.md](CREDITS.md).
