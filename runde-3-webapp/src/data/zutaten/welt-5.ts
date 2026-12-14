import type { Zutat } from '../../core/types.ts';
import { fach } from './hilfe.ts';
// Paket welt-5 (Lead 024): Getränke (Auftrag 028)

export const ZUTATEN: Record<string, Zutat> = Object.create(null);
fach(ZUTATEN,'gewuerze')('kardamomkapseln','Grüne Kardamomkapsel',41,2,311,{gramm:{stk:0.2},plural:'Grüne Kardamomkapseln'});
fach(ZUTATEN,'getraenke')('hibiskus','Hibiskuskelche, getrocknet, für Tee',0,0,0); // Nur der ungesüßte Aufguss wird getrunken.
fach(ZUTATEN,'obst-gemuese')('guave','Guave, frisch',9,9,68,{unvertraeglich:['fruktose']});
// Kokos zählt nicht zu den Schalenfrüchten nach LMIV.
fach(ZUTATEN,'vorrat')('kokosmilch','Kokosmilch, ungesüßt, nur Kokos und Wasser',3,2,185);
fach(ZUTATEN,'getraenke')('schwarztee','Schwarzer Assam-Tee, lose',0,0,0,{unvertraeglich:['histamin']}); // Blätter abseihen.
fach(ZUTATEN,'getraenke')('pisco','Chilenischer Pisco, 40 % vol, ungesüßt',0,0,221,{alkohol:true});
fach(ZUTATEN,'gewuerze')('piment','Pimentkorn',51,0,263,{gramm:{stk:0.1},plural:'Pimentkörner'});
