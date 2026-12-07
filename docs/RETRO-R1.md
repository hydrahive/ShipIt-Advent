# Rückblick Runde 1 „Die Schneekugel“

Stand: 02.12.2026, nach der Veröffentlichung. Grundlage sind die Zahlen aus `runde-1-diorama/ai-log/00-lead.md` (149 Einträge), `docs/GESPRAECH.md` (N1–N38) und `git log` (609 Commits).

## Ergebnis
- Abgabe ca. 16 h vor der Frist, vom Auftraggeber freigegeben und veröffentlicht.
- Alle Nutzermeldungen umgesetzt oder begründet verworfen. Jede steht wörtlich im Protokoll.
- Lückenloser KI-Nachweis:
  - 75 wörtliche Briefings
  - Logs je Rolle
  - 72 Assets mit Prüfsumme
  - Trailer `Agent:`/`Modell:` in jedem Commit
- Arbeitsteilung: GPT-Spezialisten 310 Commits (Umsetzung), Lead (Claude) 265 Commits (Planung, Prüfung, Merge, Log).

## Was gut lief
- **Briefing-Format** (Ziel, Lieferung, Bekanntes, Dateien, Abnahme-IDs): Folgeaufträge brauchten wenig Erklärung.
- **Parallelarbeit** in eigenen Worktrees und Branches: bis zu fünf Spezialisten gleichzeitig.
- **Ehrliche Rücknahmen:**
  - Die Lehmhülle (N34) wurde sofort zurückgenommen.
  - Zwei Boot-Varianten wurden nach vorher festgelegten Zahlen verworfen.
  - Die Spezialisten haben selbst „nicht übernehmen“ empfohlen.
- **Vorher festgelegte Übernahmeregeln** (z. B. „Dorf ≥ 7 oder ≥ 6 und Ausschnitt ≥ 8“) verhinderten Geschmacksdebatten.
- **Kleiner Zuschnitt mit frühem Commit:** Nach den Timeouts kam die Arbeit von X3 und X4 trotz Fristende an.
- **Testsperre:** Es gab keine gegenseitig zerstörten Browserläufe mehr.

## Was schlecht lief

| Problem | Beleg | Folge |
|---|---|---|
| **Der Nutzer fand die sichtbaren Fehler, nicht die Tests** | weiße Fensterbäume, Wandspalten, fehlendes Touch, schwarzes Rechteck (N27–N33) | Jeder dieser Fehler war beim Kaltstart auf echter GPU sichtbar, keiner wurde von einer Suite gefunden |
| **Bildbelege aus dem Software-Renderer** | Lead #129/#130 | Ein Fix, der „belegt dicht“ war, machte die Spalten auf GPU größer (N34) |
| **Mittelwert-Pixeltests** | F1: Mittel 6/255 grün, Kachel-Maximum 115/255 | Der Fehler wäre durchgerutscht |
| **Timeouts der Aufträge (1800 s)** | 4 von 10 N33-Aufträgen, 19 Erwähnungen im Log | Arbeit lag halbfertig im Worktree; der Lead musste sie einsammeln |
| **Testläufe unter Last** | 19× Wiederholung bzw. Timeout | Unsichere Signale, längere Sammelläufe |
| **Headless-Vulkan verliert beim Kaltstart den Kontext** | 077: auch auf einer leeren WebGL2-Seite | 36 Scheinfehler, GPU-Aufnahmen brachen ab |
| **Bildbewertung unzuverlässig** | Modelle mit 404 (gemini-2.5, claude-3-5), Positionsbias im Paarvergleich, Noten 9 ↔ 6 je nach Ausschnitt, Antworten nur „9“ | Bewertungen mussten mehrfach gegengeprüft werden |
| **Merge-Konflikte** | 25 Erwähnungen; z. B. X2/X3 in `cabin-interaction.ts` | Konflikte von Hand gelöst |
| **Lead-Fehler** | 5 im Log: `git add -A`, falscher Worktree, `--ff-only` ohne Prüfung, geschätzte Uhrzeiten, Asset ohne sha256 | Jeweils korrigiert, aber vermeidbar |
| **Veraltete Doku** | „sieben Spezialisten“, veraltete Prüfmodelle in AI_PROCESS, Suitenliste, Trailer-Ziel 60–90 s | Fiel erst bei der Abgabe auf |
| **Gemeinsame Objekte mit Nebenwirkung** | Dorfdunst-Shader veränderte die Hüttenbäume (F1) | Schwer zu finden, weil der Fehler nach dem Kugelbesuch verschwand |
| **Keine echten Geräte** | Touch nur emuliert, kein Safari; N31 kam vom Nutzer | Touch war bis N31 gar nicht gebaut |

