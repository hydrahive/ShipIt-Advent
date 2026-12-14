import type { Zutat } from '../../core/types.ts';
import { fach } from './hilfe.ts';
// Paket welt-4 (Lead 024): Festessen (Auftrag 027)

export const ZUTATEN: Record<string, Zutat> = Object.create(null);
const f = fach(ZUTATEN,'fleisch-fisch');
const o = fach(ZUTATEN,'obst-gemuese');
const g = fach(ZUTATEN,'gewuerze');
const fleisch = {tierisch:'fleisch'} as const;
// Ganze Vögel: Energie grob auf das Einkaufsgewicht inklusive Knochen umgelegt.
f('gans','Gans, küchenfertig',0,0,230,fleisch);
f('karpfen','Frischer Karpfen in Tranchen mit intakter Schleimhaut',0,0,127,{...fleisch,allergene:['fisch'],unvertraeglich:['histamin']});
f('wiener','Wiener Würstchen, gebrüht, mit Senf und Sellerie',1,1,275,{...fleisch,zusatz:1,allergene:['senf','sellerie'],unvertraeglich:['histamin','fruktose']});
f('pute','Pute, küchenfertig',0,0,120,fleisch);
o('festkochend','Kartoffeln, festkochend',15,1,73);
g('beifuss','Beifuß, getrocknet',30,2,270);
