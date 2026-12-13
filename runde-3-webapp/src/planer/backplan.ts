import { gantt } from './gantt';
import { KEYS, save } from '../core/store';
import { korb, rezepte } from './korb';
import { einstellung, plan, uhr } from './plan';

type Timer = { starte(name:string, minuten:number, rezeptId:string): unknown };
const module = import.meta.glob<Timer>('../timer/index.ts', { eager:true });
const farben = ['var(--rot)', 'var(--gruen)', '#63447b', '#945319', '#245777'];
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
    <label>Bleche je Ofen<select><option value="1">1 · Ober-/Unterhitze</option><option value="2">2 · Umluft</option></select></label>
    </div><div class="pl-spur"></div>`);
  const start = el.querySelector('input')!;
  const [ofen, blech] = el.querySelectorAll('select');
  ofen.value = String(p.oefen);
  blech.value = String(p.bleche);
  const spur = el.querySelector<HTMLElement>('.pl-spur')!;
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
      zeile.innerHTML = `<time>${zeit(e.start)}<small>${zeit(e.ende)}</small></time>
        <div><b>${titel}</b><span>${e.name} · ${min} min</span>
        ${e.ofen ? `<strong>Ofen ${e.ofen} · ${e.grad} °C</strong>` : ''}</div>`;
      if (timer?.starte) {
        const btn = document.createElement('button');
        btn.className = 'chip';
        btn.textContent = 'Timer stellen';
        btn.setAttribute('aria-label', `Timer stellen: ${titel} · ${e.name}`);
        btn.onclick = () => {
          timer.starte(`${titel} · ${e.name}`, min, e.rezeptId);
          btn.textContent = 'Gestartet ✓';
          setTimeout(() => btn.textContent = 'Timer stellen', 1800);
        };
        zeile.lastElementChild!.append(btn);
      }
      spur.append(zeile);
    }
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
}