## Was in HydraHive fehlt (Vorschläge)
1. **Verbrauchsabfrage als Werkzeug:** Token und Kosten je Session, Agent und Modell, damit der KI-Nachweis echte Zahlen enthält. Bisher nur in der Oberfläche (Datamining, Dashboard).
2. **GPU-Browserdienst:** stabiles WebGL auf echter GPU (virtuelles Display oder headful), mit Screenshot und Video per Werkzeugaufruf. Ohne den Kontextverlust beim Kaltstart, den jedes Projekt sonst selbst umgehen muss.
3. **Bildvergleich-Werkzeug:** A/B-Bilder mit Kachel-Differenz, Masken und Ausschnitten. Kalibrierte Bewertung mit mehreren Durchläufen, Median und verblindeter Reihenfolge statt Einzelurteil.
4. **Aktuelle Modellliste in `analyze_image`:** Der Standard (gemini-2.5-flash) ist abgeschaltet und liefert 404.
5. **Aufträge mit Zwischenstand:**
   - Bei ca. 80 % der Frist automatisch einen Teilbericht anfordern.
   - Bei Timeout den Worktree-Stand (`git log`, `git status`, letzte Logs) mitliefern statt nur „Timeout“.
   - Wartezeit in der Testsperre nicht auf die Frist anrechnen.
6. **Testsperre als Plattformdienst** mit sichtbarer Warteschlange und Lastanzeige.
7. **Datei- bzw. Bereichsreservierung** für parallele Aufträge (wer hält gerade `room.ts`?).
8. **Echte Uhrzeit im Kontext:** Bisher steht dort nur das Datum, und Uhrzeiten wurden geschätzt.
9. **Gerätetests:** echte Mobilgeräte bzw. Safari, z. B. über Federation zu einem Gerät des Nutzers.

## Umsetzung in HydraHive (gemeldet vom Auftraggeber, 02.12.2026 14:44)
| Wunsch aus diesem Rückblick | PR | Commit | Stand beim Lead (14:44) |
|---|---|---|---|
| 4. `analyze_image` mit aktueller Modellliste | #859 | 17439f90 | ✅ geprüft: Aufruf ohne Modellangabe liefert Ergebnis (vorher Standard gemini-2.5-flash → 404) |
| 5. Zwischenstand bei Timeout, Auftrag fortsetzbar | #861 | f04e7ef4 | ⏳ greift beim nächsten Timeout (`resume_token` in `ask_agent` vorhanden) |
| 1. Werkzeug für Verbrauch und Kosten | #862 | 32f30ddb | ✅ seit 14:45 als `usage_report` verfügbar; Zahlen in `runde-1-diorama/AI_PROCESS.md` |
| Nebenfund: Kostenanzeige an zwei Stellen 10× zu niedrig | #864 | 21a99223 | – (Oberfläche) |
| 5. Hinweis bei 80 % der Frist | #865 | 23b89f3d | ⏳ greift beim nächsten langen Auftrag |
| 8. Uhrzeit pro Nachricht, Prompt-Cache bleibt | #866 | 4e600f0c | ✅ Nachricht trägt „[Zeit: 2026-12-02 14:44 CET]“, deckungsgleich mit `date` |

Offen aus der Wunschliste: 2. GPU-Browserdienst, 3. Bildvergleich-Werkzeug, 6. Testsperre als Plattformdienst, 7. Dateireservierung, 9. echte Geräte.

## Verbrauch Runde 1 (usage_report, 02.12. 14:45)
- Lead-Session (Claude Opus 5.5): **520,81 USD**; 1,63 Mio. Ausgabe-Tokens; 593 Mio. Cache-Lesungen (95,3 % Treffer); davon heute 58,99 USD.
- GPT-Spezialisten (gpt-6.2-sol): 2 628 Aufrufe, 746 Mio. Eingabe- und 1,07 Mio. Ausgabe-Tokens. Im System ohne Preis.
- Claude Sonnet 5 (Recherche): 25,00 USD in 7 Tagen.
- Medienmodelle (OpenRouter) sind nicht im Bericht.
- **Folgerung:** Der Lead-Kontext ist der Kostentreiber. Bestätigt die Regel „Lead-Kontext entlasten“: Prüfläufe, GPU-Aufnahmen und Bildbewertung an Spezialisten geben; den Lead für Runde 2 in einer **neuen Session** starten, mit `RETRO-R1.md` und den Abläufen als Übergabe statt des alten Verlaufs.
- Offene Frage an HydraHive: Abfrage je Spezialisten-Session bzw. je Projekt (bisher nur Gesamt und aktuelle Session) und Preis für gpt-6.2-sol.

