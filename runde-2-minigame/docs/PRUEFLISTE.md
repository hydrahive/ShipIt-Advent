# Prüfliste für den Auftraggeber – „Nikolausabend“

**Link (Testseite im Projekt):** „Testseite öffnen“ in HydraHive (lokal `http://127.0.0.1:18104/`).
Stand und Build-Hash: siehe Abschnitt „Stand“ unten. Bitte einmal am **Desktop** und einmal am **Handy hochkant** ansehen.
Ton: Musik startet erst nach dem ersten Tippen; Stumm-Knopf unten rechts.

## 1. Start (1 min)
- [ ] Titelkarte „Nikolausabend“ mit Nikolaus-Silhouette, dahinter die Stube. Tippen → Karte blendet aus, leise Musik + Kaminknistern.
- [ ] Stube ohne Fehler: Fenster mit Winterlandschaft (Schnee, Mond, Wald), Wände/Decke ohne Muster, Boden, Baum mit brennenden Kerzen.
- [ ] Nach ein paar Sekunden fliegt der Nikolaus mit Schlitten am Fenster vorbei.

## 2. Leben im Raum (2 min) – einfach antippen
- [ ] Fenster → Nikolaus kommt und winkt · Kerze am Baum → aus/an · Christbaumkugel → schwingt, klingt
- [ ] Kamin → Scheit, Funken (nur Desktop im Bild) · Stiefel am Fenster → Mandarine hüpft · Katze → streckt sich, schnurrt (3× → schaut zum Fenster)
- [ ] Spieluhr → Deckel auf, Figur dreht sich, Melodie · Lichterkette am Fenster → Modus wechselt (warm/funkeln/Lauflicht/aus)
- [ ] Mit dem Finger/der Maus über die beschlagene Scheibe wischen → Zeichnung im Hauch, beschlägt langsam wieder
- [ ] Päckchen-Anhänger „Von: Nikolaus“ sichtbar?

## 3. Die fünf Päckchen (je 30–90 s)
| Päckchen | Spiel | Darauf achten |
|---|---|---|
| rot | Schiebepuzzle | Bild wechselt bei „Nächstes Bild“; beim Lösen kleine Nikolaus-Animation |
| grün | Memory (8 Paare) | Zugzähler, Bestwert |
| blau | Kerzen-Melodie | die echten Baumkerzen blinken mit |
| gold | Geschenke fangen | Sack per Wischen/Maus, Kohle ausweichen |
| weiß | Stiefel füllen | Ergebnis + „Nochmal“ |
- [ ] Auspacken: Kamera fährt hin, Deckel hebt sich, Spiel wächst heraus; Schließen mit ✕, Esc oder Wisch nach unten.
- [ ] Nach dem Schaffen: goldener Stern über dem Päckchen (bleibt nach Neuladen).
- [ ] Alle fünf geschafft → Baum strahlt auf, goldener Schnee, Karte „Frohen Nikolausabend! – Dein Nikolaus“.

## 4. Einstellungen und Geräte
- [ ] Qualitätsknopf (neben Stumm-Knopf): Niedrig/Mittel/Hoch – auf dem Handy startet automatisch „Niedrig“.
- [ ] Handy hochkant: Baum, alle Päckchen, Katze, halbes Fenster im Bild (Kamin bewusst außerhalb).
- [ ] Tablet / quer: alles bedienbar, nichts abgeschnitten.

### Gerätematrix (T6)
| Gerät | Chrome | Firefox | Safari |
|---|---|---|---|
| Desktop 1280×720 | automatisch geprüft (GPU) | **bitte selbst testen** | bitte selbst testen (Mac) |
| Handy 390×844 hochkant | automatisch geprüft (GPU, Emulation) | bitte selbst testen (Android) | **bitte auf dem iPhone testen** (Kippen-Parallax braucht iOS-Freigabe) |
| Handy quer 844×390, Tablet 768×1024 / 1024×768 | automatisch geprüft (GPU, Emulation, `tests/t6-matrix.mjs`) | bitte selbst testen | bitte auf dem iPad testen |

Hinweis: Firefox und Safari wurden nicht automatisch geprüft (auf dem Testserver nicht installiert, Downloads sind ausgeschlossen). Automatisch auf GPU geprüft wird Chrome/Chromium (5 Formate, je 60 FPS, 0 Fehler). Auf Tablets startet automatisch „Niedrig“; über den Qualitätsknopf lässt sich „Hoch“ wählen.

## Stand
| Datum/Uhrzeit (`date`) | Build | Geprüft |
|---|---|---|
| 07.12. 14:39 | b429f6c | Titelkarte, Qualitätsknopf, Spieluhr, Lichterkette, Fensterhauch, Puzzle-Bildwechsel, größere Sterne; Desktop + Handy-Kaltstart GPU 0 Fehler |
| 07.12. 15:15 | 7010d8c | + Handy-Look (keine Kachelmuster, Schatten auf Niedrig), Puzzlebilder-Pfad-Fix, Gerätematrix 5/5 grün; alle 17 Suiten grün |
