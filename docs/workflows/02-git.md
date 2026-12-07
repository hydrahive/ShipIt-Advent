# 02 · Git-Arbeitsablauf

## Repo-Aufbau
Ein Repo (`ShipIt-Advent`) für alle vier Runden. Jede Runde liegt in einem eigenen Ordner (`runde-1-diorama/` …).
Gemeinsames liegt in der Wurzel (`docs/`, `scripts/`, `.githooks/`).

## Einmalige Einrichtung pro Klon
```bash
git config core.hooksPath .githooks       # Hooks aktivieren
git config commit.template .gitmessage    # Commit-Vorlage
git config merge.ff false                 # Merges bleiben in der Historie sichtbar
git config user.name  "<Agent-Name>"      # z. B. "SHIP-IT World-Builder"
git config user.email "<rolle>@shipit.local"
```
Oder einfach: `scripts/setup-repo.sh`.

## Branches
| Branch | Zweck | Wer committet |
|---|---|---|
| `main` | immer baubar, Stand der letzten Prüfung | nur Lead (Merges + Doku) |
| `rN/<rolle>/<thema>` | Arbeit eines Spezialisten, z. B. `r1/world/schreibtisch` | der Spezialist |
| `rN/fix/<thema>` | Bugfix nach Freeze | Spezialist oder Lead |

Parallel arbeitende Spezialisten nutzen **eigene Worktrees**, damit sie sich nicht in die Quere kommen:
```bash
git worktree add ../_wt/r1-world-schreibtisch -b r1/world/schreibtisch main
# … arbeiten, committen …
git worktree remove ../_wt/r1-world-schreibtisch     # nach dem Merge
```
Worktrees liegen außerhalb des Repos unter `<workspace>/_wt/`. Fertige Worktrees werden nach dem Merge entfernt.

## Commit-Nachrichten (Hook `commit-msg` erzwingt das)
```
<typ>(<bereich>): <was, Deutsch, ≤ 72 Zeichen>

<Warum? Entscheidung, verworfene Alternativen>

Abnahme: S1 S2
Log: runde-1-diorama/ai-log/01-world.md#007

Agent: SHIP-IT World-Builder / World-Builder (3D)
Modell: Claude (Anthropic)
```
- **typ:** `feat` Funktion · `fix` Fehler · `asset` generierte/neue Medien · `docs` Dokumentation · `log` nur KI-Log ·
  `test` Tests · `perf` Leistung · `refactor` Umbau · `build` Build/Abhängigkeiten · `chore` Pflege · `release` Abgabe
- **bereich:** `r1`–`r4` (Runde), `repo` (Repo-weit), `workflow` (Abläufe)
- **Pflicht-Trailer:** `Agent:` und `Modell:`. Bei Assets zusätzlich ein Verweis auf den Eintrag in `assets.jsonl`.
- Ein Commit = eine logische Änderung. Code und dazugehöriger Log-Eintrag kommen **in denselben Commit**.

## Hook `pre-commit` (automatisch)
Er blockiert:
- Dateien über 15 MB
- `node_modules/`, `dist/` und `_work/`
- mögliche Tokens oder Schlüssel
- Medien, die nicht im Asset-Register stehen
- ein kaputtes `assets.jsonl`

Bewusstes Umgehen geht nur mit `SHIPIT_SKIP_HOOKS=1`. Das braucht einen Grund im Commit-Text und einen Eintrag im Lead-Log.

## Regeln für den Lead (R-Lead-Git, seit Rückblick R1)
- **Nie `git add -A` bzw. `git add .`**: vorher `git status -s`, dann gezielt `git add <pfade>`.
- Nach `git merge` bzw. `--ff-only` den **Rückgabewert prüfen**, bevor Log oder Nutzerbericht „online“ melden.
- Merges nur im Haupt-Worktree `shipitgithub/`, nie in einem Rollen-Worktree.
- Uhrzeiten in Logs, STATUS und Berichten nur aus `date` oder dem Zeitstempel der Nachricht (HydraHive #866), nie schätzen (R-Zeit).
- Zahlen in POST, AI_PROCESS und README (Agenten, Commits, Assets, Modelle) per Befehl aus den Quellen erheben (R-Doku-Zahlen): `list_specialists`, `git log`, `assets.jsonl`.

## Merge (nur Lead)
1. Prüfen, dass auf dem Branch `npm run build` und `npm run typecheck` grün sind.
2. Belege und Log-Einträge sind da, die Abnahme-IDs sind erfüllt.
3. `git merge --no-ff rN/<rolle>/<thema>` mit Nachricht `feat(rN): <thema> von <rolle> übernommen` und Trailern.
4. Lead-Log-Eintrag „Merge geprüft“ mit Commit-Hash.
5. Branch und Worktree löschen.

Konflikte in `ai-log/*.md` und `assets.jsonl` löst `merge=union` automatisch, weil beide Seiten nur anhängen.
Danach prüfen, dass die Nummerierung der Einträge stimmt. Doppelte Nummern bekommen ein Suffix `a`/`b`, sie werden **nicht** umnummeriert.

## Tags
| Tag | Bedeutung |
|---|---|
| `rN-m0` | Eingang notiert, Plan steht |
| `rN-m1` | Durchstich spielbar |
| `rN-m2` | MVP |
| `rN-freeze` | Stand zum Feature-Freeze |
| `rN-abgabe` | eingereichte Version |

Tags sind annotiert (`git tag -a`) und enthalten eine Kurzbeschreibung und die erfüllten IDs.

## Remote
- **origin:** https://github.com/hydrahive/ShipIt-Advent (öffentlich). Die Arbeitskopie im Workspace ist `shipitgithub/`.
- Push **nur durch den Lead**, nur `main` und Tags, und nur nach bestandener Prüfung:
  ```bash
  git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin main --follow-tags
  ```
  Der Token kommt aus `GH_TOKEN` (HydraHive setzt ihn) und wird **nicht** in die Git-Konfiguration geschrieben.
- Spezialisten-Branches bleiben lokal. Sie werden gemergt, nicht gepusht.
- **Kein Force-Push** auf `main`. Was öffentlich ist, bleibt in der Historie. Korrekturen sind neue Commits.
- Weil das Repo öffentlich ist, kommen keine Zugangsdaten, internen Adressen oder privaten Daten in Commits.
  Der pre-commit-Hook prüft auf Tokens, die Verantwortung liegt trotzdem beim Committer.
