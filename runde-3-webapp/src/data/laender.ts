import type { Kontinent, Rezept } from '../core/types.ts';

export const KONTINENTE: Record<Kontinent,string> = {
  europa:'Europa', afrika:'Afrika', asien:'Asien', nordamerika:'Nordamerika',
  suedamerika:'Südamerika', ozeanien:'Ozeanien',
};

// Pro ISO-Code ein Filtergebiet. Russland zählt hier zu Europa, die Türkei zu Asien,
// die Karibik zu Nordamerika. Weitere Suchbegriffe ändern diese Zuordnung nicht.
export const LAENDER: Record<string,{name:string; kontinent:Kontinent}> = {
  at:{name:'Österreich', kontinent:'europa'},
  au:{name:'Australien', kontinent:'ozeanien'},
  bg:{name:'Bulgarien', kontinent:'europa'},
  br:{name:'Brasilien', kontinent:'suedamerika'},
  ch:{name:'Schweiz', kontinent:'europa'},
  cl:{name:'Chile', kontinent:'suedamerika'},
  cz:{name:'Tschechien', kontinent:'europa'},
  de:{name:'Deutschland', kontinent:'europa'},
  dk:{name:'Dänemark', kontinent:'europa'},
  ee:{name:'Estland', kontinent:'europa'},
  es:{name:'Spanien', kontinent:'europa'},
  fr:{name:'Frankreich', kontinent:'europa'},
  gb:{name:'Vereinigtes Königreich', kontinent:'europa'},
  gr:{name:'Griechenland', kontinent:'europa'},
  hu:{name:'Ungarn', kontinent:'europa'},
  in:{name:'Indien', kontinent:'asien'},
  it:{name:'Italien', kontinent:'europa'},
  jm:{name:'Jamaika', kontinent:'nordamerika'},
  jp:{name:'Japan', kontinent:'asien'},
  ma:{name:'Marokko', kontinent:'afrika'},
  mx:{name:'Mexiko', kontinent:'nordamerika'},
  ng:{name:'Nigeria', kontinent:'afrika'},
  nl:{name:'Niederlande', kontinent:'europa'},
  no:{name:'Norwegen', kontinent:'europa'},
  pe:{name:'Peru', kontinent:'suedamerika'},
  pl:{name:'Polen', kontinent:'europa'},
  pr:{name:'Puerto Rico', kontinent:'nordamerika'},
  pt:{name:'Portugal', kontinent:'europa'},
  ru:{name:'Russland', kontinent:'europa'},
  se:{name:'Schweden', kontinent:'europa'},
  si:{name:'Slowenien', kontinent:'europa'},
  tr:{name:'Türkei', kontinent:'asien'},
  ua:{name:'Ukraine', kontinent:'europa'},
  us:{name:'Vereinigte Staaten', kontinent:'nordamerika'},
  za:{name:'Südafrika', kontinent:'afrika'},
};
const gruppen: Record<string,string> = {
  dk:'Skandinavien', no:'Skandinavien', se:'Skandinavien', ee:'Baltikum',
  gb:'Großbritannien UK', us:'USA', jm:'Karibik', pr:'Karibik',
};
export function herkunftsbegriffe({land,region}:Rezept['herkunft']): string {
  const daten = LAENDER[land];
  return [daten.name, KONTINENTE[daten.kontinent], region, gruppen[land]].filter(Boolean).join(' ');
}
