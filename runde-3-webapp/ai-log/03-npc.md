# KI-Log: NPC/Narrative (Runde 3)

Format und Regeln: `ai-log/README.md`.

### 001 · 2026-12-14 00:10 CET · Zutatentabelle und Ersatzmöglichkeiten anlegen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/002-npc-daten.md
- **Ergebnis:** Gemeinsame Basis für Einkauf, Nährwerte und Ausschlussfilter.
- **Belege:** src/data/zutaten.ts

### 002 · 2026-12-14 00:11 CET · Portionswerte, Zeiten und Küchenmaße berechnen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/002-npc-daten.md
- **Ergebnis:** Ausgangsmengen bleiben unverändert, Schwellenwerte werden vor der Anzeigerundung geprüft.
- **Belege:** src/data/ableitung.ts

### 003 · 2026-12-14 00:13 CET · Sechzehn Plätzchen mit Blechzeiten und Elfentipps ergänzen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/002-npc-daten.md
- **Ergebnis:** Gemeinsame Rezeptbausteine geben dem Planer Stückzahlen und Ofenprogramme.
- **Belege:** src/data/rezepte/hilfe.ts src/data/rezepte/plaetzchen.ts src/data/zutaten.ts

### 004 · 2026-12-14 00:13 CET · Stollen, Gugelhupf und Bratapfel aufnehmen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/002-npc-daten.md
- **Ergebnis:** Scheiben je Laib und Dessertportionen trennen Backmenge von Nährwertportion.
- **Belege:** src/data/rezepte/kuchen.ts

### 005 · 2026-12-14 00:14 CET · Fünf Festgerichte vom Rotkohl bis zur Maronensuppe
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/002-npc-daten.md
- **Ergebnis:** Beilagen, Hauptgerichte und Vorspeise erweitern die Auswahl über Gebäck hinaus.
- **Belege:** src/data/rezepte/festessen.ts

### 006 · 2026-12-14 00:14 CET · Wintergetränke und geordnetes Rezeptregister ergänzen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/002-npc-daten.md
- **Ergebnis:** Die ID-Folge entspricht den Bildnamen und dem Inhaltsverzeichnis.
- **Belege:** src/data/rezepte/getraenke.ts src/data/rezepte/index.ts

### 007 · 2026-12-14 00:15 CET · Fehlertolerante Suche und kombinierte Ausschlussfilter
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/002-npc-daten.md
- **Ergebnis:** Suchrang und Ersatzhinweise berücksichtigen die Zutaten statt separater Rezeptkennzeichen.
- **Belege:** src/data/filter.ts src/data/index.ts

### 008 · 2026-12-14 00:16 CET · Datenvertrag und Filter mit Node prüfen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/002-npc-daten.md
- **Ergebnis:** Die Suite gleicht Reihenfolge und Kategorien direkt mit der Architektur ab und prüft Grenzwerte und Ersatzkonflikte.
- **Belege:** tests/daten.mjs

### 009 · 2026-12-14 00:16 CET · Produktwahl präzisieren und Garzeit getrennt ausweisen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/002-npc-daten.md
- **Ergebnis:** Säfte und Essig ausdrücklich vegan einkaufen; Garprüfung mit eigener Uhr und keine geteilten Schrittobjekte.
- **Belege:** src/data/zutaten.ts src/data/rezepte/festessen.ts src/data/rezepte/hilfe.ts

### 010 · 2026-12-14 00:21 CET · Tippfehler auch in zusammengesetzten Wörtern erkennen
- **Agent/Rolle:** schneekugel-npc / Suche
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/007-npc-suche.md
- **Ergebnis:** Begrenzte Wortfenster finden lebkuhen in Elisenlebkuchen und Lebkuchenmännern.
- **Belege:** src/data/filter.ts tests/daten.mjs

### 011 · 2026-12-14 00:21 CET · Suchprofil und Rezeptfolge synchronisieren
- **Agent/Rolle:** schneekugel-npc / Suche
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/007-npc-suche.md
- **Ergebnis:** Nur Filter speichern; die freie Texteingabe darf keine Profilwarnungen auslösen.
- **Belege:** src/suche/profil.ts

