# 03 · KI-Nachweis: Logs und Asset-Register

Der Wettbewerb verlangt einen KI-Nachweis, sonst zählt die Abgabe nicht. Wir liefern mehr als einen Screenshot,
nämlich eine **lückenlose Spur**:

```
Auftraggeber-Nachricht ──► docs/GESPRAECH.md (wörtlich)
        │
        ▼
Lead-Entscheidung ───────► runde-N/ai-log/00-lead.md (Eintrag NNN)
        │
        ▼
Auftrag an Spezialist ───► 00-lead.md (Briefing wörtlich) + runde-N/ai-log/prompts/<auftrag>.md
        │
        ▼
Arbeit des Spezialisten ─► runde-N/ai-log/0X-<rolle>.md (Einträge mit Prompt/Modell/Ergebnis/Beleg)
        │                  runde-N/ai-log/assets.jsonl (jede erzeugte Datei mit sha256)
        ▼
Commit ──────────────────► Trailer Agent:/Modell: + Verweis „Log: …#NNN“
        │
        ▼
Abgabe ──────────────────► AI_PROCESS.md (Zusammenfassung) + CREDITS.md (aus assets.jsonl)
```

## Pflichten jedes Agenten
1. **Vor** der Arbeit: Auftrag als Eintrag ins eigene Log, Briefing wörtlich oder als Datei in `prompts/`.
2. **Während** der Arbeit: ein Eintrag je wesentlichem Schritt. Wesentlich ist:
   - eine Generierung (Bild, 3D, Musik, Video)
   - eine Architektur-Entscheidung
   - ein Fehlschlag
   - eine Messung
3. Jede erzeugte oder übernommene Datei: `scripts/ailog.sh asset …`. Das berechnet sha256 und schreibt JSONL.
4. **Nach** der Arbeit: Abschluss-Eintrag mit Ergebnis, erfüllten Abnahme-IDs und Commit-Hash.

## Eintragsformat
Siehe `runde-N/ai-log/README.md`. Kurz:
```
### NNN · YYYY-MM-DD HH:MM CET · Titel
- **Agent/Rolle:** …
- **Modell/Tool:** …
- **Prompt/Auftrag:** … (wörtlich oder Verweis prompts/…)
- **Ergebnis:** …
- **Belege:** Datei:Zeile, Befehl + Ausgabe-Auszug, Commit, Screenshot
```

## Was „wörtlich“ heißt
- Prompts an Bild-, Musik-, 3D- und Video-Generatoren werden **zeichengenau** geloggt, inklusive Parametern (Modell, Größe, Seed).
- Prompts an Spezialisten (Briefings) werden vollständig in `prompts/<NNN>-<rolle>-<thema>.md` abgelegt.
- Roh-Ausgaben (Build-Log, Testprotokoll) kommen nach `_work/<thema>/` und werden nicht committet.
  Der Log-Eintrag enthält den relevanten Auszug.

## Fehlschläge
Sie werden geloggt wie Erfolge: was versucht wurde, die Fehlermeldung und wie es weiterging.
Verworfene Assets bleiben im Register mit `"status":"verworfen"` und werden nicht committet.

## Am Ende jeder Runde
- `scripts/credits.py runde-N-*` erzeugt `CREDITS.md` aus `assets.jsonl`.
- `AI_PROCESS.md` (2–3 Absätze): welche Tools und Modelle, wie vorgegangen, wie viele Agenten.
  Das schreibt der Lead, mit Verweis auf die Logs.
- `docs/ENTSTEHUNG.md` (Repo-Wurzel) wird um die Runden-Chronik ergänzt.

## Screenshots des Auftraggebers
Der Auftraggeber legt Screenshots in `shipitgithub/Screenshots/` ab (Freigabe zur Veröffentlichung: 01.12.2026, GESPRAECH N7). Der Lead
1. prüft sie per `analyze_image` auf sichtbare Geheimnisse (Tokens, Passwörter, unmaskierte IPs),
2. benennt sie nach `JJJJ-MM-TT_HHMM_<inhalt>.png` (Zeit = Dateizeit) und verschiebt sie nach `runde-N-*/docs/ki-nachweis/`,
3. ergänzt die Tabelle in `ki-nachweis/README.md` (Inhalt, sha256) und committet als `docs(rN): …`.

Den Ordner `Screenshots/` selbst **nie** per `git add -A` mitnehmen. Vor jedem Commit `git status -s` prüfen.

## Verbrauch und Kosten (seit HydraHive #862)
Für den KI-Nachweis werden Token und Kosten je Agent und Modell **aus dem Verbrauchswerkzeug** übernommen (nicht geschätzt) und am Rundenende in `AI_PROCESS.md` und `media/POST.md` eingetragen. Ist das Werkzeug nicht verfügbar, liefert der Auftraggeber die Zahlen aus Dashboard bzw. Datamining. Hinweis: Vor #864 waren zwei Kostenanzeigen 10× zu niedrig; ältere Screenshots nicht verwenden.
