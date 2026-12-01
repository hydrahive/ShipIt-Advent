#!/usr/bin/env bash
# Gemeinsame Testsperre (Lead #085): Browser-Tests und GPU-Messungen aller
# Spezialisten laufen nacheinander statt gleichzeitig. Sonst liegt die Last
# bei 30+, page.goto läuft in Timeouts, und FPS-Werte sind unbrauchbar.
#
# Aufruf:  bash tests/tools/mit-sperre.sh node tests/e2e.mjs
#          bash tests/tools/mit-sperre.sh env FPS_FLAGS=cabin:1 node tests/tools/fps-gpu.mjs
# Wartet höchstens SHIPIT_LOCK_WAIT Sekunden (Standard 1500) auf die Sperre.
set -u
LOCK=/tmp/shipit-browser-test.lock
WAIT=${SHIPIT_LOCK_WAIT:-1500}
exec 9>"$LOCK"
t0=$(date +%s)
if ! flock -w "$WAIT" 9; then
  echo "mit-sperre: nach ${WAIT}s keine Sperre bekommen (belegt von: $(cat "$LOCK.who" 2>/dev/null))" >&2
  exit 75
fi
echo "$$ $(date '+%H:%M:%S') $PWD :: $*" > "$LOCK.who"
echo "mit-sperre: Sperre nach $(( $(date +%s) - t0 ))s · Last $(cut -d' ' -f1 /proc/loadavg) · $*" >&2
"$@"; rc=$?
: > "$LOCK.who"
exit $rc