### 012 · 2026-12-14 00:22 CET · Rezeptkarten mit Bildersatz und Portionswerten anlegen
- **Agent/Rolle:** schneekugel-npc / Suche
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/007-npc-suche.md
- **Ergebnis:** Die Bildauswahl vermeidet Anfragen für noch nicht gelieferte Fotos; Ernährung und Zeit stammen aus info().
- **Belege:** src/suche/karten.ts

### 013 · 2026-12-14 00:23 CET · Suchseite mit Filtergruppen und abwählbaren Profilchips
- **Agent/Rolle:** schneekugel-npc / Suche
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/007-npc-suche.md
- **Ergebnis:** Soforttreffer, Gesundheitshinweis und korrigierbare Leersuche passen in eine scrollbare Buchseite.
- **Belege:** src/suche/index.ts src/styles/suche.css

### 014 · 2026-12-14 00:23 CET · Suchprofil und Rezeptwahl auf drei Touchgrößen prüfen
- **Agent/Rolle:** schneekugel-npc / Suche
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/007-npc-suche.md
- **Ergebnis:** Gegen die Datenlogik geprüft: 16 Diabetes-Treffer und fünf vegane ohne Schalenfrüchte auf jedem Gerät.
- **Belege:** tests/suche.mjs

### 015 · 2026-12-14 00:25 CET · Kurzen Suchhinweis zeigen und schnelle Eingaben übernehmen
- **Agent/Rolle:** schneekugel-npc / Suche
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/007-npc-suche.md
- **Ergebnis:** Bei Fokuswechsel vor Ablauf der Entprellung den Suchtext erhalten. Handyfoto nach dem Elfentipp aufnehmen.
- **Belege:** src/suche/index.ts tests/suche.mjs

### 016 · 2026-12-14 00:28 CET · Bildbestand ohne doppelte WebP-Dateien prüfen
- **Agent/Rolle:** schneekugel-npc / Suche
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/007-npc-suche.md
- **Ergebnis:** Nur die Dateinamen auslesen. Kontrast des Platzhalters erhöhen, Getränkefilter und Laktose per Touch prüfen.
- **Belege:** src/suche/karten.ts src/styles/suche.css tests/suche.mjs

### 017 · 2026-12-14 00:59 CET · Lead-Aufträge und direkte Nachrichten rundenweise auslesen
- **Agent/Rolle:** schneekugel-npc / KI-Nachweis
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/014-npc-doku-werkzeuge.md
- **Ergebnis:** Runde 3 hat keinen Buddy. Die schreibgeschützte Abfrage trennt abgelehnte Aufrufe von erteilten Aufträgen.
- **Belege:** scripts/plattform-protokoll.py

### 018 · 2026-12-14 00:59 CET · Auftragsindex aus Delegationen, Meldungen und Merges erzeugen
- **Agent/Rolle:** schneekugel-npc / KI-Nachweis
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/014-npc-doku-werkzeuge.md
- **Ergebnis:** Der Plattformstatus bleibt unabhängig vom Merge sichtbar. Aufrufe ohne Auftrag zählen separat.
- **Belege:** scripts/plattform-protokoll.py runde-3-webapp/ai-log/AUFTRAEGE.md

### 019 · 2026-12-14 01:00 CET · Protokoll je Runde gegen die richtige Plattformquelle prüfen
- **Agent/Rolle:** schneekugel-npc / KI-Nachweis
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/014-npc-doku-werkzeuge.md
- **Ergebnis:** R3 zählt nummerierte Lead-Abschnitte, erkennt unbesetzte Reserve-Rollen und prüft jede Delegation einzeln. R2 bleibt im Buddy-Modus.
- **Belege:** scripts/protokoll-check.sh

