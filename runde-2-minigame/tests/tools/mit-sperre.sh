#!/usr/bin/env bash
# Gemeinsame Testsperre (Lead #085, zwei Plätze seit #097).
# - Standard = EXKLUSIV: belegt beide Plätze. Für Suiten (tests/*.mjs),
#   fps-gpu und alles mit Zeit-/Leistungsmessung.
# - SHIPIT_LOCK_SHARED=1 = GETEILT: belegt einen Platz. Nur für reine
#   Bildaufnahmen (r9-shots, fog-ab), maximal zwei gleichzeitig.
# Platz 0 ist dieselbe Datei wie die alte Einzelsperre, ältere Aufrufer bleiben verträglich.
# Wartende exklusive Läufe haben Vorrang (Marker), damit sie nicht verhungern.
#
#   bash tests/tools/mit-sperre.sh bash -c 'node tests/e2e.mjs && node tests/fx.mjs'
#   SHIPIT_LOCK_SHARED=1 bash tests/tools/mit-sperre.sh node tests/tools/r9-shots.mjs
set -u
L0=/tmp/shipit-browser-test.lock
L1=/tmp/shipit-browser-test.slot1.lock
MARK=/tmp/shipit-browser-test.exklusiv-wartet
WAIT=${SHIPIT_LOCK_WAIT:-1500}
t0=$(date +%s); deadline=$((t0 + WAIT))
exec 8>"$L0" 9>"$L1"
fresh_mark() { [ -e "$MARK" ] && [ $(( $(date +%s) - $(stat -c %Y "$MARK" 2>/dev/null || echo 0) )) -lt 10 ]; }
give_up() { echo "mit-sperre: nach ${WAIT}s kein Platz ($1). Belegt: $(cat "$L0.who" "$L1.who" 2>/dev/null | cut -c1-160 | tr '\n' ' ')" >&2; exit 75; }
if [ "${SHIPIT_LOCK_SHARED:-0}" = 1 ]; then
  mode=geteilt
  while :; do
    if ! fresh_mark; then
      if flock -n 8; then who="$L0.who"; exec 9>&-; break; fi
      if flock -n 9; then who="$L1.who"; exec 8>&-; break; fi
    fi
    [ "$(date +%s)" -ge "$deadline" ] && give_up geteilt
    sleep 3
  done
  echo "$$ $(date '+%H:%M:%S') [geteilt] $PWD :: $*" > "$who"
else
  mode=exklusiv; have0=0
  while :; do
    touch "$MARK"
    [ $have0 = 1 ] || { flock -n 8 && have0=1; }
    if [ $have0 = 1 ] && flock -n 9; then break; fi
    [ "$(date +%s)" -ge "$deadline" ] && give_up exklusiv
    sleep 3
  done
  who="$L0.who"
  echo "$$ $(date '+%H:%M:%S') [exklusiv] $PWD :: $*" > "$L0.who"
  echo "$$ (exklusiv, s. Platz 0)" > "$L1.who"
fi
echo "mit-sperre: $mode nach $(( $(date +%s) - t0 ))s · Last $(cut -d' ' -f1 /proc/loadavg) · $*" >&2
"$@"; rc=$?
: > "$L0.who" 2>/dev/null; [ "$mode" = exklusiv ] && : > "$L1.who"
[ "$mode" = geteilt ] && : > "$who"
exit $rc
