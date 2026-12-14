import { schritteVorbereiten } from './schritte';
import { sanduhr, fuellung } from './sand';
import './ablauf.css';
import { emit, on } from '../core/events';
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


function restzeit(ms: number) {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
}

const ansichten = new Map<HTMLElement, () => void>();
export function ablaufAnzeige(rezept: Rezept, el: HTMLElement): () => void {
  ansichten.get(el)?.();
  schritteVorbereiten(el.parentElement!, rezept);
  el.innerHTML = `<div class="ablauf-einstieg">
    <p><strong>Backen mit Ablauf:</strong> Ich führe dich Schritt für Schritt und stelle die Uhren selbst.</p>
    <button class="ablauf-start" aria-label="Ablauf starten">▶ Ablauf starten</button></div>
    <div class="ab-lauf" hidden><div class="ab-info">${sanduhr}<strong></strong></div>
    <div class="ab-tasten"><button aria-label="Zurück">⏮</button><button aria-label="Pause">Ⅱ</button>
    <button aria-label="Erledigt">Erledigt ✓</button><button aria-label="Überspringen">⏭</button>
    <button aria-label="Abbrechen">✕</button></div></div>`;
  const [start, vor, halt, ok, auslassen, ende] = el.querySelectorAll('button');
  const block = el.querySelector<HTMLElement>('.ab-lauf')!;
  const info = block.querySelector('strong')!;
  const sand = fuellung(block);
  start.onclick = () => {
    const alt = zustand();
    if (!alt || confirm(`Ablauf „${alt.titel}“ beenden und „${rezept.titel}“ starten?`)) starteAblauf(rezept.id);
  };
  vor.onclick = zurueck;
  halt.onclick = () => zustand()?.laeuft ? pause() : fortsetzen();
  ok.onclick = auslassen.onclick = weiter;
  ende.onclick = abbrechen;
  function zeichne() {
    const z = zustand();
    const aktiv = z?.rezeptId === rezept.id;
    start.parentElement!.hidden = aktiv;
    block.hidden = !aktiv;
    el.parentElement?.querySelectorAll('.rz-schritt').forEach((e,i) => e.toggleAttribute('data-aktiv', aktiv && i+1 === z.schritt));
    if (!aktiv) return;
    sand(z.zeit ? z.restMs / (z.minuten * 60000) : 1);
    const rest = z.zeit ? `noch ${restzeit(z.restMs)}` : z.minuten ? `ca. ${z.minuten} min` : 'Handarbeit';
    const text = `Schritt ${z.schritt} von ${z.von} · ${z.name} · ${z.laeuft ? '' : 'Pause · '}${rest}`;
    if (info.textContent !== text) info.textContent = text;
    vor.disabled = z.schritt === 1;
    ok.hidden = z.zeit;
    ok.disabled = !z.laeuft;
    halt.setAttribute('aria-label', z.laeuft ? 'Pause' : 'Fortsetzen');
    const symbol = z.laeuft ? 'Ⅱ' : '▶';
    if (halt.textContent !== symbol) halt.textContent = symbol;
  }
  zeichne();
  const aus = on('ablauf', zeichne);
  const entfernen = () => { aus(); ansichten.delete(el); };
  ansichten.set(el, entfernen);
  return entfernen;
}

export function andocken(band: HTMLElement) {
  const chip = document.createElement('a');
  chip.className = 'ablauf-chip';
  chip.innerHTML = '<strong></strong><em></em><b></b><time></time>';
  const [name, nr, schritt, zeit] = chip.children;
  on('ablauf', () => {
    const z = zustand();
    if (!z) return chip.remove();
    if (!chip.isConnected) { band.prepend(chip); band.scrollLeft = 0; }
    chip.href = `#/rezept/${z.rezeptId}/zubereitung`;
    const texte = [z.titel, `${z.schritt}/${z.von}`, z.name, `${z.zeit ? restzeit(z.restMs) : ''}${z.laeuft ? '' : ' Ⅱ'}`];
    [name, nr, schritt, zeit].forEach((teil,i) => {
      if (teil.textContent !== texte[i]) teil.textContent = texte[i];
    });
    chip.title = texte.join(' · ');
    chip.setAttribute('aria-label', chip.title);
  });
  // Auch Doppelseiten und vom Buch nach der Animation eingesetzte Seiten erfassen.
  function verbinden() {
    for (const [el, aus] of ansichten) if (!el.isConnected) aus();
    document.querySelectorAll<HTMLElement>('.rz-zubereitung').forEach(seite => {
      let platz = seite.querySelector<HTMLElement>('.rz-ablauf');
      if (platz && ansichten.has(platz)) return;
      const hash = seite.closest<HTMLElement>('[data-hash]')?.dataset.hash;
      const rezept = finde(platz?.dataset.rezept ?? hash?.split('/')[2] ?? '');
      if (!rezept) return;
      if (!platz) {
        platz = document.createElement('section');
        platz.className = 'rz-ablauf';
        seite.querySelector('.rz-schritte')!.before(platz);
      }
      ablaufAnzeige(rezept, platz);
    });
  }
  on('route', () => requestAnimationFrame(verbinden));
  new MutationObserver(changes => {
    if (changes.some(c => [...c.addedNodes, ...c.removedNodes].some(n => n instanceof Element &&
      (n.matches('.rz-zubereitung') || n.querySelector('.rz-zubereitung'))))) verbinden();
  }).observe(document.getElementById('app')!, {childList:true, subtree:true});
}
