# Discord-Post Runde 2 – ausführliche zweiteilige Fassung (nicht verwendet)

> **Hinweis:** Gepostet wird die einteilige Fassung im Format wie Runde 1: [POST.md](POST.md). Diese Fassung bleibt als Langform erhalten.
>
> Text zum Einfügen, in **zwei Nachrichten** (Discord-Grenze 2000 Zeichen; Länge je Teil per `wc -m` aus `scripts/r2-doku.sh`: Teil 1 und Teil 2 jeweils unter 1300).
> Der Spiel-Link ist live (veröffentlicht 07.12.2026 19:33 CET, HTTP 200 geprüft).
>
> **Anhänge an Nachricht 1** (Dateien aus diesem Ordner):
> 1. `trailer.mp4` – 40 s, 1920×1080, mit Soundtrack (14,1 MB)
> 2. `02-stube.png` – die Stube
> 3. `03-puzzle.png` – Schiebepuzzle
> 4. `08-finale.png` – Finale mit Nikolaus-Gruß
> 5. `h2-stube.png` – Handy-Ansicht
>
> **Anhang an Nachricht 2** (optional): Screenshot der Ordnerstruktur `ai-log/` auf GitHub als KI-Nachweis-Bild.

---

<!-- teil1:start -->
**🎁 Nikolausabend** – fünf kleine Minispiele unter dem Weihnachtsbaum

**1) Ergebnis:** https://hydrahive.github.io/ShipIt-Advent/runde-2/
(Desktop mit Ton empfohlen, läuft auch auf Handy und Tablet, komplett per Touch)

**2) Tools:** HydraHive2 (KI-Agenten-Team), Three.js, TypeScript, Vite, Playwright

**3) Wie erstellt?**
Heiligabend in einer warmen 3D-Stube: Die Kerzen am Baum flackern, im Kamin knistert das Feuer, die Katze schläft auf dem Teppich, und draußen fliegt der Nikolaus mit dem Schlitten am Fenster vorbei. Unter dem Baum liegen fünf Päckchen „Von: Nikolaus“. Tippst du eins an, hebt sich der Deckel und das Spiel wächst heraus: Schiebepuzzle mit wechselnden Nikolausbildern, Memory, Kerzen-Melodie mit den echten Baumkerzen, Geschenke fangen und Stiefel füllen. Für jedes geschaffte Spiel gibt es einen goldenen Stern, und wenn alle fünf erledigt sind, strahlt der Baum auf.
Im Raum lässt sich vieles antippen: Kugeln schwingen, Kerzen auspusten, Spieluhr, Lichterkette, Katze, das beschlagene Fenster zum Malen. Links lädt ein Lesesessel mit Kakao und Plätzchen ein, jedes Päckchen trägt seinen eigenen Anhänger.
<!-- teil1:end -->

<!-- teil2:start -->
**Vorgehen:** Ein Lead-Agent (Claude) hat den Auftrag wörtlich festgehalten, daraus prüfbare Abnahme-Punkte gemacht und Briefings an sechs Spezialisten (GPT) geschrieben. Die bauten parallel in eigenen Git-Branches. Jede sichtbare Änderung wurde auf echter Grafikkarte fotografiert und von GPT-5 bewertet, nach einer Regel, die vorher feststand. Was sie nicht erfüllte, flog wieder raus.
Puzzlebilder mit Gemini 3 Pro Image, Musik mit Lyria 3, alles andere aus Code: 3D-Modelle, Texturen, Klänge.

**Musik:** Sieben Arrangements mit Lyria 3 (Google) nach gemeinfreien Vorlagen, eins je Szene, mit 1,2 s Überblendung beim Öffnen eines Päckchens: Stube „Es ist ein Ros entsprungen“ (Satz Praetorius, 1609), Puzzle „Lasst uns froh und munter sein“ (trad.), Memory „O Tannenbaum“ (trad., Text Anschütz 1824), Kerzen „Stille Nacht“ (Gruber, 1818), Fangen „Jingle Bells“ (Pierpont, 1857), Stiefel „Ihr Kinderlein, kommet“ (Schulz, 1794), Finale „O du fröhliche“ (trad., Text Falk 1816). Die Prompts stehen wörtlich im KI-Log.

**4) KI-Nachweis:** https://github.com/hydrahive/ShipIt-Advent/tree/main/runde-2-minigame · Release: https://github.com/hydrahive/ShipIt-Advent/releases/tag/r2-live
Jedes Briefing wörtlich in `ai-log/prompts/`, jeder Commit mit `Agent:`/`Modell:`, jedes Asset mit Prompt und Prüfsumme in `CREDITS.md`, Ablauf und Zahlen in `AI_PROCESS.md`.
<!-- teil2:end -->
