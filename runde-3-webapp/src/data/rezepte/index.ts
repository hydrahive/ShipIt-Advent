import type { Rezept } from '../../core/types.ts';
import { REZEPTE as plaetzchen } from './plaetzchen.ts';
import { REZEPTE as kuchen } from './kuchen.ts';
import { REZEPTE as festessen } from './festessen.ts';
import { REZEPTE as getraenke } from './getraenke.ts';

import { REZEPTE as plaetzchenWelt } from './plaetzchen-welt.ts';
import { REZEPTE as kuchenWelt } from './kuchen-welt.ts';
import { REZEPTE as suessesWelt } from './suesses-welt.ts';
import { REZEPTE as festessenWelt } from './festessen-welt.ts';
import { REZEPTE as getraenkeWelt } from './getraenke-welt.ts';

// Reihenfolge aus docs/REZEPTLISTE.md, in tests/daten.mjs abgeglichen.
export const ORDNUNG = [
  'vanillekipferl', 'zimtsterne', 'butterplaetzchen', 'spitzbuben',
  'elisenlebkuchen', 'spekulatius', 'kokosmakronen', 'schwarz-weiss-gebaeck',
  'pfeffernuesse', 'engelsaugen', 'nussecken', 'hafer-cranberry-kekse',
  'vegane-lebkuchenmaenner', 'vegane-vanillekipferl', 'mandelplaetzchen-ohne-zucker', 'schoko-crinkles-glutenfrei',
  'basler-brunsli', 'pepparkakor', 'melomakarona', 'kourabiedes',
  'polvorones', 'ricciarelli', 'mexican-wedding-cookies', 'shortbread',
  'krumkake', 'piparkook', 'snowball-matcha', 'ghoriba',
  'christstollen', 'veganer-stollen', 'lebkuchen-gugelhupf', 'panettone',
  'pandoro', 'buche-de-noel', 'christmas-pudding', 'christmas-cake',
  'bolo-rei', 'roscon-de-reyes', 'rosca-de-reyes', 'kerststol',
  'julekake', 'makowiec', 'bejgli', 'vanocka',
  'kozunak', 'potica', 'fruitcake', 'pan-de-pascua',
  'japanese-christmas-cake', 'black-cake', 'buccellato', 'glutenfreier-schoko-nusskuchen',
  'bratapfel', 'risalamande', 'riz-a-la-malta', 'pavlova',
  'tiramisu-weihnacht', 'turron', 'torrone', 'marzipankartoffeln',
  'dominosteine', 'kutia', 'arroz-con-leche', 'coquito-flan',
  'brigadeiros', 'rabanadas', 'malva-pudding', 'gulab-jamun',
  'treacle-tart', 'mince-pies', 'baklava', 'gebrannte-mandeln',
  'chia-zimt-pudding', 'bratbirne-ohne-zucker', 'ofen-rotkohl', 'kartoffelkloesse',
  'linsen-nuss-braten', 'lachs-kraeuterkruste', 'maronensuppe', 'weihnachtsgans',
  'karpfen-blau', 'kartoffelsalat-heiligabend', 'roast-turkey', 'beef-wellington',
  'tamales', 'bacalhau', 'pierogi', 'barszcz',
  'janssons-frestelse', 'pinnekjott', 'lasagne-natale', 'coq-au-vin',
  'pernil', 'jollof-rice', 'biryani', 'japanisches-weihnachtshuhn',
  'pavo-relleno', 'veganer-wellington', 'kinderpunsch', 'heisse-schokolade',
  'gluehwein', 'feuerzangenbowle', 'eggnog', 'gloegg',
  'vin-chaud', 'wassail', 'ponche-navideno', 'champurrado',
  'coquito', 'sahlep', 'masala-chai', 'atole',
  'kakao-hafer-vegan', 'apfel-zimt-tee', 'lebkuchen-latte', 'sbiten',
  'cola-de-mono', 'sorrel',
];
const rang = new Map(ORDNUNG.map((id,i) => [id,i]));
export const REZEPTE: Rezept[] = [
  ...plaetzchen, ...plaetzchenWelt, ...kuchen, ...kuchenWelt, ...suessesWelt,
  ...festessen, ...festessenWelt, ...getraenke, ...getraenkeWelt,
].sort((a,b) => (rang.get(a.id) ?? Infinity) - (rang.get(b.id) ?? Infinity));
