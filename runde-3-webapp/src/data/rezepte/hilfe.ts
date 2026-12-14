import type { Einheit, Kategorie, Rezept, RezeptZutat, Schritt } from '../../core/types.ts';

export function z(id:string, menge:number, einheit:Einheit='g', gruppe?:string, notiz?:string): RezeptZutat {
  return {z:id, menge, einheit, gruppe, notiz};
}
export function zeit(text:string, minuten:number, timerName:string, art:Schritt['art']='arbeit'): Schritt {
  return {text, minuten, timerName, art};
}
export function ofen(grad:number, minuten:number, text:string): Schritt {
  return {...zeit(`Ofen auf ${grad} °C Ober-/Unterhitze vorheizen. ${text}`, minuten, 'Backen', 'backen'),
    ofen:{grad, modus:'ober-unter'}};
}
export function kategorie(kategorie:Kategorie) {
  return (id:string, herkunft:NonNullable<Rezept['herkunft']>, titel:string, untertitel:string, stueck:number, schwierigkeit:Rezept['schwierigkeit'],
    bleche:number, zutaten:RezeptZutat[], schritte:Schritt[], tags:string, geschichte:string, elfentipp:string): Rezept => {
    const kuchen = kategorie === 'kuchen-stollen';
    const kekse = kategorie === 'plaetzchen';
    const schlagworte = tags.split(', ');
    if (kekse) schlagworte.push('Plätzchen','Weihnachtsgebäck','Kekse');
    return {id,herkunft,titel,untertitel,kategorie,stueck,schwierigkeit,bleche,zutaten,
      schritte:schritte.map(s => s.ofen ? {...s, ofen:{...s.ofen}} : {...s}), schlagworte,geschichte,elfentipp,
      ergibt:{menge:kuchen ? 1 : stueck, einheit:kuchen ? 'kuchen' : kekse ? 'stueck' : 'portionen'}};
  };
}
