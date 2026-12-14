import type { Rezept } from '../../core/types.ts';

import { kategorie, ofen, zeit, z } from './hilfe.ts';

const fest = kategorie('festessen');
const salz = (tl:number) => z('salz',tl,'tl');
const zw = (n:number) => z('zwiebel',n,'stk');
const kn = (n:number) => z('knoblauch',n,'stk');
const oel = (el:number) => z('oel',el,'el');
const pfeffer = () => z('pfeffer',0.5,'tl');
const bruehe = (ml:number) => z('bruehe',ml,'ml');
const kochen = (text:string,min:number,name:string) => zeit(text,min,name,'kochen');
const ruhen = (min:number) => zeit('Locker abgedeckt ruhen lassen, dann aufschneiden.',min,'Braten ruhen lassen','ruhen');

export const REZEPTE: Rezept[] = [
  fest('weihnachtsgans',{land:'de'},'Weihnachtsgans','Mit Apfel und Beifuß',6,3,1,
    [z('gans',4000),salz(4),pfeffer(),z('beifuss',2),z('apfel',2,'stk'),zw(2),z('wasser',500,'ml')],
    [zeit('Äpfel entkernen, mit Zwiebeln vierteln. Innereien entfernen, Gans trocken tupfen, innen und außen mit Salz, Pfeffer und Beifuß würzen. Obst und Zwiebeln im Bräter verteilen, Gans mit Brust nach unten darauflegen. Wasser angießen.',20,'Gans vorbereiten'),
     ofen(160,120,'Offen braten. Den Boden stets feucht halten und überschüssiges Fett abschöpfen.'),
     ofen(160,100,'Vorsichtig auf den Rücken drehen und weiterbraten. Mit dem Sud begießen.'),
     ofen(210,20,'Haut knusprig bräunen. Insgesamt etwa eine Stunde pro kg rechnen. Brust und Keule am dicksten Punkt fern vom Knochen prüfen: mindestens 75 °C, Keule besser 80 °C. Falls nötig bei 160 °C nachgaren.'),ruhen(15)],
    'Gänsebraten, Festbraten','In Deutschland kommt die Gans vielerorts am ersten Weihnachtsfeiertag auf den Tisch. Zu ihrem kräftigen Bratensaft passen Rotkohl und Klöße.',
    'Einmal wenden ist genug Sport! Hol dir dafür ein zweites Paar Hände.'),

  fest('karpfen-blau',{land:'cz'},'Karpfen blau','Böhmische Variante im sauren Sud',4,2,0,
    [z('karpfen',1200),z('wasser',2000,'ml'),z('essig',150,'ml'),zw(1),z('moehre',150),salz(3),z('butter',60),z('petersilie',15)],
    [kochen('Zwiebel und Möhre in Scheiben schneiden. Mit Wasser, Salz und zwei Dritteln des Essigs in einem breiten Topf aufkochen und köcheln.',15,'Wurzelsud'),
     zeit('Fisch nur an den Schnittflächen anfassen, die Haut nicht abreiben. Auf einer Platte mit dem restlichen heißen Essig übergießen.',4,'Blaufärben'),
     kochen('Etwa 3 cm dicke Stücke im Sud knapp unter dem Siedepunkt ziehen lassen, bis der Kern mindestens 70 °C für zwei Minuten erreicht. Ausheben, auf Gräten achten. Mit zerlassener Butter und gehackter Petersilie servieren.',20,'Karpfen pochieren')],
    'Kapr na modro, Süßwasserfisch','Karpfen gehört in Tschechien zum Heiligabend. Neben dem verbreiteten panierten Fisch kennt die böhmische Küche auch die blaue Zubereitung in Essigsud.',
    'Finger weg vom Küchentuch! Die Schleimschicht macht den blauen Schimmer.'),

  fest('kartoffelsalat-heiligabend',{land:'de'},'Kartoffelsalat mit Würstchen','Lauwarmer Brühesalat zum Heiligabend',4,1,0,
    [z('festkochend',1000),zw(1),bruehe(200),z('essig',3,'el'),z('senf',1,'el'),oel(3),salz(0.5),pfeffer(),z('wiener',480)],
    [kochen('Kartoffeln mit Schale ab dem Aufkochen weich garen und abgießen.',25,'Pellkartoffeln'),
     zeit('Warm pellen und in Scheiben schneiden. Zwiebel fein würfeln.',12,'Kartoffeln schneiden'),
     kochen('Zwiebel in der Brühe aufkochen. Mit Essig, Senf, Salz und Pfeffer verrühren und heiß über die Scheiben gießen.',4,'Marinade'),
     zeit('Vorsichtig mischen und ziehen lassen. Erst danach das Öl unterheben.',20,'Salat ziehen lassen','ruhen'),
     kochen('Würstchen in heißem Wasser unter dem Siedepunkt durcherhitzen und zum Salat legen.',10,'Wiener wärmen')],
    'Heiligabend, Wiener, Erdäpfelsalat','Viele deutsche Familien essen vor der Bescherung Kartoffelsalat mit Würstchen. Die warme Marinade mit Brühe ist vor allem im Süden beliebt.',
    'Die Schüssel sanft schwenken. Wir wollen Salat, keinen Kartoffelstampf!'),

  fest('roast-turkey',{land:'gb'},'Roast Turkey','Britischer Truthahn mit Thymianbutter',8,2,1,
    [z('pute',4500),z('butter',90),z('thymian',2,'tl'),salz(4),pfeffer(),zw(2),z('moehre',250),bruehe(400)],
    [zeit('Grob geschnittenes Gemüse in einen Bräter geben. Pute von Innereien befreien, trocken tupfen und mit der Brust nach oben daraufsetzen. Weiche Butter mit Thymian, Salz und Pfeffer mischen und unter und auf der Brusthaut verteilen.',20,'Pute würzen'),
     ofen(180,150,'Brühe angießen. Ungefüllt locker mit Folie bedeckt braten. Boden feucht halten.'),
     ofen(180,35,'Folie abnehmen und goldbraun braten. Brust und Keulen am dicksten Punkt abseits der Knochen messen: mindestens 75 °C, an der Keule gern 80 °C. Bei Bedarf länger garen.'),ruhen(30)],
    'Christmas dinner, Truthahn','In Großbritannien ist der Truthahn ein beliebter Mittelpunkt des Christmas Dinner am 25. Dezember. Dazu reicht man oft Röstkartoffeln und Rosenkohl.',
    'Die Ruhepause gehört den Beilagen. Jetzt ist der Ofen wieder frei!'),

  fest('beef-wellington',{land:'gb'},'Beef Wellington','Rinderfilet im goldenen Butterblätterteig',6,3,1,
    [z('rinderfilet',900),oel(1),salz(1),pfeffer(),z('senf',1,'el'),z('pilze',500),z('parmaschinken',120),z('blaetterteig',375),z('ei',1,'stk')],
    [kochen('Filet von etwa 8 cm Durchmesser salzen und pfeffern. Im heißen Öl rundum samt Enden scharf anbraten. Mit Senf bestreichen und kalt stellen.',6,'Filet anbraten'),
     kochen('Pilze sehr fein hacken und in einer weiten Pfanne unter Rühren braten, bis die Masse ganz trocken ist.',18,'Pilze eindampfen'),
     zeit('Pilze flach ausgebreitet im Kühlschrank abkühlen lassen.',30,'Duxelles kühlen','kuehlen'),
     zeit('Schinkenscheiben überlappend auslegen, Pilze aufstreichen und das Filet darin einrollen. In dünn ausgerollten Blätterteig hüllen, Ränder mit verquirltem Ei verkleben. Naht nach unten legen.',15,'Filet einwickeln'),
     zeit('Paket kalt stellen, dann mit Ei bepinseln und oben zwei Dampflöcher einschneiden.',20,'Teig festigen','kuehlen'),
     ofen(200,40,'Goldbraun backen. Beim ganzen Filetstück 63 °C im Kern anstreben, bei Bedarf länger backen. Für Risikogruppen mindestens 70 °C für zwei Minuten.'),ruhen(10)],
    'Filet im Teig, Duxelles','Das Filet im Teigmantel ist ein britischer Festtagsklassiker. Woher der Name Wellington kommt, ist nicht eindeutig geklärt.',
    'Zieh eine Spur durch die Pilze. Läuft Saft hinein, ist die Pfanne noch nicht entlassen!'),

  fest('tamales',{land:'mx'},'Tamales','Maispäckchen mit Huhn in roter Sauce',6,2,0,
    [z('maisblaetter',14,'stk'),z('masa',350),z('schmalz',120),bruehe(450),z('backpulver',5),salz(1),z('huhn',450),z('passata',250),kn(2),z('chili',3)],
    [zeit('Blätter in heißem Wasser mit einem Teller beschweren und biegsam werden lassen.',30,'Blätter einweichen','ruhen'),
     kochen('Huhn in kleinen Stücken mit Tomaten, zerdrücktem Knoblauch, Chili und der Hälfte des Salzes sanft schmoren. Bei mindestens 75 °C Kerntemperatur zerzupfen und die Sauce dick einkochen.',25,'Füllung schmoren'),
     zeit('Schmalz schaumig schlagen. Maismehl, Backpulver und restliches Salz einarbeiten, Brühe nach und nach bis zur Konsistenz weicher Butter einrühren.',10,'Masa schlagen'),
     zeit('Je Portion zwei große Blätter abtupfen. Teig dünn auf die breite Hälfte streichen, Füllung mittig auflegen. Seiten darüberklappen, Spitze hochfalten und mit Streifen der Reserveblätter binden.',25,'Tamales wickeln'),
     kochen('Aufrecht mit Öffnung nach oben im Dämpfeinsatz zugedeckt über siedendem Wasser garen. Wasser nachfüllen. Löst sich das Blatt nicht sauber, weiterdämpfen.',75,'Tamales dämpfen'),
     zeit('Setzen lassen und zum Essen auswickeln.',10,'Masa festigen','ruhen')],
    'Masa harina, Nochebuena, Maisteig','In Mexiko finden sich zur Weihnachtszeit Familien zum gemeinsamen Wickeln der Tamales zusammen. Je nach Region dienen Mais- oder Bananenblätter als Hülle.',
    'Die zerrissenen Blätter sind kein Ausschuss. Sie liefern das Geschenkband!'),

  fest('bacalhau',{land:'pt'},'Bacalhau da Consoada','Gewässerter Kabeljau mit Kohl, Ei und Knoblauchöl',4,1,0,
    [z('bacalhau',800),z('festkochend',800),z('kohl',600),z('ei',4,'stk'),kn(5),z('olivenoel',80,'ml')],
    [kochen('Nur fertig entsalzenen Fisch verwenden. Geschälte, halbierte Kartoffeln in Wasser aufkochen und vorgaren.',12,'Kartoffeln vorgaren'),
     kochen('Kohl in Streifen dazugeben und beides weich garen. Gleichzeitig Eier separat hart kochen, abschrecken und pellen.',10,'Gemüse und Eier'),
     kochen('Fischstücke von etwa 3 cm Dicke in frischem heißem Wasser knapp unter dem Siedepunkt ziehen lassen, bis sie leicht zerfallen und im Kern zwei Minuten 70 °C erreichen. Abtropfen und entgräten.',15,'Fisch pochieren'),
     kochen('Knoblauchscheiben im Öl sanft hellgolden erwärmen. Gemüse, Fisch und halbierte Eier damit beträufeln.',4,'Knoblauchöl')],
    'Consoada, Salzkabeljau, Natal','Consoada heißt das portugiesische Essen am Heiligabend. Aus den Resten von Fisch, Kartoffeln und Kohl entsteht am nächsten Tag oft die Roupa Velha.',
    'Erst kosten, dann den Salzstreuer suchen. Der Fisch hat meist schon genug mitgebracht.'),

  fest('pierogi',{land:'pl'},'Pierogi ruskie','Teigtaschen mit Kartoffeln und Twaróg',4,2,0,
    [z('weizenmehl-405',350),z('ei',1,'stk'),z('wasser',150,'ml'),salz(2),z('kartoffeln',400),z('quark',200),zw(2),z('butter',50),pfeffer()],
    [kochen('Geschälte Kartoffelwürfel in Wasser weich kochen, abgießen und trocken stampfen.',20,'Kartoffeln kochen'),
     zeit('Etwas Mehl zum Ausrollen abnehmen. Rest mit Ei, lauwarmem Wasser und der Hälfte des Salzes glatt kneten.',8,'Teig kneten'),
     zeit('Zugedeckt entspannen lassen.',25,'Teigruhe','ruhen'),
     kochen('Zwiebelwürfel in Butter goldbraun braten. Die Hälfte mit Kartoffeln, zerbröseltem Käse, übrigem Salz und Pfeffer mischen.',10,'Zwiebeln rösten'),
     zeit('Teig auf Mehl 2 mm dünn ausrollen, Kreise von 9 cm ausstechen. Je einen gehäuften Teelöffel Füllung daraufsetzen, halbmondförmig schließen und festdrücken.',35,'Pierogi formen'),
     kochen('In drei Chargen in siedendem Wasser garen, je drei Minuten nach dem Aufsteigen herausheben. Mit übriger Zwiebelbutter servieren.',15,'Pierogi ziehen lassen')],
    'Wigilia, Piroggen, Kartoffelteigtaschen','Bei der polnischen Wigilia sind fleischlose Pierogi beliebt. Neben der klassischen Festfüllung aus Kraut und Pilzen gibt es die Variante ruskie mit Kartoffeln und weißem Käse.',
    'Lass den Rand mehlfrei. Sonst geht das Päckchen schon im Topf auf!'),

  fest('barszcz',{land:'pl'},'Barszcz mit Uszka','Klare Rote-Bete-Suppe mit kleinen Pilzohren',4,3,0,
    [z('bete',700),bruehe(1400),kn(2),z('essig',2,'el'),z('weizenmehl-405',150),z('wasser',75,'ml'),oel(2),zw(1),z('pilze',250),salz(1),pfeffer()],
    [zeit('Mehl mit warmem Wasser, der Hälfte des Öls und etwas Salz geschmeidig kneten. Zugedeckt beiseitestellen. Bete schälen und dünn hobeln.',15,'Teig und Bete'),
     kochen('Bete mit Knoblauch in der Brühe zugedeckt leise ziehen lassen. Durch ein feines Sieb gießen und mit Essig abschmecken.',40,'Barszcz ziehen lassen'),
     kochen('Pilze und Zwiebel sehr fein hacken, im übrigen Öl trocken braten. Mit restlichem Salz und Pfeffer würzen und abkühlen lassen.',15,'Pilzfüllung'),
     zeit('Teig hauchdünn ausrollen, in 5 cm große Quadrate schneiden. Je eine kleine Portion Pilze in die Mitte setzen. Zum Dreieck falten, Ränder festdrücken und die zwei äußeren Ecken um den Finger zusammenführen.',30,'Ohren falten'),
     kochen('Uszka in zwei Portionen in siedendem Wasser etwa zwei Minuten nach dem Aufsteigen herausheben. Auf Teller verteilen und mit der wieder erhitzten Suppe übergießen.',10,'Uszka garen')],
    'Barszcz czerwony, Wigilia, Pilztaschen','An Heiligabend beginnt das polnische Festmenü vielerorts mit rotem Barszcz. Die gefalteten Teigtaschen heißen Uszka, auf Deutsch Öhrchen.',
    'Bade die Öhrchen extra. Mehliges Kochwasser trübt den roten Spiegel!'),

  fest('janssons-frestelse',{land:'se'},'Janssons frestelse','Kartoffelgratin mit schwedischen Gewürzsprotten',6,1,1,
    [z('festkochend',1000),zw(2),z('butter',40),z('sprotten',150),z('sahne',400,'ml'),z('broesel',30)],
    [kochen('Zwiebeln in dünne Halbringe schneiden und in der Hälfte der Butter glasig dünsten.',8,'Zwiebeln dünsten'),
     zeit('Kartoffeln schälen und in feine Stifte schneiden. Abwechselnd mit Zwiebeln und abgetropften Sprottenfilets in eine flache Form schichten. Mit Kartoffeln abschließen. Etwas Lake mit Sahne angießen, Brösel und übrige Butterflöckchen darauf verteilen.',20,'Gratin schichten'),
     ofen(190,60,'Goldbraun backen, bis die Stifte weich sind und die Sahne bindet. Bei Bedarf abdecken.')],
    'Julbord, Janssons Versuchung, Auflauf','Janssons Versuchung gehört zu den warmen Speisen am schwedischen Julbord. Schwedische Ansjovis sind süßwürzig eingelegte Sprotten und keine mediterranen Sardellen.',
    'Lass den Salzstreuer im Schrank. Die Lake übernimmt seine Schicht!'),

  fest('pinnekjott',{land:'no',region:'Westnorwegen'},'Pinnekjøtt','Gedämpfte Lammrippen mit Steckrübenstampf',4,2,0,
    [z('lammrippen',1600),z('steckruebe',800),z('kartoffeln',300),z('butter',50),pfeffer()],
    [zeit('Einzelne Rippen vollständig mit kaltem Wasser bedecken und im Kühlschrank nach Packungsangabe entsalzen. Zwischendurch Wasser wechseln.',1440,'Rippen wässern','kuehlen'),
     kochen('Abgetropfte Rippen auf einen Dämpfeinsatz über siedendem Wasser schichten. Zugedeckt dämpfen und regelmäßig heißes Wasser nachfüllen.',150,'Rippen dämpfen'),
     kochen('Rippen weiterdämpfen, bis sich das Fleisch leicht vom Knochen löst und etwa 90 °C im Kern erreicht. Währenddessen Steckrübe und Kartoffeln schälen, klein würfeln und in Wasser weich kochen.',30,'Gemüse und Endgare'),
     zeit('Gemüse abgießen, mit Butter und Pfeffer stampfen. Mit etwas heißem Dämpfsud abschmecken und zu den Rippen reichen.',5,'Rüben stampfen')],
    'Julemiddag, Lamm, Kålrabistappe','Besonders im Westen Norwegens sind getrocknete Lammrippen ein Weihnachtsessen. Traditionell halten Birkenstäbchen das Fleisch über dem Wasser.',
    'Schreib das Wässern auf den gestrigen Wunschzettel – besser noch gleich in den Kalender!'),

  fest('lasagne-natale',{land:'it',region:'Emilia-Romagna'},'Lasagne di Natale','Mit Rinderragù und Muskat-Béchamel',6,2,1,
    [z('lasagne',250),z('hack',500),zw(1),z('moehre',120),z('olivenoel',2,'el'),z('passata',600),bruehe(200),z('butter',60),z('weizenmehl-405',60),z('milch',750,'ml'),z('muskat',2,'prise'),salz(1),z('parmesan',100)],
    [kochen('Zwiebel und Möhre fein würfeln, im Öl anschwitzen. Hack dazugeben und krümelig braun braten.',12,'Ragù anbraten'),
     kochen('Tomaten und Brühe angießen, halb zugedeckt sämig köcheln. Gelegentlich umrühren. Das Hack muss mindestens zwei Minuten 70 °C erreichen.',60,'Ragù schmoren'),
     kochen('Butter zerlassen, Mehl darin hell anschwitzen. Milch nach und nach mit dem Schneebesen einrühren. Unter Rühren einige Minuten köcheln und mit Muskat und Salz würzen.',10,'Béchamel kochen'),
     zeit('Etwas Ragù in einer Form von 20 × 30 cm verteilen. Nudelplatten, Ragù, Béchamel und Parmesan abwechselnd einschichten. Oben alle Ecken gut mit Sauce und Käse bedecken.',10,'Lasagne schichten'),
     ofen(180,40,'Backen, bis die Nudeln weich sind und die Oberfläche goldbraun ist.'),ruhen(10)],
    'Pasta al forno, Natale, Ragù','In der Emilia-Romagna gehören gefüllte und geschichtete Nudeln zur Festküche. Familien bereiten das Ragù für die Weihnachtslasagne oft schon am Vortag zu.',
    'Teste mit einem dünnen Messer die Mitte. Eine knusprige Decke sagt nichts über harte Nudelplatten!'),
];
