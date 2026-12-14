import { REZEPTE } from '../data';
import type { Kategorie } from '../core/types';
import { zuHash } from '../core/router';

const kurz: Record<Kategorie,string> = {
  plaetzchen:'Plätzchen', 'kuchen-stollen':'Kuchen & Stollen', suesses:'Süßes', festessen:'Festessen', getraenke:'Getränke',
};

export function zettel(nav: HTMLElement) {
  function link(href: string, text: string) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    nav.append(a);
    return a;
  }
  link('#/inhalt','Inhalt');
  link('#/suche','Suche');
  for (const [kategorie,label] of Object.entries(kurz)) {
    const r = REZEPTE.find(r => r.kategorie === kategorie);
    if (!r) continue;
    link(zuHash({seite:'rezept',id:r.id,teil:'zutaten'}),label).dataset.kapitel = kategorie;
  }
  link('#/backkorb','Backkorb');
  link('#/einkauf','Einkauf').setAttribute('aria-label','Einkaufsliste');
  link('#/timer','Uhren');
}
