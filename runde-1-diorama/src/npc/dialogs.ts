export const elf = {
  unavailable: ['Willkommen in der Werkstatt!', 'Heute bekommt sogar die Leiter eine rote Schleife.'],
  offer: ['Kannst du fünf Geschenke verteilen?', 'An den goldenen Markierungen kannst du sie mit E ablegen.'],
  active: (left: number) => [left === 1 ? 'Nur noch ein Geschenk wartet auf dich.' : `Noch ${left} Geschenke suchen ihre Haustür.`, 'Die Schleifen zeigen dir den Weg.'],
  done: ['Alle Geschenke sind angekommen!', 'Jetzt binde ich mir selbst eine Schleife vor Freude. Danke!'],
};

export const baker = {
  doorstep: ['Drinnen ist es warm, Nikolaus!', 'Komm herein, bevor die Plätzchen kalt werden.'],
};

export const snowman = [
  ['Was fällt vom Himmel und tut sich nie weh?', 'Schnee! Der übt vorher das Weichlanden.'],
  ['Ich wollte einen Schal stricken.', 'Nach drei Maschen hatte ich schon kalte Finger.'],
  ['Was trägt eine Mütze und hat keinen Kopf?', 'Unser Schornstein. Eine Mütze aus Schnee!'],
  ['Im Sommer mache ich Urlaub.', 'In einer sehr kleinen Badewanne.'],
  ['Was knirscht beim Gehen, aber hat keine Zähne?', 'Der Schnee. Der kann sogar ohne Mund erzählen.'],
  ['Mein Lieblingssport? Stillstehen.', 'Heute habe ich schon zweimal gewonnen.'],
];
