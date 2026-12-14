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
];
