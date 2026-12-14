import type { Rezept } from '../../core/types.ts';

import { kategorie, zeit, z } from './hilfe.ts';

const tasse = kategorie('getraenke');
const wasser = (ml:number) => z('wasser',ml,'ml');
const milch = (ml:number) => z('milch',ml,'ml');
const stange = (n=1) => z('zimtstange',n,'stk');
const nelken = (n:number) => z('nelken',n,'stk');
const heiss = (text:string,min:number,name:string) => zeit(text,min,name,'kochen');
const ziehen = (text:string,min:number) => zeit(text,min,'Ziehen lassen','ruhen');
const wein = () => z('wein',750,'ml');

export const REZEPTE: Rezept[] = [
  tasse('gluehwein',{land:'de'},'Glühwein','Rotwein mit Orange und ganzen Gewürzen',4,1,0,
    [wein(),z('orange',1,'stk'),stange(2),nelken(4),z('anis',1,'stk'),z('zucker',40)],
    [zeit('Orange heiß waschen und in dünne Scheiben schneiden. Mit Gewürzen und Zucker in den Topf legen.',3,'Orange schneiden'),
     heiss('Wein angießen und langsam unter Rühren auf etwa 70 °C erwärmen. Nicht kochen.',8,'Wein erwärmen'),
     ziehen('Vom Herd nehmen, zugedeckt ziehen lassen und durch ein Sieb in warme Becher füllen.',15)],
    'Weihnachtsmarkt, Gewürzwein, Advent','Auf deutschen Weihnachtsmärkten duftet es an den Buden nach Zimt und Nelken. Vielerorts wechseln die Motive auf den Glühweintassen jedes Jahr.',
    'Wärm die Becher mit heißem Wasser vor. Dann muss der Wein nicht im Topf schwitzen!'),

  tasse('feuerzangenbowle',{land:'de'},'Feuerzangenbowle','Hausvariante mit Karamell und Rum statt offener Flamme',8,2,0,
    [z('wein',1500,'ml'),z('zucker',120),wasser(100),z('rum',100,'ml'),stange(2),nelken(6),z('orangenabrieb',2,'tl')],
    [heiss('Zucker mit Wasser in einem hohen Topf aufkochen und ohne Rühren hellbernsteinfarben karamellisieren. Vom Herd nehmen und auf einer hitzefesten Unterlage abstellen.',12,'Karamell kochen'),
     zeit('Karamell vollständig erkalten und fest werden lassen. Keine Flüssigkeit in heißen Zucker gießen.',30,'Karamell abkühlen','kuehlen'),
     heiss('Erst auf das kalte Karamell den Wein gießen. Zimt, Nelken und Abrieb zugeben. Langsam auf etwa 70 °C erwärmen, bis der Zucker gelöst ist.',15,'Karamell lösen'),
     ziehen('Abseits der Herdplatte zugedeckt ziehen lassen. Abseihen und den Rum einrühren. Nicht anzünden.',10)],
    'Rumtopf, Weinpunsch, Karamell','Bei der klassischen Feuerzangenbowle tropft geschmolzener Zucker von einer Zange in den Gewürzwein. Hier entsteht der Karamellgeschmack separat im Topf.',
    'Bernstein statt Tannenzapfenbraun! Dunkler Karamell wird schnell bitter.'),

  tasse('eggnog',{land:'us'},'Eggnog','Gekochte Eiermilch · Grundrezept alkoholfrei, Rum optional',6,2,0,
    [milch(600),z('sahne',150,'ml'),z('ei',3,'stk'),z('zucker',60),z('muskat',2,'prise'),z('vanille',0.5,'tl'),z('rum',60,'ml',undefined,'optional')],
    [zeit('Eier und Zucker in einer Schüssel glatt verquirlen.',3,'Eier verrühren'),
     heiss('Milch mit Sahne, Vanille und der Hälfte des Muskats erhitzen. Unter ständigem Rühren langsam zur Eiermasse gießen.',6,'Eier temperieren'),
     heiss('Zurück im Topf unter ständigem Rühren auf 75–80 °C bringen und mindestens zwei Minuten in diesem Bereich halten. Nicht kochen.',6,'Eiermilch erhitzen'),
     zeit('In saubere Becher füllen und mit restlichem Muskat bestäuben. Für Erwachsene auf Wunsch erst im eigenen Becher Rum einrühren. Frisch servieren.',2,'Eggnog einschenken')],
    'Eierpunsch, Muskat, Weihnachtsmilch','In den USA füllt Eggnog zur Weihnachtszeit ganze Kühlregale. Manche Familien servieren die würzige Eiermilch pur, andere reichen Spirituosen separat dazu.',
    'Das Thermometer darf mit an den Herd. Für Rührei ist morgen früh noch Zeit!'),

  tasse('gloegg',{land:'se'},'Glögg','Schwedischer Gewürzwein mit Mandeln und Rosinen',6,1,0,
    [wein(),wasser(150),z('zucker',60),z('kardamomkapseln',6,'stk'),stange(),nelken(5),z('ingwer',15),z('mandelkerne',45),z('rosinen',60)],
    [heiss('Kardamom leicht andrücken, Ingwer in Scheiben schneiden. Mit Zimt, Nelken, Zucker und Wasser zugedeckt sanft köcheln.',10,'Gewürzsud kochen'),
     heiss('Sud durch ein Sieb zum Wein gießen. Auf etwa 70 °C erwärmen, nicht kochen.',7,'Glögg erwärmen'),
     zeit('Mandeln und Rosinen auf kleine Gläser verteilen. Mit Glögg auffüllen und mit Teelöffeln servieren.',2,'Gläser füllen')],
    'Glöggfest, Advent, Kardamom','In Schweden lädt man im Advent gern zum Glögg ein. Zum warmen Getränk gibt es oft dünne Pfefferkuchen oder Safrangebäck.',
    'Löffel nicht vergessen! Auf dem Glasboden wartet der zweite Gang.'),

  tasse('vin-chaud',{land:'fr',region:'Elsass'},'Vin chaud','Elsässer Rotwein mit Sternanis und Zitrusschalen',4,1,0,
    [wein(),z('braun',50),z('orangenabrieb',2,'tl'),z('abrieb',1,'tl'),z('anis',2,'stk'),stange(),nelken(2)],
    [heiss('Wein mit braunem Zucker, Orangen- und Zitronenabrieb, Sternanis, Zimt und Nelken langsam auf 70 °C erwärmen. Rühren, bis der Zucker gelöst ist.',8,'Vin chaud erwärmen'),
     ziehen('Neben dem Herd zugedeckt ziehen lassen. Durch ein feines Sieb in hitzefeste Gläser gießen.',12)],
    'Marché de Noël, Alsace, Gewürzwein','Auf den Weihnachtsmärkten im Elsass wird Vin chaud aus rotem und auch aus weißem Wein angeboten. Zu den Gewürzen passen die kleinen Weihnachtsplätzchen der Region, die Bredele.',
    'Reibe nur die bunte Schale ab. Das Weiße darunter spielt gern den Bitterwicht!'),

  tasse('wassail',{land:'gb'},'Wassail','Englischer Apfelpunsch mit warmem Ale',6,1,0,
    [z('bier',660,'ml',undefined,'mildes englisches Ale'),z('apfelsaft',500,'ml'),z('apfel',2,'stk'),z('braun',30),stange(),nelken(4),z('muskat',2,'prise')],
    [zeit('Äpfel waschen, entkernen und in Spalten schneiden.',4,'Äpfel vorbereiten'),
     heiss('Apfelsaft, braunen Zucker, Zimt und Nelken aufkochen. Die Äpfel darin zugedeckt weich dünsten. Zimt und Nelken entfernen.',12,'Äpfel dünsten'),
     heiss('Ale langsam am Topfrand zugießen und den Punsch nur noch sanft erwärmen. Apfelspalten und Punsch in Becher verteilen und Muskat darüberstreuen.',6,'Ale erwärmen')],
    'Wassailing, Ale, Apfelpunsch','Beim englischen Wassailing zog man mit Liedern und guten Wünschen von Haus zu Haus. In Obstbaugebieten gilt der winterliche Brauch auch den Apfelbäumen.',
    'Nimm einen hohen Topf. Warmes Bier setzt sich gern eine stattliche Schaumkrone auf!'),

  tasse('ponche-navideno',{land:'mx'},'Ponche Navideño','Fruchtpunsch mit Guave, Hibiskus und Zimt',6,1,0,
    [wasser(1250),z('hibiskus',10),stange(2),z('braun',60),z('apfel',2,'stk'),z('guave',300),z('pflaumen',90)],
    [heiss('Wasser mit Zimt und Hibiskus sprudelnd aufkochen und mindestens fünf Minuten kochen lassen. Durch ein Sieb zurück in den Topf gießen.',10,'Hibiskussud kochen'),
     zeit('Guaven waschen, halbieren und die harten Kerne auslöffeln. Äpfel entkernen. Beide Früchte klein schneiden, Trockenpflaumen auf Steine prüfen.',6,'Früchte schneiden'),
     heiss('Zucker, Äpfel und Pflaumen im Sud leise köcheln lassen.',12,'Äpfel garen'),
     heiss('Guaven zugeben und weich ziehen lassen. Mit reichlich Fruchtstücken in Becher schöpfen.',6,'Guaven garen')],
    'Posadas, Flor de Jamaica, Navidad','Bei den mexikanischen Posadas im Advent wird heißer Ponche ausgeschenkt. Die Früchte wechseln nach Region und Haushalt, oft sind auch Tejocotes und Zuckerrohr dabei.',
    'Gib jedem Gast einen Löffel. Die besten Stücke verstecken sich ganz unten!'),

  tasse('champurrado',{land:'mx'},'Champurrado','Dicker Maistrunk mit dunkler Schokolade',4,1,0,
    [wasser(400),milch(500),z('masa',55),z('schokopur',90),z('braun',35),stange()],
    [zeit('Maismehl mit der Hälfte des kalten Wassers glatt rühren. Schokolade fein hacken.',4,'Masa anrühren'),
     heiss('Übriges Wasser mit Zimt und Zucker aufkochen. Milch zugeben, erwärmen und die Schokolade unter Rühren darin schmelzen. Zimt entfernen.',7,'Schokolade schmelzen'),
     heiss('Masa noch einmal aufrühren und in dünnem Strahl einquirlen. Unter ständigem Rühren sanft köcheln, bis der Mais gar ist und der Trunk den Löffel überzieht.',12,'Mais auskochen'),
     zeit('Mit dem Schneebesen schaumig schlagen und in dickwandige Tassen füllen.',1,'Champurrado quirlen')],
    'Chocolate, Atole, Maisgetränk','Champurrado ist die schokoladige Verwandte des mexikanischen Atole. In der Weihnachtszeit wird er gern zusammen mit Tamales angeboten.',
    'Stell den Löffeltest an: ein dünner Film ist prima, ein stehender Löffel ruft nach Wasser!'),

  tasse('coquito',{land:'pr'},'Coquito','Kalter Kokospunsch mit Rum und Kondensmilch',8,1,0,
    [z('kokosmilch',400,'ml'),z('dosenmilch',300,'ml'),z('kondensmilch',200),z('rum',120,'ml'),z('zimt',0.5,'tl'),z('vanille',0.25,'tl')],
    [zeit('Kokosmilch samt abgesetzter Creme mit beiden Kondensmilchsorten, Vanille und Zimt glatt pürieren. Rum kurz untermixen.',4,'Coquito mixen'),
     zeit('In eine saubere verschließbare Flasche füllen und im Kühlschrank gründlich durchkühlen.',120,'Coquito kühlen','kuehlen'),
     zeit('Kurz durchschütteln und in kleine Gläser gießen. Reste gleich wieder kalt stellen.',1,'Coquito einschenken')],
    'Navidad, Kokospunsch, Ron','Coquito bedeutet auf Spanisch kleine Kokosnuss. In Puerto Rico verschenken Familien zur Weihnachtszeit gern Flaschen ihres eigenen Coquito.',
    'Lass in der Flasche zwei Fingerbreit Platz. Der Kokoswirbel braucht eine Tanzfläche!'),

  tasse('sahlep',{land:'tr'},'Salep','Türkische Hausvariante mit Maisstärke statt Orchideenknollenmehl',4,1,0,
    [milch(800),z('mais',25),z('zucker',40),z('zimt',1,'tl')],
    [zeit('Maisstärke und Zucker mit einem Viertel der kalten Milch klümpchenfrei verrühren.',2,'Stärke anrühren'),
     heiss('Übrige Milch erhitzen. Stärkemischung noch einmal aufrühren, einquirlen und unter Rühren zum Kochen bringen.',6,'Milch andicken'),
     heiss('Eine Minute sanft kochen. In Tassen füllen und mit Zimt bestäuben.',1,'Stärke auskochen')],
    'Sahlep, Zimtmilch, Wintergetränk','In der Türkei wärmt Salep im Winter die Hände an der Tasse. Traditionell bindet Mehl aus Orchideenknollen die Milch. Maisstärke ersetzt hier die Bindung, nicht das besondere Aroma.',
    'Erst die Milch in die Tasse, dann den Zimt durch ein Teesieb schneien lassen!'),

  tasse('masala-chai',{land:'in'},'Masala Chai','Assam-Tee mit Milch, Ingwer und Kardamom',4,1,0,
    [wasser(500),milch(400),z('schwarztee',10),z('ingwer',15),z('kardamomkapseln',6,'stk'),nelken(3),stange(),z('zucker',30)],
    [zeit('Kardamomkapseln im Mörser aufbrechen, Ingwer in dünne Scheiben schneiden und leicht anquetschen.',2,'Gewürze anstoßen'),
     heiss('Ingwer, Kardamom, Nelken und Zimt mit dem Wasser aufkochen und zugedeckt fünf Minuten köcheln.',8,'Gewürze auskochen'),
     heiss('Teeblätter einstreuen und zwei Minuten leise kochen.',2,'Assam aufbrühen'),
     heiss('Milch und Zucker einrühren. Im hohen Topf einmal aufsteigen lassen, Hitze reduzieren und kurz weiterköcheln. Durch ein feines Sieb in Tassen abgießen.',4,'Chai aufwallen lassen')],
    'Gewürztee, Milchtee, Assam','In Indien wird Masala Chai das ganze Jahr über getrunken. Welche Gewürze in den Tee kommen, variiert von Küche zu Küche.',
    'Bleib beim Topf! Die Milch wartet mit dem Aufstieg genau bis zu deiner ersten Ablenkung.'),

  tasse('atole',{land:'mx'},'Atole de vainilla','Warmer Maistrunk mit Vanille und Zimt',4,1,0,
    [z('masa',65),wasser(350),milch(600),z('braun',40),z('vanille',0.5,'tl'),stange()],
    [zeit('Maismehl mit dem kalten Wasser gründlich verquirlen und durch ein Sieb streichen.',4,'Maisbrei anrühren'),
     heiss('Milch mit der Zimtstange bis kurz vor den Siedepunkt erhitzen. Zucker darin lösen und die Stange entfernen.',6,'Zimtmilch erwärmen'),
     heiss('Maismischung aufrühren, langsam in die Milch quirlen und aufkochen. Bei kleiner Hitze unter Rühren cremig garen. Vanille einrühren und warm servieren.',15,'Atole garen')],
    'Masa, Maisgetränk, Posadas','Atole hat in Mexiko eine lange Tradition als wärmendes Maisgetränk. Bei den vorweihnachtlichen Posadas wird er in vielen Geschmacksrichtungen ausgeschenkt.',
    'Zieh mit dem Schneebesen Kreise bis in die Topfecken. Dort lauern die Klümpchen!'),

  tasse('kakao-hafer-vegan',{land:'de'},'Hafer-Kakao vegan','Dunkler Adventskakao mit Vanille',4,1,0,
    [z('haferdrink',800,'ml'),z('kakao',25),z('schokopur',40),z('vanille',0.25,'tl'),z('salz',1,'prise')],
    [zeit('Schokolade fein hacken. Kakao mit einem kleinen Schluck kaltem Haferdrink zu einer glatten Paste rühren.',3,'Kakaopaste anrühren'),
     heiss('Übrigen Haferdrink, Vanille und Salz einquirlen. Unter Rühren erhitzen, bis der Kakao dampft.',6,'Haferdrink erhitzen'),
     zeit('Vom Herd nehmen, Schokolade einrühren, bis sie geschmolzen ist, und mit dem Schneebesen aufschäumen.',2,'Kakao aufschlagen')],
    'Trinkkakao, Hafermilch, Advent','Warmer Kakao gehört in vielen deutschen Familien zur Adventszeit. Diese moderne Variante verbindet geröstete Kakaonoten mit der natürlichen Süße des Haferdrinks.',
    'Die winzige Salzprise ist kein Versehen. Sie holt mehr Schokoladengeschmack aus der Tasse!'),

  tasse('apfel-zimt-tee',{land:'de'},'Apfel-Zimt-Tee ohne Zucker','Mit frischen Apfelstücken und Zimt · nur fruchteigene Süße',4,1,0,
    [wasser(1000),z('apfel',1,'stk'),stange(2),nelken(2)],
    [zeit('Apfel gründlich waschen und entkernen. Mit Schale in hauchdünne Spalten schneiden.',3,'Apfel schneiden'),
     heiss('Apfelspalten mit Wasser, Zimt und Nelken aufkochen und zugedeckt bei kleiner Hitze fünf Minuten köcheln.',10,'Apfel aufkochen'),
     ziehen('Vom Herd nehmen und zugedeckt ziehen lassen. Durch ein Sieb in die Kanne gießen. Die Apfelstücke nicht ausdrücken.',10)],
    'Früchtetee, Apfeltee, Wintertee','Lageräpfel bringen auch im Winter heimisches Obst in die deutsche Küche. Der Aufguss greift die vertraute Kombination von Apfel und Zimt aus der Adventsbäckerei auf.',
    'Fisch die Nelken heraus und leg die weichen Spalten aufs Frühstücksporridge. Zum Wegwerfen sind sie zu lecker!'),
];
