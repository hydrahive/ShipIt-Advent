// Gerundete Orientierungswerte je 100 g/ml nach USDA FoodData Central (https://fdc.nal.usda.gov/)
// und Bundeslebensmittelschlüssel. Verfügbare KH ohne Ballaststoffe; Mischprodukte,
// Zuckerzusatz und Stückgewichte geschätzt. Keine Spurenprüfung, Unverträglichkeiten grob.
import type { Zutat } from '../../core/types.ts';
import { fach } from './hilfe.ts';

export const ZUTATEN: Record<string, Zutat> = Object.create(null);
const b = fach(ZUTATEN, 'backzutaten');
const gluten: Zutat['allergene'] = ['gluten'];
const nuss: Zutat['allergene'] = ['nuesse'];
const histamin: Zutat['unvertraeglich'] = ['histamin'];
const fruktose: Zutat['unvertraeglich'] = ['fruktose'];
const mehl = { allergene: gluten, tausch: [{ gegen:'mix', loest:gluten, hinweis:'Glutenfreien Mehlmix für Gebäck verwenden; Flüssigkeit nach Bedarf anpassen.' }] };
b('weizenmehl-405','Weizenmehl Type 405',72,1,345,mehl);
b('dinkel','Dinkelmehl Type 630',70,1,343,mehl);
b('roggen','Roggenmehl',68,1,330,mehl);
b('mix','Glutenfreie Mehlmischung (Reis und Mais)',80,1,350);
b('reis','Reismehl, glutenfrei',79,0,360);
b('staerke','Kartoffelstärke, glutenfrei',83,0,335);
b('mais','Maisstärke, glutenfrei',87,0,350);
b('hafer','Haferflocken, zart',59,1,370,{allergene:gluten});
b('broesel','Semmelbrösel aus Weizen, vegan',72,3,355,{allergene:gluten,unvertraeglich:fruktose,zusatz:3});
b('zucker','Zucker',100,100,400,{unvertraeglich:fruktose,zusatz:100,gramm:{el:15,tl:5},
  // „diabetes“ fehlt im Typ loest; der Filter berücksichtigt diesen Ersatz separat.
  tausch:[{gegen:'erythrit',loest:[],hinweis:'Erythrit süßt schwächer und karamellisiert nicht. Nicht für Baiser oder Hefevorteig.'}]});
b('braun','Brauner Zucker',98,98,390,{unvertraeglich:fruktose,zusatz:98});
b('puder','Puderzucker',100,100,400,{unvertraeglich:fruktose,zusatz:100,gramm:{el:10}});
b('vanillezucker','Vanillezucker',99,99,396,{unvertraeglich:fruktose,zusatz:99,gramm:{pck:8}});
b('erythrit','Erythrit',0,0,0); // keine anrechenbaren KH
b('backpulver','Backpulver mit Maisstärke, glutenfrei',28,0,120,{gramm:{tl:4,pck:16}});
b('natron','Natron',0,0,0,{gramm:{tl:5}});
b('hefe','Trockenhefe',15,0,325,{unvertraeglich:histamin,gramm:{pck:7}});
b('kakao','Backkakao',14,1,330,{unvertraeglich:histamin,gramm:{el:7}});
b('schokolade','Zartbitterschokolade 70 % mit Sojalecithin, vegan',34,29,575,{allergene:['soja'],unvertraeglich:['fruktose','histamin'],zusatz:29,tausch:[{gegen:'schokopur',loest:['soja'],hinweis:'Schokolade ohne Sojalecithin wählen.'}]});
b('schokopur','Bitterschokolade 70 % ohne Lecithin, vegan',34,29,575,{unvertraeglich:['fruktose','histamin'],zusatz:29});
b('marzipan','Marzipanrohmasse aus Mandeln',39,35,460,{allergene:nuss,unvertraeglich:['fruktose','histamin'],zusatz:33});
b('orangeat','Orangeat',80,75,325,{zusatz:70,unvertraeglich:['fruktose','histamin']});
b('zitronat','Zitronat',80,75,325,{zusatz:70,unvertraeglich:['fruktose','histamin']});
b('gelatine','Gelatine',0,0,340,{tierisch:'fleisch'});
const m = fach(ZUTATEN, 'milch-kuehl');
const milch: Pick<Zutat,'allergene'|'unvertraeglich'|'tierisch'> = {allergene:['milch'],unvertraeglich:['laktose'],tierisch:'vegetarisch'};
m('butter','Butter',1,1,740,{...milch,tausch:[{gegen:'margarine',loest:['milch','laktose','vegan'],hinweis:'1:1 feste vegane Backmargarine nehmen.'}]});
m('margarine','Vegane Backmargarine (Raps und Kokos)',0,0,720);
m('milch','Vollmilch',4.8,4.8,64,{...milch,gramm:{el:15},tausch:[
  {gegen:'haferdrink',loest:['milch','laktose','vegan'],hinweis:'1:1 Haferdrink (enthält Gluten).'},
  {gegen:'mandeldrink',loest:['milch','laktose','vegan'],hinweis:'1:1 Mandeldrink (enthält Schalenfrüchte).'}]});
