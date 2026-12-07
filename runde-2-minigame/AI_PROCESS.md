# Wie „Nikolausabend“ entstanden ist

**Werkzeuge.** Das Spiel hat ein Team aus KI-Agenten in **HydraHive2** gebaut.
- **Lead:** Ein Projekt-Agent (Claude Opus 5.5, Anthropic) hält den Auftrag fest, plant, schreibt Briefings, prüft die Ergebnisse und merged.
- **Spezialisten** auf `openai-codex/gpt-6.2-sol`: Welt (Stube, Kamin, Fenster), Realismus (Baum, Kerzen, Finale, Hauch, Sterne), Gameplay (fünf Minispiele), NPC (Schlitten, Katze, Spieluhr, Lichterkette), Audio und UI/FX (Päckchen-Übergang, Titelkarte, Qualitätsregler). Dazu kamen QA/Endabnahme und Bildkritik auf Claude.
- **Assets:**
  - Puzzlebilder: **Gemini 3 Pro Image** (`generate_image`), die Prompts stehen wörtlich in `ai-log/prompts/006-lead-puzzlebilder.md` und `ai-log/assets.jsonl`.
  - Texturen der Stube: Python/Pillow-Skripte (prozedural).
  - Alles Übrige ist im Code erzeugt: Baum, Päckchen, Katze, Schlitten, Nikolaus-Figur (SVG), Geschenkpapier (Canvas).
  - Musik: sieben Arrangements mit **Lyria 3** (`generate_music`) nach gemeinfreien Vorlagen, eins je Szene (Komponisten und Jahre in `docs/HOERPROBE.md`, Prompts wörtlich in `ai-log/prompts/046-audio-soundtrack-lyria.md`); Kaminambiente und Effekte synthetisiert Web Audio im Browser. Die alte Browser-Partitur bleibt über `?musik=synth` als Vergleich.
- **Prüfung der Optik:** Einzelbildbewertung mit **GPT-5** (`analyze_image`). Jeder Prompt und jede Übernahmeregel wurde **vor** der Messung festgelegt (Regel „R-Regel-vorab“).
- **Code:** Three.js 0.187, TypeScript, Vite. Getestet wird mit Playwright in Headless-Chromium: die Logik unter SwiftShader, alles Sichtbare auf einer echten GPU (NVIDIA RTX 5060 Ti, Vulkan).

**Vorgehen.**
- Der Auftrag und die Wünsche des Auftraggebers stehen wörtlich in `docs/AUFTRAG.md` und `../docs/GESPRAECH.md` (N44–N46). Daraus wurden prüfbare Abnahme-Punkte in `docs/ZIEL.md` (T, S, L, N, P, G, A, K).
- Jede Aufgabe ging als schriftliches Briefing an einen Spezialisten, mit Ziel, Besitz (welche Dateien), Vorab-Regel und Abnahme-IDs. Alle Briefings liegen wörtlich in `ai-log/prompts/`.
- Die Spezialisten arbeiten parallel in eigenen Git-Worktrees. Dateibesitz ist getrennt, damit sich niemand gegenseitig überschreibt. Sie committen jeden Schritt und belegen ihn mit Tests, GPU-Bildern und Messwerten.
- Erst danach prüft der Lead, merged und lässt die Browser-Suiten auf `main` laufen. Nach jedem Merge startet die Testseite für den Auftraggeber neu.
- Was die Vorab-Regel nicht erfüllt, wird **nicht** übernommen, auch wenn es gut aussieht. So gingen zum Beispiel Baum-Versuch 2 (Median 6 < 7), Handy-Look 020 (Median 7 < 8), der Kontaktschatten-Versuch 1 (Handy 7 < 8) und die deutlichere Hauch-Zeichnung (Handy-Herz 1/3) nicht in den Stand. Die Branches bleiben als Nachweis.
- Eine Meldung des Auftraggebers („auf dem minipuzzle fehlen noch die bilder und die animationen“, N46) wurde auf der GPU mit frischem Profil nachgestellt. Die Ursache: Eine relative `url()` in einer CSS-Variable wurde gegen `assets/` aufgelöst. Behoben in `631b9bb`, mit Vorher/Nachher-Bildern. Seitdem prüft der Puzzle-Test die tatsächlich aufgelöste Bildadresse.

**Nachweis und Ehrlichkeit.**
- Jede Rolle führt ein Log in `ai-log/*.md` (Prompt, Ergebnis, Modell, Belege). Logs werden nur ergänzt.
- Jeder Commit trägt die Trailer `Agent:` und `Modell:`. Jedes Asset steht mit Werkzeug, Modell, Prompt und sha256 in `ai-log/assets.jsonl`, daraus wird `CREDITS.md` erzeugt (`scripts/credits.py`).
- Pannen sind mitprotokolliert: Testsuiten, die nur unter Last rot wurden, die geteilte Testsperre bei parallelen GPU-Messungen, verworfene Bilder (Schlitten-Puzzlebild: Anatomie der Rentierbeine).

**Zahlen** (erzeugt mit `scripts/r2-zahlen.sh`, Befehle stehen in der Tabelle; Stand siehe unten).

<!-- r2-zahlen:start -->
### Runde 2 aus den Quellen

Git-Zahlen: ab Tag `r2-m0` (Tag-Commit ausgenommen), auf dem Pfad `runde-2-minigame`.

