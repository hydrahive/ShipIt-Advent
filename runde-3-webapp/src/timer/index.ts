import { andocken, initAblauf, zustand } from './ablauf';
export { ablaufAnzeige } from './ablauf';
import { starteFolge } from './uhr';
import { sanduhr, fuellung } from './sand';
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


function karte(name: string, knoepfe: HTMLElement[]) {
  const el = document.createElement('article');
  el.className = 'uhr-karte';
  el.innerHTML = `<div class="uhr-glas">${sanduhr}</div>
    <div><strong></strong><b role="timer"></b><div class="uhr-tasten"></div></div>`;
  el.querySelector('strong')!.textContent = name;
  el.querySelector('.uhr-tasten')!.append(...knoepfe);
  const sand = fuellung(el);
  const feld = el.querySelector('b')!;
  function stelle(ms: number, dauer: number, status: string) {
    const text = zeit(ms);
    if (feld.textContent !== text) feld.textContent = text;
    sand(ms / dauer);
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
  function zeichne() {
    const zeiten = alle().filter(t => !rezeptId || rezeptId === t.rezeptId);
    for (const [id, k] of karten) {
      if (!zeiten.some(t => t.id === id)) { k.el.remove(); karten.delete(id); }
    }
    for (const t of zeiten) {
      let k = karten.get(t.id);
      if (!k) { k = aktiv(t); karten.set(t.id, k); el.append(k.el); }
      k.aktualisiere(t);
      if (t.folge?.length) {
        k.el.querySelector('strong')!.textContent = `${t.name} · noch ${t.folge.length} danach`;
      }
    }
  }
  zeichne();
  return on('timer:tick', zeichne);
}

export function rezeptTimerSeite(rezept: Rezept, el: HTMLElement) {
  el.innerHTML = `<h2 class="seite-titel zuckerguss">Eieruhren</h2><p class="uhr-rezept"></p>
    <div class="uhr-plan"><div class="uhr-balken" aria-hidden="true"></div><div class="uhr-legende"></div></div>
    <section></section><div class="uhr-schritte"></div>
    <div class="zettel uhr-elf">Tipp: Stell alle Uhren auf einmal – ich pass auf!</div>`;
  const folge: {name:string; minuten:number}[] = [];
  const balken = el.querySelector('.uhr-balken')!;
  const legende = el.querySelector('.uhr-legende')!;
  const arten = {arbeit:'Arbeit', kuehlen:'Kühlen', ruhen:'Ruhen', backen:'Backen', kochen:'Kochen'};
  const summen = new Map<string, number>();
  const schritte = el.querySelector('.uhr-schritte')!;
  el.querySelector('p')!.textContent = rezept.titel;
  rezept.schritte.forEach(({ minuten, timerName, art = 'arbeit' }, i) => {
    if (!minuten) return;
    const name = timerName || `Schritt ${i+1}`;
    folge.push({name:`${rezept.titel} · ${name}`, minuten});
    const segment = document.createElement('span');
    segment.dataset.art = art;
    segment.style.flexGrow = String(minuten);
    segment.title = `${name} · ${minuten} min`;
    balken.append(segment);
    summen.set(art, (summen.get(art) ?? 0) + minuten);
    const start = knopf('▶ Start', `Start: ${name}`, () => starte(`${rezept.titel} · ${name}`, minuten, rezept.id));
    const k = karte(name, [start]);
    k.stelle(minuten * 60000, minuten * 60000, 'Bereit');
    schritte.append(k.el);
  });
  for (const [art, minuten] of summen) {
    const punkt = document.createElement('span');
    punkt.dataset.art = art;
    punkt.textContent = `${arten[art as keyof typeof arten]} ${minuten}′`;
    legende.append(punkt);
  }
  const gesamt = document.createElement('b');
  gesamt.textContent = `Gesamt ${folge.reduce((n, s) => n+s.minuten, 0)} min`;
  legende.append(gesamt);
  const starten = knopf('Alle starten', 'Alle starten – nacheinander', () => {
    starteFolge(folge, rezept.id);
    el.querySelector('section')!.scrollIntoView({block:'nearest'});
  });
  starten.className = 'knopf';
  el.querySelector('.uhr-elf')!.append(starten);
  const link = document.createElement('a');
  link.href = '#/timer';
  link.textContent = 'Alle Eieruhren & eigene Zeit →';
  el.append(link);
  return liste(el.querySelector('section')!, rezept.id);
}

function seite(el: HTMLElement) {
  el.innerHTML = `<h2 class="seite-titel zuckerguss">Meine Eieruhren</h2>
    <form class="uhr-form">
      <input type="text" aria-label="Name der Eieruhr" maxlength="60" placeholder="Name, z. B. Blech 2">
      <input aria-label="Minuten" required type="number" min="1" max="999" value="10"> Minuten
      <button aria-label="Timer starten">▶ Start</button>
    </form>
    <div class="uhr-wahl" role="group" aria-label="Schnellwahl in Minuten"></div>
    <section class="uhr-aktiv"></section>
    <div class="uhr-leer">
      <div class="zettel uhr-tipp">
        <img loading="lazy" src="./bilder/deko/leer-eieruhr.webp" alt="">
        <span>Ich zähle die Minuten,<br>du die Plätzchen!</span>
      </div>
      <h3>Typische Backzeiten</h3><small>Antippen startet die kürzere Zeit.</small>
      <div class="uhr-zeiten"></div>
    </div>`;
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
  for (const [titel, von, bis, id] of [
    ['Plätzchen',8,12,'butterplaetzchen'], ['Lebkuchen',15,20,'elisenlebkuchen'],
    ['Stollen',50,60,'christstollen'], ['Bratapfel',25,30,'bratapfel'],
  ] as const) {
    const b = knopf(titel, `${titel}: ${von} Minuten starten`, () => los(von, titel));
    const bild = document.createElement('img');
    bild.alt = '';
    bild.loading = 'lazy';
    bild.src = `./bilder/rezepte/${id}-klein.webp`;
    b.prepend(bild);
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
  andocken(band);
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
        a.innerHTML = sanduhr + '<span></span><b></b>';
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
const wach = () => !document.hidden && (alle().some(laeuft) || !!zustand()?.laeuft);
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
  function wachPruefen() {
    const soll = wach();
    if (aktiv !== soll) { aktiv = soll; void bildschirm(); }
  }
  on('timer:tick', wachPruefen);
  on('ablauf', wachPruefen);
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
  initAblauf();
}
