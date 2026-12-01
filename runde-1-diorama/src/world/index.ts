// Öffentliche Bauteile (ARCHITEKTUR §5). Schreibtisch in echten Metern, übrige Bauteile in Dorfmetern.
export { buildDesk } from './desk';
export { buildGlobe } from './globe';
export { buildVillage, groundHeight, villageFog } from './village';
// inside:/exit:<id> und Interaktionsanker in Weltkoordinaten.
export { buildInteriors } from './interiors';
// Figuren und Schlitten in lokalen Koordinaten, Blick nach +z.
export { buildSanta } from './santa';
export { buildSleigh } from './sleigh';
export { buildCharacter } from './character';
export { preloadWorldModels } from './models';
export { villageFogScale } from './villageAtmosphere';
