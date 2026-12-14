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
function ids(key: typeof KEYS.vorrat | typeof KEYS.abgehakt) {
  const werte = load<string[]>(key, []);
  return new Set(Array.isArray(werte) ? werte : []);
}
export function einkauf(el: HTMLElement) {
  const vorrat = ids(KEYS.vorrat);
  const fertig = ids(KEYS.abgehakt);
  const zeilen = sammeln();
  const feld = document.createElement('div');
  el.insertAdjacentHTML('beforeend', `<div class="pl-aktionen"><button class="knopf gruen">Liste teilen</button><button class="knopf">Drucken</button></div><div role="status"></div>`);
  el.insertAdjacentHTML('beforeend', '<div class="pl-hilfe">✓ Besorgt · 🏠 Schon im Vorrat</div>');
  el.append(feld);
  const [teilen, drucken] = el.querySelectorAll('button');
  const kopf = document.createElement('header');
  kopf.className = 'pl-druck';
  const datum = () => kopf.textContent = `Einkaufsliste – Die Weihnachtsbäckerei · ${new Date().toLocaleDateString('de-DE')}`;
  datum();
  el.prepend(kopf);
  drucken.onclick = () => { datum(); window.print(); };
  teilen.onclick = async () => {
    const zeilen = Array.from(feld.querySelectorAll('h3,.pl-zutat'), kind => {
      const name = kind.querySelector('.pl-name')?.textContent;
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
    const z = ZUTATEN[p.z];
    const name = p.einheit === 'stk' && p.menge !== 1 ? z.plural ?? z.name : z.name;
    // Lead 023: halbe Eier (031, W3) als Bruch statt „2.5“; Stückzahlen sonst ganz.
    const menge = p.einheit === 'stk'
      ? (p.menge % 1 ? `${Math.floor(p.menge) || ''} ${['', '¼', '½', '¾'][Math.round((p.menge % 1) * 4)] ?? ''}`.trim() : String(p.menge))
      : format(p.menge, p.einheit);
    const info = `<span><span class="pl-name"><b>${menge}</b> ${name}</span><small>${[...p.rezepte].join(', ')}</small></span>`;
    const aktion = da ? 'Wieder einkaufen' : 'Hab ich schon im Vorrat';
    div.innerHTML = `${da ? info : `<label><input type="checkbox">${info}</label>`}
      <button title="${aktion}" aria-label="${aktion}: ${name}">${da ? '↩' : '🏠'}</button>`;
    const check = div.querySelector('input');
    if (check) {
      const haus = div.querySelector('button')!;
      check.checked = fertig.has(p.z);
      haus.hidden = check.checked;
      // Das Audiomodul hört zentral auf change von Checkboxen (Plopp).
      check.onchange = () => {
        haus.hidden = check.checked;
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
      const fach = document.createElement('section');
      fach.innerHTML = `<h3 data-abteilung="${id}">${titel}</h3>`;
      for (const p of gruppe) fach.append(zeile(p, false));
      feld.append(fach);
    }
    if (!feld.childElementCount) feld.textContent = 'Alles da!';
  }
  zeichne(false);
}
