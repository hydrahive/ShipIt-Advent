import { gantt } from './gantt';
import { KEYS, save } from '../core/store';
import { korb, rezepte } from './korb';
import { einstellung, plan, uhr } from './plan';

type Timer = { starte(name:string, minuten:number, rezeptId:string): unknown };
const module = import.meta.glob<Timer>('../timer/index.ts', { eager:true });
const farben = ['var(--gruen)', '#63447b', '#945319', '#245777', 'var(--rot-dunkel)'];
const zeit = (min:number) => uhr(min) + (min>=1440 ? ` (+${Math.floor(min/1440)} T.)` : '');

export function backplan(el: HTMLElement) {
  const timer = module['../timer/index.ts'] ?? (window as Window & {__R3__?:{timer?:Timer}}).__R3__?.timer;
  const p = einstellung();
  const palette = new Map(korb().map(({rezeptId},i) => [rezeptId, farben[i%farben.length]]));
  el.insertAdjacentHTML('beforeend', `<div class="pl-felder">
    <div class="pl-start"><button class="chip" aria-label="15 Minuten früher">−</button>
    <label>Start<input type="time" required value="${p.start}"></label>
    <button class="chip" aria-label="15 Minuten später">+</button></div>
    <label>Öfen<select><option>1</option><option>2</option></select></label>
    <label>Heizart<select><option value="1">Ober-/Unterhitze (1 Blech)</option><option value="2">Umluft (2 Bleche)</option></select></label>
    </div><div class="pl-spur"></div>`);
  const start = el.querySelector('input')!;
  const [ofen, blech] = el.querySelectorAll('select');
  ofen.value = String(p.oefen);
  blech.value = String(p.bleche);
  const spur = el.querySelector<HTMLElement>('.pl-spur')!;
  let aktualisieren: () => void;
  function zeichne() {
    const liste = plan(p);
    spur.replaceChildren();
    const ende = Math.max(...liste.map(e => e.ende));
    spur.insertAdjacentHTML('beforeend', `<p class="pl-legende">Bis ${zeit(ende)} Uhr · ${liste.length} Schritte${p.bleche === 2 ? ' · Temperaturen laut Rezept, für Umluft anpassen' : ''}</p>`);
    spur.append(gantt(liste, palette, p.oefen));
    for (const e of liste) {
      const titel = rezepte.get(e.rezeptId)!.titel;
      const min = e.ende-e.start;
      const zeile = document.createElement('article');
      zeile.style.setProperty('--spur', palette.get(e.rezeptId)!);
      const wartet = e.art === 'ruhen' || e.art === 'kuehlen';
      const aufgabe = e.name.replace(/^Backen · /,'');
      zeile.title = `${titel} · ${e.name} · ${min} min`;
      zeile.innerHTML = `<span class="pl-zeit">${zeit(e.start)}–${zeit(e.ende)}</span>
        <i class="pl-punkt" aria-label="${titel}" role="img"></i>
        <span>${aufgabe}${wartet ? ' <small>läuft nebenbei</small>' : ''}
        ${e.ofen ? `<strong>Ofen ${e.ofen} · ${e.grad} °C</strong>` : ''}</span>`;
      if (timer?.starte) {
        const btn = document.createElement('button');
        btn.className = 'chip';
        btn.textContent = '⏲';
        btn.setAttribute('aria-label', `Timer stellen: ${titel} · ${e.name}`);
        btn.onclick = () => {
          timer.starte(`${titel} · ${e.name}`, min, e.rezeptId);
          btn.textContent = '✓';
          setTimeout(() => btn.textContent = '⏲', 1800);
        };
        zeile.append(btn);
      }
      spur.append(zeile);
    }
    const zeilen = spur.querySelectorAll('article');
    aktualisieren = () => {
      const jetzt = new Date();
      const min = jetzt.getHours()*60+jetzt.getMinutes();
      let index = -1;
      if (min >= liste[0].start && min < ende) {
        index = liste.findIndex(e => e.start >= min);
        if (index < 0) index = liste.findIndex(e => e.ende > min);
      }
      zeilen.forEach((zeile,i) => {
        if (index===i) zeile.setAttribute('aria-current','step');
        else zeile.removeAttribute('aria-current');
      });
    };
    aktualisieren();
    spur.insertAdjacentHTML('beforeend', `<p class="zettel">Fertig um ${zeit(ende)} – dann Plätzchen-Party!</p>`);
  }
  el.querySelectorAll<HTMLButtonElement>('.pl-start button').forEach((btn, i) => {
    btn.onclick = () => {
      const [h,m] = p.start.split(':').map(Number);
      start.value = uhr(h*60+m+1440+(i ? 15 : -15));
      start.dispatchEvent(new Event('change'));
    };
  });
  for (const feld of [start, ofen, blech]) feld.onchange = () => {
    if (!start.validity.valid) return;
    Object.assign(p, {start:start.value, oefen:+ofen.value, bleche:+blech.value});
    save(KEYS.backplan, p);
    zeichne();
  };
  zeichne();
  const tick = window.setInterval(() => aktualisieren(), 15000);
  return () => clearInterval(tick);
}
