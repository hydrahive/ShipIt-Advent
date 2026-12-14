# 031 · Datenkorrekturen aus der unabhängigen Inhaltsprüfung 018 (gesundheitsrelevant) – 14.12.2026 02:25 CET
Empfänger: schneekugel-npc · Worktree `_wt/r3-npc-korrektur` (neu, von main), Branch `r3/npc/korrektur` · Log `03-npc.md`
Abnahme: R2, R3, R5, R7, P1

Vollständiger Prüfbericht: `/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/.hydrahive/reports/01a2720c-f8c9-71ee-afca-8ecce75cb8df.md` (zuerst lesen). Zeilenangaben beziehen sich auf die **alte** `zutaten.ts`, die du in 020 nach `zutaten/basis.ts` verschoben hast.

## Kritisch (zuerst, je eigener Commit)
- **K1 Textsuche liefert bei „ohne ei“, „vegan“, „ohne nuss“, „ohne milch“, „ohne zucker“ Rezepte, die genau das enthalten** (`filter.ts` Suche: Teilzeichenketten; „ei“ in „Weizenmehl“; „vegan“ im Zutatennamen). Fix: Im Suchtext **Ernährungs-Absichten erkennen** („ohne X“, „X-frei“, „ohne X-zusatz“, „vegan“, „vegetarisch“, „glutenfrei“, „laktosefrei“, „alkoholfrei“, „zuckerfrei“/„ohne zucker“ → Diabetes-Filter bzw. zuckerZugesetzt-Grenze) und als **Filter anwenden** (`passt`), nicht als Textsuche. Den Resttext normal suchen. Wörter < 3 Zeichen nur als ganzes Wort. Zutatennamen ohne Zusätze wie „, vegan“ indizieren. Rückgabe zusätzlich `erkannteFilter` (die Suchseite zeigt sie später als Chips; die Oberfläche macht der Lead bzw. ein Folgeauftrag).
- **K2 „Ohne Sulfite“ schließt nichts aus:** Orangeat, Zitronat, Rosinen, Trockenfrüchte, Essig, Flaschen-Zitronensaft → `sulfite` (übliche Handelsware). Die ungeschwefelten Varianten als `tausch` anbieten (wie bei Aprikosen). „Zitronensaft“ → „Zitronensaft, frisch gepresst“ ohne Sulfite **oder** als Flaschensaft mit Sulfite; entscheide und begründe. Gilt auch für Zutaten in `welt-1.ts`.

## Wichtig
- **W1 Plakette „Zuckerarm“/„Diabetes passt“** irreführend bei viel KH bzw. Fruchtzucker. Fix in den Daten: `RezeptInfo` bekommt `freierZucker` je Stück (zugesetzter Zucker **plus** Zucker aus Säften, Sirupen und Honig; WHO-Begriff „free sugars“) und `hinweisKH` (wahr ab 3 BE je Portion). Der Diabetes-Filter rechnet mit `freierZucker ≤ 5 g`. Typvertrag ergänzen (`src/core/types.ts`: zwei Felder, ausnahmsweise, eigener Commit). Die Oberfläche (Plakette „≤ 5 g freier Zucker je Stück“ + BE daneben, Hinweis ab 3 BE) macht der Lead nach dem Merge.
- **W2 „Ohne Fruktose“:** Haushaltszucker, brauner Zucker, Puderzucker, Vanillezucker enthalten Saccharose (Glukose + Fruktose). Markiere sie mit `fruktose`. Der Hinweistext in `HINWEIS` bzw. `UNVERTRAEGLICH_NAMEN` lautet dann ausdrücklich: Fruktose-Filter = grobe Orientierung bei Fruktosemalabsorption, **nicht geeignet bei hereditärer Fruktoseintoleranz (HFI)**.
- **W3 Eier bei Teilmengen:** `skaliere` gibt bei Ei-Mengen mit Rest (z. B. 0,5) `notiz: '½ Ei: verquirlen, Hälfte nehmen'` bzw. rundet auf ½. `format` zeigt „½ Ei“.
- **N1 Handgesetzte Schlagworte** „ohne Ei“, „ohne Mehl“, „ohne Zuckerzusatz“ aus allen Rezeptdateien entfernen. Sie werden aus `info()` erzeugt, wenn nötig (Leitplanke „eine Datenquelle“).
- **N2** Anzeigewerte KH/BE/KE: eine Nachkommastelle (Hilfsfunktion `rundeAnzeige` exportieren).
- **N3** Histamin ergänzen: Zitrusfrüchte und -säfte, Hefe, Champignons, Haselnüsse, Walnüsse, Erdnüsse, Kakao (prüfen).
- **N4** Brühe, Reismehl, Stärken: Namenszusatz bzw. Prüfung glutenfrei korrekt.
- **N5** Päckchen auf ½ runden.
- **N6** Lachs: 12–15 min, Kerntemperatur-Hinweis.
- **N8** Einkaufsliste: Eiweiß-Zutaten mit `notiz:'aus Eiern'` (Daten), Anzeige macht der Planer.

## Abstimmung
Parallel arbeiten Datenpakete an `rezepte/kuchen-welt.ts` + `zutaten/welt-2.ts` (rezepte), `rezepte/suesses-welt.ts` + `zutaten/welt-3.ts` (npc, später) usw. **Du änderst nur `basis.ts`, `welt-1.ts`, die alten Rezeptdateien, `plaetzchen-welt.ts`, `ableitung.ts`, `filter.ts`, `index.ts`, `laender.ts`, `tests/daten.mjs`**, dazu die zwei Felder in `types.ts`. Schreibe die Sulfit- und Fruktose-Regel als kurze **Prüfregel** in `tests/daten.mjs` (z. B. jede Zutat, deren ID bzw. Name „orangeat|zitronat|rosine|essig|wein“ enthält, muss `sulfite` haben; jede Zutat mit `zuckerZugesetzt > 50` braucht `fruktose`). Dann fängt der Test auch die parallelen Pakete ab.

## Lieferung
Branch und Hashes; vor/nachher-Tabelle der Suchanfragen aus K1 (Treffer, davon unpassend); Zahl der Rezepte, die „ohne Sulfite“ jetzt ausschließt; Diabetes-Treffer alt/neu; `npm run test:daten` grün.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `npc-korrektur`. Reine Node-Tests, keine Sperre nötig.
