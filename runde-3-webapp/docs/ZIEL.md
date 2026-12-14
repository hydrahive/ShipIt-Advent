# Zieldokument Runde 3 „Die Weihnachtsbäckerei“ (Arbeitstitel)

Stand: M0, 14.12.2026 00:05 CET (Lead). Quelle: `docs/AUFTRAG.md` (wörtlich) und die Vorgaben des Auftraggebers (N63, unten).
Jeder Auftrag an einen Spezialisten nennt die IDs, die er erfüllen muss. Ein Punkt ist erst erledigt, wenn ein Beleg vorliegt (Datei:Zeile, Befehl + Ausgabe, **GPU**-Bildpfad).

## Vorgaben des Auftraggebers (wörtlich, N63, 13.12. 23:56 CET)
> ok das ist gut als grund, das ganze grafisch aufgewertet wie ein kochbuch mit umblättern, eine seite zutaten, eine seite zubereitung und eine seite timer so in der art entweder wischen oder weiter knopf,
> eine suche für rezepte
> rezept suche mit filtern für
> diabetes
> veganer
> und alle möglichen allergien und intolleranzen
>
> und ein esteregg, wenn man den konami code sucht kommt ein nikolaus macht hohoho und ein spiel geht auf und zwar das webgame coockie clicker.
>
> die komplette app mit grafiken und viel schnick schnak aufgewertet werden, farben weihnachtliche farben, rot grün weis schwarz als hätte ein elf die seite gebaut ;)

„als grund“ bezieht sich auf den Vorschlag des Leads (A62): Backplaner mit Rezepten, Mengen, gemeinsamer Einkaufsliste, Backplan und Timern.

## Termine (CET)
| Meilenstein | Termin |
|---|---|
| M0: Ziel, Architektur, Datenvertrag, Außendarstellung, Tag `r3-m0` | Mo 14.12., früh |
| M1 Durchstich: Kochbuch mit Umblättern, 3 Rezepte, Suche roh, Einkaufsliste roh, ein Timer, Pages live | Mo 14.12. |
| M2 MVP: alle MUST | Di 15.12. |
| Freeze (nur noch `fix`, `docs`, `release`) | Mi 16.12., 12:00 |
| Abgabematerial (Post, Screenshots, Kurzvideo) | Mi 16.12., 18:00 |
| Abgabe (Link + KI-Nachweis im Discord) | **Mi 16.12., 23:59** |

## Leitplanken
- Ordner `runde-3-webapp/`, **Vite + TypeScript ohne UI-Framework** (wie R2), statischer Build `dist/`, `base: './'`, läuft auf GitHub Pages unter `/ShipIt-Advent/runde-3/`. Kein Server, keine Anmeldung, keine Cookies außer `localStorage`.
- Bibliotheken nur mit MIT/BSD/Apache/ISC/CC0, jede in `CREDITS.md`. `npm -g` und Downloads außerhalb von `npm ci` sind verboten.
- **Eine Datenquelle:** Allergene, „vegan“, „zuckerarm“, Nährwerte und Einkaufsabteilung werden **aus den Zutaten berechnet** und nie im Rezept von Hand gesetzt (Vertrag in `ARCHITEKTUR.md`).
- Gesundheit: Bei Diabetes, Allergien und Unverträglichkeiten steht ein sichtbarer Hinweis: „Angaben ohne Gewähr, keine medizinische Beratung, Verpackung prüfen (Spuren)“.
- **Cookie Clicker:** Das Original ist © Orteil/DashNet und lässt sich nicht einbetten (x-frame-options SAMEORIGIN, geprüft 13.12. 23:58). Wir bauen eine **eigene Hommage „Plätzchen-Klicker“** (eigene Grafik, eigener Code, eigener Name) und verlinken das Original mit Namensnennung.
- Keine Marken und keine geschützten Figuren. Grafiken über `generate_image`, Musik über `generate_music` nur nach gemeinfreier Melodie. Jedes Asset wird mit sha256 registriert.
- Die Regeln aus RETRO-R1 und RETRO-R2 gelten ab M0: R-Außen-zuerst, R-Öffentlich, R-Doku-dynamisch, R-Lead-allein, R-Keine-Noten-Gates, R-Gesamtlauf-nach-Merge, R-GPU, R-Zuschnitt, R-Besitz.
- Autonomie wie in R2: keine manuellen Schritte für den Auftraggeber.

