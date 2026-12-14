import type { Rezept } from '../../core/types.ts';
import { kategorie, zeit, z } from './hilfe.ts';
const tasse = kategorie('getraenke');
export const REZEPTE: Rezept[] = [
  tasse('kinderpunsch',{land:'de'},'Kinderpunsch','Alkoholfreier Apfel-Orangen-Punsch',4,1,0,
    [z('tee',400,'ml'),z('apfelsaft',400,'ml'),z('orangensaft',200,'ml'),z('zimtstange',1,'stk'),z('anis',1,'stk'),z('nelken',3,'stk')],
    [zeit('Tee mit beiden Säften und den ganzen Gewürzen in einem Topf bis kurz vor den Siedepunkt erhitzen.',6,'Punsch erhitzen','kochen'),
     zeit('Vom Herd nehmen und zugedeckt ziehen lassen. Durch ein feines Sieb abgießen und für Kinder lauwarm abkühlen lassen.',15,'Gewürze ziehen','ruhen')],
    'Glühwein alkoholfrei, Früchtetee, Apfelpunsch, Weihnachtsmarkt, ohne Zuckerzusatz','Auf Weihnachtsmärkten wird Kinderpunsch als alkoholfreie Alternative zu Glühwein ausgeschenkt. Die Gewürze ziehen hier in Tee und Fruchtsaft.',
    'Pack die Gewürze in ein Teesieb, dann muss keiner nach Nelken tauchen!'),
  tasse('heisse-schokolade',{land:'de'},'Heiße Schokolade','Dunkler Trinkkakao mit Zimt',4,1,0,
    [z('milch',800,'ml'),z('schokolade',120),z('kakao',2,'el'),z('zimt',0.5,'tl'),z('vanillezucker',1,'pck'),z('salz',1,'prise')],
    [zeit('Schokolade fein hacken. Kakao mit etwas kalter Milch glatt rühren, dann übrige Milch, Zimt, Salz und Vanillezucker zugeben.',5,'Kakao anrühren'),
     zeit('Unter Rühren erhitzen, nicht kochen. Vom Herd nehmen und die Schokolade darin schmelzen.',6,'Schokolade schmelzen','kochen'),
     zeit('Mit dem Schneebesen schaumig schlagen und in vorgewärmte Becher füllen.',1,'Aufschäumen')],
    'Heißer Kakao, Trinkschokolade, Schoki, Advent, Wintergetränk','Kakao wurde in Mittelamerika schon lange vor der Schokoladentafel als Getränk genossen. Die Kombination mit Milch und Zucker wurde später in Europa beliebt.',
    'Rühr in einer Acht über den Topfboden, damit kein Schokozwerg anbrennt!'),
];