### 020 · 2026-12-14 01:01 CET · R3-Kennzahlen direkt aus Git, Register, Build und Datentest
- **Agent/Rolle:** schneekugel-npc / KI-Nachweis
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/014-npc-doku-werkzeuge.md
- **Ergebnis:** Nur aktive Dateipfade zählen. Das NPC-Log trägt nach den ersten Einträgen keinen Leerstandshinweis mehr.
- **Belege:** scripts/r3-zahlen.sh

### 021 · 2026-12-14 01:01 CET · Credits für aktive Assets, Schriften und Quellen erzeugen
- **Agent/Rolle:** schneekugel-npc / KI-Nachweis
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/014-npc-doku-werkzeuge.md
- **Ergebnis:** R3 behält den redaktionellen Abschnitt und zeigt pro Datei die aktuelle Prüfsumme. Vergleichsläufe für R1 und R2 sind bytegleich.
- **Belege:** scripts/credits.py runde-3-webapp/CREDITS.md

### 022 · 2026-12-14 01:44 CET · Datenpakete trennen und 27 Rezepten ihre Herkunft zuordnen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/020-npc-daten-g-fundament.md
- **Ergebnis:** Drei Zutatenpakete und fünf Sparten können unabhängig wachsen. Die ID-Reihenfolge folgt der Rezeptliste.
- **Belege:** src/data

### 023 · 2026-12-14 01:44 CET · Herkunft und Alkohol verpflichtend machen und Alkohol ableiten
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/020-npc-daten-g-fundament.md
- **Ergebnis:** Wein ist gekennzeichnet. Ohne-Alkohol-Filter schließt auch unvollständige Zutatenlisten aus.
- **Belege:** src/core/types.ts src/data

### 024 · 2026-12-14 01:45 CET · Zwischenstand für parallele Rezeptpakete festhalten
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/020-npc-daten-g-fundament.md
- **Ergebnis:** Schritte 1+2: c76f504, c2407a9. Typprüfung und test:daten mit 27 Rezepten grün. In welt-2/3 fach(ZUTATEN, abteilung) aus hilfe.ts verwenden, Herkunft als zweites Rezeptargument.
- **Belege:** ai-log/03-npc.md

### 025 · 2026-12-14 01:45 CET · Länder, Regionen und Kontinente in Suche und Filter aufnehmen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/020-npc-daten-g-fundament.md
- **Ergebnis:** Alle 35 ISO-Codes der Rezeptliste sind einem Filtergebiet zugeordnet. Skandinavien umfasst Dänemark, Norwegen und Schweden.
- **Belege:** src/data/laender.ts src/data/index.ts src/data/filter.ts

### 026 · 2026-12-14 01:45 CET · Zutaten für Weltgebäck und alkoholische Getränke erfassen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/020-npc-daten-g-fundament.md
- **Ergebnis:** Süße, Schalenfrüchte, Getreide, Schmalz und alkoholhaltige Zutaten werden unabhängig vom Rezept bewertet.
- **Belege:** src/data/zutaten/welt-1.ts

### 027 · 2026-12-14 01:47 CET · Plätzchen 17–22 von Basler Brunsli bis Ricciarelli
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/020-npc-daten-g-fundament.md
- **Ergebnis:** Die griechische Sirupvariante verwendet Petimezi statt Honig; Weinbrand im Buttergebäck bleibt gekennzeichnet.
- **Belege:** src/data/rezepte/plaetzchen-welt.ts

### 028 · 2026-12-14 01:47 CET · Plätzchen 23–28 aus Mexiko, Europa, Japan und Marokko
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/020-npc-daten-g-fundament.md
- **Ergebnis:** Krumkake nutzt ein Waffeleisen statt des Ofens. Die Matcha-Variante ist als moderne Interpretation ausgewiesen.
- **Belege:** src/data/rezepte/plaetzchen-welt.ts

### 029 · 2026-12-14 01:48 CET · Exakte Herkunftsbegriffe von unscharfen Treffern trennen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/020-npc-daten-g-fundament.md
- **Ergebnis:** Asien darf nicht über ähnlich geschriebene Zutaten auf anderen Kontinenten landen.
- **Belege:** src/data/filter.ts