## Abnahme-Punkte

### Technik (T)
- **T1** `npm run build` (mit `tsc --noEmit`) ohne Fehler und Warnungen.
- **T2** Build `dist/` < 15 MB, läuft relativ aus einem Unterordner. Erster Aufruf auf dem Handy ohne Bilder < 1 MB (Bilder per `loading=lazy`, WebP/AVIF).
- **T3** Headless-Test: Laden < 5 s, 0 Konsolenfehler, 0 fehlgeschlagene Requests.
- **T4** Gerätematrix: Handy hochkant (390×844), Tablet (820×1180), Desktop (1440×900). Alles ohne Tastatur bedienbar, Touch ist MUST. Belegt per GPU-Bild und `hasTouch`-Test.
- **T5** Offline nach dem ersten Besuch (Service Worker, PWA-Manifest, installierbar). In der Küche ohne WLAN nutzbar.
- **T6** Barrierearm: Kontrast AA für Text, Fokus sichtbar, `aria-label` an Knöpfen, `prefers-reduced-motion` schaltet Umblätter-Animation und Schnee ab.
- **T7** `npm run test:e2e` deckt den Hauptablauf ab: Suche → Filter → Rezept → Umblättern → Timer starten → zur Einkaufsliste → Konami. Gesamtlauf `tests/alle.sh` nach jedem Merge (R-Gesamtlauf-nach-Merge).

### Kochbuch (K) – Auftraggeber: „wie ein kochbuch mit umblättern“
- **K1** Die App sieht aus wie ein aufgeschlagenes Kochbuch: Einband (Titel, Schleife), Papiertextur, Seitenschatten, Bund in der Mitte. Desktop/Tablet quer zeigen eine Doppelseite, Handy eine Einzelseite.
- **K2** Echtes Umblättern mit sichtbarer, gebogener Seite (3D/Curl): per **Wischen** (Touch und Maus ziehen), per **Weiter/Zurück-Knopf** und per Pfeiltasten. Ein Papiergeräusch kann man abschalten.
- **K3** Jedes Rezept hat mindestens drei Seiten: **Zutaten** (Portionsregler, Allergen-Symbole), **Zubereitung** (nummerierte Schritte, Schritte mit Zeit zeigen einen Timer-Knopf), **Timer** (alle Zeiten des Rezepts als Eieruhren). Optional gibt es eine Seite „Geschichte/Tipp“ mit Foto.
- **K4** Inhaltsverzeichnis mit Reitern bzw. Lesezeichen (Plätzchen, Kuchen & Stollen, Festessen, Getränke, Einkaufsliste, Timer). Antippen springt mit Umblätter-Animation zur Seite.
- **K5** Jede Seite hat eine eigene Adresse (`#/rezept/<id>/zutaten`). Zurück-Knopf des Browsers und Teilen-Link funktionieren.

