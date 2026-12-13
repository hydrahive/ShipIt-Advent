# 014 · KI-Nachweis-Werkzeuge Runde 3: Protokoll-Check, Auftragsindex, Zahlen, CREDITS (M2) – 14.12.2026 01:10 CET
Empfänger: schneekugel-npc · Worktree `_wt/r3-npc-doku` (neu, von main `df83831`), Branch `r3/npc/doku` · Log `03-npc.md`
Abnahme: A2 (Teil), A4

## Ausgangslage
- `scripts/protokoll-check.sh` und `scripts/plattform-protokoll.py` sind für Runde 2 gebaut: Start-Tag fest `r2-m0`, (e) prüft Aufträge eines **Buddys** an den Projekt-Agenten, (g) prüft Nachrichten der Buddy-Session seit 06.12. 18:23.
- **Runde 3 hat keinen Buddy.** Der Auftraggeber schreibt direkt dem Projekt-Agenten (Lead). Der Lead vergibt per `ask_agent` an Spezialisten.
  - Session des Lead-Chats: `01a25003-38cc-7666-b3b4-bbb47a76ea88` (agent_id `6cddbf2c-151f-4556-a62c-ad7d20218d7a`)
  - Runde 3 beginnt mit der Nachricht 2026-12-13 22:46:16 UTC (= 23:46 CET, „runde 3 ist da :“)
  - Nachrichten mit `[Automatische Nachricht von HydraHive` am Anfang stammen vom System, nicht vom Auftraggeber.
- Testlauf heute (`scripts/protokoll-check.sh runde-3-webapp main`): (a) ✅, (c) ✅, (f) ✅; (b) 3 Briefings ohne Verweis, (d) leere Rollen-Logs, (e) und (g) prüfen R2-Daten.

## Ziel
1. **`scripts/protokoll-check.sh` rundenfähig** (R2 muss unverändert grün bzw. gleich bleiben, Standardaufruf ohne Argumente wie bisher):
   - Start-Tag aus dem Ordnernamen ableiten (`runde-3-*` → `r3-m0`).
   - Für Runde 3 **(e) „Aufträge“** statt Buddy: alle `ask_agent`-Aufrufe der Lead-Session seit Rundenstart (`plattform-protokoll.py auftraege`, nur lesend; Ziel-Agent, Delegations-ID 8 Zeichen, Zeit). Jede ID muss im **Auftragsindex** `ai-log/AUFTRAEGE.md` (siehe 2) vorkommen. Fehlgeschlagene Aufrufe (Fehler „Schon 5 Hintergrund-Aufträge …“, keine Delegations-ID) werden als „abgelehnt“ gelistet, nicht als Lücke.
   - **(g)** für Runde 3: Nachrichten des Auftraggebers aus der Lead-Session seit Rundenstart, ohne Systemnachrichten, jeweils wörtlich in `docs/GESPRAECH.md` (gleicher Vergleich wie bisher).
   - Umgebung bzw. Konstanten je Runde in einer kleinen Tabelle oben im Skript (Runde → Start-Tag, Session, Agent, SEIT, Modus buddy|direkt).
2. **`runde-3-webapp/ai-log/AUFTRAEGE.md`** (Auftragsindex, aus der Datenbank erzeugt per `python3 scripts/plattform-protokoll.py index-r3 > …`, erneut ausführbar): Tabelle Nr | Zeit CET | Spezialist | Delegations-ID | Briefing-Datei (`prompts/NNN-*.md`, Zuordnung über die Briefing-Nummer bzw. Pfad im Auftragstext) | Abnahme-IDs | Status (fertig/unvollständig/laufend, aus dem Ergebnis bzw. den Systemnachrichten) | Merge-Commit (aus `git log --merges --grep "(NNN)"`). Damit referenziert jedes Briefing einen Log-Eintrag, (b) wird grün. `_pflicht.md` steht im Index als „gemeinsame Pflichtregeln“.
3. **Rollen-Logs (d):** Logs von Rollen ohne R3-Auftrag (`06-qa.md`, `07-media.md`, ggf. weitere) bekommen einen Eintrag „Rolle in Runde 3 bis <Datum> nicht beauftragt“ bzw. werden vom Check für R3 als „nicht beauftragt“ akzeptiert. Entscheide dich für die ehrlichere Lösung und begründe sie. Keine erfundenen Einträge.
4. **`scripts/r3-zahlen.sh`** nach dem Muster `r2-zahlen.sh` (Commits seit `r3-m0` auf dem Pfad, Trailer-Quote, Agenten, Briefings, Log-Einträge je Rolle, aktive Assets, Suiten, dist-Größe, TS-Zeilen, **Rezepte/Zutaten** aus `npm run test:daten`).
5. **`runde-3-webapp/CREDITS.md`** über `python3 scripts/credits.py runde-3-webapp` plus Abschnitt von Hand: Schriften (Mountains of Christmas Apache-2.0, Caveat und Lora OFL-1.1, über @fontsource), Nährwert-Quellen (aus `src/data/zutaten.ts:1–3`), Hommage „Plätzchen-Klicker“ an *Cookie Clicker* von Orteil (kein Code oder Grafik übernommen), Werkzeuge (Vite, TypeScript, Playwright). Prüfe, ob `credits.py` die R3-Asset-Felder versteht.

## Besitz
`scripts/protokoll-check.sh`, `scripts/plattform-protokoll.py`, `scripts/r3-zahlen.sh`, `runde-3-webapp/ai-log/AUFTRAEGE.md`, `runde-3-webapp/ai-log/06-qa.md`, `07-media.md` (nur Hinweis), `runde-3-webapp/CREDITS.md`, `scripts/credits.py` (nur falls nötig, R1/R2-Ausgabe unverändert). NICHT `docs/GESPRAECH.md` und `ai-log/00-lead.md` (Lead).

## Lieferung
Branch und Hashes. Ausgabe `scripts/protokoll-check.sh runde-3-webapp main` (alle Punkte; was nach dem Merge noch rot wäre, mit Grund) **und** `scripts/protokoll-check.sh` (Standard R2), vorher und nachher gleich. Ausgabe `scripts/r3-zahlen.sh`. Kein Browser nötig.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `npc-doku`. Die Datenbank `/var/lib/hydrahive2/sessions.db` **nur lesend** öffnen (`mode=ro`), nichts daran ändern.
