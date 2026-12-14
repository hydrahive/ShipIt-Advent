# 015 · Gestaltungsrunde A: Buchseiten, Einband, Rezeptseiten (M2) – 14.12.2026 01:30 CET
Empfänger: schneekugel-engine · Worktree `_wt/r3-engine-gestalt` (neu, von main `bf381af`, Tag `r3-m1`), Branch `r3/engine/gestalt` · Log `02-gameplay.md`
Abnahme: K1, K3, G2, T4

## Auftraggeber (wörtlich, N63)
> die komplette app mit grafiken und viel schnick schnak aufgewertet werden, farben weihnachtliche farben, rot grün weis schwarz als hätte ein elf die seite gebaut ;)

## Befund (Lead-Rundgang 2 auf GPU, `_work/qa/r3-rundgang-2/` im Hauptcheckout, analyze_image wörtlich gekürzt)
Handy: „Nein, noch nicht – es wirkt eher wie ein netter Web-App-Prototyp mit Weihnachts-Theme.“ Desktop: „6/10 … Punktabzug für Layout-Präzision.“

## Checkliste (Abnahme = jeder Punkt ✅ mit GPU-Bild, R019; keine Notenschwelle)
1. **Kein harter Schnitt mehr:** Der Fade am Seitenende schneidet keine Zeile, keinen Stempel und keine Plakette mitten durch. Lösung frei, zum Beispiel: Inhalt bekommt unten Polster in Fade-Höhe, Fade nur bei echtem Überlauf und schmaler (≤ 28 px). Prüfe Zutaten, Zubereitung, Geschichte und Inhalt auf Handy und Desktop.
2. **„Scrollen ↓“-Knopf** verschwindet. Stattdessen ein Buch-gerechter Hinweis: kleines handgezeichnetes Eselsohr bzw. Pfeil „weiter unten ✎“ in Caveat am unteren Rand, nur bei Überlauf. Antippen scrollt. Er sitzt nicht neben der Seitenzahl, sondern darüber und mittig.
3. **Einband nicht mehr kahl:** Im leeren roten Feld gibt es ein geprägtes Gold-Ornament bzw. eine Vignette (Plätzchen-Stern, Tannenzweige, Lebkuchenmann als Prägung per SVG oder Bild `public/bilder/deko/kapitel-plaetzchen.webp` als Medaillon). Untertitel „Rezepte aus der Elfenwerkstatt“. Die weißen Balken oben und unten (Buchschnitt) sehen echt aus (feine Seitenlinien, kein flacher Balken). Desktop: Das Buch wirkt nicht verloren. Auf dem Tisch zum Beispiel ein Holztisch-Hintergrund mit Mehlstaub, Ausstechformen und Tannenzweig am Rand (CSS bzw. vorhandene Bilder).
4. **Inhaltsverzeichnis lebendig:** Kapitelköpfe mit den Illustrationen `public/bilder/deko/kapitel-{plaetzchen,kuchen,festessen,getraenke}.webp`. Rezeptzeilen mit Mini-Foto (`<id>-klein.webp`, rund, 28–36 px) und gepunkteter Linie zur Seitenzahl.
5. **Seitenzählung schlüssig:** Durchgehend und ohne Sprünge in der aktuellen Folge (Doppelseite = 2 Nummern; Handy dieselbe Nummerierung). Eine Timer-Seite mit Nummer „114“ darf es nicht geben, wenn die Folge kürzer ist. Prüfe `src/book/seiten.ts`.
6. **Rezept-Zutaten:** Zutaten stehen oben direkt unter Titel und Foto (Foto auf dem Handy kleiner, z. B. 40 % Breite, rechts eingeklebt neben dem Titel), Regler und Plaketten darunter kompakt. Auf dem Handy sind ohne Scrollen mindestens 5 Zutaten sichtbar.
7. **Zubereitung:** Jeder Schritt hat links einen handgezeichneten Kreis mit Nummer, der beim Antippen ein Häkchen bekommt. Die Eieruhr-Knöpfe haben ein klar sichtbares Symbol (≥ 18 px).
8. **Geschichte:** Hier steht **nicht** dasselbe Foto wie bei den Zutaten, sondern eine Illustration (Kapitelbild der Kategorie als Aquarell-Vignette) plus Geschichte, Elfentipp-Zettel und Stempel vollständig sichtbar. Sterne mit Legende „Schwierigkeit ★★☆“, Zeitangabe „Gesamtzeit inkl. Kühlen: 92 min“.
9. **Aktiver Reiter** stimmt auf Doppelseiten mit der rechten bzw. aktuellen Seite überein (Timer links und Geschichte rechts → Reiter der Kategorie, nicht „Plätzchen“ falsch). Regel: Der Reiter der Route gewinnt.

## Abnahme
Vorher/nachher auf GPU: Handy und Desktop für Einband, Inhalt, Zutaten, Zubereitung, Geschichte. Als Paar `tests/tools/ab-paar.py` (verblindet, Reihenfolge zufällig) mit `analyze_image` bewerten lassen: „Welches Bild wirkt mehr wie ein hochwertiges, verspieltes Elfen-Kochbuch und warum?“ Antwort wörtlich in den Bericht. Übernahme, wenn die Checkliste vollständig ✅ ist und der A/B-Vergleich in mindestens 4 von 5 Paaren „nachher“ wählt. Höchstens 2 Versuche.

## Besitz
`src/book/**`, `src/styles/buch.css`, `src/rezept/**`, `src/styles/rezept.css`, `tests/buch.mjs`, `tests/rezept.mjs`. NICHT `src/deko`, `src/timer`, `src/audio` (parallel 016/017).

## Lieferung
Branch und Hashes, Checkliste 1–9 je ✅/❌ mit GPU-Bildpfad, A/B-Antworten wörtlich, `tests/buch.mjs` und `tests/rezept.mjs` grün.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `engine-gestalt`.
