import { werkbank } from "./werkbank";
import { plakette, symbol } from "./symbole";
export { plakette, symbol };
import { randEinrichten } from "./rand";
export { elfRand } from "./rand";
import '../styles/deko.css';
import { on } from '../core/events';
import { load, save, KEYS } from '../core/store';
import { ausHash, route } from '../core/router';
import type { Route } from '../core/types';

const ort: Record<Route['seite'], string[]> = {
  einband: ['Schlag mich auf!', 'Was duftet denn da zwischen den Seiten?'],
  inhalt: ['Such dir ein Kapitel aus!', 'Heute süß oder herzhaft?'],
  suche: ['Ich siebe die Rezepte für dich!', 'Such doch mal nach Zimt!'],
  rezept: ['Wie viele naschen mit?', 'Schon alle Zutaten bereitgelegt?'],
  backkorb: ['Den Korb trag ich!', 'Noch Platz für Kipferl?'],
  einkauf: ['Häkchen dran, ab in den Korb!', 'Was liegt noch im Vorratsschrank?'],
  backplan: ['Wann wird der Ofen frei?', 'Erst planen, dann kneten!'],
  timer: ['Ich halte die Uhr im Blick!', 'Tick, tack – schon goldbraun?'],
  impressum: ['Wer hat hier mitgebacken?']
};
const tipps = [
  'Ein Stern fürs Blech, zwei für mich!', 'Kalte Ausstecher kleben weniger.',
  'Erst abkühlen, dann verzieren!', 'Ich rieche Zimt. Du auch?',
  'Klebriger Teig? Kurz kalt stellen!', 'Puderzucker durchs Sieb – schon schneit’s!',
  'Mein Glöckchen bimmelt bei Vanille.', 'Roll den Teig zwischen zwei Bögen Backpapier aus.',
  'Ein kaltes Blech hält die Plätzchen in Form.', 'Der kleinste Stern sucht noch ein Zuhause.',
  'Gleich dick, gleich schnell fertig!', 'Zähl die Kipferl, bevor ich’s tue!',
  'Gib den Plätzchen Platz zum Wachsen.', 'Ein Tropfen Zitrone macht den Guss frisch.',
  'Mehl an der Nase? Steht dir!', 'Die schönsten Krümel sind für mich.'
];

function ebene(id: string) {
  const el = document.getElementById(id) ?? document.body.appendChild(document.createElement('div'));
  el.id = id;
  return el;
}

function schneefall(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const flocken = Array.from({length: 66}, () => ({x: Math.random(), y: Math.random(), r: .75 + Math.random()*1.8}));
  function groesse() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  groesse();
  addEventListener('resize', groesse);
  let raf = 0, zuletzt = 0, frames = 0, ms = 0;
  function zeichne(t: number) {
    raf = requestAnimationFrame(zeichne);
    if (t - zuletzt < 32) return;
    const start = performance.now();
    const dt = Math.min(60,t-zuletzt);
    zuletzt = t;
    const {width:w, height:h} = canvas;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = '#fffaf2af';
    ctx.beginPath();
    for (const f of flocken) {
      f.y = (f.y + dt*.018*f.r/h) % 1;
      const x = f.x*w + 12*Math.sin(t*.0007+f.r*8);
      ctx.moveTo(x+f.r,f.y*h);
      ctx.arc(x,f.y*h,f.r,0,Math.PI*2);
    }
    ctx.fill();
    frames++;
    ms += performance.now()-start;
  }
  return {
    messung: () => ({frames, ms:ms/frames}),
    aktiv(an: boolean) {
      cancelAnimationFrame(raf);
      canvas.hidden = !an;
      if (an) raf = requestAnimationFrame(zeichne);
    }
  };
}

