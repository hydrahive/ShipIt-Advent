import { emit } from '../core/events';
import { KEYS, load, save } from '../core/store';
import type { BackkorbEintrag } from '../core/types';
import { REZEPTE } from '../data';

export const rezepte = new Map(REZEPTE.map(r => [r.id, r]));
const gueltig = (f: number) => Number.isFinite(f) && f > 0 && f <= 100;
const gespeichert = load<BackkorbEintrag[]>(KEYS.backkorb, []);
const liste = new Map<string, number>();
if (Array.isArray(gespeichert)) for (const e of gespeichert) {
  if (rezepte.has(e?.rezeptId) && gueltig(e.faktor)) liste.set(e.rezeptId, e.faktor);
}
export function korb(): BackkorbEintrag[] {
  return Array.from(liste, ([rezeptId, faktor]) => ({ rezeptId, faktor }));
}
function speichern() {
  save(KEYS.backkorb, korb());
  emit('backkorb');
}
export function inKorb(id: string, faktor = 1) {
  if (!rezepte.has(id) || !gueltig(faktor) || liste.get(id) === faktor) return;
  liste.set(id, faktor);
  speichern();
}
export function setzeFaktor(id: string, f: number) {
  if (liste.has(id)) inKorb(id, f);
}
export function ausKorb(id: string) {
  if (liste.delete(id)) speichern();
}
