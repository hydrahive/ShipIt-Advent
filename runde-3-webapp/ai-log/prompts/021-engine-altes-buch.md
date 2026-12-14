# 021 · Phase G: Altes Kochbuch auf dem Tisch, Zettel-Reiter, Rezept-Doppelseite (G) – 14.12.2026 02:00 CET
Empfänger: schneekugel-engine · Worktree `_wt/r3-engine-altbuch` (neu, von main `83f07cb`), Branch `r3/engine/altbuch` · Log `02-gameplay.md`
Abnahme: B1, B2, B3, H3, K2, T4, T6

## Wunsch (wörtlich, N64)
> auf dem tisch unser buch leichte perspektive aber dennoch gut lesbar und zum blättern.
> unser buch ist ein altes buch, mit leicht vegilbten seiten und kleksen, es ist ein kpchbuch.
> die ränder sind leite ausgefranzt und man sieht ihm das alter an.
> die derzzeitigen spartentabs rechts sehe nicht schön aus, die machen wir passend zum buch aus alten zettelchen, als hätte sich jemand marker reingeklebt.

## Ziel
1. **Buch liegt auf dem Tisch (H3):** Desktop und Tablet quer: CSS-3D-Perspektive (`perspective` am Container, `rotateX` 8–14° je nach `anker.tisch_buch.flucht_y`), leichter Schlagschatten auf dem Tisch, Bund mit Wölbung (Seiten wölben sich zur Mitte), Buchdicke sichtbar (Seitenblock am unteren Rand). Position und Breite aus `public/bilder/huette/<format>/anker.json` → `tisch_buch` (das Bild baut realismus parallel in 019; bis dahin Platzhalter-Anker `{ mitte:[.5,.66], breite:.62, flucht_y:.32 }` als Fallback im Code). Handy: nur angedeutet (≤ 4°), Lesbarkeit geht vor. **Lesbarkeit prüfen:** Text effektiv ≥ 15 px, Kontrast AA (Messung im Test). Das Blättern (Wischen, Knöpfe, Pfeile, Curl) funktioniert auch mit Perspektive. Treffer- bzw. Wischkoordinaten bleiben korrekt (Test).
2. **Altes Buch (B1):** Papier vergilbt (warmes Elfenbein bis Ocker, ungleichmäßig, zum Rand dunkler), **ausgefranste und leicht eingerissene Ränder** (SVG-Maske bzw. `clip-path` mit unregelmäßigem Rand und Turbulenz-Filter, pro Seite anders, seed aus der Seitenzahl), **Kleckse und Flecken**: Fettfleck, Kakao-Ring, Teigspritzer, mehliger Fingerabdruck, Wasserfleck, je Seite 1–3 Stück, zufällig je Seite, aber stabil (seed), **nie in voller Deckkraft unter Text** (Multiply mit niedriger Deckkraft bzw. an den Rändern). Fleck-Grafiken als SVG bzw. CSS-Verläufe. Ein Bild nur, wenn es die Bild-Rolle liefert. Abgegriffene Ecken (dunkler, rund), leicht gewellte Seiten (Schattenverlauf). Einband: abgegriffenes Leinen, Kanten hell gescheuert, kleiner Riss im Rücken. Schrift: Überschriften wie handgeschrieben bzw. alter Buchdruck; Fließtext bleibt Lora.
3. **Zettel-Reiter (B2):** Die rechten Reiter entfallen ganz. Stattdessen ragen oben bzw. seitlich aus dem Buch **eingeklebte alte Zettelchen**: verschiedene Papiere (kariert, liniert, Packpapier, Butterbrotpapier, Etikett), unterschiedliche Größen, leicht schief, mit Klebestreifen-Stück, Handschrift (Caveat) „Plätzchen“, „Kuchen & Stollen“, „Süßes“, „Festessen“, „Getränke“, dazu „Suche“, „Backkorb“ und „Uhren“. Der aktive Zettel ist herausgezogen bzw. heller. Handy: Zettel oben als Leiste, horizontal scrollbar, oder als „Zettelstapel“-Knopf. Antippbar ≥ 44 px.
4. **Rezept = Doppelseite (B3):** Teile nur noch `zutaten` (links) und `zubereitung` (rechts). `timer` und `geschichte` leiten auf `zutaten` bzw. `zubereitung` um (Router-Kompatibilität in `src/book`, `src/core/router.ts` nicht ändern; Umleitung im Buch-Renderer). Links: Foto als eingeklebtes Polaroid, **Flagge + Land** (Flagge aus `flag-icons`: `import.meta.glob('/node_modules/flag-icons/flags/4x3/*.svg', { query:'?url', import:'default' })` oder ein schlanker Helfer, nur die benutzten Flaggen im Build; `Rezept.herkunft` kann bei alten Daten fehlen, dann ohne Flagge), Portionen, Zutaten, Plaketten, **eingeklebte Notiz** mit Geschichte und Elfentipp. Rechts: Zubereitung. Die Timer-Bedienung dort baut audio parallel (Auftrag 023, Funktion `ablaufAnzeige(rezept, el)` aus `src/timer`). Bis dahin bleiben deine Eieruhr-Knöpfe. Lege einen klaren Container `<section class="rz-ablauf">` oben auf der Zubereitungsseite an, den audio füllt.
5. **Desktop-Hintergrund:** Der Holztisch aus 015 und die Werkbank von fx werden durch die Hütte (`#huette`, world, Auftrag 022) ersetzt. Prüfe, dass dein Buch transparent auf `#huette` liegt (kein eigener Vollflächen-Hintergrund mehr). Gibt es `#huette` nicht, bleibt der bisherige Tisch als Fallback.

## Abnahme
Checkliste 1–5 je mit GPU-Bild (Handy, Tablet quer, Desktop). Verblindeter A/B (`tests/tools/ab-paar.py`) Einband, Zutaten- und Zubereitungs-Doppelseite gegen den Stand `83f07cb`, Frage: „Welches Bild wirkt mehr wie ein altes, viel benutztes Kochbuch auf einem Hüttentisch – und ist dabei gut lesbar?“. Übernahme bei ≥ 2 von 3 „nachher“ **und** Lesbarkeits-Messung bestanden. `tests/buch.mjs`, `tests/rezept.mjs` angepasst und grün.

## Besitz
`src/book/**`, `src/styles/buch.css`, `src/rezept/**`, `src/styles/rezept.css`, `tests/buch.mjs`, `tests/rezept.mjs`. NICHT `src/deko` (fx 024: Lichterkette, Schnee, Elf), `src/timer` (audio 023), `src/huette` (world 022).

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `engine-altbuch`.
