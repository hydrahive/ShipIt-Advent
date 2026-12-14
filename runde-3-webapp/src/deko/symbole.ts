import type { Allergen, Unvertraeglichkeit } from '../core/types';

export type Zeichen = Allergen | Unvertraeglichkeit | 'vegan' | 'vegetarisch' | 'diabetes';
const linien: Record<Zeichen,string> = {
  gluten:'M12 22V8Q7 5 12 1Q17 5 12 8M12 14Q5 13 5 7Q11 8 12 14Q19 13 19 7Q13 8 12 14M12 20Q5 19 5 14Q11 14 12 20Q19 19 19 14Q13 14 12 20',
  krebstiere:'M5 11Q12 7 19 11Q19 21 12 20Q5 21 5 11M5 14Q-1 8 3 4L5 7L7 4L6 10M19 14Q25 8 21 4L19 7L17 4L18 10M9 14h.4M15 14h.4M6 17L2 20M18 17L22 20',
  ei:'M20 14C20 24 4 24 4 14C4 10 8 2 12 2S20 10 20 14ZM8 12L9 9',
  fisch:'M2 12Q9 2 17 10L22 6V18L17 14Q9 22 2 12ZM7 11h.5M11 8Q14 12 11 16',
  erdnuss:'M5 11C-3 21 10 26 13 18S26 12 20 4Q15-1 11 6ZM6 15L9 18M14 6L18 9M6 18L9 15',
  soja:'M2 19Q3 3 22 4Q20 21 2 19ZM7 15h1M11 11h1M16 8h1',
  milch:'M8 3H16V7L19 12V21H5V12L8 7ZM8 7H16M5 13Q9 10 12 13T19 13',
  nuesse:'M4 10Q12 1 20 10Q21 18 12 22Q3 17 4 10ZM12 5L15 2M4 10Q12 7 20 10M9 12L10 17',
  sellerie:'M9 21L5 9Q0 9 2 5Q6 1 8 8L12 18V7Q7 3 12 2Q17 3 15 7L14 17L17 8Q21 3 22 7Q23 11 19 11L16 21Z',
  senf:'M4 20Q6 12 12 12T21 3Q10 1 9 9Q17 12 21 3M5 13a3 3 0 1 0 0-6a3 3 0 1 0 0 6M16 21a3 3 0 1 0 0-6a3 3 0 1 0 0 6',
  sesam:'M2 14Q2 8 8 5C11 9 7 16 2 14ZM13 10Q12 4 18 2Q21 9 13 10ZM8 21Q8 14 15 13Q15 20 8 21ZM17 18L21 14',
  sulfite:'M8 2H16M10 3V10L3 20Q2 22 6 22H18Q22 22 21 20L14 10V3M7 15H17M11 18h1',
  lupine:'M12 22V4M12 8Q4 7 8 3L12 6L16 3Q20 7 12 8ZM12 14Q3 13 6 9L12 12L18 9Q21 13 12 14ZM12 20L5 16M12 20L19 16',
  weichtiere:'M8 21L2 11Q2 2 12 3Q22 2 22 11L16 21ZM12 19V5M10 19L6 7M14 19L18 7',
  laktose:'M12 2C15 8 20 11 20 15A8 7 0 1 1 4 15Q4 11 12 2ZM10 11V17H14',
  fruktose:'M12 8C1 1 1 15 7 21L12 20L17 21C24 13 21 2 12 8ZM12 8Q12 2 18 2Q18 7 12 8L9 3',
  sorbit:'M2 12L8 3H17L22 12L17 21H8ZM9 16Q17 17 12 12T15 8',
  histamin:'M3 8L10 3L17 8L14 16H6ZM14 16L19 21L22 18M7 9L10 7',
  vegan:'M3 21L16 8M7 17Q1 4 21 3Q20 22 7 17Z',
  vegetarisch:'M12 22V12Q4 14 2 4Q11 4 12 12ZM12 18Q12 8 22 8Q21 17 12 18Z',
  diabetes:'M2 8L12 3L22 8V17L12 22L2 17ZM2 8L12 13L22 8M12 13V22M7 6L17 10'
};

export function symbol(name: Zeichen): SVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg');
  const pfad = document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('width','20');
  svg.setAttribute('height','20');
  svg.setAttribute('aria-hidden','true');
  pfad.setAttribute('d',linien[name]);
  pfad.setAttribute('stroke','currentColor');
  pfad.setAttribute('stroke-linecap','round');
  pfad.setAttribute('stroke-linejoin','round');
  pfad.setAttribute('stroke-width','1.8');
  pfad.setAttribute('fill','none');
  svg.append(pfad);
  return svg;
}

export function plakette(name: Zeichen, text: string) {
  const el = document.createElement('span');
  el.className = 'plakette';
  el.dataset.zeichen = name;
  el.append(symbol(name), text.replace(/^(?:\[[^\]]+\]|\p{Extended_Pictographic}\uFE0F?)\s*/u,''));
  return el;
}
