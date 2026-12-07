#!/usr/bin/env python3
"""Plattform-Abgleich für die Protokollpflicht (Lead 021). Liest die HydraHive-Datenbank NUR lesend.
  python3 scripts/plattform-protokoll.py buddy-ids        → Delegations-IDs (8 Zeichen) Buddy → Projekt-Agent, je Zeile
  python3 scripts/plattform-protokoll.py nachrichten <GESPRAECH.md>
        → je Auftraggeber-Nachricht seit SEIT: "OK|FEHLT <Zeit CET> <Anfang>" (Vergleich wörtlich, nur Leerraum normalisiert,
          Zitatzeichen „> “ in GESPRAECH werden entfernt)
Umgebung: HH_SESSIONS_DB (Standard /var/lib/hydrahive2/sessions.db), BUDDY_SESSION (Session-ID des Buddys),
          PROJEKT_AGENT (agent_id des Projekt-Agenten, Standard SHIP-IT-Projekt), SEIT (ISO-UTC, Standard 2026-12-06T17:23 = 18:23 CET).
Exit 3, wenn die Datenbank nicht lesbar ist (Check meldet das als Fehler, nicht als grün)."""
import datetime, json, os, re, sqlite3, sys
DB = os.environ.get('HH_SESSIONS_DB', '/var/lib/hydrahive2/sessions.db')
S = os.environ.get('BUDDY_SESSION', '01a25004-9b44-7372-be2c-461a7f46ac1b')
AGENT = os.environ.get('PROJEKT_AGENT', 'SHIP-IT-Projekt')
SEIT = os.environ.get('SEIT', '2026-12-06T17:23')
try:
    c = sqlite3.connect(f'file:{DB}?mode=ro', uri=True); c.execute('select 1 from messages limit 1')
except Exception as e:
    print(f'Datenbank nicht lesbar: {e}', file=sys.stderr); sys.exit(3)
cet = lambda ts: (datetime.datetime.fromisoformat(ts) + datetime.timedelta(hours=1)).strftime('%d.%m. %H:%M:%S')
mode = sys.argv[1] if len(sys.argv) > 1 else ''
if mode == 'buddy-ids':
    for ts, a, r in c.execute("select created_at, arguments, result from tool_calls where session_id=? and tool_name='ask_agent' order by created_at", (S,)):
        if json.loads(a).get('agent_id') != AGENT: continue
        did = ((json.loads(r) if r else {}).get('metadata') or {}).get('delegation_id')
        if did: print(did.replace('-', '')[-8:])
elif mode == 'nachrichten':
    norm = lambda s: re.sub(r'\s+', ' ', s.replace('\r\n', '\n')).strip()
    g = norm(re.sub(r'^> ?', '', open(sys.argv[2], encoding='utf-8').read(), flags=re.M))
    for ts, content in c.execute("""select created_at, content from messages where session_id=? and role='user' and created_at>=?
            and content not like '[{"type": "tool_result"%' and content not like '[Automatische Nachricht%' order by created_at""", (S, SEIT)):
        t = norm(content)
        print(('OK' if t in g else 'FEHLT'), cet(ts), t[:60].replace('\n', ' '))
else:
    print(__doc__); sys.exit(2)
