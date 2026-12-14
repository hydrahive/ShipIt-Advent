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
];
