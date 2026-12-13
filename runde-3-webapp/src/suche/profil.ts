import { emit } from '../core/events';
import { setzeRezeptFolge } from '../core/seiten';
import { KEYS, load, save } from '../core/store';
import type { Filter, Kategorie } from '../core/types';
import { ALLERGEN_NAMEN, UNVERTRAEGLICH_NAMEN, REZEPTE, passt, suche } from '../data/index.ts';

export const kategorien: Record<Kategorie,string> = {
  plaetzchen:'Plätzchen', 'kuchen-stollen':'Kuchen & Stollen', suesses:'Süßes', festessen:'Festessen', getraenke:'Getränke',
};
const ausschluss = { ...ALLERGEN_NAMEN, ...UNVERTRAEGLICH_NAMEN };
function bereinigt(f: Partial<Filter>): Filter {
  return {
    text: typeof f.text === 'string' ? f.text : '',
    vegan: f.vegan === true, vegetarisch: f.vegetarisch === true, diabetes: f.diabetes === true,
    kategorie: f.kategorie && Object.hasOwn(kategorien,f.kategorie) ? f.kategorie : undefined,
    ohne: Array.isArray(f.ohne) ? [...new Set(f.ohne.filter(x => Object.hasOwn(ausschluss,x)))] : [],
  };
}
let filter = bereinigt({});
let liste = REZEPTE;
export function aktuellerFilter(): Filter { return {...filter, ohne:[...filter.ohne]}; }
export function passtProfil(id:string): boolean {
  const r = REZEPTE.find(r => r.id === id);
  return !!r && passt(r,{...filter,text:''});
}
export function treffer() { return liste.slice(); }
export function setze(neu:Partial<Filter>, speichern = true): void {
  filter = bereinigt(neu);
  const {text, ...profil} = filter;
  if (speichern) save(KEYS.profil,profil);
  liste = suche(text).filter(r => passt(r,{...profil,text:''}));
  setzeRezeptFolge((liste.length ? liste : REZEPTE).map(r => r.id));
  emit('filter');
}
export function ladeProfil(): void {
  setze({...load<Partial<Filter>>(KEYS.profil,{}),text:''},false);
}
