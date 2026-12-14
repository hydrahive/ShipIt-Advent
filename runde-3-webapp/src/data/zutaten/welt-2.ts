import type { Zutat } from '../../core/types.ts';
import { fach } from './hilfe.ts';

export const ZUTATEN: Record<string, Zutat> = Object.create(null);
// Richtwerte je 100 g; bei Trockenobst vorsorglich geschwefelte Ware angesetzt.
const n = fach(ZUTATEN,'nuesse-trockenobst');
n('belegkirschen','Kandierte Kirschen, geschwefelt',75,70,305,{zusatz:65,allergene:['sulfite'],unvertraeglich:['fruktose','sorbit'],
  tausch:[{gegen:'orangenabrieb',loest:['sulfite'],hinweis:'Für den Duft etwas frischen Abrieb nehmen und die kandierte Dekoration weglassen.'}]});
// Mohn kann Allergien auslösen, gehört aber nicht zu den 14 LMIV-Hauptallergenen.
n('backmohn','Blaumohn, gemahlen, ungesüßt',5,3,525);
fach(ZUTATEN,'obst-gemuese')('erdbeeren','Erdbeeren, frisch',6,5,32,{unvertraeglich:['fruktose','histamin']});
fach(ZUTATEN,'getraenke')('kaffee-schwarz','Kaffee, aufgebrüht, ungesüßt',0,0,2);
n('trockenfeigen','Getrocknete Feigen, geschwefelt',54,48,250,{allergene:['sulfite'],unvertraeglich:['fruktose','sorbit'],
  tausch:[{gegen:'feigen-natur',loest:['sulfite'],hinweis:'Gleiche Menge ausdrücklich ungeschwefelter Feigen verwenden und Verpackung prüfen.'}]});
n('feigen-natur','Trockenfeigen, ungeschwefelt',54,48,250,{unvertraeglich:['fruktose','sorbit']});
