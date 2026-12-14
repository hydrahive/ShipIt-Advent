import type { Zutat } from '../../core/types.ts';
import { ZUTATEN as basis } from './basis.ts';
import { ZUTATEN as welt1 } from './welt-1.ts';
import { ZUTATEN as welt2 } from './welt-2.ts';
import { ZUTATEN as welt3 } from './welt-3.ts';
import { ZUTATEN as welt4 } from './welt-4.ts';
import { ZUTATEN as welt5 } from './welt-5.ts';
export { fach } from './hilfe.ts';

export const ZUTATEN: Record<string, Zutat> = Object.create(null);
for (const paket of [basis, welt1, welt2, welt3, welt4, welt5]) {
  for (const [id,zutat] of Object.entries(paket)) {
    if (Object.hasOwn(ZUTATEN,id)) throw new Error(`Doppelte Zutat-ID: ${id}`);
    ZUTATEN[id] = zutat;
  }
}
