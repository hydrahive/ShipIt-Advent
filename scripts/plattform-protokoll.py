#!/usr/bin/env python3
"""Plattform-Abgleich (sessions.db ausschließlich mode=ro).
  buddy-ids                   R2: kurze Delegations-IDs Buddy → Projekt-Agent
  nachrichten GESPRAECH.md [2|3]   OK/FEHLT je Nachricht (nur Leerraum normalisiert)
  auftraege                   R3: Zeit CET, Spezialist, ID oder abgelehnt (TSV)
  index-r3                    R3: Auftragsindex als Markdown, Merges auf main
  konfig 2|3                  Start-Tag, Modus, Beginn für protokoll-check.sh
Umgebung: HH_SESSIONS_DB; für R2 BUDDY_SESSION, PROJEKT_AGENT, SEIT.
Exit 3 bei nicht lesbarer Datenbank.
"""
import datetime, json, os, re, sqlite3, subprocess, sys
from pathlib import Path
from zoneinfo import ZoneInfo

# Runde: Start-Tag, Modus, Quellsession, Agent (R2 Ziel / R3 Absender), Beginn UTC
RUNDEN = {
    '2': ('r2-m0', 'buddy', os.getenv('BUDDY_SESSION', '01a25004-9b44-7372-be2c-461a7f46ac1b'),
          os.getenv('PROJEKT_AGENT', 'SHIP-IT-Projekt'), os.getenv('SEIT', '2026-12-06T17:23')),
    '3': ('r3-m0', 'direkt', '01a25003-38cc-7666-b3b4-bbb47a76ea88',
          '6cddbf2c-151f-4556-a62c-ad7d20218d7a', '2026-12-13T22:46:16'),
}
REPO = Path(__file__).resolve().parents[1]
SYSTEM = '[Automatische Nachricht von HydraHive'


def cet(ts, fmt='%d.%m. %H:%M:%S'):
    zeit = datetime.datetime.fromisoformat(ts)
    if zeit.tzinfo is None:
        zeit = zeit.replace(tzinfo=datetime.timezone.utc)
    return zeit.astimezone(ZoneInfo('Europe/Berlin')).strftime(fmt)


def auftraege(c):
    _, _, session, agent, seit = RUNDEN['3']
    sql = """SELECT created_at, arguments, result FROM tool_calls
             WHERE session_id=? AND agent_id=? AND tool_name='ask_agent' AND created_at>=?
             ORDER BY created_at, id"""
    for ts, args, result in c.execute(sql, (session, agent, seit)):
        a, r = json.loads(args), json.loads(result or '{}')
        did = (r.get('metadata') or {}).get('delegation_id')
        if did:
            kurz = did.replace('-', '')[-8:]
            if not re.fullmatch('[a-fA-F0-9]{8}', kurz):
                raise ValueError(f'Ungültige Delegations-ID um {ts}')
        elif r.get('success') is False:
            kurz = 'abgelehnt'
        else:
            raise ValueError(f'Ungeklärter ask_agent-Aufruf um {ts}: keine Delegations-ID')
        yield cet(ts), a, kurz


def nachrichten(c, datei, runde):
    _, _, session, _, seit = RUNDEN[runde]
    def norm(s):
        return re.sub(r'\s+', ' ', s).strip()
    gespraech = norm(re.sub(r'^> ?', '', Path(datei).read_text(encoding='utf-8'), flags=re.M))
    system = SYSTEM if runde == '3' else '[Automatische Nachricht'
    for ts, content in c.execute('''SELECT created_at, content FROM messages
            WHERE session_id=? AND role='user' AND created_at>=?
            AND content NOT LIKE '[{"type": "tool_result"%' AND content NOT LIKE ? ORDER BY created_at''',
            (session, seit, system + '%')):
        text = norm(content)
        print('OK' if text in gespraech else 'FEHLT', cet(ts), text[:60])


def briefing(a):
    text = a.get('task', '')
    pfad = re.search(r'prompts/((\d{3})-[\w.-]+\.md)', text)
    if pfad:
        return pfad[2], pfad[1]
    nr = re.search(r'\b(?:Folge)?[Aa]uftrag\s+(\d{3})[a-z]?\b', text)
    if nr:
        treffer = list((REPO / 'runde-3-webapp/ai-log/prompts').glob(nr[1] + '-*.md'))
        if len(treffer) == 1:
            return nr[1], treffer[0].name
    raise ValueError(f'Kein eindeutiges Briefing für {a["agent_id"]}')


