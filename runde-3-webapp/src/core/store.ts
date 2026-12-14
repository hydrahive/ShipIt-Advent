// localStorage mit Präfix und Versionsschutz (Lead-Vertrag). Schlüssel nur hier anlegen.
const P = 'wb3:';
export const KEYS = {
  profil: 'profil',        // Filter (ohne text)
  backkorb: 'backkorb',    // BackkorbEintrag[]
  vorrat: 'vorrat',        // string[] Zutat-IDs „hab ich“
  abgehakt: 'abgehakt',    // string[] Einkaufszeilen
  timer: 'timer',          // Timer[]
  ablauf: 'ablauf',      // Rezept, Schrittnummer, Endzeit oder Pausenrest
  ton: 'ton',              // { musik: boolean; klaenge: boolean }
  klicker: 'klicker',      // Spielstand Plätzchen-Klicker
  backplan: 'backplan',    // { start: string; oefen: number }
  deko: 'deko',            // { aus: boolean; weniger: boolean } Schnee aus / weniger Bewegung
} as const;
export type Key = typeof KEYS[keyof typeof KEYS];

export function load<T>(k: Key, fallback: T): T {
  try { const s = localStorage.getItem(P + k); return s ? (JSON.parse(s) as T) : fallback; } catch { return fallback; }
}
export function save<T>(k: Key, v: T): void {
  try { localStorage.setItem(P + k, JSON.stringify(v)); } catch { /* privat/voll: ignorieren */ }
}
