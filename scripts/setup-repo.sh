#!/usr/bin/env bash
# Einmalige Einrichtung eines Klons. Siehe docs/workflows/02-git.md
#   scripts/setup-repo.sh "<Agent-Name>" <rolle>
set -euo pipefail
cd "$(dirname "$0")/.."
name="${1:-SHIP-IT Lead-Agent}"; rolle="${2:-lead}"
git config core.hooksPath .githooks
git config commit.template .gitmessage
git config merge.ff false
git config pull.rebase false
git config user.name "$name"
git config user.email "$rolle@shipit.local"
chmod +x .githooks/* scripts/*.sh
echo "Eingerichtet für: $name <$rolle@shipit.local>"
echo "Hinweis npm: export npm_config_cache=/tmp/npmcache-shipit"