### Rezepte und Suche (R) – Auftraggeber: „suche … mit filtern“
- **R1** Mindestens **24 Rezepte** zu Kochen und Backen an Weihnachten (mindestens 14 Plätzchen und Gebäck, dazu Stollen/Kuchen, Festessen, Glühwein/Punsch alkoholfrei). Darunter mindestens 6 vegane, 4 glutenfreie, 4 zuckerarme und 3 nussfreie. Jedes Rezept hat ein eigenes KI-Foto.
- **R2** Volltextsuche über Titel, Zutaten und Schlagworte, fehlertolerant und ohne Umlaut-Probleme („platzchen“ findet „Plätzchen“, „zimt“ findet „Zimtsterne“). Treffer sofort beim Tippen.
- **R3** **Filter „Diabetes“:** zeigt nur Rezepte mit ≤ 5 g zugesetztem Zucker pro Stück bzw. Portion (berechnet). Jedes Rezept zeigt Kohlenhydrate und **BE/KE pro Stück**. Hinweis gut sichtbar.
- **R4** **Filter „Vegan“** (und „Vegetarisch“), aus den Zutaten berechnet.
- **R5** **Filter „Ohne …“ für alle 14 Hauptallergene der LMIV:** Gluten, Krebstiere, Ei, Fisch, Erdnuss, Soja, Milch, Schalenfrüchte/Nüsse, Sellerie, Senf, Sesam, Sulfite, Lupine, Weichtiere. Dazu die **Unverträglichkeiten** Laktose, Fruktose, Sorbit und Histamin (mit Hinweis, dass die Einstufung grob ist). Mehrfachauswahl, Kombination mit UND, aktive Filter als entfernbare Chips, Trefferzahl.
- **R6** „Mein Profil“: Die gewählten Filter bleiben gespeichert (`localStorage`). Rezepte, die nicht passen, werden auch im Inhaltsverzeichnis markiert.
- **R7** Tauschtipps: Wo eine Zutat ein Allergen auslöst, zeigt das Rezept einen bekannten Ersatz (z. B. Ei → Leinsamen-Ei, Butter → vegane Margarine), sofern er in den Daten hinterlegt ist.

### Planer (P) – der „Grund“ aus A62
- **P1** Portionen bzw. Bleche je Rezept einstellbar. Alle Mengen werden umgerechnet und sinnvoll gerundet (Eier ganz, Gramm auf 5 g, Teelöffel auf ¼).
- **P2** „In den Backkorb“: mehrere Rezepte sammeln. Daraus entsteht **eine gemeinsame Einkaufsliste**, zusammengefasst, nach Supermarkt-Abteilung sortiert und zum Abhaken. Vorräte lassen sich als „hab ich“ abziehen. Teilen und Drucken sind möglich.
- **P3** Backplan: Aus Backkorb, Startzeit und Ofenzahl entsteht ein Zeitplan (Teig ruhen/kühlen, Bleche nacheinander, Ofentemperatur-Wechsel), dargestellt als Seite im Kochbuch.

### Timer (Z)
- **Z1** Mehrere Timer laufen gleichzeitig, mit Namen („Vanillekipferl Blech 2“), Pause, +1 min und Fortschritt als Eieruhr bzw. Kreis.
- **Z2** Timer laufen korrekt weiter, wenn der Tab im Hintergrund ist oder neu geladen wird (Endzeit gespeichert). Beim Ablauf ertönen Glocke, Vibration und Benachrichtigung (falls erlaubt). Die Wake-Lock-Funktion hält den Bildschirm im Backmodus an.
- **Z3** Eine kleine Timer-Leiste ist auf jeder Seite sichtbar, solange ein Timer läuft.

### Easter Egg (E) – Auftraggeber: „konami code … nikolaus macht hohoho … coockie clicker“
- **E1** Konami-Code ↑↑↓↓←→←→ B A auf der Tastatur. **Auf Touch:** dieselbe Folge als Wischgesten auf dem Einband bzw. der Seite, danach Tippen auf zwei versteckte Knöpfe „B“ und „A“ (z. B. zwei Sterne). Kein sichtbarer Hinweis, nur ein Rätsel-Zettel im Impressum.
- **E2** Dann erscheint ein **Nikolaus** (animierte Figur, Grafik per KI), ruft hörbar **„Ho ho ho!“** (eigene Aufnahme per Sprachsynthese) und öffnet mit Zoom-Übergang das Spiel.
- **E3** **„Plätzchen-Klicker“**, eine Hommage an Cookie Clicker: großes Plätzchen klicken, Zähler, mindestens 6 kaufbare Helfer (z. B. Elf, Backofen, Lebkuchenfabrik, Rentier-Lieferdienst …) mit steigenden Preisen, Plätzchen pro Sekunde, goldenes Plätzchen als Zufallsbonus, Krümel-Partikel, Spielstand gespeichert, Fortschritt auch offline. Schließen führt zurück ins Kochbuch.

