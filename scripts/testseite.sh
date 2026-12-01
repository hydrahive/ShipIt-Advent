#!/usr/bin/env bash
# Baut eine Runde und startet sie als HydraHive-Testseite auf $HH_PREVIEW_PORT (Standard 18104).
#   scripts/testseite.sh [runde-ordner]      z. B. scripts/testseite.sh runde-1-diorama
# Der alte Server wird ausschließlich über seine PID-Datei beendet (nie pkill/pgrep -f: trifft die eigene Shell).
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
RUNDE="${1:-runde-1-diorama}"
PORT="${HH_PREVIEW_PORT:-18104}"
DIR="$REPO/_work/preview"; mkdir -p "$DIR"
PIDF="$DIR/server.pid"
if [ -f "$PIDF" ]; then
  old="$(cat "$PIDF")"
  if [ -n "$old" ] && kill -0 "$old" 2>/dev/null; then kill "$old"; sleep 1; fi
  rm -f "$PIDF"
fi
cd "$REPO/$RUNDE"
export npm_config_cache=/tmp/npmcache-shipit
npm run build > "$DIR/build.log" 2>&1
nohup node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port "$PORT" --strictPort --bypass-lock > "$DIR/server.log" 2>&1 &
echo $! > "$PIDF"
for _ in 1 2 3 4 5 6 7 8 9 10; do
  sleep 1
  if python3 -c "import urllib.request,sys;urllib.request.urlopen('http://127.0.0.1:$PORT/',timeout=2)" 2>/dev/null; then
    echo "Testseite läuft: http://127.0.0.1:$PORT/ (PID $(cat "$PIDF"), Build: $(git -C "$REPO" rev-parse --short HEAD))"; exit 0
  fi
done
echo "Testseite startet nicht, siehe $DIR/server.log" >&2; exit 1
