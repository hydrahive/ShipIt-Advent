# 009 · Rezeptseiten Zutaten, Zubereitung, Geschichte + Kochbuch-Feinschliff (M1/M2) – 14.12.2026 00:55 CET
Empfänger: schneekugel-engine · Worktree `_wt/r3-engine-rezept` (neu, von main `f41bcd7`), Branch `r3/engine/rezept` · Log `02-gameplay.md`
Abnahme: K3, R3 (Anzeige BE/KE), R7, P1 (Regler), K1 (Feinschliff), T4

## Wunsch des Auftraggebers (wörtlich)
> wie ein kochbuch mit umblättern, eine seite zutaten, eine seite zubereitung und eine seite timer so in der art entweder wischen oder weiter knopf

## Ziel A – `src/rezept/**` (`init()` registriert `'rezept'`)
Auf main ist alles integriert (dein Kochbuch, Daten, Suche, Timer, Ton, Egg, Deko). Für die Route `rezept` steht in `src/main.ts` ein **Übergangs-Renderer**: `timer` → `rezeptTimerSeite(rezept, el)` aus `src/timer`, sonst Platzhalter. Du ersetzt ihn mit `src/rezept/index.ts` (`registriere('rezept', …)`). `teil === 'timer'` reichst du an `rezeptTimerSeite` weiter. Den Übergangs-Renderer in `main.ts` entfernt der Lead beim Merge. Lokal darfst du ihn zum Testen auskommentieren (nicht committen).
1. **Zutaten** (`#/rezept/<id>/zutaten`): Titel (`.zuckerguss`), Untertitel, Rezeptfoto `./bilder/rezepte/<id>.webp` als eingeklebtes Polaroid (leicht gedreht, Klebestreifen). Dazu **Portionsregler** (− / Menge / +, „40 Stück“ bzw. „1 Kuchen“ bzw. „4 Portionen“) → `skaliere(r, faktor)` und `format(menge, einheit, z)`, Gruppen (`gruppe`) als Zwischenüberschriften. **Allergen- und Ernährungs-Symbole** aus `info(r)`: 🌱 vegan, Allergene mit `ALLERGEN_NAMEN`, Unverträglichkeiten, als gut lesbare Plaketten (≥ 14 px, Kontrast AA). Nährwert-Kasten: KH, Zucker, **BE und KE je Stück**, „für Diabetes geeignet (≤ 5 g zugesetzter Zucker)“ bzw. nicht, dazu `HINWEIS`. **Tauschtipps** `tauschTipps(r, aktuellerFilter())` (aus `src/suche`) als `.zettel` des Elfen. Passt das Rezept nicht zum Profil (`passtProfil(id)`), erscheint oben ein deutlicher, freundlicher Hinweis („Enthält Nüsse – passt nicht zu deinem Profil“). Knopf **„In den Backkorb“**: Die Backkorb-API entsteht parallel (`src/planer/korb.ts`, `inKorb(id, faktor)`, Branch r3/world/planer). Rufe sie über `(window as any).__R3__?.planer?.korb?.inKorb` auf und blende den Knopf aus, wenn sie fehlt (kein statischer Import, damit der Build ohne Planer nicht bricht). Der Lead stellt beim Merge auf einen Import um.
2. **Zubereitung** (`…/zubereitung`): nummerierte Schritte in Handschrift-Optik. Schritte mit `minuten` zeigen einen Eieruhr-Knopf „⏲ 12 min“ → `starte(timerName ?? 'Schritt n', minuten, id)` aus `src/timer` (statischer Import ok, ist gemergt), Bestätigung als Toast. Ofen-Plakette (🔥 180 °C Ober-/Unterhitze). Antippen hakt einen Schritt ab (nur für die Sitzung).
3. **Geschichte & Tipp** (`…/geschichte`): großes Foto, `geschichte`, `elfentipp` als Klebezettel, Stempel „Elfen-geprüft“, Schwierigkeit als Lebkuchen-Sterne, Gesamtzeit.
4. Doppelseite: Zutaten | Zubereitung und Timer | Geschichte (wie `doppelseiten()`). Handy: einzeln. **Auf jeder Seite passt der Inhalt oder scrollt sichtbar** (eigener Scroll-Container mit weichem Ausblenden am unteren Rand und Scroll-Hinweis, nie hart abgeschnitten).

## Ziel B – Feinschliff Kochbuch (`src/book/**`, `buch.css`) aus der Lead-Bildkritik `_work/qa/r3-rundgang-1/`
- Listen am Seitenende **hart abgeschnitten** (Inhalt S. 2 „Spitzbuben“, Timer-Karten S. 9): Seiten-Container scrollbar machen, mit Fade und Scroll-Hinweis. Gilt für alle Seiten, die das Buch rahmt.
- Einband: **zweite grüne Schleife** oben ohne Band entfernen (eine Schleife unten reicht). Unter dem Titel sitzt ein winziges Goldsymbol, das wie ein Fehler aussieht: vergrößern zu einem Ornament oder entfernen. Den Titel größer und kräftiger setzen.
- Reiter: Den **aktiven Reiter** deutlich hervorheben (herausgezogen, hell). Inhalt und Suche liegen auf derselben Doppelseite. Das ist gewollt, aber der aktive Reiter muss zeigen, wo man ist.
- Inhaltsverzeichnis: Rezepte, die nicht zum Profil passen (`passtProfil` aus `src/suche`), werden gedimmt mit kleinem Symbol (R6) und aktualisieren sich auf `'filter'`.

## Besitz
`src/rezept/**`, `src/styles/rezept.css`, `src/book/**`, `src/styles/buch.css`, `tests/rezept.mjs`, `tests/buch.mjs`. NICHT: `src/timer`, `src/suche`, `src/deko` (die Elf-Sprechblase macht fx parallel), `src/main.ts`.

## Lieferung
Branch und Hashes. `tests/rezept.mjs` (SwiftShader, hasTouch 390×844, 1440×900): vanillekipferl Zutaten → Regler + → Mengen ändern sich (gegen `skaliere`), Symbole vorhanden, Zubereitung → Eieruhr-Knopf startet Timer (`window.__R3__.timer` bzw. Timer-Leiste sichtbar), Wischen Zutaten → Zubereitung → Timer → Geschichte, Profil „ohne Nüsse“ → Hinweis bei zimtsterne; 0 Konsolenfehler. `tests/buch.mjs` bleibt grün. **GPU-Bilder** (Handy + Desktop): Zutaten, Zubereitung, Geschichte, Einband, Inhalt mit Scroll-Fade.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `engine-rezept`.
