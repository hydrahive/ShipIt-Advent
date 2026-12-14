import type { Zutat } from '../../core/types.ts';
import { fach } from './hilfe.ts';

export const ZUTATEN: Record<string, Zutat> = Object.create(null);
// Richtwerte je 100 g; bei Trockenobst vorsorglich geschwefelte Ware angesetzt.
const n = fach(ZUTATEN,'nuesse-trockenobst');
n('belegkirschen','Kandierte Kirschen, geschwefelt',75,70,305,{zusatz:65,allergene:['sulfite'],unvertraeglich:['fruktose','sorbit'],
  tausch:[{gegen:'orangenabrieb',loest:['sulfite'],hinweis:'Für den Duft etwas frischen Abrieb nehmen und die kandierte Dekoration weglassen.'}]});
