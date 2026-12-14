# 018 · Unabhängige Funktions- und Inhaltsprüfung (QA, M2) – 14.12.2026 01:25 CET
Empfänger: schneekugel-endabnahme (Rolle QA, darf nicht committen) · Log: der Lead trägt das Ergebnis in `06-qa.md` ein
Abnahme: R1, R3, R4, R5, P1, P2, Z2, E1, T3, T4

## Ziel
Prüfe den Stand auf main (`3328c94`, Testseite `http://127.0.0.1:18104/`, nur lesend, keinen eigenen Server auf 18104 starten) **wie ein kritischer Nutzer und Fachmensch**: Funktionieren die Kernabläufe, und **stimmen die Inhalte fachlich**? Gestaltung ist nicht Teil dieses Auftrags, sie läuft parallel in 015–017.

### A. Inhalte (Hauptgewicht, Datenquelle `runde-3-webapp/src/data/**`)
1. **Allergene und Unverträglichkeiten:** Prüfe alle 90 Zutaten in `zutaten.ts` gegen die 14 LMIV-Allergene. Gesucht sind gefährliche **Lücken**, also ein Allergen, das fehlt, obwohl es typischerweise drin ist (z. B. Marzipan/Persipan → Nüsse, Schokolade → Milch/Soja, Backpulver/Hirschhornsalz, Zitronat/Orangeat → Sulfite, Oblaten → Gluten, Brühe → Sellerie, Wein/Essig → Sulfite, Margarine → Milch?). Liste jeden Befund mit Datei:Zeile und Korrekturvorschlag. Ein „vegan“-Fehler (z. B. Honig, Butter, Gelatine, Eiweiß) zählt als **kritisch**.
2. **Diabetes-Werte:** Stichprobe 6 Rezepte: KH und zugesetzter Zucker je Stück plausibel (Größenordnung, gegen allgemeines Wissen; z. B. ein Vanillekipferl hat etwa 6–9 g KH)? BE/KE richtig gerechnet (BE = KH/12, KE = KH/10)? Ist das Kennzeichen „≤ 5 g zugesetzter Zucker“ bei Rezepten mit Erythrit bzw. ohne Zucker richtig?
3. **Rezepte fachlich:** Stichprobe 8 Rezepte (je Kategorie mindestens eines): Mengenverhältnisse backbar? Temperaturen und Zeiten realistisch? Schritte vollständig (z. B. Zimtsterne: Eischnee für die Glasur abnehmen)? Rechtschreibung? Skalierung ×0,5 und ×2 sinnvoll gerundet (Eier!)?
4. **Texte:** Geschichte/Brauch sachlich nicht falsch (keine erfundenen Jahreszahlen bzw. Herkunft)? Elfentipps frech, aber nicht falsch?

### B. Abläufe (Browser, eigener Port ≥ 18200 über `tests/tools/browser.mjs` bzw. Lesen auf 18104; Testsperre `tests/tools/mit-sperre.sh`)
5. Suche „platzchen“, „zimt“, „lebkuhen“, „ohne ei“ und Filter-Kombinationen (vegan + ohne Gluten; Diabetes + ohne Nüsse): Trefferzahlen plausibel, keine unpassenden Treffer (Stichprobe gegen `info()`).
6. Rezept → Portionen ×2 → In den Backkorb → zweites Rezept → Einkaufsliste: Summen richtig (eine Zutat händisch nachrechnen), Abhaken bleibt nach Neuladen.
7. Backplan mit 2 Rezepten, 1 Ofen: Prüfe den Plan Schritt für Schritt (Kühlen vor Backen? Ofen nie doppelt?).
8. Timer: 2 Uhren, Tab neu laden, Restzeit stimmt; Ablauf (kurze Uhr 1 min) → Leiste rot.
9. Konami per Tastatur und Touch-Gesten → Nikolaus, Ton startet (Audio-Element spielt), Klicker öffnet und speichert.
10. Offline: Nach erstem Besuch `setOffline(true)` → App und ein besuchtes Rezept laden.
11. Konsole: 0 Fehler auf allen besuchten Seiten (Handy 390×844 Touch und Desktop 1440×900).

## Lieferung
Bericht mit drei Listen: **kritisch** (falsche Allergene bzw. vegan, kaputte Abläufe), **wichtig** (fachlich falsche Werte, unplausible Rezepte), **klein** (Texte, Rundung). Jeder Befund hat Datei:Zeile bzw. Reproduktionsschritte und einen Korrekturvorschlag. Je Abnahme-ID ✅/❌ mit Beleg. Du committest nicht. Die Korrekturen vergibt der Lead an npc (Daten) bzw. die zuständige Rolle.

## Regeln
Skills `bereich-schneekugel` und `shipit-testlauf` laden. Nur lesen und prüfen, keine Änderungen im Repo. Server per PID beenden, nie `pkill -f`. Bilder, falls nötig, nach `shipitgithub/_work/qa/r3-endabnahme/`.