export function init(): void {
  randEinrichten();
  werkbank();
  if (!document.querySelector('link[rel~="icon"]')) {
    const icon = document.createElement('link');
    icon.rel = 'icon';
    icon.href = './bilder/figuren/elf-winkt.webp';
    document.head.append(icon);
  }
  const deko = ebene('deko'), elf = ebene('elf');
  deko.innerHTML = '<canvas aria-hidden="true"></canvas><div class="kette"></div>';
  const schnee = schneefall(deko.querySelector('canvas')!);
  elf.innerHTML = `<button class="elf-rad" aria-expanded="false" aria-label="Schnee und Bewegung">⚙</button>
    <div class="elf-optionen" hidden>
      <label class="schalter"><input type="checkbox">Schnee aus</label>
      <label class="schalter"><input type="checkbox">Weniger Bewegung</label>
    </div>
    <button class="elf-tipp" aria-label="Nächster Elfentipp"><img loading="lazy" src="./bilder/figuren/elf-winkt.webp" alt=""></button>
    <div class="elf-blase" hidden><output aria-live="polite"></output>
      <button class="elf-zu" aria-label="Elfentipp schließen">✕</button>
    </div>`;
  const [aus, weniger] = elf.querySelectorAll('input');
  const [rad, figur] = elf.querySelectorAll('button');
  const bild = figur.querySelector('img')!;
  const optionen = elf.querySelector<HTMLElement>('.elf-optionen')!;
  const blase = elf.querySelector<HTMLElement>('.elf-blase')!;
  const spruch = elf.querySelector('output')!;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const key = KEYS.deko;
  const prefs = load(key, {aus:false, weniger:false});
  let ruhe = false;
  function anwenden() {
    ruhe = media.matches || prefs.weniger;
    document.documentElement.toggleAttribute('data-ruhe', ruhe);
    weniger.checked = ruhe;
    weniger.disabled = media.matches;
    aus.checked = ruhe || prefs.aus;
    aus.disabled = ruhe;
    schnee.aktiv(!aus.checked && !document.hidden);
    if (ruhe) deko.querySelectorAll('.staub').forEach(el => el.remove());
  }
  function speichern() { save(key,prefs); anwenden(); }
  aus.onchange = () => { prefs.aus = aus.checked; speichern(); };
  weniger.onchange = () => { prefs.weniger = weniger.checked; speichern(); };
  media.addEventListener('change', anwenden);
  document.addEventListener('visibilitychange', anwenden);
  anwenden();
  let ende = 0, i = 0, pauseBis = performance.now() + 8000;
  let gruppe = ort[route().seite];
  // Mehrzeilige Tipps und vergrößerte Schrift benötigen unterschiedlich viel Platz.
  new ResizeObserver(() => {
    if (!blase.hidden) document.documentElement.style.setProperty('--elf-platz',
      `${Math.ceil(innerHeight - blase.getBoundingClientRect().top)}px`);
  }).observe(blase);
  function still() {
    clearTimeout(ende);
    if (blase.contains(document.activeElement)) figur.focus({preventScroll:true});
    blase.hidden = true;
    bild.src = './bilder/figuren/elf-winkt.webp';
  }
  function klappe(offen: boolean) {
    optionen.hidden = !offen;
    rad.setAttribute('aria-expanded', String(offen));
    still();
  }
  rad.onclick = () => klappe(optionen.hidden);
  elf.querySelector<HTMLButtonElement>('.elf-zu')!.onclick = still;
  // Erst beim Klick schließen: sonst wandert der getippte Buchknopf vor pointerup.
  document.addEventListener('click', e => {
    if (!elf.contains(e.target as Node) && (!blase.hidden || !optionen.hidden)) klappe(false);
  }, true);
  elf.onkeydown = ({key}) => {
    if (key !== 'Escape') return;
    if (!optionen.hidden) { klappe(false); rad.focus(); }
    else still();
  };
  function sage(text: string, pose = 'zeigt') {
    if (!optionen.hidden || document.hidden) return;
    bild.src = `./bilder/figuren/elf-${pose}.webp`;
    spruch.textContent = text;
    blase.hidden = false;
    clearTimeout(ende);
    ende = window.setTimeout(still, 4800);
  }
  function tipp() {
    const auswahl = [...gruppe, ...tipps];
    sage(auswahl[i % auswahl.length], i++ % 2 ? 'zeigt' : 'backt');
  }
  figur.onclick = () => { klappe(false); tipp(); };
  setInterval(() => {
    if (!ruhe && !document.hidden && blase.hidden && optionen.hidden && performance.now() >= pauseBis) tipp();
  }, 90000);
  function ereignis(text: string) {
    if (performance.now() >= pauseBis && blase.hidden) sage(text);
  }
  on('timer:fertig', () => ereignis('Die Eieruhr klingelt!'));
  on('filter', () => ereignis(ort.suche[0]));
  on('backkorb', () => ereignis(ort.backkorb[0]));
  on('route', ({nach}) => {
    klappe(false);
    pauseBis = performance.now() + 8000;
    const ziel = ausHash(nach);
    gruppe = ort[ziel.seite === 'rezept' && ziel.teil === 'timer' ? 'timer' : ziel.seite];
    i = 0;
  });

  const kette = deko.querySelector('.kette')!;
  for (let j=0; j<20; j++) {
    const licht = document.createElement('button');
    licht.setAttribute('aria-label', `Licht ${j+1} aufblitzen lassen`);
    licht.style.setProperty('--hang', `${3+10*Math.abs(Math.sin(j*Math.PI/5))}px`);
    licht.style.animationDelay = `${-j*.73}s`;
    licht.onclick = () => {
      if (!ruhe) licht.animate([{filter:'brightness(3)',scale:1.6},{filter:'none',scale:1}], {duration:600});
    };
    kette.append(licht);
  }
  on('route', ({von,nach}) => {
    if (!von || von === nach || ruhe || document.hidden) return;
    for (let j=0; j<18; j++) {
      const korn = deko.appendChild(document.createElement('i'));
      korn.className = 'staub';
      korn.animate([{opacity:1},{opacity:0,transform:`translate(${Math.random()*240-120}px,${-Math.random()*140}px)`}],
        {duration:650,easing:'ease-out'}).onfinish = () => korn.remove();
    }
  });
  const w = window as Window & {__R3__?: Record<string,unknown>};
  (w.__R3__ ??= {}).deko = { plakette, symbol, sage, messung:schnee.messung, schnee(an:boolean) { prefs.aus = !an; speichern(); } };
}