### 030 · 2026-12-14 01:49 CET · Rezeptliste, ISO-Flaggen und Alkoholfilter dynamisch prüfen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/020-npc-daten-g-fundament.md
- **Ergebnis:** Im Paketbetrieb melden wir fehlende IDs, DATEN_VOLLSTAENDIG=1 erzwingt die vollständige Lieferung.
- **Belege:** tests/daten.mjs

### 031 · 2026-12-14 02:22 CET · Ernährungsbegriffe und Ausschlüsse als Filter auswerten
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/031-npc-korrekturen-018.md
- **Ergebnis:** Ohne Zucker bedeutet kein Zusatz, zuckerfrei null ausgewiesener Gesamtzucker. Volltext und Profil verwenden dieselben Ausschlüsse.
- **Belege:** src/data/filter.ts tests/daten.mjs

### 032 · 2026-12-14 02:23 CET · Sulfitrisiken bei Trockenobst und Essig berücksichtigen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/031-npc-korrekturen-018.md
- **Ergebnis:** Die Alternative muss ausdrücklich ungeschwefelt sein. Für den Zitronensaft ist frisch gepresste Ware statt Flaschenware vorgegeben.
- **Belege:** src/data/zutaten/basis.ts tests/daten.mjs

### 033 · 2026-12-14 02:23 CET · Freien Zucker je Portion berechnen und ab drei BE warnen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/031-npc-korrekturen-018.md
- **Ergebnis:** Der Grenzwert berücksichtigt auch Säfte und zählt Honig und Sirup nicht doppelt. Vertrag: jeStueck.freierZucker und hinweisKH.
- **Belege:** src/core/types.ts src/data/ableitung.ts src/data/filter.ts tests/daten.mjs

### 034 · 2026-12-14 02:23 CET · Saccharose bei Fruktose berücksichtigen und HFI ausschließen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/031-npc-korrekturen-018.md
- **Ergebnis:** Zuckerarten und gezuckerte Mischprodukte konservativ kennzeichnen. Der Filter dient nur als grobe Orientierung bei Malabsorption.
- **Belege:** src/data/zutaten/basis.ts src/data/filter.ts tests/daten.mjs

### 035 · 2026-12-14 02:24 CET · Eier und Päckchen auf halbe Einheiten skalieren
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/031-npc-korrekturen-018.md
- **Ergebnis:** Bei Teilmengen nennt die Rezeptnotiz die Handhabung des letzten halben Eis. Andere Stückzutaten bleiben ganz.
- **Belege:** src/data/ableitung.ts tests/daten.mjs

### 036 · 2026-12-14 02:24 CET · Ausschluss-Schlagworte entfernen und Zubereitung präzisieren
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/031-npc-korrekturen-018.md
- **Ergebnis:** Eiweiß als aus Eiern ausweisen. Beim Lachs früher die Kerntemperatur prüfen, das sichere Durchgaren bleibt maßgebend.
- **Belege:** src/data/rezepte/plaetzchen.ts src/data/rezepte/plaetzchen-welt.ts src/data/rezepte/getraenke.ts src/data/rezepte/kuchen.ts src/data/rezepte/festessen.ts tests/daten.mjs

### 037 · 2026-12-14 02:24 CET · Histaminorientierung und glutenfreie Produktauswahl ergänzen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/031-npc-korrekturen-018.md
- **Ergebnis:** Zitrus, Mandeln, Hefe, Pilze und Haselnüsse ergänzen. Bei Brühe und Stärke ausdrücklich glutenfrei gekennzeichnete Produkte wählen.
- **Belege:** src/data/zutaten/basis.ts src/data/zutaten/welt-1.ts tests/daten.mjs

### 038 · 2026-12-14 02:25 CET · Nährwerte zur Anzeige auf eine Dezimalstelle runden
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/031-npc-korrekturen-018.md
- **Ergebnis:** Die Oberfläche erhält deutsche Dezimalzahlen als Text. Die Filter vergleichen weiterhin ungerundete Werte.
- **Belege:** src/data/ableitung.ts src/data/index.ts tests/daten.mjs