def index(c):
    tag, _, session, _, seit = RUNDEN['3']
    status = {}
    for (text,) in c.execute("""SELECT content FROM messages WHERE session_id=? AND role='user'
            AND created_at>=? AND content LIKE ? ORDER BY created_at""", (session, seit, SYSTEM + '%')):
        for zustand, did in re.findall(r'^### [^·\n]+ · (fertig|unvollständig)[^·\n]* · Auftrag ([a-f0-9]{8})\b', text, re.M):
            status[did] = zustand
    merges = {}
    log = subprocess.check_output(['git', 'log', '--merges', '--format=%h %s', '--grep=([0-9][0-9][0-9])',
                                   tag + '..main'], cwd=REPO, text=True)
    for zeile in log.splitlines():
        for nr in re.findall(r'\((\d{3})\)', zeile):
            merges.setdefault(nr, zeile.split()[0])
    zeilen, abgelehnt = [], []
    letzte = {}  # agent_id → (nr, name) des letzten Auftrags; Fortsetzungen per resume_token erben ihn (Lead 013)
    for zeit, a, did in auftraege(c):
        ziel = a['agent_id']
        if did == 'abgelehnt':
            abgelehnt.append(f'- {zeit} CET · {ziel}: abgelehnt (keine Delegations-ID).')
            continue
        if a.get('resume_token') and ziel in letzte:
            nr, name = letzte[ziel]
            name_anzeige = name
            ids = ', '.join(a.get('abnahme') or []) or '(wie Auftrag)'
            merge = f'`{merges[nr]}`' if nr in merges else '—'
            zeilen.append(f'| {nr} (Fortsetzung) | {zeit} | {ziel} | `{did}` | [{name_anzeige}](prompts/{name_anzeige}) | {ids} | '
                          f'{status.get(did, "laufend")} | {merge} |')
            continue
        try:
            nr, name = briefing(a)
        except ValueError:
            # Lead 022: Folgeaufträge ohne Pfad im Text erben den letzten Auftrag des Agenten, sonst „—“.
            nr, name = letzte.get(ziel, ('—', '—'))
            zeilen.append(f'| {nr} (Folge) | {zeit} | {ziel} | `{did}` | {"[" + name + "](prompts/" + name + ")" if name != "—" else "—"} | '
                          f'{", ".join(a.get("abnahme") or []) or "—"} | {status.get(did, "laufend")} | — |')
            continue
        letzte[ziel] = (nr, name)
        ids = ', '.join(a.get('abnahme') or []) or '—'
        merge = f'`{merges[nr]}`' if nr in merges else '—'
        zeilen.append(f'| {nr} | {zeit} | {ziel} | `{did}` | [{name}](prompts/{name}) | {ids} | '
                      f'{status.get(did, "laufend")} | {merge} |')
    if not zeilen:
        raise ValueError('Keine Delegationen gefunden')
    print('# Aufträge · Runde 3\n')
    print('Direkt vom Lead an die Spezialisten. [Gemeinsame Pflichtregeln](prompts/_pflicht.md).\n')
    print('Status laut Plattform zum Exportzeitpunkt, unabhängig vom Merge auf `main`. '
          '„laufend“ bedeutet: noch keine Abschlussmeldung. Die ID zeigt die letzten acht Zeichen.\n')
    print('| Nr. | Zeit CET | Spezialist | Delegations-ID | Briefing | Abnahme-IDs | Status | Merge-Commit |')
    print('|---|---|---|---|---|---|---|---|')
    print(*zeilen, sep='\n')
    if abgelehnt:
        print('\n## Abgelehnte Aufrufe (keine Aufträge)\n')
        print(*abgelehnt, sep='\n')
    print('\nErneut erzeugen: `python3 scripts/plattform-protokoll.py index-r3 > runde-3-webapp/ai-log/AUFTRAEGE.md`')


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else ''
    if mode == 'konfig':
        tag, art, _, _, seit = RUNDEN[sys.argv[2]]
        print(tag, art, cet(seit, '%d.%m. %H:%M'))
        return
    db = Path(os.getenv('HH_SESSIONS_DB', '/var/lib/hydrahive2/sessions.db')).resolve()
    try:
        c = sqlite3.connect(db.as_uri() + '?mode=ro', uri=True)
        c.execute('SELECT 1 FROM messages LIMIT 1')
    except sqlite3.Error as e:
        print(f'Datenbank nicht lesbar: {e}', file=sys.stderr)
        sys.exit(3)
    if mode == 'buddy-ids':
        _, _, session, agent, _ = RUNDEN['2']
        for a, r in c.execute("SELECT arguments, result FROM tool_calls WHERE session_id=? AND tool_name='ask_agent' ORDER BY created_at", (session,)):
            if json.loads(a).get('agent_id') != agent:
                continue
            did = (json.loads(r or '{}').get('metadata') or {}).get('delegation_id')
            if did:
                print(did.replace('-', '')[-8:])
    elif mode == 'nachrichten':
        nachrichten(c, sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else '2')
    elif mode == 'index-r3':
        index(c)
    elif mode == 'auftraege':
        for zeit, a, did in auftraege(c):
            print(zeit, a['agent_id'], did, sep='\t')
    else:
        print(__doc__)
        sys.exit(2)


if __name__ == '__main__':
    main()
