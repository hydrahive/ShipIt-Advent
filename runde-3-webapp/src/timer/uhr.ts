import { emit, on } from '../core/events';
import { KEYS, load, save } from '../core/store';
import type { Timer } from '../core/types';

type Abschnitt = { name: string; minuten: number };
type Kuechenuhr = Timer & { folge?: Abschnitt[] };
const liste = load<Kuechenuhr[]>(KEYS.timer, []);
let versatz = 0;
let takt: number | undefined;
const jetzt = () => Date.now() + versatz;
export const laeuft = (t: Timer) => t.endeMs !== null && !t.fertig;
export const rest = (t: Timer) => t.endeMs === null ? t.restMs : Math.max(0, t.endeMs - jetzt());
export const alle = () => liste.map(t => ({ ...t, restMs: rest(t) }));

// Nur Änderungen persistieren. Auch nach einem Zeitsprung pro Ablauf genau ein Ereignis.
function tick(aenderung = false) {
  const fertig: Timer[] = [];
  // Auch beim Aufwachen mehrere verstrichene Schritte ohne Zeitverlust nachholen.
  for (const t of liste) {
    if (t.endeMs === null || t.fertig || rest(t)) continue;
    const ende = t.endeMs;
    const folge = t.folge;
    delete t.folge;
    Object.assign(t, { fertig: true, endeMs: null, restMs: 0 });
    fertig.push(t);
    if (folge?.length) anlegen(folge, ende, t.rezeptId);
  }
  if (aenderung || fertig.length) save(KEYS.timer, liste);
  if (!liste.some(laeuft)) {
    clearInterval(takt);
    takt = undefined;
  } else takt ??= window.setInterval(tick, 250);
  emit('timer:tick');
  for (const { id, name } of fertig) emit('timer:fertig', { id, name });
}

let gefragt = false;
function anlegen([schritt, ...folge]: Abschnitt[], beginn: number, rezeptId?: string) {
  const dauerMs = Math.round(schritt.minuten * 60000);
  const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
  liste.push({ id, name: schritt.name.trim() || 'Eieruhr', rezeptId, dauerMs,
    endeMs: beginn + dauerMs, restMs: dauerMs, fertig: false, folge });
  return id;
}
export function starte(name: string, minuten: number, rezeptId?: string) {
  return starteFolge([{name, minuten}], rezeptId);
}
export function starteFolge(schritte: Abschnitt[], rezeptId?: string) {
  if (!schritte.length || schritte.some(s => {
    const ms = Math.round(s.minuten * 60000);
    return !Number.isSafeInteger(ms) || ms <= 0;
  })) return;
  const id = anlegen(schritte, jetzt(), rezeptId);
  tick(true);
  erlaubeMeldung();
  return id;
}
export function erlaubeMeldung() {
  if (!gefragt && 'Notification' in window && Notification.permission === 'default') {
    gefragt = true;
    try { void Notification.requestPermission()?.catch(() => {}); } catch { /* nicht verfügbar */ }
  }
}

function aendere(id: string, fn: (t: Timer) => void) {
  const t = liste.find(u => u.id === id);
  if (!t) return;
  if (laeuft(t) && !rest(t)) tick();
  fn(t);
  tick(true);
}
export function pause(id: string) {
  aendere(id, t => { t.restMs = rest(t); t.endeMs = null; });
}
export function weiter(id: string) {
  aendere(id, t => { if (!t.fertig && !laeuft(t)) t.endeMs = jetzt() + t.restMs; });
}
export function plus(id: string, minuten: number) {
  const ms = Math.round(minuten * 60000);
  if (!Number.isSafeInteger(ms) || ms <= 0) return;
  aendere(id, t => {
    t.dauerMs += ms;
    if (t.fertig) t.endeMs = jetzt();
    t.fertig = false;
    if (t.endeMs !== null) t.endeMs += ms;
    else t.restMs += ms;
  });
}
export function stopp(id: string) {
  aendere(id, t => liste.splice(liste.indexOf(t), 1));
}
export function startUhr() {
  const timer = { fertigEreignisse: 0, starte, pause, weiter, plus, stopp, alle, sprung(ms: number) { versatz += ms; tick(); } };
  on('timer:fertig', () => timer.fertigEreignisse++);
  const w = window as Window & { __R3__?: Record<string, unknown> };
  (w.__R3__ ??= {}).timer = timer;
  document.addEventListener('visibilitychange', () => tick());
  window.addEventListener('pageshow', () => tick());
  tick();
  return timer;
}
