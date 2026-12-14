// Vertrag Runde 3 (Lead). Änderungen nur durch den Lead – Bedarf melden. Siehe docs/ARCHITEKTUR.md.

/** Die 14 Hauptallergene der LMIV (EU 1169/2011, Anhang II). */
export type Allergen =
  | 'gluten' | 'krebstiere' | 'ei' | 'fisch' | 'erdnuss' | 'soja' | 'milch'
  | 'nuesse' | 'sellerie' | 'senf' | 'sesam' | 'sulfite' | 'lupine' | 'weichtiere';

/** Unverträglichkeiten (grobe Einstufung, Hinweis Pflicht). */
export type Unvertraeglichkeit = 'laktose' | 'fruktose' | 'sorbit' | 'histamin';

export type Abteilung =
  | 'backzutaten' | 'milch-kuehl' | 'obst-gemuese' | 'nuesse-trockenobst' | 'gewuerze'
  | 'fleisch-fisch' | 'getraenke' | 'vorrat' | 'tiefkuehl' | 'sonstiges';

export type Einheit = 'g' | 'ml' | 'stk' | 'el' | 'tl' | 'prise' | 'pck';

/** Eine Zutat in der Zutaten-Tabelle (src/data/zutaten.ts). Nährwerte je 100 g bzw. 100 ml. */
export interface Zutat {
  id: string;                    // 'weizenmehl-405'
  name: string;                  // 'Weizenmehl Type 405'
  plural?: string;
  abteilung: Abteilung;
  allergene: Allergen[];
  unvertraeglich: Unvertraeglichkeit[];
  tierisch: 'nein' | 'vegetarisch' | 'fleisch';   // 'vegetarisch' = Ei, Milch, Honig …; 'fleisch' = Fleisch/Fisch/Gelatine
  /** Enthält Alkohol (Wein, Rum, Likör …). Phase G, W3. */
  alkohol: boolean;
  /** Nährwerte je 100 g/ml: Kohlenhydrate, davon Zucker, zugesetzter Zucker (Zucker, Honig, Sirup = alles; Obst = 0), kcal. */
  naehrwert: { kh: number; zucker: number; zuckerZugesetzt: number; kcal: number };
  /** Gramm je Einheit, wenn nicht g/ml (z. B. 'stk' Ei = 55, 'el' Zucker = 15, 'pck' Vanillezucker = 8). */
  gramm?: Partial<Record<Einheit, number>>;
  /** Bekannte Tauschmöglichkeiten bei Allergie/vegan: Zutat-ID des Ersatzes + Hinweis. */
  tausch?: { gegen: string; hinweis: string; loest: (Allergen | Unvertraeglichkeit | 'vegan')[] }[];
}

export interface RezeptZutat {
  z: string;          // Zutat-ID
  menge: number;      // für rezept.ergibt
  einheit: Einheit;
  gruppe?: string;    // 'Teig', 'Guss' …
  notiz?: string;     // 'weich', 'fein gemahlen'
}

export interface Schritt {
  text: string;
  /** Wenn gesetzt: dieser Schritt hat einen Timer (Minuten). */
  minuten?: number;
  timerName?: string; // 'Teig kühlen', 'Backen'
  art?: 'arbeit' | 'ruhen' | 'kuehlen' | 'backen' | 'kochen';
  ofen?: { grad: number; modus: 'ober-unter' | 'umluft' };
}

export type Kategorie = 'plaetzchen' | 'kuchen-stollen' | 'festessen' | 'getraenke' | 'suesses';

export interface Rezept {
  id: string;                 // 'vanillekipferl' (= Bildname public/bilder/rezepte/<id>.webp)
  titel: string;
  untertitel?: string;
  kategorie: Kategorie;
  ergibt: { menge: number; einheit: 'stueck' | 'portionen' | 'blech' | 'liter' | 'kuchen' };
  /** Stückzahl für Nährwert je Stück/Portion (meist = ergibt.menge). */
  stueck: number;
  schwierigkeit: 1 | 2 | 3;
  zutaten: RezeptZutat[];
  schritte: Schritt[];
  schlagworte: string[];      // für die Suche: 'zimt', 'klassiker', 'omas rezept'
  geschichte?: string;        // Seite „Geschichte & Tipp“
  elfentipp?: string;         // Klebezettel des Elfen
  bleche?: number;            // Anzahl Bleche bei 'ergibt' (für den Backplan)
  /** Herkunft (Phase G, W1): ISO-3166-1-alpha-2 klein ('de', 'mx', 'jp'), Region optional ('Nürnberg', 'Provence'). */
  herkunft: { land: string; region?: string };   // Pflicht ab Auftrag 019 (Test prüft es)
}

export type Kontinent = 'europa' | 'afrika' | 'asien' | 'nordamerika' | 'suedamerika' | 'ozeanien';

/** Aus den Zutaten berechnet (src/data/ableitung.ts). Nie von Hand setzen. */
export interface RezeptInfo {
  allergene: Set<Allergen>;
  unvertraeglich: Set<Unvertraeglichkeit>;
  vegan: boolean;
  vegetarisch: boolean;
  jeStueck: { kh: number; zucker: number; zuckerZugesetzt: number; freierZucker: number; kcal: number; be: number; ke: number }; // BE = KH/12, KE = KH/10
  diabetesGeeignet: boolean;  // freier Zucker je Stück ≤ 5 g (keine medizinische Bewertung)
  hinweisKH: boolean;         // mindestens 3 BE pro Stück bzw. Portion
  alkohol: boolean;          // Phase G, W3 (Pflicht ab 019)
  gesamtMinuten: number;
  unbekannteZutaten: string[]; // muss leer sein (Test)
}

export interface Filter {
  text: string;
  kategorie?: Kategorie;
  vegan: boolean;
  vegetarisch: boolean;
  diabetes: boolean;
  ohne: (Allergen | Unvertraeglichkeit)[];
  ohneAlkohol?: boolean;     // Phase G, W3
  land?: string;             // ISO-Code
  kontinent?: Kontinent;
}

/** Seiten des Kochbuchs. Jede Seite hat eine Adresse (#/…), siehe src/core/router.ts. */
export type Route =
  | { seite: 'einband' }
  | { seite: 'inhalt' }
  | { seite: 'suche' }
  | { seite: 'rezept'; id: string; teil: 'zutaten' | 'zubereitung' | 'timer' | 'geschichte' }
  | { seite: 'backkorb' }
  | { seite: 'einkauf' }
  | { seite: 'backplan' }
  | { seite: 'timer' }
  | { seite: 'impressum' };

/** Eine Seite rendert sich in ein Element. Das Kochbuch (src/book) kümmert sich ums Umblättern. */
export interface Seite {
  route: Route;
  titel: string;
  render(el: HTMLElement): void | (() => void); // optionales Aufräumen
}

export interface Timer {
  id: string;
  name: string;
  rezeptId?: string;
  dauerMs: number;
  endeMs: number | null;   // Date.now()-Zeitpunkt; null = pausiert
  restMs: number;          // bei Pause
  fertig: boolean;
}

export interface BackkorbEintrag { rezeptId: string; faktor: number } // faktor 1 = rezept.ergibt
