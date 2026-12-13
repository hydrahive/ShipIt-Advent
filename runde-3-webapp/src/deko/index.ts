import '../styles/deko.css';
import { on } from '../core/events';
import { load, save, type Key } from '../core/store';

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
  if (!document.querySelector('link[rel~="icon"]')) {
    const icon = document.createElement('link');
    icon.rel = 'icon';
    icon.href = './bilder/figuren/elf-winkt.webp';
    document.head.append(icon);
  }
  const deko = ebene('deko'), elf = ebene('elf');
  deko.innerHTML = '<canvas aria-hidden="true"></canvas><div class="kette"></div>';
  const schnee = schneefall(deko.querySelector('canvas')!);
  elf.innerHTML = `<output aria-live="off" hidden></output>
    <button class="elf-rad" aria-expanded="false" aria-label="Schnee und Bewegung">⚙</button>
    <div class="elf-optionen" hidden>
      <label class="schalter"><input type="checkbox">Schnee aus</label>
      <label class="schalter"><input type="checkbox">Weniger Bewegung</label>
    </div>
    <button class="elf-tipp" aria-label="Nächster Elfentipp"><img loading="lazy" src="./bilder/figuren/elf-winkt.webp" alt=""></button>`;
  const [aus, weniger] = elf.querySelectorAll('input');
  const [rad, figur] = elf.querySelectorAll('button');
  const bild = figur.querySelector('img')!;
  const optionen = elf.querySelector<HTMLElement>('.elf-optionen')!;
  const blase = elf.querySelector('output')!;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  // Übergang bis der Lead KEYS.deko im zentralen Vertrag ergänzt.
  const key = 'deko' as Key;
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
  function klappe(offen: boolean) {
    optionen.hidden = !offen;
    rad.setAttribute('aria-expanded', String(offen));
    blase.hidden = true;
  }
  rad.onclick = () => klappe(optionen.hidden);
  elf.onkeydown = ({key}) => { if (key === 'Escape') { klappe(false); rad.focus(); } };
  let i = 0, ende = 0;
  function sage(text: string, pose = 'zeigt') {
    if (!optionen.hidden) return;
    bild.src = `./bilder/figuren/elf-${pose}.webp`;
    blase.textContent = text;
    blase.hidden = false;
    clearTimeout(ende);
    ende = window.setTimeout(() => { blase.hidden = true; bild.src = './bilder/figuren/elf-winkt.webp'; }, 6500);
  }
  function tipp() { sage(tipps[i % tipps.length], i++ % 2 ? 'zeigt' : 'backt'); }
  figur.onclick = () => { klappe(false); tipp(); };
  setInterval(() => { if (!ruhe && !document.hidden && blase.hidden) tipp(); }, 50000);
  on('timer:fertig', () => sage("Raus damit, sonst wird's Kohle!"));
  on('filter', () => sage('Ich siebe die Rezepte für dich!'));
  on('backkorb', () => sage('Den Korb trag ich!', 'backt'));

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
  (w.__R3__ ??= {}).deko = { sage, messung:schnee.messung, schnee(an:boolean) { prefs.aus = !an; speichern(); } };
}
