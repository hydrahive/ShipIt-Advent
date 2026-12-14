import type { Rezept } from '../../core/types.ts';
import { kategorie, ofen, zeit, z } from './hilfe.ts';

const keks = kategorie('plaetzchen');
const mehl = (gramm:number) => z('weizenmehl-405',gramm);
const kalt = (min:number) => zeit('Den Teig flach drücken, abdecken und im Kühlschrank fest werden lassen.',min,'Teig kühlen','kuehlen');
const gewuerze = [z('zimt',2,'tl'),z('ingwerpulver',1,'tl'),z('nelkenpulver',0.5,'tl')];

export const REZEPTE: Rezept[] = [
  keks('basler-brunsli',{land:'ch',region:'Basel'},'Basler Brunsli','Dunkle Mandelsterne mit Zuckerrand',30,2,2,
    [z('mandeln',250),z('schokopur',100),z('kakao',1,'el'),z('zimt',0.5,'tl'),z('zucker',140),z('eiweiss',2,'stk')],
    [zeit('Schokolade fein reiben. Einen Esslöffel Zucker zum Ausrollen abnehmen, den Rest mit Mandeln, Kakao, Zimt und Schokolade mischen. Eiweiß leicht schaumig rühren und nach und nach zu einem formbaren Teig einarbeiten.',12,'Schokoladenteig'),
     zeit('Teig auf dem beiseitegestellten Zucker unter Backpapier 1 cm dick ausrollen. Sterne ausstechen und auf zwei Bleche mit Backpapier setzen.',15,'Sterne ausstechen'),
     zeit('Die Oberfläche im Kühlschrank offen antrocknen lassen.',120,'Brunsli trocknen','kuehlen'),
     ofen(220,6,'Die Bleche einzeln auf der mittleren Schiene backen. Die Ränder sollen fest sein, die Mitte noch weich. Auf dem Blech auskühlen lassen.')],
    'Brunsle, Schokolade, Guetzli, Mandelgebäck, ohne Mehl',
    'Brunsli gehören in Basel zu den Weihnachtsguetzli. Die dunkle Masse aus Mandeln und Schokolade wird nur kurz gebacken, damit der Kern weich bleibt.',
    'Leg die Schokolade vor dem Reiben kalt. Sonst schminkt sie dir die Finger!'),

  keks('pepparkakor',{land:'se'},'Pepparkakor','Hauchdünne schwedische Gewürzherzen',60,2,3,
    [mehl(350),z('margarine',125),z('braun',100),z('rueben',90),z('wasser',50,'ml'),z('natron',1,'tl'),...gewuerze],
    [zeit('Sirup mit braunem Zucker, Wasser und Gewürzen einmal aufkochen. Vom Herd nehmen und Margarine darin schmelzen.',6,'Gewürzsirup','kochen'),
     zeit('Die Mischung handwarm abkühlen lassen.',20,'Sirup abkühlen','ruhen'),
     zeit('Natron gründlich mit dem Mehl vermischen. Den Sirup einrühren und den weichen Teig kurz zusammenfügen.',5,'Teig mischen'),kalt(240),
     zeit('Portionsweise zwischen Backpapier nur 2 mm dick ausrollen. Herzen ausstechen und auf Backpapier verteilen.',25,'Herzen formen'),
     ofen(190,6,'Blechweise in der Mitte backen, bis die Ränder etwas dunkler werden. Auf einem Gitter knusprig auskühlen lassen.')],
    'Ingwerkekse, Pfefferkuchen, Lucia, Schweden, ohne Ei',
    'Zum schwedischen Luciafest werden neben Safrangebäck auch Pepparkakor gereicht. Die dünnen Kekse gibt es als Herzen, Figuren und kleine Schweinchen.',
    'Roll immer nur ein Stück aus und lass den Rest im Kühlschrank auf seinen Auftritt warten!'),

  keks('melomakarona',{land:'gr'},'Melomakarona','Orangenkekse mit Traubensirup statt Honig',28,2,2,
    [z('wasser',120,'ml','Sirup'),z('zucker',140,'g','Sirup'),z('traubensirup',60,'g','Sirup'),z('zimtstange',1,'stk','Sirup'),
     mehl(350),z('griess',60),z('olivenoel',170,'ml'),z('orangensaft',125,'ml'),z('orangenabrieb',2,'tl'),
     z('natron',0.5,'tl'),z('zimt',1,'tl'),z('nelkenpulver',1,'prise'),z('walnuss',70)],
    [zeit('Wasser mit Zucker und Zimtstange aufkochen und kurz köcheln. Vom Herd nehmen, Traubensirup einrühren und die Stange entfernen.',5,'Sirup kochen','kochen'),
     zeit('Sirup in einer flachen Schale vollständig abkühlen lassen.',45,'Sirup erkalten','ruhen'),
     zeit('Öl, Abrieb und gemahlene Gewürze verrühren. Natron im Saft aufschäumen lassen und zugeben. Mehl und Grieß nur kurz unterheben, bis alles gebunden ist.',6,'Ölteig'),
     zeit('Kleine Ovale formen, mit einer Gabel ein Muster eindrücken und auf Backpapier legen. Walnüsse fein hacken.',12,'Ovale prägen'),
     ofen(180,23,'Ein Blech nach dem anderen goldbraun backen. Die heißen Kekse jeweils gleich nach dem Backen in den kalten Sirup geben.'),
     zeit('Pro Keks etwa 15 Sekunden je Seite ziehen lassen. Mit einer Gabel herausheben, auf einem Gitter abtropfen lassen und mit Walnüssen bestreuen.',14,'Eintauchen und bestreuen')],
    'Petimezi, Orange, Walnüsse, Sirupgebäck, ohne Ei',
    'Melomakarona stehen in Griechenland zur Weihnachtszeit neben Kourabiedes auf dem Tisch. Üblich ist Honigsirup; hier übernimmt der griechische Traubensirup Petimezi die Süße des Honigs.',
    'Knete nicht wie ein Brotbäcker! Sobald der Teig hält, haben die Elfenhände Pause.'),

  keks('kourabiedes',{land:'gr'},'Kourabiedes','Buttergebäck mit gerösteten Mandeln und Weinbrand',32,2,2,
    [z('mandelkerne',100),z('butter',225),z('puder',65,'g','Teig'),z('vanille',0.5,'tl'),z('weinbrand',1,'el'),
     mehl(350),z('backpulver',0.5,'tl'),z('puder',100,'g','Zum Bestäuben')],
    [zeit('Mandeln in einer trockenen Pfanne unter Rühren hell anrösten. Auf einen Teller geben, auskühlen lassen und grob hacken.',8,'Mandeln rösten','kochen'),
     zeit('Weiche Butter und Puderzucker für den Teig mit dem Handrührgerät sehr hell und luftig schlagen. Vanille und Weinbrand unterrühren.',10,'Butter aufschlagen'),
     zeit('Mehl und Backpulver mischen, mit den Mandeln kurz einarbeiten. Kleine Kugeln formen, auf Backpapier setzen und oben leicht eindrücken.',15,'Kugeln formen'),
     ofen(170,20,'Blechweise auf mittlerer Schiene backen, bis die Unterseiten hellgolden sind.'),
     zeit('Auf dem Blech abkühlen lassen. Einen Teil des übrigen Puderzuckers auf eine Platte sieben, Kekse daraufsetzen und den Rest darüberstäuben.',30,'Gebäck abkühlen','ruhen')],
    'Kourabies, Mandelkekse, Puderzucker, Brandy, ohne Ei',
    'Kourabiedes sind in Griechenland ein festliches Buttergebäck. Zu Weihnachten verschwinden sie fast unter einer dicken Schicht Puderzucker.',
    'Siebe den Schnee erst auf die kalten Hügel, sonst gibt es Tauwetter!'),

  keks('polvorones',{land:'es',region:'Andalusien'},'Polvorones','Spanische Schmalztaler mit geröstetem Mehl',24,2,1,
    [mehl(300),z('mandeln',100),z('schmalz',155),z('puder',110),z('zimt',1,'tl'),z('salz',1,'prise')],
    [ofen(150,25,'Mehl flach auf einem Blech verteilen und unter mehrmaligem Wenden leicht beige rösten. Nach 15 Minuten die Mandeln untermischen.'),
     zeit('Mehl und Mandeln auf einer großen Platte vollständig auskühlen lassen.',40,'Röstmehl abkühlen','ruhen'),
     zeit('Einen Esslöffel Puderzucker abnehmen. Übrigen Zucker mit Zimt, Salz und weichem Schmalz verrühren. Röstmehl und Mandeln zugeben und die krümelige Masse mit den Händen zusammendrücken.',10,'Teig zusammenfügen'),
     zeit('Zwischen Backpapier 1,5 cm dick ausrollen. Mit einem Glas kleine Kreise ausstechen und auf das mit Backpapier belegte Blech setzen.',12,'Taler ausstechen'),
     ofen(180,14,'Auf mittlerer Schiene hellbraun backen. Erst ganz ausgekühlt vom Blech lösen und mit dem restlichen Puderzucker bestäuben.')],
    'Mantecados, Schmalzgebäck, Andalusien, Zimt, ohne Ei',
    'In Andalusien werden Polvorones zur Weihnachtszeit oft einzeln in Papier gewickelt. Ihr Name erinnert an das spanische Wort polvo für Staub und an die mürbe Konsistenz.',
    'Ein warmer Polvorón zerbröselt schon beim Anschauen. Lass deinen Pfannenwender noch liegen!'),

  keks('ricciarelli',{land:'it',region:'Siena'},'Ricciarelli','Weiche Mandelrauten mit Orangenabrieb',24,2,1,
    [z('mandeln',250,'g','Teig','blanchiert, fein gemahlen'),z('eiweiss',2,'stk'),z('puder',160,'g','Teig'),
     z('orangenabrieb',2,'tl'),z('saft',1,'tl'),z('puder',50,'g','Mantel')],
    [zeit('Eiweiß mit Zitronensaft nur leicht schaumig schlagen. Abrieb, Mandeln und gesiebten Puderzucker für den Teig untermischen, bis eine klebrige Paste entsteht.',8,'Mandelpaste'),kalt(480),
     zeit('Mit Puderzucker für den Mantel eine Rolle formen, in gleich große Stücke schneiden und zu flachen, an den Enden spitzen Ovalen drücken. Dick in Puderzucker wenden und auf Backpapier setzen.',15,'Rauten formen'),
     ofen(150,18,'Auf der mittleren Schiene backen, bis die Oberfläche aufreißt. Die Mitte bleibt weich. Auf dem Blech auskühlen lassen.')],
    'Toskana, Mandelgebäck, Orange, ohne Mehl, Siena',
    'Ricciarelli sind eine Spezialität aus Siena in der Toskana. Der helle Zuckermantel und die längliche Rautenform sind typisch für dieses Weihnachtsgebäck.',
    'Drück die Rauten vor dem Backen seitlich etwas zusammen. Die kleinen Risse werden dein Schneemuster!'),
];
