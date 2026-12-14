// Ereignisbus (Lead-Vertrag). Namen nur hier ergänzen.
export interface Ereignisse {
  'route': { von: string; nach: string };
  'filter': void;                       // Filter/Profil geändert
  'backkorb': void;                     // Backkorb geändert
  'timer:tick': void;                   // 4×/s solange ein Timer läuft
  'ablauf': { rezeptId: string; schritt: number } | null; // 1-basiert, null bei Ende
  'timer:fertig': { id: string; name: string };
  'egg:konami': void;                   // Konami-Code erkannt
  'ton': { an: boolean };               // Musik/Klänge an/aus
}
type H<K extends keyof Ereignisse> = (d: Ereignisse[K]) => void;
const handler = new Map<keyof Ereignisse, Set<H<any>>>();

export function on<K extends keyof Ereignisse>(k: K, h: H<K>): () => void {
  if (!handler.has(k)) handler.set(k, new Set());
  handler.get(k)!.add(h);
  return () => handler.get(k)!.delete(h);
}
export function emit<K extends keyof Ereignisse>(k: K, ...d: Ereignisse[K] extends void ? [] : [Ereignisse[K]]): void {
  handler.get(k)?.forEach(h => h(d[0] as Ereignisse[K]));
}