### Gestaltung (G) – Auftraggeber: „viel schnick schnack … rot grün weiß schwarz … als hätte ein elf die seite gebaut“
- **G1** Farbpalette **Rot, Grün, Weiß, Schwarz** (Gold nur als Akzent) als CSS-Variablen in `STIL.md` festgelegt. Wirkung: handgemacht und verspielt, wie aus einer Elfenwerkstatt.
- **G2** „Elfen-Schnickschnack“, mindestens 8 Dinge: Schneefall (abschaltbar), Zuckerstangen-Ränder, Lichterkette oben, Mehl- und Puderzucker-Staub beim Umblättern, Zuckerguss-Überschriften, Wachssiegel bzw. Stempel „Elfen-geprüft“, Lebkuchen-Knöpfe, Klebezettel und Kritzeleien des Elfen am Rand, kleiner Elf als Maskottchen mit Sprüchen und Tipps.
- **G3** Alle Bilder sind KI-erzeugt und im Stil einheitlich (eine Stilvorgabe, eine Referenz): Rezeptfotos, Einband, Papier, Elf, Nikolaus, Verzierungen.
- **G4** Eigene Schrift-Kombination (Handschrift für Überschriften, gut lesbare Schrift für Text), selbst gehostet, freie Lizenz (OFL oder Apache-2.0; Mountains of Christmas ist Apache-2.0, Caveat und Lora OFL – Lead-Entscheidung 14.12. 00:30).
- **G5** Ruhige Hintergrundmusik (gemeinfreie Weihnachtsmelodie, Lyria), standardmäßig aus, mit Lautsprecher-Knopf. Kurze Klänge für Umblättern, Abhaken und Timer.

### Abgabe (A)
- **A1** Live auf GitHub Pages: https://hydrahive.github.io/ShipIt-Advent/runde-3/
- **A2** KI-Nachweis wie R2: Briefings wörtlich in `ai-log/prompts/`, Rollen-Logs, Asset-Register mit sha256, `AI_PROCESS.md`, `CREDITS.md`, alle Commits mit `Agent:`/`Modell:`, `scripts/protokoll-check.sh` grün.
- **A3** Medien: mindestens 8 GPU-Screenshots (Handy und Desktop), kurzes Video (≤ 40 s), `media/POST.md` im Format von Runde 1 und 2.
- **A4** Außendarstellung öffentlich aktuell nach jedem Meilenstein (R-Außen-zuerst, R-Öffentlich).

## Phase G – Berghütte und altes Kochbuch (Auftraggeber N64, 14.12. 01:11 CET)
Wörtlich in `../docs/GESPRAECH.md` (N64). Diese Punkte **ergänzen bzw. ersetzen** frühere: B3 ersetzt K3 (drei Seiten je Rezept), Z4 ergänzt Z1–Z3, W1 ersetzt die Mengenvorgabe von R1, M1 ersetzt G5 (Musikstil). Das Farbschema aus G1 bleibt als Akzent (Reiter, Deko). Der Grundton ist jetzt warm und alt: Holz, Feuer, vergilbtes Papier.

