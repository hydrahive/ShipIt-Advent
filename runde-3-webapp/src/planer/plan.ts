import { KEYS, load } from '../core/store';
import type { Schritt } from '../core/types';
import { korb, rezepte } from './korb';

export function uhr(min: number) {
  const zwei = (n: number) => String(n).padStart(2, '0');
  return `${zwei(Math.floor(min / 60) % 24)}:${zwei(min % 60)}`;
}
export function einstellung() {
  const jetzt = new Date();
  const standard = uhr(jetzt.getHours()*60 + (jetzt.getMinutes()<30 ? 30 : 60));
  const p = load<Partial<{start:string; oefen:number; bleche:number}>>(KEYS.backplan, {});
  return { start:/^([01]\d|2[0-3]):[0-5]\d$/.test(p?.start ?? '') ? p.start! : standard,
    oefen:p?.oefen === 2 ? 2 : 1, bleche:p?.bleche === 2 ? 2 : 1 };
}
export interface Eintrag {
  rezeptId:string; art:Schritt['art']|'heizen'; name:string; start:number; ende:number;
  ofen?:number; grad?:number;
}
const pause = (s: Schritt) => s.art === 'kuehlen' || s.art === 'ruhen';

// Absolute Minuten ab Mitternacht: auch über den Tageswechsel monoton.
export function plan({start, oefen, bleche} = einstellung()): Eintrag[] {
  const [h,m] = start.split(':').map(Number);
  let hand = h*60+m;
  const herd = Array.from({length:oefen}, (_, i) => ({ nr:i+1, frei:hand, grad:0 }));
  const liste: Eintrag[] = [];
  const teige = korb().map(({rezeptId, faktor}) => {
    const r = rezepte.get(rezeptId)!;
    return { rezeptId, faktor, r, schritte:[...r.schritte], bereit:hand,
      warte:r.schritte.filter(pause).reduce((a,s) => a+(s.minuten ?? 0), 0) };
  }).sort((a,b) => b.warte-a.warte);

  // Immer den nächsten möglichen Schritt wählen, bei Gleichstand Kühlteige zuerst.
  while (teige.length) {
    const ab = (t: typeof teige[number]) => {
      const s = t.schritte[0];
      if (pause(s)) return t.bereit;
      if (s.art === 'backen') return Math.max(t.bereit, Math.min(...herd.map(o => o.frei)));
      return Math.max(hand, t.bereit);
    };
    const t = teige.reduce((a,b) => ab(a) <= ab(b) ? a : b);
    const beginn = ab(t);
    const s = t.schritte.shift()!;
    const { rezeptId, faktor, r } = t;
    const dauer = s.minuten ?? 5;
    const name = s.timerName ?? s.text;
    if (s.art === 'backen') {
      const grad = s.ofen?.grad;
      const anzahl = Math.ceil((r.bleche || 1) * faktor);
      const frei = (o: typeof herd[number]) => Math.max(t.bereit, o.frei);
      const bereit = (o: typeof herd[number]) => frei(o) + (grad && o.grad !== grad ? 10 : 0);
      let ende = t.bereit;
      for (let i=1; i<=anzahl; i+=bleche) {
        const o = herd.reduce((a,b) => bereit(a) <= bereit(b) ? a : b);
        const spur = { rezeptId, ofen:o.nr, grad };
        const start = bereit(o);
        if (grad && o.grad !== grad) {
          liste.push({...spur, art:'heizen', name:o.grad ? 'Temperatur wechseln' : 'Vorheizen', start:frei(o), ende:start});
          o.grad = grad;
        }
        o.frei = start + dauer;
        const charge = bleche === 2 && i<anzahl ? `Bleche ${i}–${i+1}` : `Blech ${i}`;
        liste.push({...spur, art:'backen', name:`${name} · ${charge}`, start, ende:o.frei});
        ende = Math.max(ende, o.frei);
      }
      t.bereit = ende;
    } else {
      t.bereit = beginn + (pause(s) || s.art === 'kochen' ? dauer : Math.ceil(dauer * faktor));
      if (!pause(s)) hand = t.bereit;
      liste.push({rezeptId, name, art:s.art ?? 'arbeit', start:beginn, ende:t.bereit});
    }
    if (!t.schritte.length) teige.splice(teige.indexOf(t), 1);
  }
  return liste.sort((a,b) => a.start-b.start);
}
