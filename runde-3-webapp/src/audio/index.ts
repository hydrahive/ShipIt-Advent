import { klassik } from './klassik';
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

let letztesBlaettern = 0;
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
    // N65 (Auftraggeber 14.12. 01:58: „tut in den ohren extrem weh, wie ein lautsprecher kratzen“).
    // Vorher: weißes Rauschen, Bandpass 900→4400 Hz, drei harte Einsätze (9 ms) übereinander, Pegel bis ≈ 0,39.
    // Jetzt: weiches, tiefes Papierrascheln – rosa-ähnliches Rauschen, Tiefpass ≤ 1800 Hz, Hochpass 180 Hz gegen Rumpeln,
    // ein einziger Einsatz mit 40 ms Anstieg und 220 ms Ausklang, Spitze ≈ −19 dBFS (vorher +1,5 dBFS = Übersteuerung), Sperre gegen Daumenkino-Serien.
    const jetzt = performance.now();
    if (jetzt - letztesBlaettern < 260) return;
    letztesBlaettern = jetzt;
    const dauer = .3;
    const papier = c.createBuffer(1, Math.floor(c.sampleRate * dauer), c.sampleRate);
    const daten = papier.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < daten.length; i++) {
      const weiss = Math.random() * 2 - 1;            // Paul-Kellet-Näherung für rosa Rauschen (weniger Höhen)
      b0 = .99765 * b0 + weiss * .099046; b1 = .963 * b1 + weiss * .2965164; b2 = .57 * b2 + weiss * 1.0526913;
      const t = i / daten.length;
      const knistern = 1 + .35 * Math.sin(t * 38) * Math.sin(t * 11);   // leichte Faserstruktur statt Zischen
      daten[i] = (b0 + b1 + b2 + weiss * .1848) * .18 * knistern;
    }
    const quelle = c.createBufferSource();
    quelle.buffer = papier;
    quelle.playbackRate.value = .9 + Math.random() * .15;
    const tief = c.createBiquadFilter();
    tief.type = 'lowpass';
    tief.Q.value = .5;
    tief.frequency.setValueAtTime(1400, start);
    tief.frequency.linearRampToValueAtTime(1800, start + .12);
    tief.frequency.linearRampToValueAtTime(900, start + dauer);
    const hoch = c.createBiquadFilter();
    hoch.type = 'highpass';
    hoch.frequency.value = 180;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(.16, start + .04);
    gain.gain.setTargetAtTime(0, start + .08, .07);
    quelle.connect(hoch).connect(tief).connect(gain).connect(c.destination);
    quelle.start(start);
    quelle.stop(start + dauer + .05);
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
    <div id="ton-menue" hidden><label><input type="checkbox"> Klänge</label><label><input type="checkbox"> Musik</label><small aria-live="polite"></small></div>`;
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
  const titel = menu.querySelector('small')!;
  const liste = klassik(el, titel, () => {
    musik.checked = ton.musik = false;
    titel.textContent = 'Musik nicht verfügbar.';
    aktualisieren();
  });
  function wiedergabe() {
    if (ton.musik) liste.an(); else liste.aus();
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
  // Lead 023 (Prüfung 018 W4): Nach dem Neuladen darf der Browser erst nach einer Berührung Ton abspielen.
  // Laufen dann Timer, zeigen wir einen deutlichen Hinweis, bis einmal getippt wurde.
  const tonHinweis = () => {
    if (!ton.klaenge || navigator.userActivation?.hasBeenActive || document.getElementById('ton-hinweis')) return;
    if (!alle().length) return;
    const h = document.createElement('button');
    h.id = 'ton-hinweis'; h.type = 'button'; h.className = 'zettel ton-hinweis';
    h.textContent = '🔔 Einmal tippen, damit die Eieruhr klingeln darf';
    h.setAttribute('aria-label', 'Ton für die Eieruhren freigeben');
    h.onclick = () => { freigabe(); h.remove(); };
    (document.getElementById('leiste') ?? document.body).append(h);
    const weg = () => { h.remove(); removeEventListener('pointerdown', weg, true); };
    addEventListener('pointerdown', weg, true);
  };
  setTimeout(tonHinweis, 600);
  on('timer:fertig', tonHinweis);
  on('timer:fertig', () => spiele('glocke'));
  pruefe();
}
