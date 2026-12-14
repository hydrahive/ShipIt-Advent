#!/usr/bin/env bash
# Markdown-Snapshot des Worktrees. Für eine aktuelle Größe vorher npm run build ausführen.
set -euo pipefail
export LC_ALL=C.UTF-8
repo=$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)
cd "$repo" || exit 1
runde=runde-3-webapp
bereich=r3-m0..HEAD
git merge-base --is-ancestor r3-m0 HEAD

printf '### Runde 3 aus den Quellen · `%s`\n\n' "$(git rev-parse --short HEAD)"
printf 'Git: `%s` auf dem Pfad `%s/`, ohne Tag-Commit. Dateien: aktueller Worktree.\n\n' "$bereich" "$runde"
printf '| Kennzahl | Wert |\n|---|---:|\n'
git log --format='%x1e%n%(trailers:key=Agent,key=Modell)' "$bereich" -- "$runde" | awk '
  function abschliessen() { if (agent && modell) beide++ }
  /^\036$/ { abschliessen(); n++; agent=modell=0 }
  /^Agent: .+/ { agent=1; sub(/^Agent: +/, ""); sub(/ *\/.*/, ""); namen[$0]=1 }
  /^Modell: .+/ { modell=1 }
  END {
    abschliessen(); printf "| Commits | %d |\n", n
    printf "| Mit Agent- und Modell-Trailer | %d/%d (%.1f%%) |\n", beide,n,n ? 100*beide/n : 0
    printf "| Agenten (Namen vor /) | %d |\n", length(namen)
  }'
cd "$repo/$runde" || exit 1
zeile() { printf '| %s | %s |\n' "$1" "$2"; }
briefings=$(find ai-log/prompts -maxdepth 1 -type f -name '[0-9][0-9][0-9]-*.md' | wc -l)
zeile 'Nummerierte Briefings' "$briefings"
for log in ai-log/0*.md; do
  anzahl=$(awk '/^###? [0-9][0-9][0-9][a-z]? ·/{n++} END{print n+0}' "$log")
  zeile "Log-Einträge (${log##*/})" "$anzahl"
done
# Ein Dateipfad ist auch nach Überarbeitung nur ein aktives Asset.
assets=$(python3 - <<'PY'
import json
with open('ai-log/assets.jsonl', encoding='utf-8') as reg:
    rows = (json.loads(l) for l in reg if l.strip())
    print(len({r['file'] for r in rows if r.get('status') != 'verworfen'}))
PY
)
zeile 'Aktive Assets' "$assets"
suiten=$(find tests -maxdepth 1 -type f -name '*.mjs' | wc -l)
zeile 'Testsuiten' "$suiten"
bytes='fehlt (npm run build)'
if [[ -d dist ]]; then bytes=$(du -sb dist | cut -f1); fi
zeile 'dist/ (Byte, apparente Größe)' "$bytes"
zeilen=$(find src -type f -name '*.ts' -print0 | xargs -0 -r cat | wc -l)
zeile 'TypeScript-Zeilen in src/' "$zeilen"
npm run --silent test:daten | python3 -c '
import json, sys
daten = json.load(sys.stdin)
for feld in ("rezepte", "zutaten"):
    print("|", feld.capitalize(), "|", daten[feld], "|")'
