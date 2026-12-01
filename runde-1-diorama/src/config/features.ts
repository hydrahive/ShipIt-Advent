// Feature-Flags (ARCHITEKTUR §8). Zum Freeze wird Unfertiges hier abgeschaltet, nicht gelöscht.
// Per URL überschreibbar: ?ff=snowballs:0,finale:1

export const FEATURES = {
  // MUST
  desk: true,
  shake: true,
  kugelSchnee: true, // Notbremse für hohen Schüttelhub und Ruheschnee in der Miniatur.
  flyin: true,
  village: true,
  interiors: true,
  sleigh: true,
  npcs: true,
  questPresents: true,
  music: true,
  // SHOULD
  cabin: false, // R2-LOOK Phase 1 (Hütte, Sitzkamera, Blick und Klick): erst nach Bild- und Technikabnahme freigeben, ?ff=cabin:1
  dorfLook: false, // R2-LOOK Phase 3 (Laternen, Bodendunst, Fenster, Kontaktschatten, Figurenlicht): erst nach Abnahme, ?ff=dorfLook:1
  dorfSchnee: false, // Experimentelles D1-Schneerelief, unabhängig vom Dorflook (Lead #099: nicht ausliefern).
  kugelLeben: false, // N26: bewegte Mühlen und Bachkahn, ?ff=kugelLeben:1
  extraHouses: true,     // Werkstatt + Kapelle begehbar
  extraNpcs: true,
  snowballs: true,
  pond: true,
  finale: true,
  domeView: true,
  postfx: true,
  filmlook: false,
  transition: false, // Phase 2 „Linse“: erst nach Bild- und Technikabnahme freigeben.
  footprints: true,
  quakeQ: true,
  // COULD
  sledding: false,
  sleighRings: false,
  touch: false,
  outro: false,
  stars: true,
};

export type FeatureName = keyof typeof FEATURES;

export function applyFeatureOverrides(search = typeof location !== 'undefined' ? location.search : ''): void {
  FEATURES.touch = typeof window !== 'undefined' && (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window);
  const ff = new URLSearchParams(search).get('ff');
  if (!ff) return;
  for (const part of ff.split(',')) {
    const [k, v] = part.split(':');
    if (k in FEATURES) (FEATURES as Record<string, boolean>)[k] = v !== '0';
  }
}
