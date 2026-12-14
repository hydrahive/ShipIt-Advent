# 037 · Buch sitzt in der 3D-Hütte, UI-Feinschliff (B1, B2, H3) – 14.12.2026 05:20 CET
Empfänger: schneekugel-engine · Worktree `_wt/r3-engine-sitz` (neu, von main `c6b2079`), Branch `r3/engine/sitz` · Log `02-gameplay.md`
Abnahme: B1, B2, H3, T6

## Stand
033 ist gemergt (danke!). Der Lead hat danach die Randkritzel auf 22 px verkleinert (`buch.css` Ende), weil sie 2 px in den Text ragten (deko.mjs rot). Gesamtlauf 21: 14/14 grün. **Achtung:** Dein A/B lief gegen `e80ed91` **ohne** 3D-Hütte. Seit 030b liegt das Buch vor der echten Three.js-Szene (`src/huette`, `--buch-x/-y/-b/--flucht-y` aus `stube/raum.ts:96`).

## Befund (Lead-Rundgang 6, GPU, Hütte geladen, wörtlich)
Desktop 6/10: „Das Buch wirkt wie ein schwebendes UI-Overlay (oder als stünde es steil auf einem unsichtbaren Buchständer) … Es fehlt ein Kontaktschatten auf dem Holz“ · „Die Tischplatte fluchtet deutlich flacher in die Tiefe …, während das Buch … viel zu steil/frontal zur Kamera steht“ · „Die unteren Lesezeichen-Buttons (‚Zurück‘, ‚Teilen‘ …) hängen unsauber abgeschnitten am unteren Bildschirmrand“ · „weiße, abgerundete Rezeptkarte, das Suchfeld und der grelle ‚Filter (0)‘-Button sehen nach modernem Web-UI aus“.
Handy 6/10: „Ablauf starten … wirkt als Hauptaktion etwas blass (eine farbige Füllung wäre deutlich prägnanter)“ · „am unteren Rand des Zettels … horizontale Streifen/Verzerrungen“ · „zwischen den Tabs (Zettelstapel/Näher) und dem roten Zettelrand zieht sich eine dünne weiße Linie“ · „bei Schritt 2 liegt links ein großer heller Kreis/Fleck unter der ‚2‘“ (= `.buch-fleck.spur-wasser`).
Bilder: `_work/qa/r3-rundgang-6/` im Hauptcheckout.

## Ziel
1. **Sitz auf dem Tisch:** Das Buch soll **auf** der Tischplatte der 3D-Szene liegen.
   - Kontaktschatten auf dem Holz (weich, unter Unterkante und Seitenblock, dunkler im Bund) und Okklusion an der Auflagekante.
   - Neigung bzw. Flucht so weit an die Tischflucht (`--flucht-y`) annähern, wie die Lesbarkeit es erlaubt (Grenzen: ≥ 15 px effektive Schrift, Kontrast ≥ 4,5).
   - Bleibt eine Restdifferenz, soll sie wie ein **leicht aufgeklapptes Buch auf einem flachen Keil oder Brett** wirken, nicht wie ein schwebendes Fenster. Den echten 3D-Buchständer baut world danach; du lieferst bis dahin die CSS-Seite.
2. **Startknopf** „▶ Ablauf starten“ als kräftiger, gefüllter roter Stempel (Papierweiß-Schrift, Kontrast ≥ 4,5), klar die Hauptaktion.
3. **Flecken nie unter Text:** `.buch-fleck` nur in Randzonen (Ecken, Bund) oder unter 12 % Deckkraft, wenn Text darüber liegt. Messbar im Test.
4. Weiße Linie unter den Laschen entfernen. Streifen am unteren Zettelrand auf dem Handy: Wenn das der Seitenblock ist, als Papierlagen glaubwürdig machen, nicht als Rasterstreifen.
5. Desktop: untere Lesezeichen vollständig im Bild (Abstand ≥ 8 px zum Rand), bei 1440×900 und 1280×720.
6. Moderne Restteile im Buch (weiße Rezeptkarte, Suchfeld, Filter-Knopf) im Papier- bzw. Stempelstil. Nur CSS in deinem Besitz; `src/search/**`-CSS gehört dir für diesen Auftrag mit (`src/styles/suche.css`).

## Abnahme (R019)
Verblindeter A/B **gegen `c6b2079` (mit 3D-Hütte, GPU, nach 5 s Laden)**, Desktop Inhalt und Handy Zubereitung, Frage: „Wo liegt das Buch glaubwürdiger auf dem Tisch und wirkt die Bedienung stimmiger?“, 2/2. Einzelprüfung „Liegt das Buch auf dem Tisch? JA/NEIN“, wörtlich. `buch`, `rezept`, `deko`, `suche` grün. Tests warten bereits auf eine stabile `--buch-y`.

## Besitz
`src/book/**`, `src/styles/buch.css`, `src/styles/rezept.css`, `src/styles/suche.css`, `tests/buch.mjs`, `tests/rezept.mjs`. NICHT `src/huette` (world, 036 läuft), NICHT `src/deko` (fx, 035 läuft).

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `engine-sitz`.
