import { emit } from '../core/events';
import { KEYS, load, save } from '../core/store';
import type { Rezept } from '../core/types';
import { REZEPTE } from '../data';
import { erlaubeMeldung } from './uhr';

type Stand = { rezeptId: string; schritt: number; ende: number | null; pauseRest: number | null };
let stand = load<Stand | null>(KEYS.ablauf, null);
let takt: number | undefined;
const finde = (id: string) => REZEPTE.find(r => r.id === id);

export function zustand() {
  if (!stand) return null;
  const { rezeptId, schritt, ende, pauseRest } = stand;
  const rezept = finde(rezeptId);
  const s = rezept?.schritte[schritt - 1];
  if (!rezept || !s) return null;
  const restMs = ende === null ? (pauseRest ?? 0) : Math.max(0, ende - Date.now());
  return { rezeptId, schritt, von:rezept.schritte.length, art:s.art, restMs,
    laeuft:pauseRest === null, zeit:ende !== null || (pauseRest ?? 0) > 0,
    titel:rezept.titel, name:s.timerName || `Schritt ${schritt}`, minuten:s.minuten ?? 0 };
}

function setze(r: Rezept, schritt: number, start: number) {
  const s = r.schritte[schritt - 1];
  // Handarbeit auch mit Schätzwert erst nach Bestätigung abschließen.
  const ende = s?.minuten && s.art !== 'arbeit' ? start + s.minuten * 60000 : null;
  stand = s ? { rezeptId:r.id, schritt, ende, pauseRest:null } : null;
}

function aktualisieren(speichern = true) {
  const signale = [];
  // Jede neue Frist bezieht sich auf das alte Ende, nicht auf den Aufwachzeitpunkt.
  while (stand && stand.ende !== null && stand.ende <= Date.now()) {
    const z = zustand();
    if (!z) { stand = null; break; }
    signale.push({id:`ablauf-${z.rezeptId}-${z.schritt}`, name:`${z.titel} · ${z.name}`});
    setze(finde(z.rezeptId)!, z.schritt + 1, stand.ende);
  }
  if (speichern || signale.length) save(KEYS.ablauf, stand);
  if (stand && stand.ende !== null) takt ??= window.setInterval(() => aktualisieren(false), 500);
  else { clearInterval(takt); takt = undefined; }
  emit('ablauf', stand && {rezeptId:stand.rezeptId, schritt:stand.schritt});
  for (const signal of signale) emit('timer:fertig', signal);
}

export function starteAblauf(rezeptId: string) {
  const r = finde(rezeptId);
  if (!r?.schritte.length) return;
  setze(r, 1, Date.now());
  aktualisieren();
  erlaubeMeldung();
}
function wechsel(delta: number) {
  if (!stand) return;
  setze(finde(stand.rezeptId)!, Math.max(1, stand.schritt + delta), Date.now());
  aktualisieren();
}
export function weiter() { wechsel(1); }
export function zurueck() { wechsel(-1); }
export function pause() {
  if (!stand || stand.pauseRest !== null) return;
  if (stand.ende !== null && stand.ende <= Date.now()) return aktualisieren();
  stand.pauseRest = zustand()!.restMs;
  stand.ende = null;
  aktualisieren();
}
export function fortsetzen() {
  if (!stand || stand.pauseRest === null) return;
  stand.ende = stand.pauseRest ? Date.now() + stand.pauseRest : null;
  stand.pauseRest = null;
  aktualisieren();
}
export function abbrechen() { stand = null; aktualisieren(); }
export function initAblauf() {
  const w = window as Window & { __R3__?: Record<string, unknown> };
  (w.__R3__ ??= {}).ablauf = { starteAblauf, weiter, zurueck, pause, fortsetzen, abbrechen, zustand };
  if (!zustand()) stand = null;
  document.addEventListener('visibilitychange', () => aktualisieren(false));
  window.addEventListener('pageshow', () => aktualisieren(false));
  aktualisieren();
}
