# 005 · Easter Egg · Konami → Nikolaus „Ho ho ho!“ → Plätzchen-Klicker (M1/M2) – 14.12.2026 00:30 CET
Empfänger: schneekugel-world · Worktree `_wt/r3-world-egg`, Branch `r3/world/egg` · Log `01-world.md` (Abschnitt Egg)
Abnahme: E1, E2, E3, T4 (Touch)

## Wunsch des Auftraggebers (wörtlich)
> und ein esteregg, wenn man den konami code sucht kommt ein nikolaus macht hohoho und ein spiel geht auf und zwar das webgame coockie clicker.

**Entscheidung des Leads:** Das Original „Cookie Clicker“ (© Orteil/DashNet) lässt sich nicht einbetten (`x-frame-options: SAMEORIGIN`) und darf nicht kopiert werden. Du baust eine **eigene Hommage „Plätzchen-Klicker“**: eigener Code, eigene Grafik, eigene Texte. In den Spiel-Infos steht: „Eine Verbeugung vor *Cookie Clicker* von Orteil (orteil.dashnet.org/cookieclicker)“. Keine Namen, Texte oder Grafiken aus dem Original übernehmen.

## Ziel
1. **`src/egg/konami.ts`:** erkennt ↑↑↓↓←→←→ B A über die Tastatur (B und A groß wie klein). **Touch:** Wischgesten oben, oben, unten, unten, links, rechts, links, rechts (≥ 40 px, auf der ganzen Seite), danach ein Tipp auf einen kleinen „B“- und einen „A“-Stern. Beide erscheinen erst nach der 8. richtigen Geste, unauffällig in den Ecken der Seite. Zwischen den Eingaben liegt höchstens 4 s. Wichtig: Das Wischen nach links und rechts **blättert** im Kochbuch. Die Erkennung lauscht passiv (`passive: true`, kein `preventDefault`), damit das Buch die Gesten weiter erhält. Dass dabei geblättert wird, ist in Ordnung. Treffer → `emit('egg:konami')`. Debug: `window.__R3__.egg.ausloesen()`.
2. **Nikolaus-Auftritt** (`src/egg/nikolaus.ts`, Ebene `#egg` z 100): Der Bildschirm dunkelt ab, Schnee wirbelt, der Nikolaus (`public/bilder/figuren/nikolaus.webp`, **erzeugst du selbst**, siehe unten) springt mit Federung herein, lacht, wackelt im Takt und eine Sprechblase „Ho ho ho!“ erscheint. Dazu spielt **`public/audio/hohoho.mp3`**. Die Rohdatei liegt fertig im Hauptcheckout unter `/var/lib/hydrahive2/workspaces/projects/01a22ec0-a762-770c-9966-c6837da0ad0a/shipitgithub/_work/assets/r3-hohoho/hohoho-tts-standard.wav` (vom Lead mit `generate_speech` erzeugt, Text „Ho ho ho! Ho ho ho! Frohe Weihnachten!“, 2,6 s, 22 kHz mono). Kopiere sie, mache sie per ffmpeg tiefer und wärmer (etwa `asetrate`/`atempo` −3 bis −4 Halbtöne, leichter Hall), schneide auf „Ho ho ho!“ oder lass „Frohe Weihnachten!“ dran, wenn es passt. Ausgabe als mp3 mit 64–96 kbit, ≤ 60 KB. Registrieren als Asset (Rohdatei: Tool `generate_speech`, Agent Lead; Bearbeitung durch dich mit ffmpeg-Befehl wörtlich). Danach öffnet ein **Zoom-Übergang aus dem Sack des Nikolaus** das Spiel.
3. **Plätzchen-Klicker** (`src/egg/klicker/**`), Vollbild-Overlay im Elfen-Stil (Farben aus `basis.css`, Klassen laut `docs/STIL.md`, sobald vorhanden; die Stil-Rolle arbeitet parallel):
   - Großes Plätzchen (Bild `public/bilder/deko/plaetzchen-gross.webp`). Klick bzw. Tipp gibt +1, dazu Quetsch-Animation, eine hochfliegende „+1“-Zahl und Krümel-Partikel (Canvas).
   - Zähler „Plätzchen“ und „pro Sekunde“, große Zahlen lesbar formatiert („1,2 Mio.“)
   - **≥ 6 Helfer** mit steigenden Preisen (Faktor 1,15): Backelf, Backofen, Rentier-Lieferdienst, Lebkuchenhaus, Plätzchenfabrik, Nikolaus-Schlitten. Jeweils mit Symbolbild, Anzahl und Ertrag. Dazu 3–5 Upgrades („Zimt-Turbo: Klicks ×2“ …)
   - **Goldenes Plätzchen** erscheint alle 60–180 s irgendwo für 10 s. Antippen gibt einen Bonus (×7 für 30 s bzw. Sofortgewinn).
   - Spielstand in `localStorage` über `load`/`save` mit `KEYS.klicker` aus `src/core/store.ts`. Beim Wiederkommen gibt es Offline-Ertrag (max. 8 h, 50 %).
   - Kleine Erfolgs-Meldungen (100, 1000, 1 Mio. Plätzchen …), Klick-Geräusch (Web Audio, kurz, abschaltbar). Knopf ✕ „Zurück zum Kochbuch“ und Esc.
   - Handy hochkant: Plätzchen oben, Helfer-Liste darunter scrollbar. Desktop: dreispaltig.
4. **Grafiken selbst erzeugen** mit `generate_image` (`transparent: true`, Modell `google/gemini-3-pro-image-preview`, bei schlechter Freistellung `openai/gpt-5-image`), Prüfung mit `analyze_image`, höchstens 2 Versuche je Bild:
   - `public/bilder/figuren/nikolaus.webp`: freundlicher, rundlicher Nikolaus in Rot-Weiß, lacht mit offenem Mund, ganze Figur, Sack über der Schulter, **keine bekannte Marke oder Figur**, ≤ 700 px hoch, ≤ 100 KB
   - `public/bilder/deko/plaetzchen-gross.webp` (rundes, verziertes Butterplätzchen in Draufsicht, 512², ≤ 60 KB), `deko/goldplaetzchen.webp`, 6 Helfer-Symbole `deko/helfer-{elf,ofen,rentier,lebkuchenhaus,fabrik,schlitten}.webp` (256², ≤ 20 KB)
   - Rohbilder aus `generated/` sofort nach `<worktree>/_work/assets/r3-egg/`. Jedes Bild mit Prompt wörtlich registrieren.
   - Reihenfolge: zuerst Code mit Platzhaltern (Emoji bzw. CSS) committen, dann die Bilder.

## Besitz
`src/egg/**`, `public/bilder/figuren/nikolaus.webp`, `public/bilder/deko/**`, `public/audio/hohoho.mp3`, `tests/egg.mjs`.

## Lieferung
Branch und Hashes. `tests/egg.mjs`: (a) Tastatur-Konami → Nikolaus sichtbar → Spiel offen; (b) Touch-Gesten plus B/A-Sterne (hasTouch 390×844) → Spiel offen; (c) 50 Klicks → Zähler 50, einen Helfer kaufen → pro Sekunde > 0, neu laden → Stand bleibt; (d) Esc schließt; 0 Konsolenfehler. **GPU-Bilder:** Nikolaus-Auftritt, Klicker Handy und Desktop, goldenes Plätzchen (per Debug erzwingen). `transcribe_audio` von hohoho.mp3, Text wörtlich im Bericht.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md` (wörtlich mitgeschickt), `<thema>` = `world-egg`.
