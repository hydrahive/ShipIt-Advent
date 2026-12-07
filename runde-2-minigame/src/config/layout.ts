// Raum-Maße und Positionen (Lead). Einheiten: Meter, y nach oben, Kamera blickt Richtung -z.
// Raum: Breite 6 (x −3..3), Tiefe 5 (z −2.5..2.5), Höhe 2.7. Rückwand z = −2.5 mit Fenster, Baum links an der Rückwand.
export const ROOM = { width: 6, depth: 5, height: 2.7 } as const;
export const CAMERA_HOME = { position: [0.2, 1.35, 2.3] as const, target: [-0.35, 0.85, -1.2] as const, fov: 50 };
/** Hochkant (Seitenverhältnis < 0,8): Baum, alle 5 Päckchen und das Fenster (Schlitten) im Bild; Kamin liegt rechts außerhalb. */
export const CAMERA_PORTRAIT = { position: [-0.5, 1.45, 2.9] as const, target: [-1.05, 1.0, -1.4] as const, fov: 78 };
export const TREE = { position: [-1.3, 0, -1.6] as const, height: 2.2 } as const;
export const WINDOW = { center: [0.9, 1.45, -2.5] as const, width: 1.4, height: 1.5 } as const;
export const FIREPLACE = { position: [2.95, 0, -0.6] as const } as const;   // rechte Wand
/** Päckchen links → rechts vor dem Baum; Startwerte, World darf ±0.15 m anpassen. */
export const PRESENTS = [
  { id: 'puzzle', position: [-0.75, 0, -1.05], size: [0.36, 0.26, 0.36], color: 0xb3121e, ribbon: 0xd9a826 },
  { id: 'memory', position: [-1.25, 0, -0.95], size: [0.30, 0.22, 0.30], color: 0x1f6b3a, ribbon: 0xc4161c },
  { id: 'simon', position: [-1.75, 0, -1.15], size: [0.32, 0.30, 0.28], color: 0x1d3f8a, ribbon: 0xd8dde6 },
  { id: 'catch', position: [-1.00, 0, -1.55], size: [0.40, 0.20, 0.30], color: 0xc99a2e, ribbon: 0xb3121e },
  { id: 'boots', position: [-1.60, 0, -1.70], size: [0.26, 0.34, 0.26], color: 0xf1ece4, ribbon: 0xc4161c },
] as const;