| Kennzahl | Wert | Befehl (Repo-Wurzel) |
|---|---:|---|
| Commits | 304 | `git log --oneline r2-m0..HEAD -- runde-2-minigame \| wc -l` |
| Commits mit Agent- und Modell-Trailer | 304/304 (100.0%) | `git log --format='%x1e%n%(trailers:key=Agent,key=Modell)' r2-m0..HEAD -- runde-2-minigame \| awk '/^\036$/{n++; a=m=0} /^Agent: .+/{a=1} /^Modell: .+/{m=1} a&&m{both++; a=m=0} END{if(n) printf "%d/%d (%.1f%%)\n", both,n,100*both/n; else print "0/0 (n/a)"}'` |
| Verschiedene Agenten (Trailer Agent:, Name vor „/“) | 7 | `git log --format='%(trailers:key=Agent,valueonly)' r2-m0..HEAD -- runde-2-minigame \| sed 's\| */.*\|\|' \| grep -v '^$' \| sort -u \| wc -l` |

| Kennzahl | Wert | Befehl (runde-2-minigame/) |
|---|---:|---|
| Briefings | 44 | `find ai-log/prompts -maxdepth 1 -type f -name '*.md' \| wc -l` |
| Lead-Log (unnummerierte Zusatzabschnitte) | 1 | `awk '/^## /{n++} END{print n+0}' ai-log/00-lead.md` |
| Log-Einträge (00-lead.md) | 22 | `awk '/^### [0-9][0-9][0-9][a-z]? ·/{n++} END{print n+0}' ai-log/00-lead.md` |
| Log-Einträge (01-world.md) | 26 | `awk '/^### [0-9][0-9][0-9][a-z]? ·/{n++} END{print n+0}' ai-log/01-world.md` |
| Log-Einträge (01b-realismus.md) | 25 | `awk '/^### [0-9][0-9][0-9][a-z]? ·/{n++} END{print n+0}' ai-log/01b-realismus.md` |
| Log-Einträge (02-gameplay.md) | 33 | `awk '/^### [0-9][0-9][0-9][a-z]? ·/{n++} END{print n+0}' ai-log/02-gameplay.md` |
| Log-Einträge (03-npc.md) | 23 | `awk '/^### [0-9][0-9][0-9][a-z]? ·/{n++} END{print n+0}' ai-log/03-npc.md` |
| Log-Einträge (04-audio.md) | 13 | `awk '/^### [0-9][0-9][0-9][a-z]? ·/{n++} END{print n+0}' ai-log/04-audio.md` |
| Log-Einträge (05-uifx.md) | 26 | `awk '/^### [0-9][0-9][0-9][a-z]? ·/{n++} END{print n+0}' ai-log/05-uifx.md` |
| Log-Einträge (06-qa.md) | 2 | `awk '/^### [0-9][0-9][0-9][a-z]? ·/{n++} END{print n+0}' ai-log/06-qa.md` |
| Log-Einträge (07-media.md) | 7 | `awk '/^### [0-9][0-9][0-9][a-z]? ·/{n++} END{print n+0}' ai-log/07-media.md` |
| Aktive Assets | 52 | `python3 -c 'import json; print(sum(json.loads(l).get("status") != "verworfen" for l in open("ai-log/assets.jsonl", encoding="utf-8") if l.strip()))'` |
| Testsuiten | 17 | `find tests -maxdepth 1 -type f -name '*.mjs' \| wc -l` |
| Suiten im Gesamtlauf tests/alle.sh (Build + Suiten + Werkzeuge) | 20 | `echo $(( 1 + $(find tests -maxdepth 1 -type f -name '*.mjs' \| wc -l) + $(grep -c '^run [a-z0-9-]* node tests/tools/' tests/alle.sh) ))` |
| dist/ (Byte, apparente Größe) | 7175139 | `if [ -d dist ]; then du -sb dist \| cut -f1; else echo 'fehlt (npm run build)'; fi` |
| TypeScript-Zeilen in src/ | 6685 | `find src -type f -name '*.ts' -print0 \| xargs -0 -r cat \| wc -l` |
Stand: `d748f83`, 07.12.2026 19:20 CET.
<!-- r2-zahlen:end -->

**Verbrauch (HydraHive `usage_report`, Zeitraum „heute“, abgefragt am 2026-12-07 19:20 CET; enthält alle Projekt-Sessions des Tages, Rohdaten `_work/abgabe-r2/usage-1920.json`).**

| Teil | Modell | Aufrufe | Ausgabe-Tokens | Kosten |
|---|---|---:|---:|---|
| Lead und Bildkritik | claude-opus-5-5 | 850 | 891 171 | 100,45 USD |
| Kritik/Recherche | claude-fable-5-2 | 67 | 287 973 | 22,48 USD |
| QA/Recherche/Audio | claude-sonnet-5-5 | 95 | 87 702 | 5,43 USD |
| QA/Recherche | claude-sonnet-5 | 47 | 30 678 | 2,25 USD |
| Umsetzungs-Spezialisten | openai-codex/gpt-6.2-sol | 1 172 | 644 661 (55,9 Mio. Eingabe) | im System **ohne Preis** hinterlegt |
| **Summe (mit Preis)** | | 2 231 | 1 942 185 | **130,62 USD** |

Bilder (Gemini 3 Pro Image), Musik (Lyria 3) und Bildbewertung (GPT-5) laufen über OpenRouter und sind im Bericht nicht enthalten. Die Cache-Trefferquote lag bei 72,2 %.
