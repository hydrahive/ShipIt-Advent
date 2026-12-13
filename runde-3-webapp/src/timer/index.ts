import { on } from '../core/events';
import { registriere } from '../core/seiten';
import type { Rezept, Timer } from '../core/types';
import { alle, laeuft, pause, plus, starte, startUhr, stopp, weiter } from './uhr';
import './timer.css';
export { alle, pause, plus, starte, stopp, weiter } from './uhr';

function zeit(ms: number) {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
function knopf(text: string, label: string, aktion: () => void) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.setAttribute('aria-label', label);
  b.onclick = aktion;
  return b;
}

// Der Ring ist gleichzeitig Zifferblatt und Fortschrittsanzeige.
function karte(name: string, knoepfe: HTMLElement[]) {
  const el = document.createElement('article');
  el.className = 'uhr-karte';
  el.innerHTML = `<div class="uhr-ring"><svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="44" fill="var(--weiss)" stroke="var(--papier)" stroke-width="8"/>
    <circle cx="50" cy="50" r="44" pathLength="100" stroke="currentColor" fill="none" stroke-width="8" stroke-dasharray="100" transform="rotate(-90 50 50)"/>
    <circle cx="50" cy="50" r="35" pathLength="60" stroke="var(--gold)" fill="none" stroke-width="4" stroke-dasharray=".5 4.5"/>
    </svg><b role="timer"></b></div><div><strong></strong><div class="uhr-tasten"></div></div>`;
  el.querySelector('strong')!.textContent = name;
  el.querySelector('.uhr-tasten')!.append(...knoepfe);
  const ring = el.querySelectorAll('circle')[1];
  const feld = el.querySelector('b')!;
  function stelle(ms: number, dauer: number, status: string) {
    const text = zeit(ms);
    if (feld.textContent !== text) feld.textContent = text;
    ring.style.strokeDashoffset = String(100 * (1 - Math.min(1, ms / dauer)));
    el.dataset.status = status;
  }
  return { el, stelle };
}

function aktiv(t: Timer) {
  const an = knopf('', '', () => laeuft(t) ? pause(t.id) : weiter(t.id));
  const mehr = knopf('+1 min', `Eine Minute länger: ${t.name}`, () => plus(t.id, 1));
  const aus = knopf('✕', `Stoppen: ${t.name}`, () => stopp(t.id));
  const { el, stelle } = karte(t.name, [an, mehr, aus]);
  function aktualisiere(neu: Timer) {
    t = neu;
    const status = t.fertig ? 'Fertig' : laeuft(t) ? 'Läuft' : 'Pause';
    if (el.dataset.status !== status) {
      an.hidden = t.fertig;
      an.textContent = laeuft(t) ? 'Ⅱ' : '▶';
      an.setAttribute('aria-label', `${laeuft(t) ? 'Pause' : 'Weiter'}: ${t.name}`);
      aus.className = t.fertig ? 'uhr-aus' : 'uhr-stopp';
      aus.textContent = t.fertig ? 'Aus' : '✕';
      aus.setAttribute('aria-label', `${t.fertig ? 'Aus' : 'Stoppen'}: ${t.name}`);
    }
    stelle(t.restMs, t.dauerMs, status);
  }
  return { el, aktualisiere };
}

function liste(el: HTMLElement, rezeptId?: string) {
  const karten = new Map<string, ReturnType<typeof aktiv>>();
  const leer = el.querySelector<HTMLElement>('.uhr-leer');
  function zeichne() {
    const zeiten = alle().filter(t => !rezeptId || rezeptId === t.rezeptId);
    if (leer) leer.hidden = !!zeiten.length;
    for (const [id, k] of karten) {
      if (!zeiten.some(t => t.id === id)) { k.el.remove(); karten.delete(id); }
    }
    for (const t of zeiten) {
      let k = karten.get(t.id);
      if (!k) { k = aktiv(t); karten.set(t.id, k); el.append(k.el); }
      k.aktualisiere(t);
    }
  }
  zeichne();
  return on('timer:tick', zeichne);
}

export function rezeptTimerSeite(rezept: Rezept, el: HTMLElement) {
  el.innerHTML = `<h2 class="seite-titel zuckerguss">Eieruhren</h2><p class="uhr-rezept"></p>
    <section></section><div class="uhr-schritte"></div>`;
  const schritte = el.querySelector('.uhr-schritte')!;
  el.querySelector('p')!.textContent = rezept.titel;
  rezept.schritte.forEach(({ minuten, timerName }, i) => {
    if (!minuten) return;
    const name = timerName || `Schritt ${i+1}`;
    const start = knopf('▶ Start', `Start: ${name}`, () => starte(`${rezept.titel} · ${name}`, minuten, rezept.id));
    const k = karte(name, [start]);
    k.stelle(minuten * 60000, minuten * 60000, 'Bereit');
    schritte.append(k.el);
  });
  const link = document.createElement('a');
  link.href = '#/timer';
  link.textContent = 'Alle Eieruhren & eigene Zeit →';
  el.append(link);
  return liste(el.querySelector('section')!, rezept.id);
}

