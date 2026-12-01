# Arbeitsabläufe – Übersicht

Diese Abläufe gelten für **alle Runden** und **alle Agenten** (Lead und Spezialisten). Sie sind so geschrieben, dass
ein neuer Agent nur diese Seiten lesen muss, um korrekt mitzuarbeiten.

| Nr | Ablauf | Wann lesen |
|---|---|---|
| [01](01-gesamtablauf.md) | Gesamtablauf einer Runde (Eingang → Abgabe) | immer zuerst |
| [02](02-git.md) | Git: Branches, Commits, Merges, Tags | vor jedem Commit |
| [03](03-ki-nachweis.md) | KI-Nachweis: Logs und Asset-Register | vor jeder Arbeit |
| [04](04-assets-und-lizenzen.md) | Assets erzeugen, prüfen, registrieren | vor jeder Bild-/3D-/Audio-Erzeugung |
| [05](05-agenten-auftraege.md) | Aufträge an Spezialisten: Briefing, Prüfung, Übergabe | Lead, und Spezialisten zum Verständnis |
| [06](06-qa-und-testseite.md) | QA, Playwright-Tests, Testseite | vor jedem Meilenstein |
| [07](07-release-und-abgabe.md) | Feature-Freeze, Build, Release, Discord-Abgabe | ab Freeze |
| [08](08-neue-runde.md) | Neue Runde anlegen (Runde 2–4) | sonntags 18:00 |

## Grundsätze
1. **Nichts ohne Spur.** Jede Datei im Repo lässt sich über Commit-Trailer, `ai-log/*.md` und `ai-log/assets.jsonl`
   auf Agent, Modell, Prompt und Zeitpunkt zurückführen.
2. **Nur anhängen.** Logs werden nie umgeschrieben. Korrekturen sind neue Einträge, die auf den alten verweisen.
3. **Lauffähig vor schön.** Erst Durchstich, dann Schichten. Was zum Freeze nicht stabil ist, wird abgeschaltet.
4. **Prüfbar.** Jede Aufgabe verweist auf Abnahme-IDs in `runde-N-*/docs/ZIEL.md`. Fertig heißt: ✅ mit Beleg.
5. **Sicherheit.** Keine Geheimnisse ins Repo, keine globalen Installationen, keine Fremd-Downloads außer npm-Pakete
   im Projektordner. Gesperrte Befehle werden als Blocker gemeldet, nicht umgangen.
