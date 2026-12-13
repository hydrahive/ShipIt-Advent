import type { Rezept } from '../../core/types.ts';
import { REZEPTE as plaetzchen } from './plaetzchen.ts';
import { REZEPTE as kuchen } from './kuchen.ts';
import { REZEPTE as festessen } from './festessen.ts';
import { REZEPTE as getraenke } from './getraenke.ts';

export const REZEPTE: Rezept[] = [...plaetzchen, ...kuchen, ...festessen, ...getraenke];
