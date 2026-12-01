set -u
export ORIGIN=http://127.0.0.1:18284
node --input-type=module -e "import {assertPortFree} from './tests/tools/port-guard.mjs'; await assertPortFree(18284); await assertPortFree(18283)" || exit 1
node node_modules/vite/bin/vite.js preview --bypass-lock --host 127.0.0.1 --port 18284 --strictPort > "$OUT/preview.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null; wait "$pid" 2>/dev/null' EXIT
sleep 2
rc=0
node tests/tools/n26-bilder.mjs > "$OUT/bilder.log" 2>&1
s=$?; echo "Bilder Exit=$s"; if [ "$s" -ne 0 ]; then rc=1; fi
for flag in 0 1; do
  echo "Start GPU $flag Last $(cut -d' ' -f1 /proc/loadavg)"
  FPS_PORT=18283 FPS_LEVELS=medium FPS_FLAGS=kugelLeben:$flag node tests/tools/fps-gpu.mjs > "$OUT/gpu-$flag.log" 2>&1
  s=$?; echo "GPU $flag Exit=$s"; if [ "$s" -ne 0 ]; then rc=1; fi
done
for suite in e2e sleigh gameplay-m2 npc fx; do
  printf 'Startlast %s\n' "$(cut -d' ' -f1 /proc/loadavg)" > "$OUT/$suite.log"
  SHIPIT_URL="$ORIGIN/?ff=kugelLeben:1" SHIPIT_SCREENSHOTS="$OUT/spiel-$suite" node "tests/$suite.mjs" >> "$OUT/$suite.log" 2>&1
  s=$?; echo "Exit=$s" >> "$OUT/$suite.log"; echo "$suite Exit=$s"; if [ "$s" -ne 0 ]; then rc=1; fi
done
exit "$rc"
