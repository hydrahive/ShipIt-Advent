#!/usr/bin/env bash
# Markdown-Snapshot aus dem aktuellen Worktree; für die Buildgröße zuerst Runde 2 bauen.
set -euo pipefail
export LC_ALL=C
cd "$(dirname "${BASH_SOURCE[0]}")/.."

round=runde-2-minigame
range=r2-m0..HEAD
git rev-parse --verify --quiet 'r2-m0^{commit}' >/dev/null

row() {
  local label=$1 cmd=$2 value
  value=$(bash -o pipefail -c "$cmd")
  # Markdown-Tabellen benötigen auch innerhalb von Code-Spans maskierte Pipes.
  printf '| %s | %s | `%s` |\n' "$label" "$value" "${cmd//|/\\|}"
}

printf '### Runde 2 aus den Quellen\n\n'
printf 'Git-Zahlen: ab Tag `r2-m0` (Tag-Commit ausgenommen), auf dem Pfad `%s`.\n\n' "$round"
printf '| Kennzahl | Wert | Befehl (Repo-Wurzel) |\n|---|---:|---|\n'
row 'Commits' "git log --oneline $range -- $round | wc -l"
row 'Commits mit Agent- und Modell-Trailer' \
  "git log --format='%x1e%n%(trailers:key=Agent,key=Modell)' $range -- $round | awk '/^\\036\$/{n++; a=m=0} /^Agent: .+/{a=1} /^Modell: .+/{m=1} a&&m{both++; a=m=0} END{if(n) printf \"%d/%d (%.1f%%)\\n\", both,n,100*both/n; else print \"0/0 (n/a)\"}'"
row 'Verschiedene Agenten (Trailer Agent:, Name vor „/“)' "git log --format='%(trailers:key=Agent,valueonly)' $range -- $round | sed 's| */.*||' | grep -v '^\$' | sort -u | wc -l"

cd "$round"
printf '\n| Kennzahl | Wert | Befehl (%s/) |\n|---|---:|---|\n' "$round"
row 'Briefings' "find ai-log/prompts -maxdepth 1 -type f -name '*.md' | wc -l"
row 'Lead-Log (unnummerierte Zusatzabschnitte)' "awk '/^## /{n++} END{print n+0}' ai-log/00-lead.md"
for log in ai-log/[0-9]*.md; do
  row "Log-Einträge (${log##*/})" "awk '/^### [0-9][0-9][0-9][a-z]? ·/{n++} END{print n+0}' $log"
done
row 'Aktive Assets' "python3 -c 'import json; print(sum(json.loads(l).get(\"status\") != \"verworfen\" for l in open(\"ai-log/assets.jsonl\", encoding=\"utf-8\") if l.strip()))'"
row 'Testsuiten' "find tests -maxdepth 1 -type f -name '*.mjs' | wc -l"
row 'Suiten im Gesamtlauf tests/alle.sh (Build + Suiten + Werkzeuge)' "echo \$(( 1 + \$(find tests -maxdepth 1 -type f -name '*.mjs' | wc -l) + \$(grep -c '^run [a-z0-9-]* node tests/tools/' tests/alle.sh) ))"
row 'dist/ (Byte, apparente Größe)' "if [ -d dist ]; then du -sb dist | cut -f1; else echo 'fehlt (npm run build)'; fi"
row 'TypeScript-Zeilen in src/' "find src -type f -name '*.ts' -print0 | xargs -0 -r cat | wc -l"
