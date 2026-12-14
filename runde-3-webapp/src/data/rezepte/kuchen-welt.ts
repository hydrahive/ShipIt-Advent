import type { Rezept } from '../../core/types.ts';
import { kategorie, ofen, zeit, z } from './hilfe.ts';

const kuchen = kategorie('kuchen-stollen');
const mehl = (g:number) => z('weizenmehl-405',g);
const ei = (anzahl:number) => z('ei',anzahl,'stk');
const hefe = () => z('hefe',1,'pck');
const salz = () => z('salz',0.5,'tl');
const gehen = (min:number) => zeit('Zugedeckt an einem warmen Ort bis zum doppelten Volumen gehen lassen.',min,'Teig gehen lassen','ruhen');
const gare = (min:number) => zeit('Locker abdecken und warm stellen, bis der Teig deutlich aufgegangen ist und auf leichten Druck langsam zurückfedert.',min,'Stückgare','ruhen');
const kuehlen = (min:number) => zeit('Auf einem Gitter vollständig auskühlen lassen.',min,'Auskühlen','kuehlen');

export const REZEPTE: Rezept[] = [
  kuchen('panettone',{land:'it',region:'Mailand'},'Panettone','Mailänder Hausvariante mit Hefevorteig',14,3,1,
    [mehl(400),hefe(),z('milch',120,'ml'),ei(2),z('zucker',80),salz(),z('butter',120),z('rosinen',100),z('orangeat',60),z('zitronat',30)],
    [zeit('Hefe mit lauwarmer Milch und einem Viertel des Mehls verrühren.',5,'Vorteig ansetzen'),
     zeit('Abgedeckt warm stehen lassen, bis der Vorteig kräftig blubbert.',45,'Vorteig reifen','ruhen'),
     zeit('Übriges Mehl, Eier, Zucker und Salz einkneten. Weiche Butter stückweise zugeben und kneten, bis sich der Teig dünn ausziehen lässt.',20,'Hauptteig'),gehen(120),
     zeit('Rosinen und gewürfelte Schalen einfalten. Rund formen und in eine hohe Papierform für 1 kg setzen.',8,'Früchte einfalten'),
     zeit('Zugedeckt warm bis knapp unter den Rand steigen lassen.',120,'Endgare','ruhen'),
     ofen(165,50,'Kreuzweise einritzen und im unteren Drittel bis 94 °C Kerntemperatur backen. Bei Bedarf abdecken.'),
     zeit('Zwei lange Metallspieße parallel knapp über dem Boden durchstecken und den Kuchen kopfüber stabil zwischen zwei hohen Töpfen auskühlen lassen.',360,'Hängend abkühlen','kuehlen')],
    'Hefeteig, Früchtebrot, Natale','Der hohe Früchtekuchen stammt aus Mailand. In Italien teilt man ihn an Weihnachten oft zum Abschluss des Festessens.',
    'Probier die Hängebrücke mit der leeren Form aus. Heißer Kuchen wartet nicht!'),

  kuchen('pandoro',{land:'it',region:'Verona'},'Pandoro','Vereinfachter Butterstern mit Vanilleschnee',12,3,1,
    [mehl(350),hefe(),ei(3),z('milch',60,'ml'),z('zucker',75),z('vanille',1,'tl'),salz(),z('butter',140),z('puder',25)],
    [zeit('Mehl, Hefe, Eier, lauwarme Milch, Zucker, Vanille und Salz elastisch kneten. Einen kleinen Teil Butter für die Form aufheben, den Rest weich in kleinen Stücken unterkneten.',20,'Butterteig'),gehen(120),
     zeit('Eine Pandoro-Sternform für 1 kg bis in alle Spitzen buttern. Teig straff rund formen und mit glatter Seite nach unten hineinlegen.',8,'Stern formen'),
     zeit('Abgedeckt warm gehen lassen, bis der Teig fast den Rand erreicht.',150,'Stern gehen lassen','ruhen'),
     ofen(165,45,'Im unteren Drittel backen, bis am Holzstäbchen kein Teig klebt. Bei starker Bräunung abdecken.'),
     zeit('In der Form ruhen lassen, dann vorsichtig stürzen.',15,'Stern lösen','ruhen'),kuehlen(90),
     zeit('Den ganzen Stern mit Puderzucker bestäuben.',2,'Schneedecke')],
    'Veroneser Stern, Hefekuchen, Natale','In Verona bäckt man das goldene Brot in einer hohen achtzackigen Form. Anders als beim Panettone bleibt die gelbe Krume meist frei von Früchten.',
    'Schneide den Stern quer und staple die Scheiben versetzt zu einem Tannenbaum.'),

  kuchen('buche-de-noel',{land:'fr'},'Bûche de Noël','Biskuitstamm mit dunkler Ganache',12,2,1,
    [ei(4),z('zucker',90),mehl(80),z('kakao',20),z('schokopur',250),z('sahne',250,'ml')],
    [zeit('Sahne bis zum ersten Aufwallen erhitzen, über die gehackte Schokolade gießen und glatt rühren. Bei Raumtemperatur streichfähig werden lassen.',8,'Ganache'),
     zeit('Eier und Zucker dick schaumig schlagen. Mehl und Kakao darübersieben und unterheben. Auf Backpapier etwa 30 × 40 cm groß verstreichen.',10,'Biskuit'),
     ofen(200,9,'Nur so lange backen, bis der Biskuit auf Fingerdruck zurückfedert.'),
     zeit('Auf sauberes Backpapier stürzen, das erste Papier abziehen und die Platte mit dem neuen Papier von der langen Seite her aufrollen.',3,'Vorrollen'),
     zeit('Die Rolle auskühlen lassen.',35,'Biskuit abkühlen','kuehlen'),
     zeit('Entrollen, mit halber Ganache füllen und ohne Papier aufrollen. Ein Ende schräg abschneiden und als Ast ansetzen. Restliche Creme aufstreichen und Rillen einziehen.',15,'Baumstamm'),
     zeit('Im Kühlschrank fest werden lassen.',60,'Ganache festigen','kuehlen')],
    'Weihnachtsscheit, Schokolade, Biskuitrolle','In Frankreich erinnert das Dessert an einen Holzscheit, der zu Weihnachten im Herd brannte. Die Konditoreien gestalten sogar die Rinde aus Creme.',
    'Zieh eine Gabel in Wellen durch die Ganache. Ein Astloch verzeiht jeden Patzer!'),

  kuchen('christmas-pudding',{land:'gb'},'Christmas Pudding','Gedämpfter Früchtepudding mit Weinbrand und Pflanzenfett',10,2,0,
    [z('rosinen',200),z('pflaumen',100),z('orangeat',40),z('weinbrand',60,'ml'),z('apfel',1,'stk'),z('margarine',90),z('braun',50),z('broesel',90),mehl(70),z('backpulver',1,'tl'),z('zimt',1,'tl'),z('muskat',1,'prise'),z('orangensaft',80,'ml')],
    [zeit('Pflaumen und Orangeat klein schneiden. Mit Rosinen, Weinbrand und Saft mischen.',8,'Früchte schneiden'),
     zeit('Abgedeckt im Kühlschrank ziehen lassen.',480,'Früchte tränken','kuehlen'),
     zeit('Eine hitzefeste Puddingform (1,5 l) dünn mit Margarine fetten. Übrige Margarine mit Zucker aufschlagen. Apfel hineinreiben, Früchte samt Flüssigkeit und alle trockenen Zutaten unterrühren.',12,'Puddingmasse'),
     zeit('Einfüllen. Backpapier und Folie mit einer Dehnfalte übereinander auflegen, am Rand mit Küchengarn fixieren. Auf einen Einsatz im Topf stellen und bis zur halben Formhöhe kochendes Wasser angießen.',8,'Form verschließen'),
     zeit('Mit Deckel sanft köcheln. Wasserstand regelmäßig prüfen und heiß nachfüllen. Am Holzstäbchen darf kein roher Teig haften.',240,'Pudding dämpfen','kochen'),
     zeit('Form vorsichtig herausheben, kurz ruhen lassen und warm stürzen.',15,'Setzen lassen','ruhen')],
    'Plum Pudding, Dämpfen, Früchte','Der britische Christmas Pudding gart im Dampf statt im Backofen. Am Stir-up Sunday rührt in manchen Familien jedes Mitglied einmal um und wünscht sich etwas.',
    'Stell den Wasserkocher bereit. Ein trockener Topf macht noch keinen Räucherschinken!'),

  kuchen('christmas-cake',{land:'gb'},'Christmas Cake','Dunkler englischer Früchtekuchen mit Marzipandecke',20,2,1,
    [z('rosinen',350),z('belegkirschen',100),z('orangeat',80),z('weinbrand',90,'ml'),z('butter',180),z('braun',140),ei(3),mehl(180),z('mandeln',50),z('zimt',1,'tl'),z('muskat',1,'prise'),z('konfituere',40),z('marzipan',200)],
    [zeit('Kirschen vierteln und mit Rosinen, Orangeat und zwei Dritteln des Weinbrands mischen.',6,'Fruchtmischung'),
     zeit('Über Nacht abgedeckt kalt stellen.',480,'Früchte einlegen','kuehlen'),
     zeit('Hohe Form (20 cm) doppelt mit Backpapier auslegen. Butter und Zucker schaumig rühren, Eier einzeln einarbeiten. Mehl, Mandeln und Gewürze unterheben, dann die eingelegten Früchte samt Sud. Einfüllen und glatt streichen.',18,'Rührteig'),
     ofen(140,165,'Unten im Ofen langsam durchbacken. Bei Bedarf abdecken und die Stäbchenprobe in der Mitte machen.'),
     zeit('Oberfläche einstechen, restlichen Weinbrand aufträufeln und in der Form auskühlen lassen.',180,'Tränken und abkühlen','kuehlen'),
     zeit('Mit erwärmter Konfitüre bestreichen. Marzipan zwischen Backpapier rund ausrollen und als Deckel auflegen.',10,'Marzipandecke')],
    'Fruit Cake, England, Marzipan','In Großbritannien wird der schwere Weihnachtskuchen oft schon im Advent gebacken. Das wiederholte Beträufeln mit Spirituosen heißt dort feeding.',
    'Steche den Kuchen vor dem Tränken mit einem dünnen Holzspieß ein. So bekommt die Mitte auch etwas ab.'),

  kuchen('bolo-rei',{land:'pt'},'Bolo Rei','Portugiesischer Königskranz mit Früchten und Nüssen',16,2,1,
    [mehl(450),hefe(),z('milch',140,'ml'),ei(2),z('zucker',65),salz(),z('butter',80),z('orangenabrieb',2,'tl'),z('rosinen',80),z('orangeat',70),z('walnuss',60),z('mandelkerne',40),z('belegkirschen',60),z('konfituere',35)],
    [zeit('Mehl, Hefe, lauwarme Milch, Eier, Zucker, Salz und Abrieb verkneten. Weiche Butter einarbeiten. Rosinen, Orangeat und gehackte Walnüsse kurz unterkneten.',15,'Früchteteig'),gehen(90),
     zeit('Teig rund wirken, mittig durchstoßen und das Loch auf Handspanne weiten. Auf Backpapier legen und mit Kirschen und Mandeln besetzen.',10,'Krone formen'),gare(45),
     ofen(175,35,'Auf mittlerer Schiene goldbraun backen. Auch die Innenseite des Kranzes soll Farbe haben.'),
     zeit('Noch warm mit erhitzter, glatt gerührter Konfitüre bepinseln und auskühlen lassen.',5,'Glasieren')],
    'Dreikönig, Kranz, Hefeteig','In Portugal gehört der Bolo Rei zu Weihnachten und zum Dia de Reis. Die bunten Früchte auf dem Ring erinnern an die Edelsteine einer Krone.',
    'Setz einen ofenfesten Ring mit Backpapier in die Mitte. Sonst wächst die Krone zur Mütze zu!'),

  kuchen('roscon-de-reyes',{land:'es'},'Roscón de Reyes','Spanischer Dreikönigskranz mit Orangenblütenwasser',14,2,1,
    [mehl(400),hefe(),z('milch',120,'ml'),ei(2),z('zucker',80),z('bluetenwasser',1,'el'),z('orangenabrieb',2,'tl'),salz(),z('butter',70),z('orangeat',60),z('belegkirschen',45),z('mandelkerne',35)],
    [zeit('Etwas Milch und ein Viertel des Zuckers für den Belag abnehmen. Übrige Milch lauwarm mit Mehl, Hefe, Eiern, restlichem Zucker, Blütenwasser, Abrieb und Salz verkneten. Weiche Butter einkneten.',15,'Duftender Teig'),gehen(90),
     zeit('Teig zur Kugel rollen. Mit den Fingern in der Mitte ein Loch formen und gleichmäßig auf etwa 18 cm weiten. Auf ein Blech mit Backpapier setzen.',6,'Kranz ziehen'),gare(50),
     zeit('Mit Milch bepinseln, Kirschen, Orangeat und gestiftelte Mandeln auflegen. Übrigen Zucker mit wenigen Tropfen der Milch anfeuchten und in Häufchen aufsetzen.',6,'Zuckerinseln'),
     ofen(180,28,'Den Kranz auf mittlerer Schiene goldgelb backen und auf einem Gitter abkühlen lassen.')],
    'Reyes Magos, Hefekranz, Dreikönig','In Spanien kommt der Roscón rund um den Dreikönigstag auf den Tisch. Wer die traditionelle Bohne findet, bezahlt mancherorts den nächsten Kranz.',
    'Versteck die Bohne lieber unter einem Teller. Das schont die Zähne der Königskinder!'),

  kuchen('rosca-de-reyes',{land:'mx'},'Rosca de Reyes','Mexikanischer Festkranz mit süßen Teigstreifen',16,2,1,
    [mehl(500),hefe(),z('milch',150,'ml'),ei(2),z('zucker',75),z('orangenabrieb',2,'tl'),salz(),z('butter',120),z('puder',40),z('zitronat',60),z('belegkirschen',60)],
    [zeit('Für die hellen Streifen je ein Drittel der Butter und ein Zehntel des Mehls mit Puderzucker verkneten. Kühl stellen.',5,'Zuckerpaste'),
     zeit('Restliches Mehl, Hefe, lauwarme Milch, Eier, Zucker, Abrieb und Salz kneten. Übrige Butter weich einarbeiten, bis der Teig geschmeidig ist.',15,'Orangenteig'),gehen(90),
     zeit('Einen langen Strang rollen, die Enden überlappend zusammendrücken und als großen ovalen Ring auf Backpapier legen.',7,'Oval formen'),gare(45),
     zeit('Paste zwischen Backpapier flach rollen und in breite Streifen schneiden. Quer über den Kranz legen, dazwischen mit Zitronat und Kirschen schmücken.',10,'Streifen auflegen'),
     ofen(175,32,'Auf mittlerer Schiene backen, bis die Kruste zwischen den hellen Streifen goldbraun ist.')],
    'Día de Reyes, Hefebrot, Dreikönig','In Mexiko teilt die Familie am 6. Januar die Rosca. Wer eine versteckte Figur bekommt, lädt zu Mariä Lichtmess oft zu Tamales ein.',
    'Drück die Streifen nur leicht an. Sie sollen beim Backen hübsch aufreißen.'),

  kuchen('kerststol',{land:'nl'},'Kerststol','Niederländisches Rosinenbrot mit Mandelkern',18,2,1,
    [mehl(450),hefe(),z('milch',210,'ml'),ei(1),z('zucker',35),salz(),z('butter',90),z('rosinen',200),z('orangeat',40),z('marzipan',180),z('abrieb',1,'tl'),z('puder',20)],
    [zeit('Mehl, Hefe, lauwarme Milch, Ei, Zucker und Salz kneten. Zwei Drittel der Butter weich einarbeiten, zum Schluss Rosinen und Orangeat einarbeiten.',15,'Rosinenteig'),gehen(90),
     zeit('Marzipan mit Zitronenabrieb verkneten und zur 28 cm langen Rolle formen. Teig auf Backpapier oval auf 34 × 24 cm drücken. Rolle längs knapp neben die Mitte legen, Teig darüberklappen und Ränder schließen.',10,'Mandelkern einlegen'),gare(45),
     ofen(175,45,'Im unteren Drittel backen, bis die Kruste kräftig gebräunt ist. Herausstehende Rosinen vor dem Backen eindrücken.'),
     zeit('Restliche Butter schmelzen und auf das heiße Brot streichen.',4,'Buttern'),kuehlen(120),
     zeit('Mit Puderzucker bestäuben und quer aufschneiden.',3,'Bestäuben')],
    'Kerstbrood, Amandelspijs, Stollen','In den Niederlanden steht der Kerststol schon zum Weihnachtsfrühstück auf dem Tisch. Typisch ist der dicke Strang Mandelpaste in jeder Scheibe.',
    'Streich den Mandelkern auf der Scheibe breit. So kriegt auch der letzte Bissen etwas ab!'),
];
