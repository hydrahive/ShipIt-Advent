// Verbindliches Layout (siehe docs/ARCHITEKTUR.md §1–2). Nur der Lead ändert diese Datei.
// Einheiten: Dorf-Meter. y zeigt nach oben. Ursprung = Mitte Dorfplatz auf Bodenhöhe.

export const DESK_SCALE = 800;          // echte Meter (Schreibtisch/Zimmer) → Dorf-Meter
export const GLOBE_CENTER = { x: 0, y: 36, z: 0 } as const;
export const GLOBE_RADIUS = 120;         // Innenradius Glas
export const GROUND_RADIUS = 114;        // Rand der Bodenscheibe (y = 0)
export const WALK_RADIUS = 108;          // weiche Grenze zu Fuß (horizontal ab Ursprung)
export const FLY_RADIUS = 112;           // weiche Grenze Schlitten (Abstand zu GLOBE_CENTER)

export interface Spot { x: number; z: number; rotY?: number; }

export const PLAZA = { x: 0, z: 0, radius: 10 } as const;
export const BIG_TREE = { x: 0, z: 0, height: 14 } as const;
export const BELL = { x: 5, z: -3 } as const;
export const PLAYER_START: Spot = { x: 0, z: 12, rotY: 0 }; // Blick Richtung −z

export type HouseId = 'bakery' | 'livingroom' | 'workshop' | 'chapel' | 'house5' | 'house6';

export interface HouseSpec extends Spot {
  id: HouseId;
  name: string;           // Anzeigename (Deutsch)
  walkable: boolean;      // hat Innenraum
  priority: 'must' | 'should';
  presentTarget: boolean; // Ziel der Geschenk-Quest
}

// rotY: Tür zeigt Richtung Dorfplatz (wird von World/Gameplay aus x,z berechnet, falls nicht gesetzt)
export const HOUSES: HouseSpec[] = [
  { id: 'bakery',     name: 'Bäckerei',        x: -18, z: -8, walkable: true,  priority: 'must',   presentTarget: true },
  { id: 'livingroom', name: 'Wohnstube',       x:  18, z: -8, walkable: true,  priority: 'must',   presentTarget: true },
  { id: 'workshop',   name: 'Elfenwerkstatt',  x: -14, z: 18, walkable: true,  priority: 'should', presentTarget: false },
  { id: 'chapel',     name: 'Kapelle',         x:   0, z: -28, walkable: true, priority: 'should', presentTarget: true },
  { id: 'house5',     name: 'Haus am Hang',    x:  16, z: 18, walkable: false, priority: 'must',   presentTarget: true },
  { id: 'house6',     name: 'Försterhaus',     x: -32, z: 4,  walkable: false, priority: 'must',   presentTarget: true },
];

export const STABLE = { x: 34, z: 12, rotY: -Math.PI / 2 } as const;
export const POND = { x: -28, z: 30, radius: 8 } as const;
export const FOREST = { x: 30, z: -30, radius: 14, count: 40 } as const;
export const SLED_HILL = { x: -34, z: -24, radius: 16, height: 8 } as const;
export const SNOWMAN = { x: 8, z: 9 } as const;

// Innenräume liegen in derselben Szene unterhalb des Dorfes (ARCHITEKTUR §2).
export const INTERIOR_Y = -116;
export const INTERIORS: Record<'bakery' | 'livingroom' | 'workshop' | 'chapel', { x: number; z: number; w: number; d: number; h: number }> = {
  bakery:     { x: -60, z: 0,  w: 10, d: 8,  h: 4 },
  livingroom: { x: -20, z: 0,  w: 10, d: 8,  h: 4 },
  workshop:   { x:  20, z: 0,  w: 12, d: 10, h: 5 },
  chapel:     { x:  60, z: 0,  w: 10, d: 16, h: 8 },
};

// Virtuelle Schreibtisch-Meter wurden von ×400 auf ×800 umgestellt.
export const DESK_UNITS_SCALE = DESK_SCALE / 400;
// Die alte Kamera war 15 m oberhalb des Kugelzentrums eingerahmt. Die
// Präsentationskoordinaten behalten diesen skalierten Bezug zum Glas.
export const DESK_FRAME_OFFSET_Y = GLOBE_CENTER.y + 15 * DESK_UNITS_SCALE;
export const DESK_NEAR = 1.3 * DESK_UNITS_SCALE;
export const DESK_FAR = 3200 * DESK_UNITS_SCALE;
export const VILLAGE_FAR = 1800 * DESK_UNITS_SCALE;
// Startscreen-Kamera im Präsentationsrahmen (Dorf-Meter).
export const DESK_CAMERA = {
  position: { x: 0, y: 140, z: 520 },
  target: { x: 0, y: 0, z: 0 },
  fov: 35,
} as const;

// Außenweiler und Aussicht; unverändert davon getrennt bleibt der Quest-Kern.
export const OVERLOOK = { x: -79, z: 46 } as const;
export const HAMLETS = [
  { id: 'muehle', name: 'Bachmühle', x: -63, z: -13, size: 1.15, style: 'mill' },
  { id: 'forsthuette', name: 'Forsthütte', x: -78, z: 16, size: .82, style: 'wood' },
  { id: 'hanghof', name: 'Hanghof', x: -83, z: 30, size: 1.14, style: 'farm' },
  { id: 'hangscheune', name: 'Hangscheune', x: -93, z: 18, size: .94, style: 'barn' },
  { id: 'osthof', name: 'Osthof', x: 69, z: 34, size: 1.13, style: 'farm' },
  { id: 'ostscheune', name: 'Ostscheune', x: 80, z: 46, size: .99, style: 'barn' },
  { id: 'ostkate', name: 'Ostkate', x: 76, z: 21, size: .86, style: 'wood' },
  { id: 'talhaus', name: 'Talhaus', x: 47, z: 63, size: 1.02, style: 'farm' },
] as const;
export const BROOK = { fromZ: -63, toZ: 79, halfWidth: 3.3 } as const;
export const BRIDGE = { x: -68, z: 8, halfLength: 6.8, halfWidth: 1.65 } as const;
// Dekorative Routen im Dorfkern, bis das äußere Wegenetz fertig ist.
export const VILLAGE_LIFE_PATHS = {
  walkers: [
    [[-9,6],[-10,1],[-9,-5],[-5,-9]], [[-8,-10],[-3,-12],[4,-12],[8,-9]],
    [[8,-6],[10,-1],[10,5],[6,9]], [[5,10],[1,11],[-4,10],[-9,8]],
    [[-12,-6],[-10,-10],[-6,-15],[-11,-18]], [[11,-3],[17,0],[22,3],[21,8]],
    [[-10,9],[-8,14],[-7,19],[-5,24]], [[10,10],[13,13],[17,11],[21,9]],
  ],
  deer: [[[22,-17],[26,-20],[28,-20],[30,-16]], [[26,-13],[28,-16],[28,-20],[34,-18]], [[36,-18],[39,-16],[42,-14],[40,-19]]],
  carriage: [[-23,9],[-18,9],[-11,13],[-4,16],[5,18],[9,16],[10,9],[7,4],[1,6],[-8,6],[-18,3],[-24,4]],
} as const;
