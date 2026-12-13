#!/usr/bin/env bash
# Gemeinsame Pages-Seitenstruktur für CI und lokalen Unterpfadtest (aus der Repo-Wurzel).
set -euo pipefail
site=${1:?Zielordner fehlt}
sha=${GITHUB_SHA:-$(git rev-parse HEAD)}
stamp="Build: ${sha:0:7} $(date -u +%FT%TZ)"

for dist in runde-1-diorama/dist runde-2-minigame/dist runde-3-webapp/dist; do
  if [[ ! -f "$dist/index.html" ]]; then
    echo "Build fehlt: $dist/index.html (npm run build in der jeweiligen Runde)" >&2
    exit 1
  fi
done

mkdir -p "$site"/runde-{1,2,3}
cp -r runde-1-diorama/dist/. "$site/runde-1/"
cp -r runde-2-minigame/dist/. "$site/runde-2/"
cp -r runde-3-webapp/dist/. "$site/runde-3/"
cp .github/pages-index.html "$site/index.html"
for round in runde-1 runde-2 runde-3; do
  printf '%s\n' "$stamp" > "$site/$round/build.txt"
  du -sh "$site/$round"
done
