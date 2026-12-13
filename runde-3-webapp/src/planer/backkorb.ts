import { ausKorb, korb, rezepte, setzeFaktor } from './korb';

const bilder = new Set(Object.keys(import.meta.glob('/public/bilder/rezepte/*-klein.webp', { query: '?url' })));
export function backkorb(el: HTMLElement) {
  for (const { rezeptId: id, faktor } of korb()) {
    const r = rezepte.get(id)!;
    const { menge, einheit } = r.ergibt;
    const n = menge * faktor;
    const einheiten = { stueck:'Stück', portionen:n === 1 ? 'Portion' : 'Portionen',
      blech:n === 1 ? 'Blech' : 'Bleche', liter:'Liter', kuchen:'Kuchen' };
    const schritt = einheit === 'stueck' ? Math.max(1, Math.round(menge / 4)) : 1;
    const karte = document.createElement('article');
    karte.className = 'pl-karte';
    karte.innerHTML = `<span aria-hidden="true">✦</span><a href="#/rezept/${id}/zutaten">${r.titel}</a>
      <button aria-label="${r.titel} entfernen">×</button>
      <div class="pl-menge"><button class="chip" aria-label="Weniger ${r.titel}">−</button>
      <output>${n.toLocaleString('de-DE')} ${einheiten[einheit]}</output>
      <button class="chip" aria-label="Mehr ${r.titel}">+</button></div>`;
    const pfad = `/bilder/rezepte/${id}-klein.webp`;
    if (bilder.has(`/public${pfad}`)) {
      const img = new Image();
      img.alt = '';
      img.loading = 'lazy';
      img.onerror = () => img.replaceWith('✦');
      img.src = `.${pfad}`;
      karte.querySelector('span')!.replaceChildren(img);
    }
    const [weg, minus, plus] = karte.querySelectorAll('button');
    weg.onclick = () => ausKorb(id);
    minus.disabled = n <= 1;
    plus.disabled = faktor >= 100;
    minus.onclick = () => setzeFaktor(id, Math.max(1, n - schritt) / menge);
    plus.onclick = () => setzeFaktor(id, Math.min(100, (n + schritt) / menge));
    el.append(karte);
  }
  el.insertAdjacentHTML('beforeend', `<nav class="pl-aktionen"><a class="knopf gruen" href="#/einkauf">Einkaufsliste erstellen</a>
    <a class="knopf" href="#/backplan">Backplan erstellen</a><a href="#/suche">Weitere Rezepte</a></nav>`);
}
