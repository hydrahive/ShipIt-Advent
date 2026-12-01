export const elf = {
  unavailable: ['Willkommen in der Werkstatt!', 'Heute bekommt sogar die Leiter eine rote Schleife.'],
  offer: ['Kannst du fünf Geschenke verteilen?', 'An den goldenen Markierungen kannst du sie mit E ablegen.'],
  active: (left: number) => [left === 1 ? 'Nur noch ein Geschenk wartet auf dich.' : `Noch ${left} Geschenke suchen ihre Haustür.`, 'Die Schleifen zeigen dir den Weg.'],
  done: ['Alle Geschenke sind angekommen!', 'Jetzt binde ich mir selbst eine Schleife vor Freude. Danke!'],
};

export const baker = {
  doorstep: ['Drinnen ist es warm, Nikolaus!', 'Komm herein, bevor die Plätzchen kalt werden.'],
  cookies: ['Hier, probier ein Plätzchen!', 'Das ist natürlich nur die wichtige Qualitätskontrolle.'],
  offer: ['Für die nächste Ladung fehlt mir noch Zimt.', 'In der Elfenwerkstatt steht eine Dose für mich bereit. Holst du sie?'],
  waiting: ['Die Dose steht rechts hinten in der Elfenwerkstatt.', 'Wenn es nach Weihnachten duftet, bist du richtig.'],
  returning: ['Da ist ja mein Zimt! Danke, Nikolaus.', 'Jetzt duftet es bis zum Mond. Für dich gibt’s einen Zimtstern!'],
  done: ['Aus deiner Prise Zimt ist ein ganzes Blech geworden.', 'Pass auf, die Sterne sind noch lauwarm.'],
  cookieToast: 'Ein warmes Plätzchen für Nikolaus!',
};

export const snowman = [
  ['Was fällt vom Himmel und tut sich nie weh?', 'Schnee! Der übt vorher das Weichlanden.'],
  ['Ich wollte einen Schal stricken.', 'Nach drei Maschen hatte ich schon kalte Finger.'],
  ['Was trägt eine Mütze und hat keinen Kopf?', 'Unser Schornstein. Eine Mütze aus Schnee!'],
  ['Im Sommer mache ich Urlaub.', 'In einer sehr kleinen Badewanne.'],
  ['Was knirscht beim Gehen, aber hat keine Zähne?', 'Der Schnee. Der kann sogar ohne Mund erzählen.'],
  ['Mein Lieblingssport? Stillstehen.', 'Heute habe ich schon zweimal gewonnen.'],
];

export const carrot = {
  title: 'Karottennase', pickup: 'Karotte aufheben',
  children: [
    { name: 'Mina', offer: ['Unser Schneemann braucht noch eine Nase!', 'Am Teich hinter der Werkstatt liegt eine Karotte. Holst du sie?'],
      waiting: ['Schau am Rand des Teichs nach.', 'Orange kann sich im Schnee nicht besonders gut verstecken.'],
      returning: ['Da ist sie ja! Gib sie dem Schneemann.', 'Er hält schon ganz still.'],
      done: ['Jetzt kann er den Winter riechen!', 'Danke, Nikolaus.'] },
    { name: 'Fiete', offer: ['Der Schneemann hat schon einen Namen. Frostbert!', 'Nur seine Nase fehlt. Such die Karotte am Teich!'],
      waiting: ['Ich glaube, sie liegt auf der Dorfseite vom Teich.', 'Wenn sie dich zuerst findet, sag ihr einen Gruß!'],
      returning: ['Du hast Frostberts Nase gefunden!', 'Sprich mit ihm, dann kannst du sie anstecken.'],
      done: ['Frostbert steht die Karotte richtig gut.', 'Jetzt fehlt nur noch ein Schal für seine Nase.'] },
  ],
  received: ['Oh, die passt wie angegossen!', 'Jetzt rieche ich sogar, wenn jemand Schneeflocken backt.'],
  pickupToast: 'Karotte gefunden! Bring sie zum Schneemann.',
  doneToast: 'Karottennase fertig: Frostbert kann wieder schnuppern!',
  handsFull: 'Bring erst weg, was du gerade trägst.',
};

export const cinnamon = {
  title: 'Zimt für die Bäckerin', pickup: 'Zimtdose aufheben',
  pickupToast: 'Zimt gefunden! Bring ihn in die Bäckerei.',
  doneToast: 'Zimt abgeliefert – die Bäckerin schenkt dir einen Zimtstern!',
};

export const choir = {
  listen: 'Dem Chor zuhören', stop: 'Chor verabschieden',
  singers: [
    { name: 'Alma', lines: ['Wir singen so leise, dass sogar der Schnee zuhört.', 'Wenn du weiterwillst, sag einfach noch einmal Bescheid.'] },
    { name: 'Jori', lines: ['Ich singe heute die tiefen Töne.', 'Die hohen hat sich der Wind schon geliehen.'] },
    { name: 'Tilda', lines: ['Auf drei gehen die Stimmen auf Reisen!', 'Keine Sorge, vor dem Abendessen sind sie zurück.'] },
  ],
  ending: ['Danke fürs Zuhören, Nikolaus!', 'Den letzten Ton schicken wir dir hinterher.'],
};

export const reindeer = {
  pet: 'streicheln',
  animals: [
    { name: 'Flocke', lines: ['Flocke stupst deine Hand an.', 'Genau da hinterm Ohr, bitte!'] },
    { name: 'Knopf', lines: ['Knopf schnaubt zufrieden.', 'Jetzt fehlt nur noch ein Heukeks.'] },
  ],
  toast: (name: string) => `${name} freut sich über die Streicheleinheit!`,
};

export const snowball = {
  snowman: ['Oh, danke für den Nachschub!', 'Den Schnee kann ich gut für meine Winterfigur brauchen.'],
  child: (name: string) => `${name} hüpft kichernd zur Seite.`,
  adult: (name: string) => `${name} lacht und klopft den Schnee ab.`,
};
