import { emit, on } from '../core/events';
import { KEYS, load, save } from '../core/store';
import { alle } from '../timer/uhr';
import './ton.css';

const ton = load(KEYS.ton, { musik: false, klaenge: true });
let ctx: AudioContext | undefined;
function freigabe() {
  if (!ton.klaenge || !window.AudioContext) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
  } catch { /* Auch ohne AudioContext bleibt die Alarmleiste sichtbar. */ }
}

export function spiele(klang: 'blaettern'|'plopp'|'glocke'|'gloeckchen') {
  if (!ton.klaenge || !ctx && !navigator.userActivation?.hasBeenActive) return;
  freigabe();
  const c = ctx;
  if (!c || c.state !== 'running') return;
  const start = c.currentTime;
  function huelle(wann: number, dauer: number, pegel: number) {
    const gain = c!.createGain();
    gain.gain.setValueAtTime(0, wann);
    gain.gain.linearRampToValueAtTime(pegel, wann + .009);
    gain.gain.exponentialRampToValueAtTime(.0001, wann + dauer);
    gain.connect(c!.destination);
    return gain;
  }
  if (klang === 'blaettern') {
    const quelle = c.createBufferSource();
    const papier = c.createBuffer(1, Math.floor(c.sampleRate * .32), c.sampleRate);
    const daten = papier.getChannelData(0);
    for (let i=0; i<daten.length; i++) daten[i] = Math.random()*2-1;
    quelle.buffer = papier;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, start);
    filter.frequency.linearRampToValueAtTime(4400, start+.2);
    quelle.connect(filter);
    for (const dt of [0,.054,.14]) filter.connect(huelle(start+dt,.18,.13));
    quelle.start();
    return;
  }
  const plopp = klang === 'plopp';
  const gross = klang === 'glocke';
  const frequenzen = plopp ? [340] : gross ? [784, 1572, 2125, 3280] : [1760, 2637, 3525];
  for (const dt of gross ? [0,.48] : [0]) {
    frequenzen.forEach((hz,i) => {
      const wann = start + dt + (klang === 'gloeckchen' ? i*.065 : 0);
      const dauer = (plopp ? .15 : gross ? 2.8 : .75)/(1+.32*i);
      const o = c.createOscillator();
      o.frequency.setValueAtTime(hz, wann);
      if (plopp) o.frequency.exponentialRampToValueAtTime(820, wann+.1);
      o.connect(huelle(wann, dauer, (gross ? .23 : .085)/(i+1)));
      o.start(wann);
      o.stop(wann+dauer);
    });
  }
}

function bedienung() {
  const leiste = document.getElementById('leiste') ?? document.body.appendChild(document.createElement('div'));
  leiste.id = 'leiste';
  const el = document.createElement('div');
  el.className = 'ton-feld';
  el.innerHTML = `<button aria-label="Ton einstellen" aria-expanded="false" aria-controls="ton-menue">
    <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <path d="M2 9H6L12 4V20L6 15H2Z" fill="currentColor"/><path class="ton-welle" d="M16 8Q20 12 16 16M19 5Q26 12 19 19"/></svg></button>
    <div id="ton-menue" hidden><label><input type="checkbox"> Klänge</label><label><input type="checkbox"> Musik</label></div>`;
  leiste.append(el);
  const taste = el.querySelector('button')!;
  const menu = el.querySelector('div')!;
  const [klaenge, musik] = el.querySelectorAll('input');
  const zeige = (offen: boolean) => {
    menu.hidden = !offen;
    taste.setAttribute('aria-expanded', String(offen));
  };
  taste.onclick = () => zeige(menu.hidden);
  document.addEventListener('click', e => { if (!el.contains(e.target as Node)) zeige(false); });
  el.onkeydown = ({key}) => { if (key === 'Escape') { zeige(false); taste.focus(); } };
  klaenge.checked = ton.klaenge;
  musik.checked = ton.musik;
  function aktualisieren() {
    const an = ton.klaenge || ton.musik;
    el.classList.toggle('ton-stumm', !an);
    save(KEYS.ton, ton);
    emit('ton', { an });
  }
  // Auch eine gespeicherte Freigabe erst bei einer Nutzeraktion wiedergeben.
  let lied: HTMLAudioElement | undefined;
  function wiedergabe() {
    if (!ton.musik) { lied?.pause(); return; }
    if (!lied) {
      lied = new Audio('./audio/musik.mp3');
      lied.loop = true;
      lied.volume = .23;
      el.append(lied);
    }
    void lied.play().catch(() => {
      if (lied?.paused && ton.musik) {
        musik.checked = ton.musik = false;
        aktualisieren();
      }
    });
  }
  musik.onchange = () => {
    ton.musik = musik.checked;
    aktualisieren();
    wiedergabe();
  };
  if (ton.musik) taste.addEventListener('click', wiedergabe, { once: true });
  klaenge.onchange = () => {
    ton.klaenge = klaenge.checked;
    aktualisieren();
    spiele('gloeckchen');
  };
  aktualisieren();
}

export function init() {
  bedienung();
  document.addEventListener('pointerdown', freigabe, true);
  document.addEventListener('keydown', freigabe, true);
  on('route', ({von,nach}) => { if (von && von !== nach) spiele('blaettern'); });
  document.addEventListener('change', e => {
    if (e.target instanceof HTMLInputElement && e.target.matches('input[type=checkbox]:checked') && !e.target.closest('.ton-feld')) spiele('plopp');
  });
  let alarm: number | undefined;
  function pruefe() {
    if (!alle().some(t => t.fertig)) {
      clearInterval(alarm);
      alarm = undefined;
    } else if (alarm === undefined) {
      alarm = window.setInterval(() => spiele('glocke'), 10000);
    }
  }
  on('timer:tick', pruefe);
  on('timer:fertig', () => spiele('glocke'));
  pruefe();
}
