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

const m = fach(ZUTATEN,'milch-kuehl');
const v = fach(ZUTATEN,'vorrat');
const milch: Partial<Pick<Zutat,'tierisch'|'allergene'|'unvertraeglich'>> = {tierisch:'vegetarisch',allergene:['milch'],unvertraeglich:['laktose']};
f('rinderfilet','Rinderfilet, Mittelstück',0,0,125,fleisch);
f('parmaschinken','Parmaschinken',0,0,260,{...fleisch,unvertraeglich:['histamin']});
m('blaetterteig-vegan','Weizenblätterteig, vegan, sojafrei, ungesüßt',38,1,390,{allergene:['gluten']});
m('blaetterteig','Butterblätterteig aus Weizen, ungesüßt',37,1,406,{...milch,allergene:['gluten','milch'],
  tausch:[{gegen:'blaetterteig-vegan',loest:['milch','laktose','vegan'],hinweis:'Gleiche Menge pflanzlichen Blätterteig nehmen, Zutatenliste auf Milch prüfen.'}]});
v('masa','Nixtamalisiertes Maismehl für Tamales, glutenfrei',74,1,365);
fach(ZUTATEN,'sonstiges')('maisblaetter','Getrocknete Maishüllblätter zum Dämpfen',0,0,0,{gramm:{stk:3}});
f('huhn','Hähnchenkeulenfleisch, ausgelöst',0,0,165,fleisch);
g('chili','Chilipulver, rein',30,7,310);
v('passata','Passierte Tomaten, pur',4,4,30,{unvertraeglich:['histamin','fruktose']});
f('bacalhau','Salzkabeljau, bereits entsalzen und gewässert',0,0,95,{...fleisch,allergene:['fisch'],unvertraeglich:['histamin']});
o('kohl','Wirsing',3,2,27);
m('quark','Trockener Schichtkäse (Twaróg), mikrobielles Lab',3,3,140,milch);

o('bete','Rote Bete, roh',8,7,43,{unvertraeglich:['fruktose']});
f('sprotten','Schwedische Ansjovis (Gewürzsprotten in Zucker-Salz-Lake)',10,10,205,{...fleisch,allergene:['fisch'],zusatz:10,unvertraeglich:['histamin','fruktose']});
f('lammrippen','Lammrippen, gesalzen und getrocknet (Pinnekjøtt)',0,0,320,{...fleisch,unvertraeglich:['histamin']});
o('steckruebe','Steckrübe',6,5,35,{unvertraeglich:['fruktose']});
f('hack','Rinderhackfleisch',0,0,220,fleisch);
v('lasagne','Lasagneplatten aus Hartweizen und Ei, ohne Vorkochen',70,3,365,{tierisch:'vegetarisch',allergene:['gluten','ei']});
// Traditioneller Parmesan enthält tierisches Lab.
m('parmesan','Parmesan, gerieben, tierisches Lab',0,0,400,{...fleisch,allergene:['milch'],unvertraeglich:['histamin']});

f('haehnchenkeulen','Hähnchenkeulen mit Knochen',0,0,165,fleisch);
f('speck','Geräucherter Bauchspeck, nur gesalzen',0,0,385,{...fleisch,unvertraeglich:['histamin']});
f('schulter','Schweineschulter mit Schwarte, ausgelöst',0,0,260,fleisch);
g('oregano','Oregano, getrocknet',26,4,265);
v('langkornreis','Parboiled-Langkornreis, trocken',78,0.5,350);
o('paprika','Rote Paprikaschote',6,5,32,{unvertraeglich:['fruktose']});
v('tomatenmark','Tomatenmark, pur',18,12,95,{unvertraeglich:['histamin','fruktose']});
g('curry','Currypulver aus Kurkuma, Koriander, Kreuzkümmel und Chili',28,3,325);
v('basmati','Basmatireis, trocken',78,0.5,355);
m('joghurt','Naturjoghurt, 3,5 % Fett',4.7,4.7,64,{...milch,unvertraeglich:['laktose','histamin']});
m('ghee','Ghee (Butterreinfett)',0,0,895,{tierisch:'vegetarisch',allergene:['milch'],
  tausch:[{gegen:'oel',loest:['milch','vegan'],hinweis:'Zum Braten die gleiche Menge Rapsöl verwenden.'}]});
g('garam-masala','Garam Masala aus Zimt, Kardamom, Nelken, Pfeffer und Kreuzkümmel',30,3,320);

v('tamari','Tamari, glutenfrei, alkoholfrei, ungesüßt',5,1,65,{allergene:['soja'],unvertraeglich:['histamin']});
v('sojasauce','Sojasauce mit Weizen, alkoholfrei, ungesüßt',6,1,65,{allergene:['soja','gluten'],unvertraeglich:['histamin'],
  tausch:[{gegen:'tamari',loest:['gluten'],hinweis:'Gleiche Menge zertifiziert glutenfreie Tamari nehmen. Enthält weiterhin Soja.'}]});
f('putenbrust','Putenbrust, zum Rollen aufgeschnitten',0,0,110,fleisch);
v('aji-panca','Ají-Panca-Paste aus Chili und Salz',12,5,70);
