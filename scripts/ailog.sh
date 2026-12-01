#!/usr/bin/env bash
# Einheitliche KI-Nachweis-Einträge. Regeln: docs/workflows/03-ki-nachweis.md
#
#   scripts/ailog.sh entry <runde-ordner> <log.md> <titel> <agent/rolle> <modell/tool> <prompt> <ergebnis> <belege>
#   scripts/ailog.sh asset <runde-ordner> <agent> <tool> <modell> <prompt> <source> <license> <datei-relativ-zur-runde>
#
# Beispiel:
#   scripts/ailog.sh entry runde-1-diorama 01-world.md "Holztextur" "World-Builder / 3D" \
#     "generate_image openai/gpt-5-image" "prompts/012-world-holz.md" "public/textures/holz.webp" "sha256 …"
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
TS_H="$(TZ=Europe/Berlin date '+%Y-%m-%d %H:%M %Z')"
TS_ISO="$(TZ=Europe/Berlin date -Iseconds)"
json_esc() { python3 -c 'import json,sys; print(json.dumps(sys.argv[1], ensure_ascii=False))' "$1"; }

cmd="${1:-}"; shift || true
case "$cmd" in
  entry)
    [ $# -eq 8 ] || { sed -n '2,10p' "$0" >&2; exit 2; }
    runde="$REPO/$1"; [ -d "$runde/ai-log" ] || { echo "Kein ai-log in $1" >&2; exit 1; }
    f="$runde/ai-log/$2"; touch "$f"
    n=$(grep -c '^### [0-9]\{3\}[a-z]\? ·' "$f" || true); n=$(printf '%03d' $((n+1)))
    {
      echo; echo "### $n · $TS_H · $3"
      echo "- **Agent/Rolle:** $4"
      echo "- **Modell/Tool:** $5"
      echo "- **Prompt/Auftrag:** $6"
      echo "- **Ergebnis:** $7"
      echo "- **Belege:** $8"
    } >> "$f"
    echo "$1/ai-log/$2#$n"
    ;;
  asset)
    [ $# -eq 8 ] || { sed -n '2,10p' "$0" >&2; exit 2; }
    runde="$REPO/$1"; file="$8"
    [ -f "$runde/$file" ] || { echo "Datei fehlt: $1/$file" >&2; exit 1; }
    sha=$(sha256sum "$runde/$file" | cut -d' ' -f1)
    bytes=$(stat -c %s "$runde/$file")
    echo "{\"ts\":$(json_esc "$TS_ISO"),\"agent\":$(json_esc "$2"),\"tool\":$(json_esc "$3"),\"model\":$(json_esc "$4"),\"prompt\":$(json_esc "$5"),\"source\":$(json_esc "$6"),\"license\":$(json_esc "$7"),\"file\":$(json_esc "$file"),\"bytes\":$bytes,\"sha256\":\"$sha\"}" >> "$runde/ai-log/assets.jsonl"
    echo "Asset registriert: $1/$file ($sha)"
    ;;
  *) sed -n '2,10p' "$0" >&2; exit 2 ;;
esac
