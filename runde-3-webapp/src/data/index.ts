export { LAENDER, KONTINENTE } from './laender.ts';
export { REZEPTE } from './rezepte/index.ts';
export { ZUTATEN } from './zutaten/index.ts';
export { info, skaliere, format, rundeAnzeige } from './ableitung.ts';
export * from './filter.ts';

// Daten und Funktionen sind sofort verfügbar, keine Registrierung im DOM nötig.
export function init(): void {}
