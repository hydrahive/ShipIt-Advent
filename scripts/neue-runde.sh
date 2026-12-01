#!/usr/bin/env bash
# Legt eine neue Runde an. Siehe docs/workflows/08-neue-runde.md
#   scripts/neue-runde.sh <nummer> <kurzname>     z. B.  scripts/neue-runde.sh 2 winterlandschaft
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
nr="${1:?Nummer fehlt}"; kurz="${2:?Kurzname fehlt}"
ziel="$REPO/runde-$nr-$kurz"
[ -e "$ziel" ] && { echo "Existiert schon: $ziel" >&2; exit 1; }
mkdir -p "$ziel"/{docs,ai-log/prompts,media}
cp "$REPO/runde-1-diorama/ai-log/README.md" "$ziel/ai-log/README.md"
for f in "00-lead:Lead/Architekt" "01-world:World-Builder (3D)" "02-gameplay:Gameplay" "03-npc:NPC/Narrative" \
         "04-audio:Audio" "05-uifx:UI/FX" "06-qa:QA/Performance" "07-media:Media"; do
  printf '# KI-Log: %s (Runde %s)\n\nFormat und Regeln: `ai-log/README.md`. Noch keine Einträge.\n' "${f#*:}" "$nr" > "$ziel/ai-log/${f%%:*}.md"
done
: > "$ziel/ai-log/assets.jsonl"; touch "$ziel/ai-log/prompts/.gitkeep" "$ziel/media/.gitkeep"
cat > "$ziel/docs/AUFTRAG.md" <<EOF
# Originalauftrag Runde $nr (wörtlich, unverändert)

- Eingang: <Datum Uhrzeit>
- Anhänge: <Datei + sha256>

<Auftrag hier wörtlich einfügen>
EOF
cat > "$ziel/docs/ZIEL.md" <<EOF
# Zieldokument Runde $nr

Quelle: \`docs/AUFTRAG.md\`.

## Termine
| Meilenstein | Termin |
|---|---|
| M0 | |
| M1 Durchstich | |
| M2 MVP | |
| Freeze | |
| Abgabe | |

## Abnahme-Punkte
- **T1** …
EOF
cat > "$ziel/docs/STATUS.md" <<EOF
# Status Runde $nr

| Meilenstein | Termin | Status |
|---|---|---|
| M0 | | ⏳ |
EOF
echo "Angelegt: runde-$nr-$kurz/  → weiter mit docs/workflows/01-gesamtablauf.md (Phase M0)"
