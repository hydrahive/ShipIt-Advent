#!/usr/bin/env bash
# Exklusiv aufrufen: bash /absolut/zu/mit-sperre.sh bash tests/alle.sh <Ausgabeordner>
set -u
if [[ $# != 1 || -z $1 ]]; then
  echo "Aufruf: $0 <Ausgabeordner> (unter mit-sperre.sh)" >&2
  exit 2
fi
mkdir -p -- "$1" || exit 2
out=$(cd -- "$1" && pwd -P) || exit 2
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." || exit 2
export LC_COLLATE=C
summary="$out/summary.txt"
: > "$summary" || exit 2
failed=0

run() {
  local name=$1 rc=0
  shift
  "$@" > "$out/$name.log" 2>&1 || rc=$?
  printf '%s %s\n' "$name" "$rc" | tee -a "$summary" || exit 2
  if (( rc != 0 )); then failed=1; fi
}

run build npm run build
# Bei Buildfehler kein möglicherweise altes dist/ testen.
if (( failed )); then exit 1; fi

shopt -s nullglob
for suite in tests/*.mjs; do
  name=${suite##*/}
  name=${name%.mjs}
  case "$name" in
    e2e) run "$name" npm run test:e2e ;;
    t6-matrix|quality) run "$name" node "$suite" "$out/$name" ;;
    *) run "$name" node "$suite" ;;
  esac
done
run ausschnitt node tests/tools/ausschnitt.mjs
run kaltstart node tests/tools/kaltstart.mjs "$out/kaltstart"
exit "$failed"
