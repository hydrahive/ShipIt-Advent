#!/usr/bin/env bash
# Setzt die Zahlen aus scripts/r2-zahlen.sh in runde-2-minigame/AI_PROCESS.md ein (R-Doku-Zahlen)
# und prüft die Länge der Discord-Teile in media/POST.md (< 2000 Zeichen je Teil).
#   scripts/r2-doku.sh
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
R="$REPO/runde-2-minigame"
zahlen="$(bash "$REPO/scripts/r2-zahlen.sh")
Stand: \`$(git -C "$REPO" rev-parse --short HEAD)\`, $(TZ=Europe/Berlin date '+%d.%m.%Y %H:%M %Z')."
python3 - "$R/AI_PROCESS.md" "$zahlen" <<'PY'
import re, sys
path, block = sys.argv[1], sys.argv[2]
s = open(path, encoding='utf-8').read()
s2 = re.sub(r'(<!-- r2-zahlen:start -->\n).*?(<!-- r2-zahlen:end -->)', lambda m: m[1] + block + '\n' + m[2], s, flags=re.S)
assert s2 != s or block in s, 'Marker fehlen'
open(path, 'w', encoding='utf-8').write(s2)
PY
ok=0
# POST.md: einteilige Fassung (Marker post), POST-lang.md: zweiteilige Langform (Marker teil1/teil2). Jede Nachricht < 2000 Zeichen.
for spec in "POST.md post" "POST-lang.md teil1" "POST-lang.md teil2"; do
  set -- $spec
  [ -f "$R/media/$1" ] || continue
  n=$(sed -n "/<!-- $2:start -->/,/<!-- $2:end -->/p" "$R/media/$1" | sed '1d;$d' | wc -m)
  echo "$1 $2: $n Zeichen"; { [ "$n" -gt 0 ] && [ "$n" -lt 2000 ]; } || ok=1
done
exit $ok
