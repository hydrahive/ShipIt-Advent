#!/usr/bin/env bash
# Gesamtlauf Runde 3 (R-Gesamtlauf-nach-Merge). Exklusiv aufrufen:
#   bash tests/tools/mit-sperre.sh bash tests/alle.sh <Ausgabeordner>
set -u
if [[ $# != 1 || -z $1 ]]; then echo "Aufruf: $0 <Ausgabeordner> (unter mit-sperre.sh)" >&2; exit 2; fi
mkdir -p -- "$1" || exit 2
out=$(cd -- "$1" && pwd -P) || exit 2
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." || exit 2
export LC_COLLATE=C
summary="$out/summary.txt"; : > "$summary" || exit 2
failed=0
run() {
  local name=$1 rc=0; shift
  "$@" > "$out/$name.log" 2>&1 || rc=$?
  printf '%s %s\n' "$name" "$rc" | tee -a "$summary" || exit 2
  if (( rc != 0 )); then failed=1; fi
}
run build npm run build
if (( failed )); then exit 1; fi
[[ -f tests/daten.mjs ]] && run daten npm run test:daten
shopt -s nullglob
for suite in tests/*.mjs; do
  name=${suite##*/}; name=${name%.mjs}
  case "$name" in
    daten) ;;
    e2e) run "$name" npm run test:e2e ;;
    *) run "$name" node "$suite" "$out/$name" ;;
  esac
done
exit "$failed"
