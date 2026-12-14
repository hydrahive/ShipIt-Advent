#!/usr/bin/env bash
# Protokollpflicht-Prüfung Runde 2 und 3 (Auftraggeber 07.12.2026 18:07, „100 prozent protokollpflicht“).
# Aufruf aus beliebigem Ordner:  scripts/protokoll-check.sh [runde-ordner] [ref]
#   Standard: runde-2-minigame, ref main, Start-Tag r2-m0.
# Prüft:
#   (a) jeder Commit in <ref> seit rN-m0 hat Agent:- und Modell:-Trailer
#   (b) jede Datei in ai-log/prompts/ wird von einem Log-Eintrag referenziert (ai-log/*.md, ai-log/buddy/*.md)
#   (c) jede Medien-/Asset-Datei in media/ und public/ steht im Asset-Register mit passendem sha256
#       (letzter nicht verworfener Eintrag; Textdateien *.md, *.json, .gitkeep sind keine Assets und werden gelistet)
#   (d) jedes Rollen-Log ai-log/0*.md hat ≥ 1 Eintrag und keinen veralteten Satz „Noch keine Einträge“
#   (e) R3: direkte Aufträge des Lead in ai-log/AUFTRAEGE.md; R2: jede Buddy-Auftrags-ID kommt in ai-log/buddy/ als eigene Datei NN-<id>.md vor und steht im Index –
#       Liste DYNAMISCH aus der Plattform (scripts/plattform-protokoll.py buddy-ids, nur lesend), keine feste Liste
#   (f) docs/GESPRAECH.md hat die Nachrichten-Nummern N1..Nmax lückenlos und ohne Doppel
#   (g) jede Auftraggeber-Nachricht aus der Plattform seit Rundenbeginn steht wörtlich in docs/GESPRAECH.md
#       (scripts/plattform-protokoll.py nachrichten; nur Leerraum normalisiert)
# Ausgabe: Liste ✅/❌, Exit 1 bei mindestens einer Lücke.
# Option --zahlen (vor den Argumenten): zusätzlich Kennzahlen aus Git (Commits, Agenten, Modelle laut Trailer).
# Optional: BUDDY_IDS="id1 id2 …" ersetzt die Plattform-Abfrage (e) (z. B. ohne Datenbankzugriff); dann meldet (e) „manuelle Liste“.
set -uo pipefail
export LC_ALL=C.UTF-8
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ZAHLEN=0; [ "${1:-}" = "--zahlen" ] && { ZAHLEN=1; shift; }
RUNDE="${1:-runde-2-minigame}"; REF="${2:-main}"
PP="$REPO/scripts/plattform-protokoll.py"
if [[ ! $RUNDE =~ ^runde-([23])- ]]; then echo "Unbekannter Rundenordner: $RUNDE" >&2; exit 2; fi
NR=${BASH_REMATCH[1]}
konfig=$(python3 "$PP" konfig "$NR") || exit 2
read -r START MODUS BEGINN <<<"$konfig"
if ! git -C "$REPO" merge-base --is-ancestor "$START" "$REF"; then
  echo "Kein gültiger Prüfbereich: $START..$REF" >&2; exit 2
fi
R="$REPO/$RUNDE"; LOG="$R/ai-log"
fail=0
ok()  { printf '✅ %s\n' "$*"; }
bad() { printf '❌ %s\n' "$*"; fail=1; }
det() { printf '   - %s\n' "$*"; }

echo "Protokoll-Check $RUNDE · Ref $REF · $(TZ=Europe/Berlin date '+%Y-%m-%d %H:%M:%S %Z') · HEAD $(git -C "$REPO" rev-parse --short "$REF")"
echo

# (a) Trailer
mapfile -t ohne < <(git -C "$REPO" log --format='%H%x09%h %s' "$START..$REF" | while IFS=$'\t' read -r h rest; do
  t=$(git -C "$REPO" log -1 --format='%(trailers:key=Agent,key=Modell,valueonly=false)' "$h")
  if ! grep -q '^Agent: .\+' <<<"$t" || ! grep -q '^Modell: .\+' <<<"$t"; then echo "$rest"; fi; done)
