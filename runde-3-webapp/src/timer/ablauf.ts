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
let fertigId: string | null = null;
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
  fertigId = s ? null : r.id;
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
  const zeilen = schritteVorbereiten(el.parentElement!, rezept);
  el.innerHTML = `<div class="ablauf-einstieg">
    <p><strong>Backen mit Ablauf:</strong> Ich führe dich Schritt für Schritt und stelle die Uhren selbst.</p>
    <button class="ablauf-start ab-start" aria-label="Ablauf starten">▶ Ablauf starten</button></div>
    <div class="ablauf-kopf ab-lauf" hidden>
      <div class="ablauf-info ab-info"><strong role="status"></strong> <span></span></div>
      <div class="ablauf-tasten">
        <button class="ablauf-zurueck" aria-label="Zurück" title="Zurück">⏮</button>
        <button class="ablauf-pause" aria-label="Pause">Ⅱ</button>
        <button class="ablauf-sprung" aria-label="Überspringen" title="Überspringen">⏭</button>
        <button class="ablauf-abbruch" aria-label="Abbrechen" title="Abbrechen">✕</button>
      </div>
    </div>
    <div class="ablauf-fertig" hidden>
      <h3 role="status">Fertig! 🎄 Guten Appetit</h3>
      <button class="ablauf-nochmal" aria-label="Nochmal">Nochmal</button>
      <a class="ablauf-korb" href="#/backkorb">Zum Backkorb</a>
    </div>`;
  const fertig = el.querySelector<HTMLElement>('.ablauf-fertig')!;
  const [start, vor, halt, auslassen, ende, nochmal] = el.querySelectorAll('button');
  const block = el.querySelector<HTMLElement>('.ablauf-kopf')!;
  const info = block.querySelector('strong')!;
  const zusatz = block.querySelector('span')!;
  const ok = document.createElement('button');
  ok.className = 'ablauf-erledigt';
  ok.textContent = 'Erledigt ✓ – weiter';
  ok.setAttribute('aria-label', 'Erledigt – weiter');
  const uhr = document.createElement('div');
  uhr.className = 'ablauf-countdown';
  uhr.innerHTML = `${sanduhr}<b role="timer"></b><small>Danach geht’s automatisch weiter.</small>`;
  const ziffern = uhr.querySelector('b')!;
  const sand = fuellung(uhr);
  start.onclick = () => {
    const alt = zustand();
    if (!alt || confirm(`Ablauf „${alt.titel}“ beenden und „${rezept.titel}“ starten?`)) starteAblauf(rezept.id);
  };
  nochmal.onclick = () => starteAblauf(rezept.id);
  vor.onclick = zurueck;
  halt.onclick = () => zustand()?.laeuft ? pause() : fortsetzen();
  ok.onclick = auslassen.onclick = weiter;
  ende.onclick = abbrechen;

  let vorher = -1;
  function zeichne() {
    const z = zustand();
    const aktiv = z?.rezeptId === rezept.id;
    const abgeschlossen = fertigId === rezept.id;
    const nr = aktiv ? z.schritt : abgeschlossen ? zeilen.length + 1 : 0;
    const wechsel = nr !== vorher;
    if (wechsel) {
      const fokus = el.contains(document.activeElement) || document.activeElement === ok;
      vorher = nr;
      start.parentElement!.hidden = aktiv || abgeschlossen;
      fertig.hidden = !abgeschlossen;
      block.hidden = !aktiv;
      el.classList.toggle('ablauf-laeuft', aktiv);
      ok.remove();
      uhr.remove();
      zeilen.forEach((zeile,i) => {
        const aktuell = i+1 === nr;
        const text = zeile.querySelector<HTMLElement>('.rz-schritt')!;
        text.toggleAttribute('data-aktiv', aktuell);
        zeile.classList.toggle('ablauf-aktiv', aktuell);
        zeile.classList.toggle('ablauf-abgehakt', i+1 < nr);
        if (aktuell) zeile.setAttribute('aria-current','step');
        else zeile.removeAttribute('aria-current');
      });
      if (aktiv) {
        const ziel = zeilen[nr-1];
        ziel.append(z.zeit ? uhr : ok);
        info.textContent = `Schritt ${nr} von ${z.von} · ${z.name}`;
        if (fokus) (z.zeit ? halt : ok).focus({preventScroll:true});
        requestAnimationFrame(() => schrittZeigen(el, ziel));
      } else {
        if (fokus) (abgeschlossen ? nochmal : start).focus({preventScroll:true});
        if (abgeschlossen || fokus) el.closest('.buch-text')?.scrollTo({top:0});
      }
    }
    if (!aktiv) return;
    const dauer = z.zeit ? `noch ${restzeit(z.restMs)}` : z.minuten ? `ca. ${z.minuten} min` : 'Handarbeit';
    const text = `· ${z.laeuft ? '' : 'Pause · '}${dauer}`;
    if (zusatz.textContent !== text) zusatz.textContent = text;
    if (z.zeit) {
      sand(z.restMs / (z.minuten * 60000));
      const zeit = restzeit(z.restMs);
      if (ziffern.textContent !== zeit) ziffern.textContent = zeit;
      uhr.dataset.status = z.laeuft ? 'Läuft' : 'Pause';
    }
    vor.disabled = nr === 1;
    ok.disabled = !z.laeuft;
    halt.title = z.laeuft ? 'Pause' : 'Fortsetzen';
    halt.setAttribute('aria-label', halt.title);
    const symbol = z.laeuft ? 'Ⅱ' : '▶';
    if (halt.textContent !== symbol) halt.textContent = symbol;
  }
  zeichne();
  const aus = on('ablauf', zeichne);
  const entfernen = () => { aus(); ansichten.delete(el); };
  ansichten.set(el, entfernen);
  return entfernen;
}

// Nur das Buchblatt bewegen, nicht den gesamten Tisch oder die Nachbarseite.
function schrittZeigen(kopf: HTMLElement, ziel: HTMLElement) {
  const blatt = kopf.closest<HTMLElement>('.buch-text');
  if (!blatt || !ziel.isConnected || !ziel.classList.contains('ablauf-aktiv')) return;
  const rand = blatt.getBoundingClientRect();
  const bereich = ziel.getBoundingClientRect();
  const oben = rand.top + kopf.offsetHeight + 12;
  const unten = rand.bottom - 42;
  if (bereich.top >= oben && bereich.bottom <= unten) return;
  const ruhig = document.documentElement.hasAttribute('data-ruhe') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  blatt.scrollBy({top:bereich.top - oben, behavior:ruhig ? 'instant' : 'smooth'});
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
