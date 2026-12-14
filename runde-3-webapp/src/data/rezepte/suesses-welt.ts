import type { Rezept } from '../../core/types.ts';
import { kategorie, ofen, zeit, z } from './hilfe.ts';

const dessert = kategorie('suesses');
const reiscreme = [
  zeit('Rundkornreis mit Milch, Salz und Vanille unter Rühren aufkochen. Bei kleinster Hitze halb zugedeckt weich köcheln. Oft umrühren, zum Schluss den Zucker einrühren.',35,'Milchreis garen','kochen'),
  zeit('Reis flach in eine saubere Schale streichen, im kalten Wasserbad rasch abkühlen und abgedeckt im Kühlschrank ganz kalt werden lassen.',90,'Reis kühlen','kuehlen'),
];
const milchreis = () => [z('milchreis',100),z('milch',600,'ml'),z('salz',1,'prise'),z('vanille',0.5,'tl'),z('zucker',35),z('sahne',200,'ml')];
// Bei Konfekt entspricht eine Nährwertportion einem einzelnen Stück.
function konfekt(...args:Parameters<typeof dessert>): Rezept {
  const r = dessert(...args);
  return {...r, ergibt:{menge:r.stueck,einheit:"stueck"}};
}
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

  konfekt('turron',{land:'es',region:'Alicante'},'Turrón','Knackiger Mandelriegel nach Art von Alicante',24,3,1,
    [z('mandelkerne',300),z('honig',140),z('zucker',110),z('wasser',35,'ml'),z('pasteurisiertes-eiweiss',20),z('nougatoblate',10)],
    [zeit('Eine Form von 20 × 20 cm mit Backpapier und einer Lage Esspapier auslegen. Zweite Lage zuschneiden. Zuckerthermometer und standfeste Küchenmaschine bereithalten.',8,'Form vorbereiten'),
     ofen(150,12,'Ganze Mandeln auf einem Blech hellgolden rösten. Im ausgeschalteten Ofen warm halten.'),
     zeit('Honig, Zucker und Wasser im hohen Topf zunächst unter Rühren lösen, dann ohne Rühren bis 150 °C kochen. Die Temperatur entscheidet, nicht die Uhr. Kurz vorher das Eiweiß in der Maschine zu weichen Spitzen schlagen.',12,'Sirup bis 150 °C','kochen'),
     zeit('Den heißen Sirup bei mittlerer Geschwindigkeit in dünnem Strahl am Schüsselrand einlaufen lassen, nicht auf den Schneebesen. Kurz weiterschlagen, bis die Masse dick wird. Mit einem stabilen Spatel die warmen Mandeln einarbeiten.',3,'Mandelmasse binden'),
     zeit('Sofort in der Form verstreichen, mit Esspapier und Backpapier bedecken und mit einem Brett flach drücken. Vollständig erkalten lassen und mit einem stabilen Messer in kleine Riegel teilen.',240,'Turrón aushärten','ruhen')],
    'Turrón duro, Alicante, Honignougat, Mandelriegel, Weihnachten',
    'Turrón gehört in Spanien zum Weihnachtsfest. Beim harten Typ aus Alicante bleiben die Mandeln ganz, während sie für die weichere Art aus Jijona fein zerkleinert werden.',
    'Schneide das Esspapier vorher zu. Wenn der Sirup heiß ist, hat selbst die Elfenschere Feierabend!'),

  konfekt('torrone',{land:'it',region:'Lombardei'},'Torrone','Weicher weißer Nougat mit Pistazien und Orange',30,3,1,
    [z('mandelkerne',180),z('pistazien',80),z('honig',160),z('zucker',200),z('wasser',60,'ml'),z('pasteurisiertes-eiweiss',35),z('orangenabrieb',1,'tl'),z('nougatoblate',10)],
    [zeit('Eine Form von 20 × 20 cm mit Backpapier auskleiden. Esspapier für Boden und Deckel zuschneiden, Boden einlegen. Küchenmaschine und Zuckerthermometer bereitstellen.',8,'Form auslegen'),
     ofen(140,10,'Mandeln auf einem Blech erwärmen, Pistazien für die letzten fünf Minuten zugeben. Im abgeschalteten Ofen warm halten.'),
     zeit('Zucker mit Wasser im hohen Topf zu Sirup kochen. Bei 120 °C den Honig in einem zweiten Topf auf 120 °C erhitzen und das Eiweiß in der Maschine schaumig schlagen. Zuckersirup bis 143 °C weiterkochen; beide Töpfe beim Erreichen der Zieltemperatur vom Herd ziehen.',14,'Sirup und Honig','kochen'),
     zeit('Erst Honig, dann Zuckersirup in feinem Strahl bei laufender Maschine am Schüsselrand zum Eiweiß geben. Nicht auf den Schneebesen gießen. Schlagen, bis sich dicke Bänder bilden. Nüsse und Abrieb mit einem festen Spatel einarbeiten.',6,'Nougat schlagen'),
     zeit('Zwischen den Esspapierlagen in die Form drücken. Bei Zimmertemperatur über Nacht fest werden lassen. Mit einem leicht angewärmten trockenen Messer in kleine Stücke schneiden.',480,'Torrone festigen','ruhen')],
    'Torrone morbido, Cremona, weißer Nougat, Honig, Pistazie',
    'Im lombardischen Cremona wird Torrone in vielen Varianten angeboten. Zur Weihnachtszeit gibt es in Italien sowohl weiche als auch harte Riegel mit unterschiedlichen Nüssen.',
    'Halte die Kerne warm, sonst wird der Nougat mitten im Rühren zum Schneeblock!'),

  konfekt('marzipankartoffeln',{land:'de'},'Marzipankartoffeln','Kleine Kakaokugeln mit Rosenwasser',20,1,0,
    [z('marzipan',200),z('puder',50),z('rosenwasser',0.5,'tl'),z('kakao',10)],
    [zeit('Marzipan in Stücke zupfen. Puderzucker darübersieben und mit Rosenwasser rasch zu einer glatten Masse verkneten.',5,'Marzipan kneten'),
     zeit('Zu einer gleichmäßigen Rolle formen, in kleine Stücke teilen und zwischen den Handflächen leicht ovale Kartoffeln rollen.',10,'Kartoffeln rollen'),
     zeit('Kakao in eine Schüssel sieben, die Kugeln darin schwenken und den Überschuss in einem Sieb abklopfen. Mit einem Holzstäbchen kleine Augen eindrücken.',4,'Kakaomantel')],
    'Marzipan, Konfekt, Pralinen, Adventsteller',
    'Marzipankartoffeln sind eine beliebte Nascherei auf deutschen Weihnachtstellern. Die braune Kakaoschicht imitiert die Schale kleiner Kartoffeln.',
    'Schwenk die Kugeln in einer Dose mit Deckel. Braune Elfenmützen sind dieses Jahr nicht in Mode!'),

  konfekt('dominosteine',{land:'de',region:'Dresden'},'Dominosteine','Hausvariante mit Lebkuchen, Aprikose und Marzipan',36,3,1,
    [z('honig',85),z('butter',40),z('ei',1,'stk'),z('weizenmehl-405',130),z('kakao',8),z('lebkuchen',1,'tl'),z('backpulver',1,'tl'),
     z('konfituere',150,'g','Füllung','fest und fein passiert'),z('marzipan',200,'g','Füllung'),z('schokolade',350,'g','Überzug')],
    [zeit('Honig und Butter sanft schmelzen. Handwarm abkühlen lassen, Ei einrühren. Mehl, Kakao, Gewürz und Backpulver mischen, kurz unterrühren. In einer mit Papier ausgelegten Form von 18 × 18 cm glatt streichen.',12,'Lebkuchenteig'),
     ofen(175,15,'Auf mittlerer Schiene backen, bis am Holzstäbchen kein feuchter Teig haftet.'),
     zeit('Boden aus der Form heben und auf einem Gitter auskühlen lassen.',40,'Boden auskühlen','ruhen'),
     zeit('Konfitüre glatt rühren und auf dem Boden verteilen. Marzipan zwischen Backpapier passgenau ausrollen, auflegen und leicht andrücken.',10,'Schichten'),
     zeit('Die Platte abgedeckt kalt stellen. Mit einem scharfen Messer in sechs Reihen und sechs Spalten schneiden.',90,'Platte kühlen','kuehlen'),
     zeit('Schokolade hacken, zwei Drittel über warmem Wasser schmelzen. Abnehmen, übrige Schokolade einrühren. Würfel mit einer Gabel eintauchen, abtropfen lassen und auf Backpapier setzen.',30,'Würfel überziehen'),
     zeit('An einem kühlen Ort den Überzug fest werden lassen.',60,'Glasur festigen','ruhen')],
    'Lebkuchenwürfel, Schichtkonfekt, Aprikose, Schokolade',
    'Dominosteine stammen aus Dresden und verbinden Lebkuchen mit Fruchtfüllung unter einer Schokoladenhülle. In dieser Hausversion ersetzt feste Aprikosenkonfitüre die Geleeplatte.',
    'Wisch das Messer nach jedem Schnitt ab. Sonst malt die Aprikose Streifen ins Marzipan!'),
];
