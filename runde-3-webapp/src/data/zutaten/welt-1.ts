import type { Zutat } from '../../core/types.ts';
import { fach } from './hilfe.ts';

// Wie in basis.ts: Richtwerte je 100 g/ml, verwertbare KH ohne Ballaststoffe.
export const ZUTATEN: Record<string, Zutat> = Object.create(null);
const n = fach(ZUTATEN,'nuesse-trockenobst');
n('mandelkerne','Mandelkerne, blanchiert',6,4,605,{allergene:['nuesse'],unvertraeglich:['histamin']});
n('pekan','Pekannusskerne',4,4,691,{allergene:['nuesse']});
const v = fach(ZUTATEN,'vorrat');
v('olivenoel','Olivenöl, mild',0,0,824,{gramm:{el:15,tl:5}});
v('griess','Hartweizengrieß, fein',70,1,350,{allergene:['gluten']});
v('traubensirup','Traubensirup (Petimezi)',70,68,280,{zusatz:68,unvertraeglich:['fruktose']});
fach(ZUTATEN,'milch-kuehl')('schmalz','Schweineschmalz, natur',0,0,900,{tierisch:'fleisch'});
fach(ZUTATEN,'obst-gemuese')('orangenabrieb','Bio-Orangenabrieb',14,2,97,{gramm:{tl:2},unvertraeglich:['fruktose','histamin']});
const g = fach(ZUTATEN,'gewuerze');
g('ingwerpulver','Ingwer, gemahlen',58,3,335,{gramm:{tl:2}});
g('nelkenpulver','Gewürznelken, gemahlen',32,2,274,{gramm:{tl:2,prise:0.2}});
fach(ZUTATEN,'backzutaten')('bluetenwasser','Orangenblütenwasser, alkoholfrei',0,0,0,{gramm:{tl:5,el:15}});
const d = fach(ZUTATEN,'getraenke');
d('matcha','Matcha, ungesüßt',5,0,320,{gramm:{tl:2}});
d('weinbrand','Weinbrand, 38 % vol',0,0,210,{alkohol:true,gramm:{el:15,tl:5}});
d('rum','Rum, 40 % vol, ungesüßt',0,0,221,{alkohol:true,gramm:{el:15,tl:5}});
d('sherry','Sherry, trocken, vegan',2,1,115,{alkohol:true,allergene:['sulfite'],unvertraeglich:['histamin'],gramm:{el:15}});
d('likoer','Orangenlikör, vegan',25,25,300,{alkohol:true,zusatz:25,unvertraeglich:['fruktose','histamin'],gramm:{el:15,tl:5}});
d('bier','Gerstenbier, vegan',3,0,43,{alkohol:true,allergene:['gluten'],unvertraeglich:['histamin']});