## Neue Regeln (ab Runde 2, übernommen am 02.12. in `docs/workflows/01, 02, 04, 05, 06, 08`)
- **R-GPU:** Sichtbare Änderungen werden nur mit Bildern von echter GPU abgenommen, aufgenommen mit `tests/tools/gpu-page.mjs`. SwiftShader nur für Logik.
- **R-Kachel:** Bildvergleiche per Kachel-Maximum, nie per Bildmittelwert.
- **R-Kaltstart:** Nach jedem Merge ein Rundgang „wie der Nutzer“ auf GPU: frischer Start, Fenster, Wände, Startbild, Handy-Format.
- **R-Zuschnitt:** Aufträge höchstens ca. 20 min Umsetzung, Commit nach jedem Schritt, Belege danach.
- **R-Besitz:** Jede Datei gehört höchstens einem laufenden Auftrag. Überschneidungen nennt der Lead im Briefing.
- **R-Regel-vorab:** Bei kosmetischen Punkten Zahlen für die Übernahme vorher festlegen, höchstens zwei Versuche.
- **R-Kein-Teilen:** Materialien und Shader nicht zwischen Szenen teilen, wenn eine Szene sie verändert. Sonst Kopie anlegen.
- **R-Lead-Git:** Nie `git add -A`; nach `merge`/`--ff-only` den Rückgabewert prüfen; Assets nur über `scripts/ailog.sh asset`.
- **R-Zeit:** Uhrzeiten nur aus `date`, nie schätzen.
- **R-Doku-Zahlen:** Zahlen in POST, AI_PROCESS und README (Agenten, Commits, Modelle) per Skript aus den Quellen erzeugen, nicht von Hand.

## Hinweis des Auftraggebers: fertige Modelle
Den Nikolaus hätte man auch fertig nehmen können: https://grab3d.com/models/characters/santa-claus/ (CC0, geriggt mit Lauf- und Rennanimation). Grab3D steht jetzt als bevorzugte CC0-Quelle in `docs/workflows/04`, mit Budgethinweis (Originale 12–25 MB, 300k–800k Dreiecke, vor dem Einbau reduzieren).

## Ablauf verbessern
- **Gerätematrix in ZIEL von Anfang an** (Desktop, Handy, Tablet; Chrome, Firefox, Safari). Touch war als COULD eingeplant, der erste echte Test war die Frau des Auftraggebers.
- **QA-Rolle auf GPU** statt nur Suiten: Ein Spezialist spielt nach jedem Merge den Kaltstart durch und vergleicht mit dem letzten Stand.
- **Medien erst nach dem Inhaltsstopp:** In Runde 1 wurde ein Medienauftrag abgebrochen und zweimal neu gerendert.
- **Lead-Kontext entlasten:** Merges und Sammelläufe macht der Lead; GPU-Bildprüfung und Aufnahmen gehen an einen QA- bzw. Medien-Spezialisten.
- **Testinfrastruktur vor Inhalten:** GPU-Helfer, Kachelvergleich und Kaltstart-Rundgang zu Beginn bauen (M0), nicht nachts während der Nutzerrunde.
- **Nutzer-Feedback früher einholen:** Die wertvollsten Meldungen (N27–N33) kamen spät. Eine Testseite mit kurzer Prüfliste für den Auftraggeber schon ab M1.

## Nachtrag Runde 2 (07.12.2026, Auftraggeber N53–N55): Außendarstellung
> „das saubere drumherum in git fehlt“ – „für mich ist nicht lokal das ausschlaggebende für mich ist das ergebnis der aufgabe und git wichtig.“

- **Fehler:** Runde 2 war gebaut und lokal geprüft, aber README, Status, Demo-Link, Changelog, Tag und Release standen öffentlich nicht auf dem Niveau von Runde 1 („bereit zur Freigabe: lokal fertig“).
- **Ursache:** Abnahmen prüften den lokalen Stand und die Testseite; die Außendarstellung hatte keine eigene Checkliste und kein Vorbild-Abgleich mit Runde 1.
- **Neue Regel R-Öffentlich:** Maßstab ist der öffentliche GitHub-Stand. Vor jeder Abnahme werden README/Status/Demo-Link/Changelog/Release/Tag gegen die zuletzt abgegebene Runde geprüft – Checkliste „Repo-Außendarstellung“ in [`workflows/07-release-und-abgabe.md`](workflows/07-release-und-abgabe.md), Link-Prüfung gegen den öffentlichen Stand mit `scripts/links-oeffentlich.py`.
