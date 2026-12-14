import type { Rezept } from '../../core/types.ts';
import { kategorie, ofen, zeit, z } from './hilfe.ts';

const dessert = kategorie('suesses');
const reiscreme = [
  zeit('Rundkornreis mit Milch, Salz und Vanille unter Rühren aufkochen. Bei kleinster Hitze halb zugedeckt weich köcheln. Oft umrühren, zum Schluss den Zucker einrühren.',35,'Milchreis garen','kochen'),
  zeit('Reis flach in eine saubere Schale streichen, im kalten Wasserbad rasch abkühlen und abgedeckt im Kühlschrank ganz kalt werden lassen.',90,'Reis kühlen','kuehlen'),
];
const milchreis = () => [z('milchreis',100),z('milch',600,'ml'),z('salz',1,'prise'),z('vanille',0.5,'tl'),z('zucker',35),z('sahne',200,'ml')];
export const REZEPTE: Rezept[] = [
  dessert('risalamande',{land:'dk'},'Risalamande','Dänische Mandelreiscreme mit warmer Kirschsoße',6,1,0,
    [...milchreis(),z('mandelkerne',65),z('sauerkirschen',300,'g','Soße'),z('wasser',80,'ml','Soße'),z('zucker',30,'g','Soße'),z('mais',8,'g','Soße')],
    [...reiscreme,
     zeit('Mandeln fein hacken. Reis mit einem Löffel lockern, Mandeln einrühren. Kalte Sahne steif schlagen, unterheben und die Creme wieder kalt stellen.',8,'Creme vollenden'),
     zeit('Stärke mit etwas kaltem Wasser glatt rühren. Kirschen mit übrigem Wasser und Soßenzucker aufkochen, Stärke einrühren und eine Minute sprudelnd kochen. Warm zur kalten Creme reichen.',9,'Kirschen binden','kochen')],
    'Ris à la mande, Mandeln, Milchreis, Kirschsauce, Heiligabend',
    'In Dänemark versteckt man an Weihnachten oft eine ganze Mandel in der Risalamande. Wer sie findet, bekommt die Mandelgabe, ein kleines Geschenk.',
    'Bei kleinen Gästen lieber alle Mandeln fein hacken und das Geschenk unter einem Teller verstecken!'),

  dessert('riz-a-la-malta',{land:'no'},'Riz à la Malta','Nordische Sahnecreme mit Reis und Orangen',6,1,0,
    [...milchreis(),z('orange',3,'stk')],
    [...reiscreme,
     zeit('Orangen samt weißer Haut schälen. Filets zwischen den Häutchen herausschneiden, in kleine Stücke teilen und abtropfen lassen.',10,'Orangen filetieren'),
     zeit('Reis glatt rühren. Sahne steif schlagen und in zwei Portionen unterheben. Die Hälfte der Orangen locker einarbeiten, den Rest auf die Gläser verteilen. Kühl servieren.',7,'Sahne unterheben')],
    'Riskrem, Ris à la Malta, Apelsinris, Orangenreis, Skandinavien',
    'In Norwegen heißt das Weihnachtsdessert aus Reisbrei und Schlagsahne Riskrem und wird häufig mit roter Fruchtsoße gegessen. Der Name Ris à la Malta ist in Schweden gebräuchlich. Diese nordische Variante kombiniert die Creme mit Orangen.',
    'Lass die Orangen im Sieb warten. Sonst schwimmt dein Reis im Weihnachtssee!'),

  dessert('pavlova',{land:'au'},'Pavlova','Baisernest mit Kiwi, Passionsfrucht und Sahne',8,2,1,
    [z('eiweiss',4,'stk','Baiser','aus Eiern'),z('zucker',230),z('mais',8),z('saft',1,'tl'),z('sahne',250,'ml'),z('kiwi',180),z('passionsfrucht',3,'stk')],
    [zeit('Eiweiß in einer fettfreien Schüssel schaumig schlagen. Zucker löffelweise einrieseln lassen und weiterschlagen, bis der Schnee fest glänzt und keine Körnchen mehr spürbar sind.',10,'Baiser schlagen'),
     zeit('Stärke und Zitronensaft unterheben. Auf Backpapier einen etwa 20 cm breiten Kreis aufhäufen, den Rand hochziehen und die Mitte leicht eindrücken.',5,'Nest formen'),
     ofen(110,90,'Das Baiser auf der unteren mittleren Schiene trocknen, bis es außen fest und noch hell ist.'),
     zeit('Ofen abschalten. Die Pavlova bei geschlossener Tür vollständig abkühlen lassen.',120,'Baiser abkühlen','ruhen'),
     zeit('Kiwi schälen und schneiden, Passionsfruchtmark auslöffeln. Kalte Sahne steif schlagen, in die Mulde geben und mit den Früchten belegen. Sofort anschneiden.',8,'Belegen')],
    'Baisertorte, Meringue, Sommerweihnachten, Maracuja',
    'In Australien fällt Weihnachten in den Sommer, und Pavlova wird gern mit frischem Obst serviert. Auch Neuseeland beansprucht die nach der Tänzerin Anna Pawlowa benannte Süßspeise für sich.',
    'Risse im Baiser? Sag einfach, das sind kleine Täler für die Sahne!'),

  dessert('tiramisu-weihnacht',{land:'it'},'Weihnachts-Tiramisu mit Spekulatius','Festliche Variante mit Espresso und Mascarpone',6,1,0,
    [z('espresso',150,'ml'),z('spekulatiuskekse',200),z('mascarpone',250),z('sahne',200,'ml'),z('puder',40),z('kakao',10)],
    [zeit('Espresso brühen und in einem flachen Teller abkühlen lassen.',15,'Espresso abkühlen','ruhen'),
     zeit('Mascarpone mit Puderzucker kurz glatt rühren. Sahne steif schlagen und vorsichtig unterziehen.',6,'Mascarponecreme'),
     zeit('Die Hälfte der Kekse in eine kleine Form legen, mit der Hälfte des Kaffees bepinseln und mit der halben Creme bedecken. Die Schichten wiederholen.',8,'Schichten'),
     zeit('Abgedeckt im Kühlschrank durchziehen lassen. Kurz vor dem Servieren den Kakao fein darübersieben.',240,'Tiramisu kühlen','kuehlen')],
    'Tiramisù, Schichtdessert, Kaffee, Weihnachtscreme',
    'Für italienisches Tiramisù werden meist Löffelbiskuits in Kaffee getaucht und mit Mascarponecreme geschichtet. Hier ersetzen winterliche Gewürzkekse die Biskuits, und die Creme kommt ohne rohes Ei aus.',
    'Stäube den Kakao durch ein Teesieb. Beim ersten Löffel bitte nicht pusten!'),
];
