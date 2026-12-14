import type { Zutat } from '../../core/types.ts';
import { fach } from './hilfe.ts';
// Paket welt-5 (Lead 024): Getränke (Auftrag 028)

export const ZUTATEN: Record<string, Zutat> = Object.create(null);
fach(ZUTATEN,'gewuerze')('kardamomkapseln','Grüne Kardamomkapsel',41,2,311,{gramm:{stk:0.2},plural:'Grüne Kardamomkapseln'});
