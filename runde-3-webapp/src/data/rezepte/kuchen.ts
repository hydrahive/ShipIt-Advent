import type { Rezept } from '../../core/types.ts';
import { kategorie, ofen, zeit, z } from './hilfe.ts';
const kuchen = kategorie('kuchen-stollen');
const stollen = [
  zeit('Rosinen im warmen Saft einweichen, dann abtropfen lassen.',30,'Rosinen ziehen','ruhen'),
  zeit('Mehl, Hefe, Zucker, Gewürz und Salz mischen. Mit lauwarmer Flüssigkeit und weichem Teigfett geschmeidig kneten.',12,'Hefeteig'),
  zeit('Abgedeckt warm gehen lassen, bis der Teig deutlich aufgeht.',90,'Erste Gare','ruhen'),
  zeit('Rosinen, weitere Früchte und Mandeln kurz einkneten. Oval flach drücken, längs versetzt falten und auf Backpapier legen.',10,'Stollen formen'),
  zeit('Abgedeckt nochmals gehen lassen.',35,'Zweite Gare','ruhen'),
  ofen(170,55,'Auf der unteren Schiene durchbacken. Wird die Oberfläche zu dunkel, mit Backpapier schützen. Stäbchenprobe machen.'),
  zeit('Fett für die Decke schmelzen und heißes Gebäck einpinseln. Mit Puderzucker bestäuben, vor dem Verpacken ganz auskühlen lassen.',8,'Schneedecke'),
];
export const REZEPTE: Rezept[] = [
  kuchen('christstollen',{land:'de',region:'Dresden'},'Christstollen','Ein Laib für 18 Scheiben',18,3,1,
    [z('rosinen',200),z('orangensaft',120,'ml'),z('weizenmehl-405',500),z('hefe',2,'pck'),z('zucker',70),z('kardamom',1,'tl'),z('salz',0.5,'tl'),z('milch',200,'ml'),z('butter',200,'g','Teig'),z('orangeat',60),z('zitronat',40),z('mandeln',80),z('butter',60,'g','Decke'),z('puder',80)],stollen,
    'Butterstollen, Rosinenstollen, Hefeteig, Klassiker, ohne Ei','In Dresden hat das Stollenbacken eine lange Tradition. Der weiße Zuckerüberzug wird oft als Wickeltuch des Christkinds gedeutet.',
    'Drück neugierige Rosinen in den Teig zurück, sonst werden sie zu kleinen Kohlen!'),
  kuchen('veganer-stollen',{land:'de'},'Veganer Stollen','Orangenstollen für 16 Scheiben',16,3,1,
    [z('rosinen',140),z('apfelsaft',100,'ml'),z('dinkel',450),z('hefe',2,'pck'),z('braun',60),z('zimt',1,'tl'),z('salz',0.5,'tl'),z('mandeldrink',185,'ml'),z('margarine',165,'g','Teig'),z('orangeat',90),z('mandeln',70),z('margarine',45,'g','Decke'),z('puder',65)],stollen,
    'Dinkelstollen, Hefeteig, ohne Ei, Rosinenbrot','Stollen wurde früher auch als schlichtes Fastengebäck gebacken. In dieser modernen Fassung sorgt Mandelgetränk für den nussigen Geschmack.',
    'Dinkel mag keine Marathonläufe: langsam kneten und aufhören, sobald der Teig elastisch ist!'),
  kuchen('lebkuchen-gugelhupf',{land:'at'},'Lebkuchen-Gugelhupf','Schokokranz für 14 Stücke',14,2,1,
    [z('butter',220),z('zucker',180),z('ei',4,'stk'),z('weizenmehl-405',300),z('backpulver',1,'pck'),z('lebkuchen',3,'tl'),z('kakao',30),z('milch',160,'ml'),z('schokolade',100)],
    [zeit('Gugelhupfform (2,5 l) mit etwas Butter fetten und mit wenig Mehl ausstäuben. Restliche weiche Butter mit Zucker hell schlagen, Eier einzeln einarbeiten.',10,'Aufschlagen'),
     zeit('Übriges Mehl, Backpulver, Gewürz und Kakao mischen. Abwechselnd mit Milch kurz unterrühren und die Form füllen.',5,'Einfüllen'),ofen(175,50,'Auf dem Rost im unteren Drittel backen, bis am Holzstäbchen kein Teig mehr klebt.'),
     zeit('In der Form ruhen lassen, stürzen und auskühlen lassen.',15,'Vor dem Stürzen','ruhen'),zeit('Schokolade über warmem Wasser schmelzen und über den Kranz träufeln.',8,'Schokoguss')],
    'Napfkuchen, Schokokuchen, Rührkuchen, Adventskaffee','Gugelhupf wird in Mitteleuropa sowohl mit Hefe als auch als Rührkuchen gebacken. Das Rohr in der Mitte der Form bringt Wärme ins Kucheninnere.',
    'Pinsel auch die hinterste Rille aus – dort versteckt sich gern ein Stück Kuchen!'),
  kategorie('suesses')('bratapfel',{land:'de'},'Bratapfel','Mit Walnüssen und Pflaumen',4,1,1,
    [z('apfel',4,'stk'),z('walnuss',50),z('pflaumen',60),z('zimt',1,'tl'),z('apfelsaft',120,'ml')],
    [zeit('Äpfel waschen, Kerngehäuse großzügig entfernen und unten einen Boden lassen. Nüsse und Pflaumen hacken, mit Zimt und etwas Saft mischen und einfüllen.',12,'Äpfel füllen'),
     ofen(180,30,'Äpfel in eine kleine Form setzen, übrigen Saft angießen und weich backen. Mit dem Sud servieren.')],
    'Dessert, Nachtisch, Boskoop, ohne Zuckerzusatz, ohne Ei','Bratäpfel sind eine traditionelle Verwendung für winterliche Lageräpfel. Früher garte das Obst oft in der Restwärme des Ofens.',
    'Ritz die Schale einmal rundherum leicht ein, dann platzt dein Apfel nicht ungebremst auf!'),
];
