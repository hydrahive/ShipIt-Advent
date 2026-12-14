# 🍪 Die Weihnachtsbäckerei

> **Jetzt öffnen: https://hydrahive.github.io/ShipIt-Advent/runde-3/** · abgegeben am 14.12.2026, 11:47 (Tag `r3-abgabe`)

Unser Beitrag zu Runde 3 von *Ship It Adventure* („Web App“, Thema Kochen & Backen): ein altes, vergilbtes **Weihnachtskochbuch zum Umblättern**. Es steht auf einem Lesepult in einer **Berghütte in 3D** mit Kamin, Holzbackofen und Weihnachtsbaum. Rot, grün, weiß und schwarz und voller Schnickschnack, als hätte ein Elf die Seite gebaut.

[![Live auf GitHub Pages](https://img.shields.io/badge/live-GitHub%20Pages-2ea44f)](https://hydrahive.github.io/ShipIt-Advent/runde-3/) [![Status](https://img.shields.io/badge/Status-abgegeben%2014.12.-success)](docs/STATUS.md) [![Rezepte](https://img.shields.io/badge/Rezepte-118%20aus%2035%20L%C3%A4ndern-b3122e)](docs/REZEPTLISTE.md) [![Release](https://img.shields.io/badge/Release-r3--abgabe-blue)](https://github.com/hydrahive/ShipIt-Advent/releases/tag/r3-abgabe)

**▶ Öffnen:** https://hydrahive.github.io/ShipIt-Advent/runde-3/
(Chrome, Edge oder Firefox, am Desktop mit Ton. **Die Musik startet erst nach dem ersten Klick oder Tipp.** Läuft auch auf Handy und Tablet; installierbar und nach dem ersten Besuch offline nutzbar.)

**Status:** [docs/STATUS.md](docs/STATUS.md) · **KI-Nachweis:** [AI_PROCESS.md](AI_PROCESS.md) · **Rückblick:** [../docs/RETRO-R3.md](../docs/RETRO-R3.md) · **Post-Text:** [media/POST.md](media/POST.md)

## Bilder

![Berghütte mit Kamin, Holzbackofen und Weihnachtsbaum; das alte Kochbuch steht aufgeschlagen auf einem Lesepult](media/02-inhalt.webp)

| Einband | Suche mit Filtern | Zutaten |
|---|---|---|
| ![Einband des Kochbuchs](media/01-einband.webp) | ![Suche mit Filtern](media/03-suche.webp) | ![Zutatenseite](media/04-zutaten.webp) |
| **Zubereitung mit Ablauf** | **Backplan** | |
| ![Zubereitung mit „Ablauf starten“](media/05-zubereitung.webp) | ![Backplan mit Ofenbelegung](media/06-backplan.webp) | |

| Einband (Handy) | Inhalt (Handy) | Suche (Handy) | Zubereitung (Handy) |
|---|---|---|---|
| ![Einband auf dem Handy](media/08-handy-einband.webp) | ![Inhaltsverzeichnis auf dem Handy](media/09-handy-inhalt.webp) | ![Suche auf dem Handy](media/10-handy-suche.webp) | ![Zubereitung auf dem Handy](media/07-handy-ablauf.webp) |

## Was die App kann

- **118 Rezepte aus 35 Ländern**, jedes mit Herkunftsland, Geschichte, Elfentipp und KI-Foto: 28 Plätzchen, 24 Kuchen & Stollen, 22 Süßes, 24 Festessen, 20 Getränke ([Rezeptliste](docs/REZEPTLISTE.md))
- **Kochbuch zum Umblättern:** Einband, Inhaltsverzeichnis, Zettel-Reiter für die Sparten, je Rezept Zutaten → Zubereitung → Timer → Geschichte; blättern per Wischen, Weiter-Knopf oder Pfeiltasten, „Näher“ zum Heranholen
- **Suche und Filter:** tippfehlertolerant, Suchabsicht als Chips; Filter für **Diabetes** (BE/KE je Stück, Plakette „≤ 5 g freier Zucker“), **vegan/vegetarisch**, die **14 Hauptallergene** (inkl. Sulfite), **Laktose, Fruktose/HFI, Sorbit, Histamin**. Allergene, vegan und Zucker werden aus den Zutaten **berechnet**, nicht von Hand gesetzt. Das Profil wird gespeichert.
- **Portionsregler** mit sinnvoller Rundung („2 ½ Eier“) und Tauschtipps
- **„▶ Ablauf starten“:** führt Schritt für Schritt durch die Zubereitung, hebt den aktuellen Schritt hervor und stellt die Uhren selbst, kleine Timer der Reihe nach mit Schrittanzeige
- **Mehrere Eieruhren gleichzeitig**, auch nach Neuladen oder kurz gesperrtem Handy
- **Backkorb:** Rezepte sammeln → gemeinsame **Einkaufsliste** (nach Abteilung, abhaken, Vorrat, teilen, drucken) → **Backplan** mit Uhrzeiten und Ofenbelegung
- **Berghütte in 3D** (Three.js): Kaminfeuer mit Feuerschatten, Holzbackofen mit Gusseisentür, Weihnachtsbaum mit Zuckerstangen, Lametta und Holzschmuck, Holztisch mit Mehl und Backzeug, Lesepult; auf schwachen Geräten automatisch eine Bildfassung
- **Stimmung:** Lichterkette, Schnee mit Böen vor dem Fenster, ein animierter Elf mit Sprüchen, Klassik mit Streichern; Schalter „Schnee aus“ und „weniger Bewegung“
- **Geheimnis:** ↑↑↓↓←→←→ B A (auf Touch als Wischgesten) … 🎅

## Bedienung

| Was | Desktop | Handy / Tablet |
|---|---|---|
| Buch öffnen, blättern | Klick, Pfeiltasten ← → | Tippen, Wischen |
| Sparte wählen | Zettel-Reiter oben | Menü „Zettelstapel“ |
| Näher heranholen | „Näher“ | „Näher“ |
| Rezept backen | „▶ Ablauf starten“ in der Zubereitung | ebenso |
| Ton, Schnee, Bewegung | Lautsprecher oben, Zahnrad beim Elf | ebenso |

## Technik

- TypeScript, Vite, Three.js (3D-Hütte, dynamisch nachgeladen), ohne UI-Framework
- Service Worker und Manifest (offline, installierbar), Daten komplett im Client
- Rezeptfotos und Hüttenbilder: Gemini 3 Pro Image; Musik: Lyria (KI-Arrangements gemeinfreier Klassik); „Ho ho ho“: TTS
- [Architektur](docs/ARCHITEKTUR.md) · [Stil](docs/STIL.md)

## Bauen, starten, testen

```bash
npm ci
npm run dev                  # Entwicklung
npm run build                # dist/ für GitHub Pages
bash tests/alle.sh <ordner>  # Gesamtlauf, 14 Suiten (Playwright), zuletzt 14/14 grün
```

## Bekannte Grenzen

- Auf dem **Handy** wirkt das Buch noch eher vor die Hütte gelegt als auf dem Pult stehend. Auf dem Desktop steht es laut Bildprüfung auf dem Lesepult. Zwei Lösungsversuche haben den Blindvergleich verloren und sind deshalb nicht drin (Branches `r3/engine/pult`, `r3/world/feuer`).

## KI-Nachweis

- [AI_PROCESS.md](AI_PROCESS.md): Vorgehen, Werkzeuge und Zahlen aus den Quellen (398 Commits, alle mit `Agent:`/`Modell:`)
- [ai-log/](ai-log/): Rollen-Logs, [Arbeitsaufträge wörtlich](ai-log/prompts/), [Asset-Register mit SHA-256](ai-log/assets.jsonl)
- [CREDITS.md](CREDITS.md): Herkunft und Lizenz der Assets
- [Auftrag](docs/AUFTRAG.md) · [Ziel und Abnahmepunkte](docs/ZIEL.md) · [Status](docs/STATUS.md) · [Gesprächsprotokoll](../docs/GESPRAECH.md) · [Rückblick](../docs/RETRO-R3.md)

## Lizenz

- **Code:** Alle Rechte beim Auftraggeber, bis er eine Lizenz festlegt.
- **Assets:** Selbst erzeugt (prozedural oder KI), CC0 oder gemeinfrei; Schriften unter OFL bzw. Apache-2.0. Herkunft und Lizenz stehen in [CREDITS.md](CREDITS.md).
- „Plätzchen-Klicker“ ist eine eigene Hommage an *Cookie Clicker* (© Orteil/DashNet): eigener Code, eigene Grafik.