**Lead-Entscheidungen (14.12. 01:30):**
- Die Hütte wird als **2,5D-Szene** gebaut: KI-gemalte, fotorealistische Bildebenen (Raum, Kamin, Ofen, Baum, Tisch) mit Parallaxe und echten Echtzeit-Effekten darüber (Feuer-Shader, Glut, Funken, Rauch, Lichtflackern, funkelnde Lichter). Ein komplett modellierter 3D-Raum wirkt bei gleicher Zeit weniger fotorealistisch (Lehre aus R1 und R2).
- Der Elf wird eine **2,5D-Gliederpuppe** (Kopf, Arme, Mütze getrennt, mit Tiefenparallaxe und Federphysik). `image_to_3d` lieferte in R1 grobe, ungeriggte Figuren (Lehren #037, „image3d-views“). Ein 3D-Versuch ist erlaubt, wenn er den verblindeten A/B-Vergleich gewinnt.
- Ein Rezept ist **eine Doppelseite**: links Zutaten, rechts Zubereitung mit Timern. Geschichte und Elfentipp wandern als eingeklebte Notiz auf die Zutatenseite. Die Seite „Timer“ je Rezept entfällt, `#/timer` (freie Eieruhren) bleibt.
- Die Musik ist ein KI-Arrangement (Lyria) gemeinfreier Klassik. Damit fallen weder GEMA noch Rechte an fremden Aufnahmen an (alte Aufnahmen gemeinfreier Werke sind oft noch leistungsschutzrechtlich geschützt).

### Hütte (H)
- **H1** Hintergrund: altmodische Berghütte. Gemütlicher Kamin in der Ecke, alter Holzbackofen, Weihnachtsbaum mit Zuckerstangen, Lametta und handgemachtem Schmuck (Stroh, Filz, Holz, Salzteig), kleines Fenster mit Schneetreiben. Im Vordergrund ein großer Holztisch, vor dem man steht. Die Tischplatte ist mit Mehl bestäubt, darauf liegen Backsachen verteilt (Nudelholz, Ausstecher, Eier, Schüssel, Zimtstangen, Sternanis …), **nicht zu voll**.
- **H2** Mindestens 10 kleine Animationen: Kaminfeuer (Flammen, Glut pulsiert, Funken, Rauch, Lichtflackern auf Wand und Tisch), Holzbackofen (Glut hinter der Tür, Hitzeflimmern, Dampf bzw. Rauch am Abzug), Baum (Lichter bzw. Kerzen funkeln, Lametta glitzert, Schmuck pendelt leicht), Fenster (Schneetreiben), Tisch (Mehlstaub tanzt im Licht). Desktop 60 FPS, Handy ≥ 30 FPS mit reduzierter Stufe, `prefers-reduced-motion` gibt ein Standbild. Tab im Hintergrund pausiert alles.
- **H3** Das Buch liegt auf dem Tisch in leichter Perspektive (Desktop/Tablet quer), bleibt gut lesbar (Text ≥ 15 px effektiv, Kontrast AA) und blätterbar wie bisher. Auf dem Handy nur angedeutete Perspektive.

### Altes Buch (B)
- **B1** Ein altes Kochbuch: leicht vergilbte Seiten, Kleckse und Flecken (Fett, Kakao, Teigspritzer, mehliger Fingerabdruck), ausgefranste bzw. leicht eingerissene Ränder, Gebrauchsspuren, abgegriffener Einband. Die Lesbarkeit bleibt (Flecken nie unter Text in voller Deckkraft).
- **B2** Die Sparten-Reiter sind alte, eingeklebte Zettelchen als Marker: verschiedene Papiere, Klebestreifen, Handschrift, leicht schief. Die bisherigen Reiter rechts entfallen.
- **B3** Ein Rezept ist eine Doppelseite (Handy: 2 Seiten). Links Foto, Herkunftsland mit Flagge, Portionen, Zutaten, Plaketten, eingeklebte Notiz mit Geschichte und Elfentipp. Rechts die Zubereitung mit Timern.

### Ablauf-Timer (Z)
- **Z4** Die Timer sitzen **in der Zubereitung** und sind kleiner. „▶ Ablauf starten“ startet Schritt 1. Die Schritte laufen **der Reihe nach** ab: Zeit-Schritte automatisch mit Glocke beim Übergang, Arbeits-Schritte ohne Zeit mit „Erledigt ✓“. Der aktuelle Schritt ist hervorgehoben, dazu eine Anzeige „Schritt 3 von 6 · Teig kühlen · noch 12:30“ auf der Seite **und** in der Timer-Leiste. Pause, Zurück und Überspringen sind möglich. Der Ablauf übersteht Neuladen und Hintergrund.

### Rezepte aus aller Welt (W)
- **W1** Jede der **fünf Sparten** hat **20–39 Rezepte**, gesamt ≥ 110, aus aller Welt. Die Sparten sind Plätzchen & Kekse (`plaetzchen`), Kuchen, Stollen & Festbrote (`kuchen-stollen`), Desserts & Süßes (`suesses`), Festessen (`festessen`) und Getränke (`getraenke`). Jedes Rezept trägt ein **Herkunftsland** (ISO-Code, Flagge als SVG aus `flag-icons` (MIT), Name) und optional eine Region. Suche und Filter funktionieren auch nach Land bzw. Kontinent. Verbindliche ID-Liste: `docs/REZEPTLISTE.md`.
- **W2** Jedes Rezept hat ein eigenes KI-Foto im einheitlichen Stil, das Gericht ist landestypisch richtig erkennbar.
- **W3** Allergene, vegan und Zucker werden weiter aus den Zutaten berechnet. Neu: **Alkohol** wird gekennzeichnet (berechnet) und ist filterbar („ohne Alkohol“). Jede Sparte hat vegane, glutenfreie und zuckerarme Rezepte.

### Licht, Schnee, Elf, Musik
- **L1** Die Lichterkette oben ist größer und **fotorealistisch**: Glaskolben mit Glanzlicht und Glühfaden, Lichthof (Bloom), farbiger Lichtschein auf Szene bzw. Buch, durchhängendes Kabel, sanftes Schwingen im Luftzug, gelegentliches Flackern.
- **S1** Schnee **effektvoller**: Flocken in Tiefenschichten (Größe, Unschärfe), **Böen** mit Richtungswechsel, **Verwehungen** bzw. Wirbel, Schnee **bleibt liegen** (Oberkante Buch, Reiter-Zettel, Lichterkette, Fensterbank der Hütte) und taut langsam (Wärme vom Kamin). Abschaltbar, ≤ 2 ms je Frame.
- **E4** Der Elf ist lebendiger: atmet, blinzelt, Kopf folgt Finger bzw. Maus, Mütze mit Glöckchen schwingt mit Federphysik, winkt, backt und freut sich bei Ereignissen. Er wirkt räumlich (Licht vom Kamin, Schatten auf dem Tisch).
- **M1** Alte Weihnachtsmusik, Klassik mit Streichern, gemeinfreie Vorlagen mit Komponist und Jahr (z. B. Corelli „Weihnachtskonzert“ op. 6 Nr. 8, 1714; Bach „Weihnachtsoratorium“, 1734; Händel „Pifa“ aus dem Messias, 1741; Praetorius „Es ist ein Ros entsprungen“, 1609; Tschaikowsky „Nussknacker“, 1892), als Playlist mit 4–5 Stücken und Überblendung, standardmäßig aus.

### Technik in Phase G
- **T2** (neu) `dist/` < 30 MB. Rezeptfotos nur bei Bedarf laden (lazy) und erst im Laufzeit-Cache speichern, nicht vorab. Erster Aufruf auf dem Handy < 2,5 MB.

## Nicht im Umfang (bewusst)
- Konten, Server, Cloud-Synchronisierung, Live-KI-Aufrufe zur Laufzeit (kein API-Schlüssel im öffentlichen Code).
- Echte Nährwert-Garantie: Die Werte sind Näherungen aus einer Zutaten-Tabelle (Quelle in `CREDITS.md`).
