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
];
