import type { Zutat } from '../../core/types.ts';
import { fach } from './hilfe.ts';

// Richtwerte je 100 g/ml wie in basis.ts. Bei Mischprodukten gilt die genannte Rezeptur.
export const ZUTATEN: Record<string, Zutat> = Object.create(null);
const v = fach(ZUTATEN,'vorrat');
const m = fach(ZUTATEN,'milch-kuehl');
const o = fach(ZUTATEN,'obst-gemuese');
const b = fach(ZUTATEN,'backzutaten');
const milch: Pick<Zutat,'tierisch'|'allergene'|'unvertraeglich'> = {
  tierisch:'vegetarisch', allergene:['milch'], unvertraeglich:['laktose'],
};
v('milchreis','Rundkornreis für Milchreis',78,0,350);
fach(ZUTATEN,'tiefkuehl')('sauerkirschen','Sauerkirschen, entsteint, ungezuckert',11,9,50,{unvertraeglich:['fruktose','sorbit']});
o('kiwi','Kiwi',11,9,61,{unvertraeglich:['fruktose','histamin']});
o('passionsfrucht','Passionsfrucht',13,11,97,{plural:'Passionsfrüchte',gramm:{stk:18},unvertraeglich:['fruktose']});
m('mascarpone','Mascarpone',4,4,410,milch);
fach(ZUTATEN,'getraenke')('espresso','Espresso, ungesüßt',0,0,2);
b('spekulatiuskekse','Gewürzspekulatius aus Weizen mit Butter und Ei',70,30,480,{
  ...milch,allergene:['gluten','milch','ei'],unvertraeglich:['laktose','fruktose'],zusatz:29,
  tausch:[{gegen:'glutenfreie-kekse',loest:['gluten','milch','laktose','ei','vegan'],hinweis:'Reiskekse mit etwas Spekulatiusgewürz bestäuben und nur kurz befeuchten.'}],
});
b('glutenfreie-kekse','Reiskekse aus Reismehl, Rapsöl und Zucker, glutenfrei',75,22,445,{zusatz:22,unvertraeglich:['fruktose']});
b('nougatoblate','Esspapier aus Kartoffelstärke, glutenfrei',85,0,340);
m('pasteurisiertes-eiweiss','Eiweiß, pasteurisiert und aufschlagbar',1,1,48,{tierisch:'vegetarisch',allergene:['ei']});
fach(ZUTATEN,'nuesse-trockenobst')('pistazien','Pistazienkerne, ungesalzen',17,8,560,{allergene:['nuesse']});
b('rosenwasser','Rosenwasser für Speisen, alkoholfrei',0,0,0,{gramm:{tl:5}});
v('weizenkoerner','Weizen, geschälte ganze Körner',63,2,330,{allergene:['gluten'],
  tausch:[{gegen:'milchreis',loest:['gluten'],hinweis:'Für eine Reisvariante Rundkornreis ohne Einweichen nach Packungsangabe in Wasser garen.'}]});
b('mohnsaat','Blaumohn, ganze Samen zum Backen',5,3,525);
m('kondensmilch','Gezuckerte Kondensmilch',55,55,322,{...milch,zusatz:44,unvertraeglich:['laktose','fruktose']});
m('dosenmilch','Kondensmilch, ungezuckert, 7,5 % Fett',10,10,135,milch);
b('schokostreusel','Dunkle Schokostreusel mit Sojalecithin, vegan, glutenfrei',67,61,470,{
  allergene:['soja'],zusatz:61,unvertraeglich:['fruktose','histamin'],
  tausch:[{gegen:'kokos',loest:['soja'],hinweis:'Die Kugeln statt in Streuseln in reinen Kokosraspeln wälzen.'}],
});
v('weissbrot','Weißbrot vom Vortag aus Weizen, Wasser, Hefe und Salz',49,4,255,{allergene:['gluten'],unvertraeglich:['histamin']});
m('milchpulver','Vollmilchpulver, ungesüßt',38,38,496,milch);
v('goldensirup','Golden Syrup, heller Rohrzuckersirup',80,80,320,{zusatz:80,unvertraeglich:['fruktose']});
m('filo','Dünner Baklava-Filoteig aus Weizen, Wasser und Salz',55,1,285,{allergene:['gluten']});
v('chia','Chiasamen, glutenfrei',5,0,450);
o('birne','Birne',12,10,57,{plural:'Birnen',gramm:{stk:170},unvertraeglich:['fruktose','sorbit']});