function seite(el: HTMLElement) {
  el.innerHTML = `<h2 class="seite-titel zuckerguss">Meine Eieruhren</h2>
    <form class="uhr-form">
      <input aria-label="Name der Eieruhr" maxlength="60" placeholder="Name, z. B. Blech 2">
      <input aria-label="Minuten" required type="number" min="1" max="999" value="10"> Minuten
      <button aria-label="Timer starten">▶ Start</button>
    </form>
    <div class="uhr-wahl" role="group" aria-label="Schnellwahl in Minuten"></div>
    <section><div class="uhr-leer">
      <div class="zettel uhr-tipp">
        <svg aria-hidden="true" viewBox="0 0 90 100" fill="var(--rot)" stroke="var(--rot-dunkel)" stroke-width="3">
          <path d="M22 76L17 91H30L35 79M68 76L73 91H60L55 79M36 21V13H54V21"/>
          <rect x="30" y="6" width="30" height="10" rx="5" fill="var(--gold)"/>
          <circle cx="45" cy="53" r="36"/><circle cx="45" cy="53" r="29" fill="var(--weiss)"/>
          <circle cx="45" cy="53" r="24" pathLength="60" fill="none" stroke-dasharray=".6 4.4" stroke-width="6"/>
          <path d="M45 37V53L56 61" fill="none" stroke="var(--gruen)" stroke-linecap="round" stroke-width="5"/>
          <circle cx="45" cy="53" r="3" fill="var(--gold)"/>
        </svg>
        <span>Ich zähle die Minuten,<br>du die Plätzchen!</span>
      </div>
      <h3>Typische Backzeiten</h3>
      <div class="uhr-zeiten"></div>
      <small>Antippen startet die kürzere Zeit. Dann nachsehen und bei Bedarf verlängern.</small>
    </div></section>`;
  const [name, min] = el.querySelectorAll('input');
  function los(minuten: number, vorschlag: string) {
    starte(name.value.trim() || vorschlag, minuten);
    name.value = '';
  }
  el.querySelector('form')!.onsubmit = e => {
    e.preventDefault();
    los(min.valueAsNumber, 'Eieruhr');
  };
  const wahl = el.querySelector('.uhr-wahl')!;
  for (const m of [5,8,10,12,15,20,30]) {
    const b = knopf(String(m), `${m} Minuten starten`, () => los(m, `Eieruhr · ${m} min`));
    b.className = 'knopf';
    wahl.append(b);
  }
  const zeiten = el.querySelector('.uhr-zeiten')!;
  for (const [titel, von, bis] of [
    ['Plätzchen',8,12], ['Lebkuchen',15,20], ['Stollen',50,60], ['Bratapfel',25,30],
  ] as const) {
    const b = knopf(titel, `${titel}: ${von} Minuten starten`, () => los(von, titel));
    const dauer = document.createElement('span');
    dauer.textContent = `${von}–${bis} min ›`;
    b.append(dauer);
    zeiten.append(b);
  }
  return liste(el.querySelector('section')!);
}

function chips() {
  const leiste = document.getElementById('leiste') ?? document.body.appendChild(document.createElement('div'));
  leiste.id = 'leiste';
  const band = document.createElement('nav');
  band.className = 'uhr-band';
  band.setAttribute('aria-label', 'Eieruhren');
  leiste.append(band);
  const links = new Map<string, HTMLAnchorElement>();
  on('timer:tick', () => {
    const zeiten = alle();
    for (const [id, a] of links) {
      if (!zeiten.some(t => t.id === id)) { a.remove(); links.delete(id); }
    }
    for (const t of zeiten) {
      let a = links.get(t.id);
      if (!a) {
        a = document.createElement('a');
        a.href = '#/timer';
        a.innerHTML = '<span></span><b></b>';
        a.querySelector('span')!.textContent = t.name;
        links.set(t.id, a);
        band.append(a);
      }
      const text = t.fertig ? 'Fertig!' : (laeuft(t) ? '' : 'Ⅱ ') + zeit(t.restMs);
      if (a.lastChild!.textContent !== text) a.lastChild!.textContent = text;
      if (t.fertig && !a.classList.contains('uhr-alarm')) band.scrollLeft = 0;
      a.classList.toggle('uhr-alarm', t.fertig);
      a.title = `${t.name} · ${text}`;
    }
  });
}

let sperre: WakeLockSentinel | undefined;
let warte = false;
const wach = () => !document.hidden && alle().some(laeuft);
async function bildschirm() {
  if (!navigator.wakeLock || warte) return;
  if (sperre?.released) sperre = undefined;
  if (wach() === !!sperre) return;
  warte = true;
  try {
    if (sperre) { await sperre.release(); sperre = undefined; }
    else {
      sperre = await navigator.wakeLock.request('screen');
      if (!wach()) { await sperre.release(); sperre = undefined; }
    }
  } catch { /* Energiesparmodus oder fehlende Erlaubnis */ }
  finally { warte = false; }
}

export function init() {
  registriere('timer', (_, el) => seite(el));
  chips();
  let aktiv = false;
  on('timer:tick', () => {
    const soll = wach();
    if (aktiv !== soll) { aktiv = soll; void bildschirm(); }
  });
  on('timer:fertig', ({name, id}) => {
    try { navigator.vibrate?.([300,100,300]); } catch { /* optional */ }
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const titel = `${name} ist fertig!`;
    const direkt = () => {
      try { new Notification(titel, {tag:id}); } catch { /* Kein Desktop-API */ }
    };
    if (!navigator.serviceWorker) return direkt();
    void navigator.serviceWorker.getRegistration().then(reg => {
      if (reg?.active) return reg.showNotification(titel, {tag:id});
      direkt();
    }).catch(direkt);
  });
  startUhr();
}