n=$(git -C "$REPO" rev-list --count "$START..$REF")
if [ ${#ohne[@]} -eq 0 ]; then ok "(a) Commit-Trailer: $n/$n Commits in $START..$REF mit Agent: und Modell:"
else bad "(a) Commit-Trailer: $(( n-${#ohne[@]} ))/$n – ohne Trailer:"; for x in "${ohne[@]}"; do det "$x"; done; fi

# (b) Prompts referenziert (Dateiname, Stamm oder Bereich „prompts/028–032“ in einem Log)
mapfile -t bereiche < <(cat "$LOG"/*.md "$LOG"/buddy/*.md 2>/dev/null | grep -oE 'prompts/[0-9]{3}[–-][0-9]{3}' | grep -oE '[0-9]{3}' | paste - - )
miss=(); total=0
for p in "$LOG"/prompts/*; do
  [ -f "$p" ] || continue; b=$(basename "$p"); case "$b" in .*) continue;; esac
  total=$((total+1)); stem=${b%.*}
  grep -qsF -e "$b" -e "$stem" "$LOG"/*.md "$LOG"/buddy/*.md && continue
  if [[ ! $b =~ ^[0-9]{3} ]]; then miss+=("$b"); continue; fi
  nr=$((10#${b:0:3}))
  drin=0; for r in "${bereiche[@]}"; do read -r von bis <<<"$r"; [ "$nr" -ge $((10#$von)) ] && [ "$nr" -le $((10#$bis)) ] && drin=1; done
  [ $drin -eq 1 ] || miss+=("$b")
done
if [ ${#miss[@]} -eq 0 ]; then ok "(b) Prompts: $total/$total Dateien in ai-log/prompts/ von Log-Einträgen referenziert"
else bad "(b) Prompts: ${#miss[@]} von $total ohne Verweis aus ai-log/*.md:"; for x in "${miss[@]}"; do det "$x"; done; fi

# (c) Asset-Register
out=$(cd "$R" && python3 - "$LOG/assets.jsonl" "$NR" <<'PY'
import json, sys, hashlib, os
reg={}
for i,l in enumerate(open(sys.argv[1]),1):
    l=l.strip()
    if not l: continue
    d=json.loads(l)
    if d.get('status')=='verworfen': continue
    reg[d['file']]=(d.get('sha256',''),i)
skip_ext=('.md','.json','.txt')
# Service Worker und Manifest sind Quelltext/Konfiguration, keine Medien.
code = {'public/sw.js', 'public/manifest.webmanifest'} if sys.argv[2]=='3' else set()
assets=[];skipped=[]
for top in ('media','public'):
    for root,_,files in os.walk(top):
        for f in files:
            p=os.path.join(root,f)
            (skipped if (p in code or f.startswith('.') or f.endswith(skip_ext)) else assets).append(p)
bad=[]
for p in sorted(assets):
    sha=hashlib.sha256(open(p,'rb').read()).hexdigest()
    if p not in reg: bad.append(f'{p}: nicht im Register')
    elif not reg[p][0]: bad.append(f'{p}: Registerzeile {reg[p][1]} ohne sha256')
    elif reg[p][0]!=sha: bad.append(f'{p}: sha256 weicht ab (Register Zeile {reg[p][1]} {reg[p][0][:12]}…, Datei {sha[:12]}…)')
print(len(assets)); print(len(bad)); print(', '.join(sorted(skipped)))
for b in bad: print(b)
PY
)
na=$(sed -n 1p <<<"$out"); nb=$(sed -n 2p <<<"$out"); sk=$(sed -n 3p <<<"$out")
if [ "$nb" = 0 ]; then ok "(c) Asset-Register: $na/$na Dateien in media/ und public/ mit passendem sha256 (keine Assets, ausgenommen: $sk)"
else bad "(c) Asset-Register: $nb von $na Dateien ohne passenden Eintrag:"; sed -n '4,$p' <<<"$out" | while read -r x; do det "$x"; done; fi

# (d) Rollen-Logs
leer=(); summary=''; rollen='alle'
logmuster='^### [0-9]{3}[a-z]? ·'
if [[ $MODUS == direkt ]]; then
  logmuster='^#{2,3} [0-9]{3}[a-z]? ·'
  rollen='alle beauftragten Rollen'
fi
for f in "$LOG"/0*.md; do
  c=$(grep -Ec "$logmuster" "$f"); b=$(basename "$f")
  # Nur die beiden Reserve-Rollen, und nur solange kein Briefing ihr Log nennt.
  if [[ $MODUS == direkt && $c == 0 && ( $b == 06-qa.md || $b == 07-media.md ) ]] &&
      ! grep -qE "^Empfänger:.*(schneekugel-${b:3:-3}\b|Log .*${b%.md}\.md)" "$LOG"/prompts/[0-9]*.md; then
    det "$b: nicht beauftragt"
    summary+="${b%.md}=nicht beauftragt "; continue
  fi
  if [ "$c" -lt 1 ]; then leer+=("$b: 0 Einträge"); fi
  if head -5 "$f" | grep -q 'Noch keine Einträge' && [ "$c" -ge 1 ]; then leer+=("$b: $c Einträge, Kopf sagt „Noch keine Einträge“"); fi
  summary+="${b%.md}=$c "
done
if [ ${#leer[@]} -eq 0 ]; then ok "(d) Rollen-Logs: $rollen mit ≥ 1 Eintrag ($summary)"
else bad "(d) Rollen-Logs:"; for x in "${leer[@]}"; do det "$x"; done; fi

# (e) Aufträge aus der Plattform
if [[ $MODUS == direkt ]]; then
  ni=0; abgelehnt=0; fe=()
  if auftraege=$(python3 "$PP" auftraege 2>&1); then
    while IFS=$'\t' read -r zeit ziel id; do
      [[ -n $zeit ]] || continue
      if [[ $id == abgelehnt ]]; then
        ((abgelehnt++)); det "$zeit CET · $ziel: abgelehnt (kein Auftrag)"; continue
      fi
      ((ni++))
      anzahl=$(grep -Fc "| $zeit | $ziel | \`$id\` |" "$LOG/AUFTRAEGE.md" 2>/dev/null)
      [[ $anzahl == 1 ]] || fe+=("$id: $ziel · $zeit CET fehlt oder mehrfach in ai-log/AUFTRAEGE.md")
    done <<<"$auftraege"
  else
    fe+=("Plattform nicht lesbar: $auftraege")
  fi
  if (( ni > 0 && ${#fe[@]} == 0 )); then
    ok "(e) Aufträge: $ni/$ni IDs aus der Lead-Session in ai-log/AUFTRAEGE.md ($abgelehnt abgelehnt)"
  else
    bad "(e) Aufträge: $ni IDs aus der Lead-Session ($abgelehnt abgelehnt)"
    for x in "${fe[@]}"; do det "$x"; done
  fi
  statistik="Aufträge: $ni · abgelehnt: $abgelehnt"
else
  fe=(); quelle="Plattform (sessions.db, ask_agent Buddy → Projekt-Agent)"
  if [ -n "${BUDDY_IDS:-}" ]; then IDS=$BUDDY_IDS; quelle="manuelle Liste BUDDY_IDS"
  elif ! IDS=$(python3 "$PP" buddy-ids 2>&1); then fe+=("Plattform nicht lesbar: $IDS"); IDS=""; fi
  for id in $IDS; do
    ls "$LOG"/buddy/[0-9][0-9]-"$id".md >/dev/null 2>&1 || { fe+=("$id: keine Datei buddy/NN-$id.md"); continue; }
    grep -qF "$id" "$LOG/buddy/README.md" 2>/dev/null || fe+=("$id: fehlt im Index buddy/README.md")
    grep -q '^## Auftrag (wörtlich)' "$LOG"/buddy/[0-9][0-9]-"$id".md || fe+=("$id: Abschnitt „Auftrag (wörtlich)“ fehlt")
  done
  ni=$(wc -w <<<"$IDS")
  if [ ${#fe[@]} -eq 0 ] && [ "$ni" -gt 0 ]; then ok "(e) Buddy-Aufträge: $ni/$ni IDs aus $quelle mit eigener Datei, Index-Zeile und wörtlichem Auftrag in ai-log/buddy/"
  else bad "(e) Buddy-Aufträge ($quelle, $ni IDs):"; for x in "${fe[@]}"; do det "$x"; done; fi

  if (( ZAHLEN )); then statistik="Buddy-Aufträge: $(ls "$LOG"/buddy/[0-9][0-9]-*.md 2>/dev/null | grep -vc abgelehnt)"; fi
fi

# (f) GESPRAECH lückenlos
G="$REPO/docs/GESPRAECH.md"
mapfile -t nums < <(grep -o '^## N[0-9]\+ ·' "$G" | grep -o '[0-9]\+')
max=0; for x in "${nums[@]}"; do [ "$x" -gt "$max" ] && max=$x; done
gaps=(); for ((i=1;i<=max;i++)); do k=$(printf '%s\n' "${nums[@]}" | grep -cx "$i"); [ "$k" -eq 1 ] || gaps+=("N$i: ${k}×"); done
if [ ${#gaps[@]} -eq 0 ] && [ "$max" -gt 0 ]; then ok "(f) GESPRAECH.md: N1–N$max lückenlos, jede Nummer genau einmal"
else bad "(f) GESPRAECH.md: Lücken/Doppel:"; for x in "${gaps[@]}"; do det "$x"; done; fi

# (g) Auftraggeber-Nachrichten aus der Plattform wörtlich in GESPRAECH.md
if [[ $NR == 2 && -n ${SEIT:-} ]]; then BEGINN=$SEIT; fi
if out=$(python3 "$PP" nachrichten "$G" "$NR" 2>&1); then
  nall=$(grep -c . <<<"$out"); nok=$(grep -c '^OK ' <<<"$out")
  if [ "$nall" -gt 0 ] && [ "$nok" -eq "$nall" ]; then ok "(g) Auftraggeber-Nachrichten: $nok/$nall seit $BEGINN CET wörtlich in docs/GESPRAECH.md (Quelle Plattform)"
  else bad "(g) Auftraggeber-Nachrichten: $nok/$nall wörtlich in GESPRAECH.md, fehlend:"; grep '^FEHLT' <<<"$out" | while read -r l; do det "${l#FEHLT }"; done; fail=1; fi
else bad "(g) Auftraggeber-Nachrichten: Plattform nicht lesbar ($out)"; fi

if [ $ZAHLEN -eq 1 ]; then
  echo; echo "Kennzahlen ($START..$REF, Quelle: Commit-Trailer)"
  echo "  Commits gesamt: $n (davon Merges: $(git -C "$REPO" rev-list --count --merges "$START..$REF"))"
  echo "  Agenten (Agent:-Trailer, Name vor „/“):"
  git -C "$REPO" log --format='%(trailers:key=Agent,valueonly)' "$START..$REF" | sed '/^$/d;s| */.*||' | sort | uniq -c | sort -rn | sed 's/^/    /'
  echo "  Modell-Angaben (Modell:-Trailer, wörtlich):"
  git -C "$REPO" log --format='%(trailers:key=Modell,valueonly)' "$START..$REF" | sed '/^$/d' | sort | uniq -c | sort -rn | sed 's/^/    /'
  echo "  Briefings: $(find "$LOG/prompts" -maxdepth 1 -name '*.md' | wc -l) · $statistik · Log-Einträge gesamt: $(cat "$LOG"/0*.md | grep -Ec "$logmuster")"
fi

echo
if [ $fail -eq 0 ]; then echo "Ergebnis: alles grün"; else echo "Ergebnis: Lücken gefunden (Exit 1)"; fi
exit $fail