m('sahne','Schlagsahne',3,3,292,{...milch,tausch:[{gegen:'reiscreme',loest:['milch','laktose','vegan'],hinweis:'Reiscreme zum Kochen, nicht zum Aufschlagen.'}]});
m('reiscreme','Reiscreme zum Kochen',8,3,125);
m('haferdrink','Haferdrink ungesüßt',7,4,46,{allergene:gluten});
m('mandeldrink','Mandeldrink ungesüßt',1,0,16,{unvertraeglich:histamin,allergene:nuss});
m('ei','Ei',1,0,145,{plural:'Eier',gramm:{stk:55},tierisch:'vegetarisch',allergene:['ei'],tausch:[{gegen:'leinsamen',loest:['ei','vegan'],hinweis:'Zum Binden je Ei 1 EL Leinsamen in 3 EL Wasser quellen lassen. Nicht für Eischnee.'}]});
m('eiweiss','Eiweiß',1,1,48,{gramm:{stk:33},tierisch:'vegetarisch',allergene:['ei'],tausch:[{gegen:'aquafaba',loest:['ei','vegan'],hinweis:'Je Eiweiß 30 ml Aquafaba steif schlagen, Konsistenz prüfen.'}]});
const n = fach(ZUTATEN, 'nuesse-trockenobst');
n('mandeln','Mandeln, gemahlen',6,4,605,{unvertraeglich:histamin,allergene:nuss,tausch:[{gegen:'sonnenblume',loest:nuss,hinweis:'Gleiche Menge gemahlene Sonnenblumenkerne probieren.'}]});
n('sonnenblume','Sonnenblumenkerne',12,3,585);
n('hasel','Haselnüsse, gemahlen',7,4,635,{unvertraeglich:histamin,allergene:nuss});
n('walnuss','Walnusskerne',7,3,655,{allergene:nuss,unvertraeglich:histamin});
n('kokos','Kokosraspel',8,7,660);
n('leinsamen','Leinsamen, geschrotet',2,2,530,{gramm:{el:8}});
n('sesam','Sesam',10,0,575,{allergene:['sesam']});
n('rosinen','Rosinen',75,60,300,{unvertraeglich:fruktose});
n('aprikosen','Getrocknete Aprikosen',55,53,240,{unvertraeglich:['fruktose','sorbit']});
n('pflaumen','Trockenpflaumen',57,38,240,{unvertraeglich:['fruktose','sorbit']});
n('cranberry','Cranberrys, getrocknet, gesüßt',78,68,330,{zusatz:60,unvertraeglich:fruktose});
const v = fach(ZUTATEN, 'vorrat');
v('honig','Honig',82,82,310,{tierisch:'vegetarisch',zusatz:82,unvertraeglich:fruktose,tausch:[{gegen:'ahorn',loest:['vegan'],hinweis:'Ahornsirup ist dünner; übrige Flüssigkeit etwas reduzieren.'}]});
v('ahorn','Ahornsirup',67,65,265,{zusatz:65,gramm:{el:20},unvertraeglich:fruktose});
v('agave','Agavendicksaft',76,75,310,{zusatz:75,unvertraeglich:fruktose});
v('rueben','Zuckerrübensirup',70,66,290,{zusatz:66,unvertraeglich:fruktose});
v('gelee','Johannisbeergelee mit Pektin',60,60,245,{zusatz:50,unvertraeglich:fruktose});
v('konfituere','Aprikosenkonfitüre mit Pektin',58,56,235,{zusatz:48,unvertraeglich:['fruktose','sorbit']});
v('apfelmark','Apfelmark ohne Zuckerzusatz',12,11,52,{unvertraeglich:['fruktose','sorbit']});
v('oel','Rapsöl',0,0,828,{gramm:{el:15,tl:5}});
v('aquafaba','Kichererbsenwasser (Aquafaba)',3,0,18);
v('bruehe','Gemüsebrühe mit Sellerie, vegan, ohne Zucker, glutenfrei',1,0,6,{allergene:['sellerie'],tausch:[{gegen:'wasser',loest:['sellerie'],hinweis:'Wasser mit Salz und frischen Kräutern verwenden.'}]});
v('senf','Senf, mittelscharf, vegan, ohne Zucker und Sulfite',4,2,100,{allergene:['senf'],unvertraeglich:histamin,gramm:{tl:5,el:15}});
v('essig','Apfelessig, vegan',1,1,20,{unvertraeglich:histamin,gramm:{el:15}});
v('linsen','Braune Linsen, gekocht und abgetropft',13,2,116);
v('maronen','Maronen, vorgegart',34,8,180);
const o = fach(ZUTATEN, 'obst-gemuese');
o('apfel','Apfel',12,10,52,{gramm:{stk:160},plural:'Äpfel',unvertraeglich:['fruktose','sorbit']});
o('orange','Bio-Orange',9,9,47,{gramm:{stk:150},plural:'Bio-Orangen',unvertraeglich:['fruktose','histamin']});
o('abrieb','Bio-Zitronenabrieb',6,4,47,{unvertraeglich:histamin,gramm:{tl:2}});
o('saft','Zitronensaft, frisch gepresst',3,2,22,{gramm:{tl:5,el:15},unvertraeglich:['fruktose','histamin']});
o('rotkohl','Rotkohl',5,4,31);
o('kartoffeln','Kartoffeln, mehligkochend',15,1,73);
o('zwiebel','Zwiebel',8,4,40,{gramm:{stk:90},plural:'Zwiebeln'});
o('knoblauch','Knoblauchzehe',28,1,145,{gramm:{stk:4},plural:'Knoblauchzehen'});
o('moehre','Möhre',7,5,40);
o('lauch','Lauch',4,3,30);
o('petersilie','Petersilie',3,1,36);
o('dill','Dill',5,1,43);
o('ingwer','Ingwer',16,2,80);
o('pilze','Champignons',2,2,22,{unvertraeglich:histamin});
fach(ZUTATEN, 'fleisch-fisch')('lachs','Lachsfilet ohne Haut',0,0,208,{tierisch:'fleisch',allergene:['fisch'],unvertraeglich:histamin});
const g = fach(ZUTATEN, 'gewuerze');
const pulver = {gramm:{tl:2,prise:0.2}};
g('salz','Salz',0,0,0,{gramm:{tl:6,prise:0.4}});
g('zimt','Zimt, gemahlen',28,2,247,{gramm:{tl:3,prise:0.2}});
g('vanille','Vanille, gemahlen',50,10,300,pulver);
g('lebkuchen','Lebkuchengewürz',35,3,305,pulver);
g('spekulatius','Spekulatiusgewürz',34,3,300,pulver);
g('kardamom','Kardamom, gemahlen',41,0,311,pulver);
g('muskat','Muskatnuss, gerieben',28,3,525,pulver);
g('pfeffer','Schwarzer Pfeffer',39,1,250,pulver);
g('nelken','Gewürznelke',32,2,274,{gramm:{stk:0.2},plural:'Gewürznelken'});
g('zimtstange','Zimtstange',28,2,247,{gramm:{stk:3},plural:'Zimtstangen'});
g('anis','Sternanis',35,0,337,{gramm:{stk:1}});
g('thymian','Thymian, getrocknet',27,2,276,pulver);
const d = fach(ZUTATEN, 'getraenke');
d('wasser','Wasser',0,0,0,{gramm:{el:15,tl:5}});
d('apfelsaft','Apfeldirektsaft, vegan',11,10,46,{unvertraeglich:['fruktose','sorbit']});
d('orangensaft','Orangendirektsaft, vegan',10,9,45,{unvertraeglich:['fruktose','histamin']});
d('tee','Hagebuttentee, aufgebrüht',0,0,1);
d('wein','Rotwein, vegan',3,1,85,{alkohol:true,allergene:['sulfite'],unvertraeglich:histamin});

// Vorsorgliche Auswahl für Handelsware, kein analytischer Sulfitnachweis.
// Die ausdrücklich ungeschwefelte Alternative behält alle weiteren Ausschlüsse.
for (const id of ['orangeat','zitronat','rosinen','aprikosen','pflaumen','cranberry','essig']) {
  const original = ZUTATEN[id];
  const gegen = `${id}-ungeschwefelt`;
  if (Object.hasOwn(ZUTATEN,gegen)) throw new Error(`Doppelte Zutat-ID: ${gegen}`);
  ZUTATEN[gegen] = {...original, id:gegen, name:`${original.name}, ungeschwefelt`};
  original.allergene = [...original.allergene,'sulfite'];
  original.tausch = [{gegen,loest:['sulfite'],hinweis:'Nur ausdrücklich ungeschwefelte Ware nehmen und auf Sulfitangaben prüfen.'}];
}
