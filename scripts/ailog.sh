#!/usr/bin/env bash
# Einheitliche KI-Nachweis-Einträge. Siehe ai-log/README.md
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG="$ROOT/ai-log"
TS_H="$(TZ=Europe/Berlin date '+%Y-%m-%d %H:%M CET')"
TS_ISO="$(TZ=Europe/Berlin date -Iseconds)"

json_esc() { python3 -c 'import json,sys; print(json.dumps(sys.argv[1]))' "$1"; }

case "${1:-}" in
  entry)
    [ $# -eq 8 ] || { echo "Nutzung: $0 entry <datei.md> <titel> <agent/rolle> <modell/tool> <prompt> <ergebnis> <belege>" >&2; exit 2; }
    f="$LOG/$2"; touch "$f"
    n=$(grep -c '^### [0-9]\{3\} ·' "$f" || true); n=$(printf '%03d' $((n+1)))
    {
      echo; echo "### $n · $TS_H · $3"
      echo "- **Agent/Rolle:** $4"
      echo "- **Modell/Tool:** $5"
      echo "- **Prompt/Auftrag:** $6"
      echo "- **Ergebnis:** $7"
      echo "- **Belege:** $8"
    } >> "$f"
    echo "Eintrag $n → $f"
    ;;
  asset)
    [ $# -eq 8 ] || { echo "Nutzung: $0 asset <agent> <tool> <model> <prompt> <source> <license> <datei>" >&2; exit 2; }
    file="$8"; [ -f "$ROOT/$file" ] || [ -f "$file" ] || { echo "Datei fehlt: $file" >&2; exit 1; }
    p="$file"; [ -f "$ROOT/$file" ] && p="$ROOT/$file"
    sha=$(sha256sum "$p" | cut -d' ' -f1)
    echo "{\"ts\":$(json_esc "$TS_ISO"),\"agent\":$(json_esc "$2"),\"tool\":$(json_esc "$3"),\"model\":$(json_esc "$4"),\"prompt\":$(json_esc "$5"),\"source\":$(json_esc "$6"),\"license\":$(json_esc "$7"),\"file\":$(json_esc "$file"),\"sha256\":\"$sha\"}" >> "$LOG/assets.jsonl"
    echo "Asset registriert: $file ($sha)"
    ;;
  *) echo "Nutzung: $0 entry|asset …" >&2; exit 2 ;;
esac
