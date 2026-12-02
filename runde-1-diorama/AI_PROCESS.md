# Wie „Die Schneekugel“ entstanden ist

**Werkzeuge.** Das Spiel hat ein Team aus KI-Agenten in **HydraHive2** gebaut.
- **Lead:** Ein Projekt-Agent (Claude von Anthropic) plant, schreibt Briefings, prüft Ergebnisse, merged und deployt.
- **Spezialisten:** zehn Rollen: Engine/Gameplay, Welt, Realismus, NPC, Audio, UI/FX (auf `openai-codex/gpt-6.2-sol`) sowie zwei Recherche-Agenten, Kritik und Endabnahme (Claude).

Assets kamen von Medienmodellen:
- Texturen und Vorlagen: **Gemini 3 Pro Image** über `generate_image`
- 3D-Figuren: ein lokales **Bild→3D**-Backend (ComfyUI), das Bilder in GLB-Modelle umwandelt
- Musik: **Lyria 3**, eigene Arrangements gemeinfreier Weihnachtsmelodien
- Prüfung der Optik: Einzelbewertung jedes Bildes mit **GPT-5** (Bildanalyse) plus Pixelmessung. Paarvergleiche wurden wegen eines Positionsfehlers des Modells verworfen.

Code: Three.js, TypeScript und Vite. Getestet wird mit Playwright in Headless-Chromium: Logik unter SwiftShader, sichtbare Änderungen auf echter GPU (NVIDIA, Vulkan).

**Vorgehen.**
- Der Lead hat den Auftrag zuerst wörtlich festgehalten (`docs/AUFTRAG.md`) und daraus prüfbare Abnahme-Punkte gemacht (`docs/ZIEL.md`).
- Jede Aufgabe ging als schriftliches Briefing an einen Spezialisten. Das Briefing nennt Ziel, Lieferumfang, Bekanntes, Verbote und Abnahme-IDs. Alle Briefings liegen wörtlich in `ai-log/prompts/`.
- Spezialisten arbeiten in eigenen Git-Worktrees und Branches, committen je Schritt und belegen ihr Ergebnis mit Tests, Screenshots und Messwerten.
- Erst danach prüft der Lead, merged und lässt alle Browser-Testsuiten (zuletzt neun) auf `main` laufen.
- Nach dem Feedback des Auftraggebers (Nachricht N8: Rentier-Textur, Schlitten-Steuerung, Nebel, Gangbewegung, Nikolaus-Arme) wurde jeder Punkt einzeln als Fehler behandelt und mit Vorher-Nachher-Bildern belegt.
- Für den Fotorealismus gab es Recherche-Dossiers (`docs/recherche/`). Die Arbeit lief in kleinen Etappen: Kugel, Dorf-Materialien, Licht, Schnee, Figuren, Innenräume, Kamera-Look.
- Weil Einzelnoten der Bildmodelle stark schwanken, wird jede Verbesserung zusätzlich mit einem **Paarvergleich mit vertauschten Seiten** belegt (Skill `realismus-bewertung`, Skript `tests/tools/r9-shots.mjs`).

**Nachweis und Ehrlichkeit.**
- Jede Rolle führt ein Log in `ai-log/*.md` mit Prompt, Ergebnis, Modell und Belegen. Logs werden nur ergänzt, nie umgeschrieben.
- Jeder Commit trägt die Trailer `Agent:` und `Modell:`. Jedes Asset steht mit Modell, Prompt und Prüfsumme in `ai-log/assets.jsonl`.
- Die Nachrichten des Auftraggebers stehen wörtlich in [`../docs/GESPRAECH.md`](../docs/GESPRAECH.md), die Chronik in [`../docs/ENTSTEHUNG.md`](../docs/ENTSTEHUNG.md).
- Pannen sind mitprotokolliert: Werkzeug-Schleifen von Spezialisten, liegengebliebene Testserver, die einen alten Build prüften, Konflikte beim Mergen. Zu jeder Panne steht die Lehre daneben, etwa der Port-Wächter für alle Tests.
- Offene Ziele bleiben offen. Der Fotorealismus erreicht in der Bildanalyse je nach Modell und Ansicht etwa 4–7 von 10, nicht überall die angestrebten 7. Das ist in `docs/STATUS.md` so vermerkt.

**Umfang bis zur Abgabe.** 609 Commits, 75 wörtlich abgelegte Briefings (`ai-log/prompts/`), 148 Einträge im Lead-Log (`ai-log/00-lead.md`), 72 registrierte Assets mit Prüfsumme (`CREDITS.md`). Jede Nutzermeldung steht wörtlich im Gesprächsprotokoll (`../docs/GESPRAECH.md`), auch die Fehler des Leads und ihre Korrekturen.

**Verbrauch (HydraHive `usage_report`, abgefragt am 02.12.2026 14:45 CET, nach Fix #864).**

| Teil | Modell | Aufrufe | Tokens | Kosten |
|---|---|---|---|---|
| Lead (diese Projekt-Session) | Claude Opus 5.5 | – | 1,63 Mio. Ausgabe, 593 Mio. aus dem Cache gelesen (95,3 % Cache-Treffer), 3 716 ungecachte Eingabe | **520,81 USD** |
| Sechs Umsetzungs-Spezialisten | openai-codex/gpt-6.2-sol | 2 628 | 746 Mio. Eingabe, 1,07 Mio. Ausgabe | im System **ohne Preis** (kein Wert hinterlegt) |
| Recherche-Spezialisten | Claude Sonnet 5 | 755 | 0,63 Mio. Ausgabe | 25,00 USD (7 Tage, nicht sicher nur dieses Projekt) |
| Bilder, Musik, Bildanalyse | Gemini 3 Pro Image, Lyria, GPT-5 über OpenRouter | – | – | nicht im Bericht, siehe OpenRouter-Konto |
| Bild→3D | lokales ComfyUI | – | – | keine API-Kosten |

Mit Abstand der größte Kostenposten ist der Lead. Er hält den ganzen Projektverlauf im Kontext und liest ihn bei jedem Schritt erneut, fast vollständig aus dem Zwischenspeicher. Die Spezialisten verarbeiten mehr Tokens, sind aber ohne Preis erfasst.
