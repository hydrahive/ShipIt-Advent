import '../styles/suche.css';
import { on } from '../core/events';
import { registriere } from '../core/seiten';
import type { Filter, Route } from '../core/types';
import { ALLERGEN_NAMEN, UNVERTRAEGLICH_NAMEN, HINWEIS, erkannteFilter, passt, suche } from '../data/index.ts';
import { element, karte } from './karten';
import { aktuellerFilter, kategorien, ladeProfil, passtProfil, setze, treffer } from './profil';
export { aktuellerFilter, passtProfil };

function knopf(text:string, klasse:string, aktion:()=>void) {
  const b = element('button',klasse,text);
  b.type = 'button';
  b.onclick = aktion;
  return b;
}
function gruppe<K extends string>(bereich:HTMLElement, name:string, labels:Record<K,string>,
  aktiv:(f:Filter,k:K)=>boolean, wechseln:(f:Filter,k:K)=>Filter, prefix = '') {
  const feld = element('fieldset','');
  feld.append(element('legend','',name));
  const zeile = element('div','suchchips');
  feld.append(zeile);
  bereich.append(feld);
  return (Object.keys(labels) as K[]).map(k => {
    const chip = knopf(labels[k],'chip',() => setze(wechseln(aktuellerFilter(),k)));
    chip.dataset.filter = k;
    chip.setAttribute('aria-label',prefix + labels[k]);
    zeile.append(chip);
    return {chip, name:prefix + labels[k], aktiv:(f:Filter) => aktiv(f,k), entfernen:(f:Filter) => wechseln(f,k)};
  });
}
function filtergruppen(bereich:HTMLElement) {
  const ohne = (f:Filter,k:Filter['ohne'][number]) => f.ohne.includes(k);
  const ausschluss = (f:Filter,k:Filter['ohne'][number]) => ({...f,
    ohne:ohne(f,k) ? f.ohne.filter(x => x !== k) : [...f.ohne,k]});
  return [
    ...gruppe(bereich,'Ernährung',{vegan:'Vegan',vegetarisch:'Vegetarisch',diabetes:'Diabetes'},
      (f,k)=>f[k],(f,k)=>({...f,[k]:!f[k]})),
    ...gruppe(bereich,'Ohne … · 14 Allergene',ALLERGEN_NAMEN,ohne,ausschluss,'Ohne '),
    ...gruppe(bereich,'Unverträglichkeiten · grobe Einstufung',UNVERTRAEGLICH_NAMEN,ohne,ausschluss,'Ohne '),
    ...gruppe(bereich,'Kategorie',kategorien,(f,k)=>f.kategorie===k,(f,k)=>({...f,kategorie:f.kategorie===k ? undefined : k})),
  ];
}
function leer(f:Filter, aktive:ReturnType<typeof filtergruppen>) {
  const box = element('div','suchleer');
  box.append(element('p','','Huch, der Elf hat die letzte Krume verputzt!'));
  const optionen = aktive.map(a => ({text:`Filter „${a.name}“ entfernen`,neu:a.entfernen(f)}));
  if (f.text) optionen.push({text:'Suchtext löschen',neu:{...f,text:''}});
  for (const {text,neu} of optionen) {
    const n = suche(neu.text).filter(r => passt(r,{...neu,text:''})).length;
    if (n) {
      box.append(knopf(`${text} gibt ${n} Treffer`,'chip',()=>setze(neu)));
      return box;
    }
  }
  box.append(knopf('Suche und Filter zurücksetzen','chip',()=>setze({})));
  return box;
}
function render(_route:Route, el:HTMLElement) {
  const seite = element('section','rezeptsuche');
  const titel = element('h2','seite-titel zuckerguss','Was backen wir heute?');
  const feld = element('input','');
  feld.type = 'search';
  feld.placeholder = 'Rezept oder Zutat';
  feld.setAttribute('aria-label',titel.textContent!);
  const kopf = element('div','suchkopf');
  const panel = element('div','suchpanel');
  panel.hidden = true;
  const auf = knopf('Filter','knopf',()=>{
    panel.hidden = !panel.hidden;
    auf.setAttribute('aria-expanded',String(!panel.hidden));
  });
  auf.setAttribute('aria-expanded','false');
  kopf.append(feld,auf);
  const status = element('div','suchstatus');
  const zahl = element('strong','');
  zahl.setAttribute('role','status');
  const reset = knopf('Alle zurücksetzen','suchreset',()=>{ setze({}); feld.focus(); });
  status.append(zahl,reset);
  const aktiv = element('div','suchchips');
  const hinweis = element('aside','zettel',HINWEIS);
  const chips = filtergruppen(panel);
  const fertig = knopf('Treffer anzeigen','knopf gruen',()=>{
    auf.click(); auf.focus(); seite.scrollTop = 0;
  });
  panel.append(fertig);
  const liste = element('div','suchliste');
  seite.append(titel,kopf,status,aktiv,hinweis,panel,liste);
  el.replaceChildren(seite);
  let timer:number | undefined;
  feld.onchange = () => {
    clearTimeout(timer);
    if (feld.value !== aktuellerFilter().text) setze({...aktuellerFilter(),text:feld.value},false);
  };
  feld.oninput = () => {
    clearTimeout(timer);
    timer = window.setTimeout(()=>setze({...aktuellerFilter(),text:feld.value},false),120);
  };
  function aktualisieren() {
    const f = aktuellerFilter();
    if (feld.value !== f.text) feld.value = f.text;
    const rezepte = treffer();
    const aktive = chips.filter(a=>a.aktiv(f));
    for (const a of chips) a.chip.setAttribute('aria-pressed',String(a.aktiv(f)));
    auf.textContent = `Filter (${aktive.length})`;
    zahl.textContent = rezepte.length === 1 ? '1 Rezept passt' : `${rezepte.length} Rezepte passen`;
    fertig.textContent = `${rezepte.length} Treffer anzeigen`;
    reset.hidden = !aktive.length && !f.text;
    aktiv.replaceChildren(...aktive.map(a=>{
      const b = knopf(`${a.name} ×`,'chip suchaktiv',()=>{ setze(a.entfernen(f)); auf.focus(); });
      b.setAttribute('aria-label',`${a.name} entfernen`);
      return b;
    }));
    // Lead 023 (018 K1): Was im Suchtext als Ernährungswunsch erkannt wird („ohne ei“, „vegan“), wirkt als Filter
    // und wird als Chip gezeigt; ein Tipp übernimmt ihn dauerhaft ins Profil.
    const erkannt = erkannteFilter(feld.value);
    const vorschlag: HTMLElement[] = [];
    const nimm = (name:string, neu:Partial<typeof f>) => {
      const b = knopf(`🔎 ${name} ✓`, 'chip suchaktiv erkannt', () => setze({...f, ...neu, text: erkannt.text}));
      b.setAttribute('aria-label', `Aus der Suche erkannt: ${name}. Als Filter übernehmen`);
      vorschlag.push(b);
    };
    if (erkannt.vegan && !f.vegan) nimm('Vegan', {vegan:true});
    if (erkannt.vegetarisch && !f.vegetarisch) nimm('Vegetarisch', {vegetarisch:true});
    if (erkannt.diabetes && !f.diabetes) nimm('Diabetes', {diabetes:true});
    if (erkannt.ohneAlkohol && !f.ohneAlkohol) nimm('Ohne Alkohol', {ohneAlkohol:true});
    for (const x of erkannt.ohne) if (!f.ohne.includes(x)) nimm(`Ohne ${(ALLERGEN_NAMEN as Record<string,string>)[x] ?? (UNVERTRAEGLICH_NAMEN as Record<string,string>)[x] ?? x}`, {ohne:[...f.ohne, x]});
    if (erkannt.unbekannterAusschluss) {
      const t = document.createElement('span'); t.className = 'zettel erkannt-unbekannt';
      t.textContent = `„ohne ${erkannt.unbekannterAusschluss}“ kann ich noch nicht sicher filtern – bitte die Zutaten prüfen.`;
      vorschlag.push(t);
    }
    aktiv.append(...vorschlag);
    hinweis.hidden = !f.diabetes && !f.ohne.length && !erkannt.ohne.length && !erkannt.diabetes;
    liste.replaceChildren(...(rezepte.length ? rezepte.map(r=>karte(r,f.diabetes)) : [leer(f,aktive)]));
  }
  aktualisieren();
  const abmelden = on('filter',aktualisieren);
  return () => { clearTimeout(timer); abmelden(); };
}
export function init(): void {
  registriere('suche',render);
  const w = window as Window & {__R3__?: Record<string,unknown>};
  (w.__R3__ ??= {}).suche = {setze,treffer:()=>treffer().map(r=>r.id)};
  ladeProfil();
}
