#!/usr/bin/env bash
# Commits je Abschnitt für CHANGELOG.md
# Aufruf: changelog-zahlen.sh <von> <bis> [pfad]
set -euo pipefail
von="${1:?von fehlt}"; bis="${2:?bis fehlt}"; pfad="${3:-}"
r="$von..$bis"
filter=(); if [ -n "$pfad" ]; then filter=(-- "$pfad"); fi
datum=$(git log -1 --format=%cd --date=format:'%d.%m.%Y %H:%M' "$bis^{commit}")
gesamt=$(git rev-list --count "$r" "${filter[@]}")
merges=$(git rev-list --count --merges "$r" "${filter[@]}")
echo "$r${pfad:+ -- $pfad} | $bis = $(git rev-parse --short "$bis^{commit}") ($datum)"
echo "  gesamt=$gesamt merges=$merges ohne-merges=$((gesamt-merges))"
zeile=" "
for typ in feat fix test asset docs log refactor perf chore build; do
  n=$(git log --no-merges --format=%s "$r" "${filter[@]}" | grep -cE "^$typ(\(|:)" || true)
  zeile="$zeile $typ=$n"
done
echo "$zeile"
