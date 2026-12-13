import { KEYS, load, save } from '../core/store';
import type { Abteilung, RezeptZutat } from '../core/types';
import { format, skaliere, ZUTATEN } from '../data';
import { korb, rezepte } from './korb';

const gruppen: Record<Abteilung, string> = {
  'obst-gemuese':'🍎 Obst & Gemüse', 'nuesse-trockenobst':'🌰 Nüsse & Trockenobst',
  backzutaten:'🥣 Backzutaten', gewuerze:'✧ Gewürze', vorrat:'🫙 Vorratsregal',
  getraenke:'🍶 Getränke', sonstiges:'✦ Sonstiges', 'fleisch-fisch':'🐟 Fleisch & Fisch',
  'milch-kuehl':'🥛 Milch & Kühlregal', tiefkuehl:'❄ Tiefkühlkost',
};
type Posten = RezeptZutat & { rezepte: Set<string> };
function gramm({ z, menge, einheit }: RezeptZutat) {
  return menge * (einheit === 'g' || einheit === 'ml' ? 1 : ZUTATEN[z].gramm![einheit]!);
}
function sammeln() {
  const liste = new Map<string, Posten>();
  for (const { rezeptId, faktor } of korb()) {
    const r = rezepte.get(rezeptId)!;
    for (const a of skaliere(r, faktor)) {
      const p = liste.get(a.z);
      if (!p) liste.set(a.z, { ...a, rezepte:new Set([r.titel]) });
      else {
        p.rezepte.add(r.titel);
        if (p.einheit === a.einheit) p.menge += a.menge;
        else {
          p.menge = gramm(p) + gramm(a);
          p.einheit = 'g';
        }
      }
    }
  }
  return [...liste.values()];
}
function text(p: Posten) {
  return format(p.menge, p.einheit, p.z) + (p.einheit === 'stk' ? '' : ` ${ZUTATEN[p.z].name}`);
}
function ids(key: typeof KEYS.vorrat | typeof KEYS.abgehakt) {
  const werte = load<string[]>(key, []);
  return new Set(Array.isArray(werte) ? werte : []);
}
export function einkauf(el: HTMLElement) {
  const vorrat = ids(KEYS.vorrat);
  const fertig = ids(KEYS.abgehakt);
  const zeilen = sammeln();
  const feld = document.createElement('div');
  el.insertAdjacentHTML('beforeend', `<div class="pl-aktionen"><button class="knopf gruen">Teilen</button><button class="knopf">Drucken</button></div><div role="status"></div>`);
  el.append(feld);
  const [teilen, drucken] = el.querySelectorAll('button');
  drucken.onclick = () => window.print();
  teilen.onclick = async () => {
    const zeilen = Array.from(feld.children, kind => {
      const name = kind.querySelector('b')?.textContent;
      return name ? `${kind.querySelector('input')?.checked ? '☑' : '☐'} ${name}` : `\n${kind.textContent}`;
    });
    const text = ['Einkaufsliste – Weihnachtsbäckerei', ...zeilen].join('\n');
    const status = el.querySelector('[role=status]')!;
    try {
      if (navigator.share) return await navigator.share({text});
      await navigator.clipboard.writeText(text);
      status.textContent = 'Liste kopiert!';
      setTimeout(() => status.textContent = '', 3000);
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
      const kopie = document.createElement('textarea');
      kopie.value = text;
      status.replaceChildren('Hier kopieren: ', kopie);
      kopie.select();
    }
  };
  function zeile(p: Posten, da: boolean) {
    const div = document.createElement('div');
    div.className = 'pl-zutat';
    div.dataset.z = p.z;
    div.dataset.menge = String(p.menge);
    div.innerHTML = `<label>${da ? '' : '<input type="checkbox">'}<span><b>${text(p)}</b><small>${[...p.rezepte].join(', ')}</small></span></label>
      <button class="chip" aria-label="${ZUTATEN[p.z].name}: ${da ? 'wieder einkaufen' : 'hab ich'}">${da ? 'Zurück' : 'Hab ich'}</button>`;
    const check = div.querySelector('input');
    if (check) {
      check.checked = fertig.has(p.z);
      // Das Audiomodul hört zentral auf change von Checkboxen (Plopp).
      check.onchange = () => {
        if (check.checked) fertig.add(p.z); else fertig.delete(p.z);
        save(KEYS.abgehakt, [...fertig]);
      };
    }
    div.querySelector('button')!.onclick = () => {
      if (da) vorrat.delete(p.z); else vorrat.add(p.z);
      fertig.delete(p.z);
      save(KEYS.abgehakt, [...fertig]);
      save(KEYS.vorrat, [...vorrat]);
      zeichne(da);
    };
    return div;
  }
  const lager = document.createElement('details');
  el.append(lager);
  el.insertAdjacentHTML('beforeend', '<nav class="pl-aktionen"><a href="#/backkorb">Backkorb</a><a href="#/backplan">Backplan</a></nav>');
  function zeichne(offen: boolean) {
    feld.replaceChildren();
    const auswahl = zeilen.filter(p => vorrat.has(p.z));
    lager.innerHTML = `<summary>Schon im Vorrat (${auswahl.length})</summary>`;
    lager.open = offen && !!auswahl.length;
    for (const p of auswahl) lager.append(zeile(p, true));
    for (const [id, titel] of Object.entries(gruppen)) {
      const gruppe = zeilen.filter(p => !vorrat.has(p.z) && ZUTATEN[p.z].abteilung === id);
      if (!gruppe.length) continue;
      feld.insertAdjacentHTML('beforeend', `<h3 data-abteilung="${id}">${titel}</h3>`);
      for (const p of gruppe) feld.append(zeile(p, false));
    }
    if (!feld.childElementCount) feld.textContent = 'Alles da!';
  }
  zeichne(false);
}