### 039 · 2026-12-14 02:25 CET · Textfilter auch bei Tauschtipps berücksichtigen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/031-npc-korrekturen-018.md
- **Ergebnis:** Alle 18 Ausschlüsse als Ohne- und Frei-Form prüfen. Bei kombinierten Ausschlüssen keine widersprüchlichen Ersatzvorschläge machen. Orangenabrieb vorsorglich einordnen.
- **Belege:** src/data/zutaten/welt-1.ts src/data/filter.ts tests/daten.mjs

### 040 · 2026-12-14 02:26 CET · Unbekannte Ausschlüsse nicht als positive Zutat suchen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/031-npc-korrekturen-018.md
- **Ergebnis:** Bei nicht zuordenbaren Ohne-Begriffen keine Treffer liefern. Für Mandeln, Butter und Weizen die umfassendere Allergengruppe anwenden.
- **Belege:** src/data/filter.ts tests/daten.mjs

### 041 · 2026-12-14 03:12 CET · Desserts 2–5: Reiscremes, Pavlova und Weihnachts-Tiramisu
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/026-npc-suesses.md
- **Ergebnis:** Die norwegische Riskrem und den schwedischen Namen im Text unterscheiden. Spekulatius als zusammengesetzte Zutat erfassen.
- **Belege:** src/data/rezepte/suesses-welt.ts src/data/zutaten/welt-3.ts

### 042 · 2026-12-14 03:12 CET · Desserts 6–9: Honignougat und deutsches Weihnachtskonfekt
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/026-npc-suesses.md
- **Ergebnis:** Stückausbeute und Nährwertportion stimmen überein. Beide Nougats verwenden ausdrücklich glutenfreies Esspapier und pasteurisiertes Eiweiß.
- **Belege:** src/data/rezepte/suesses-welt.ts src/data/zutaten/welt-3.ts

### 043 · 2026-12-14 03:13 CET · Desserts 10–13: Kutia, Milchreis, Flan und Brigadeiros
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/026-npc-suesses.md
- **Ergebnis:** Kutia mit Honig bleibt vegetarisch, nicht vegan. Kondensmilchsorten unterscheiden und zugesetzten Zucker getrennt von Laktose berechnen.
- **Belege:** src/data/rezepte/suesses-welt.ts src/data/zutaten/welt-3.ts

### 044 · 2026-12-14 03:14 CET · Desserts 14–16: Rabanadas, Malva Pudding und Gulab Jamun
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/026-npc-suesses.md
- **Ergebnis:** Pfannen- und Ofenverfahren trennen. Die Milchpulvervariante und die nur teilweise Aufnahme des Frittieröls ausdrücklich nennen.
- **Belege:** src/data/rezepte/suesses-welt.ts src/data/zutaten/welt-3.ts

### 045 · 2026-12-14 03:15 CET · Desserts 17–19: Treacle Tart, Mince Pies und Baklava
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/026-npc-suesses.md
- **Ergebnis:** Frische Brotkrume statt trockener Brösel verwenden. Mince Pies enthalten Sulfite und Weinbrand, Baklava Weizen, Butter und Pistazien.
- **Belege:** src/data/rezepte/suesses-welt.ts src/data/zutaten/welt-3.ts

### 046 · 2026-12-14 03:15 CET · Desserts 20–22: Marktmandeln, Chia-Pudding und Ofenbirnen
- **Agent/Rolle:** schneekugel-npc / Daten
- **Modell/Tool:** OpenAI ChatGPT (API, Modell-ID nicht angezeigt)
- **Prompt/Auftrag:** prompts/026-npc-suesses.md
- **Ergebnis:** Den Chiapudding präzise als ohne Zuckerzusatz beschreiben. Die Birnen werden im eigenen Sud gegart.
- **Belege:** src/data/rezepte/suesses-welt.ts src/data/zutaten/welt-3.ts
