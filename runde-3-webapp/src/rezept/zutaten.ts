import { on } from '../core/events';
import type { Rezept } from '../core/types';
import { ALLERGEN_NAMEN, UNVERTRAEGLICH_NAMEN, HINWEIS, ZUTATEN, format, info, skaliere, tauschTipps } from '../data';
import { aktuellerFilter, passtProfil } from '../suche/profil';
import { element, foto, taste } from './papier';

// Pro Rezept merken, auch wenn der Leser kurz zur Eieruhr blättert.
const mengen = new Map<string, number>();
const dezimal = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
type Korb = { inKorb(id: string, faktor: number): void };

function mengenListe(r: Rezept, faktor: number) {
  const liste = element('div', 'rz-mengen');
  let gruppe = '';
  for (const { z, menge, einheit, notiz, gruppe: neu = '' } of skaliere(r, faktor)) {
    if (neu && neu !== gruppe) liste.append(element('h3', '', neu));
    gruppe = neu;
    const zeile = element('p');
    zeile.append(element('strong', '', format(menge, einheit, z)));
    if (einheit !== 'stk') zeile.append(' ' + ZUTATEN[z].name);
    if (notiz) zeile.append(` (${notiz})`);
    liste.append(zeile);
  }
  return liste;
}

export function zutaten(r: Rezept, el: HTMLElement) {
  const seite = element('article', 'rz rz-zutaten');
  const werte = info(r);
  const warnung = element('p', 'rz-warnung');
  const tipps = element('aside', 'zettel rz-tipps');
  function profil() {
    const filter = aktuellerFilter();
    const namen = { ...ALLERGEN_NAMEN, ...UNVERTRAEGLICH_NAMEN };
    const enthalten = [...werte.allergene, ...werte.unvertraeglich].filter(x => filter.ohne.includes(x));
    warnung.hidden = passtProfil(r.id);
    const grund = enthalten.length ? `Enthält ${enthalten.map(x => namen[x]).join(', ')} – ` : '';
    warnung.textContent = `⚠ ${grund}Dieses Rezept passt nicht zu deinem Profil.`;
    const liste = tauschTipps(r, filter);
    tipps.hidden = !liste.length;
    tipps.replaceChildren(element('strong', '', 'Tauschtipps vom Elf'), ...liste.map(t => element('p', '', t)));
  }
  profil();
  seite.append(element('h2', 'seite-titel zuckerguss', r.titel), warnung,
    element('p', 'rz-untertitel', r.untertitel), foto(r));

  const { menge: basis, einheit } = r.ergibt;
  let menge = mengen.get(r.id) ?? basis;
  const schritt = einheit === 'stueck' ? Math.max(1, Math.round(basis / 4)) : 1;
  const regler = element('div', 'rz-regler');
  const ausgabe = element('output');
  const minus = taste('−', 'Menge verringern', () => aktualisiere(-schritt));
  const plus = taste('+', 'Menge erhöhen', () => aktualisiere(schritt));
  regler.append(minus, ausgabe, plus);
  const zutatenblock = element('div');
  const meldung = element('span', 'rz-meldung');
  meldung.setAttribute('role', 'status');
  function aktualisiere(delta: number) {
    menge += delta;
    mengen.set(r.id, menge);
    const etikett = { stueck:'Stück', portionen:menge === 1 ? 'Portion' : 'Portionen', kuchen:'Kuchen',
      blech:menge === 1 ? 'Blech' : 'Bleche', liter:'Liter' };
    ausgabe.value = `${menge} ${etikett[einheit]}`;
    minus.disabled = menge <= schritt;
    plus.disabled = menge + schritt > basis * 10;
    zutatenblock.replaceChildren(mengenListe(r, menge / basis));
    meldung.textContent = '';
  }
  aktualisiere(0);
  seite.append(regler);
  const korb = (window as Window & { __R3__?: { planer?: { korb?: Korb } } }).__R3__?.planer?.korb;
  if (korb?.inKorb) {
    const knopf = taste('In den Backkorb', 'In den Backkorb', () => {
      korb.inKorb(r.id, menge / basis);
      meldung.textContent = `${ausgabe.value} im Backkorb`;
    });
    knopf.classList.add('gruen', 'rz-korb');
    seite.append(knopf, meldung);
  }
  const plaketten = element('div', 'rz-plaketten');
  if (werte.vegan || werte.vegetarisch) plaketten.append(element('span', 'rz-gruen', werte.vegan ? '🌱 Vegan' : '🌿 Vegetarisch'));
  for (const a of werte.allergene) plaketten.append(element('span', 'rz-allergen', ALLERGEN_NAMEN[a]));
  for (const u of werte.unvertraeglich) plaketten.append(element('span', '', UNVERTRAEGLICH_NAMEN[u]));
  const n = werte.jeStueck;
  const kasten = element('section', 'rz-werte');
  const pro = einheit === 'portionen' ? 'Portion' : 'Stück';
  kasten.append(element('h3', '', `Nährwerte je ${pro}`),
    element('p', '', `${dezimal.format(n.kh)} g KH · ${dezimal.format(n.zucker)} g Zucker`),
    element('strong', '', `${dezimal.format(n.be)} BE · ${dezimal.format(n.ke)} KE`),
    element('p', '', `Diabetes-Filter: ${werte.diabetesGeeignet ? 'passt (≤ 5 g' : 'passt nicht (> 5 g'} zugesetzter Zucker je ${pro}).`),
    element('p', 'rz-hinweis', HINWEIS));
  seite.append(plaketten, tipps, zutatenblock, kasten);
  el.append(seite);
  return on('filter', profil);
}
