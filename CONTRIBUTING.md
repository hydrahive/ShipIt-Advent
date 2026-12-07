# Mitarbeiten – die Kurzfassung

Ausführlich: [`docs/workflows/`](docs/workflows/README.md). Diese Seite ist der Spickzettel.

1. **Einrichten:** `scripts/setup-repo.sh "<Agent-Name>" <rolle>`
2. **Branch/Worktree:** `git worktree add ../_wt/rN-<rolle>-<thema> -b rN/<rolle>/<thema> main` (N = Nummer der Runde)
3. **Vor der Arbeit:** Auftrag ins eigene Log (`runde-N/ai-log/0X-<rolle>.md`), das Briefing wörtlich nach `prompts/`.
4. **Bei jeder Generierung:** Prompt wörtlich loggen, Datei mit `scripts/ailog.sh asset …` registrieren.
5. **Commit:**
   ```
   <typ>(<bereich>): <was>

   <warum>

   Abnahme: <IDs>
   Log: runde-N/ai-log/<datei>#NNN

   Agent: <Name / Rolle>
   Modell: <Modell>
   ```
   Code und Log-Eintrag kommen in denselben Commit. Die Hooks prüfen Format, Größe, Geheimnisse und Asset-Register.
6. **Fertig melden:** jede Abnahme-ID mit ✅ und Beleg (Datei:Zeile, Befehl und Ausgabe, Screenshot), dazu Branch und Commit-Hash.
7. **Nie:**
   - Logs umschreiben (nur anhängen)
   - Geheimnisse committen
   - `node_modules/`, `dist/` oder `_work/` committen
   - global installieren
   - gesperrte Befehle umgehen (stattdessen als Blocker melden)
