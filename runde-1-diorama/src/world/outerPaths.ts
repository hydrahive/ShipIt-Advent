import { BRIDGE, HAMLETS } from '../config/layout';

// Konturen der Hauptwege, Verzweigungen und Hofzufahrten in Dorfmetern (x,z).
export const outerPaths: readonly (readonly (readonly [number, number])[])[] = [
  [[-31,7],[-48,13],[-58,8],[BRIDGE.x,BRIDGE.z],[-78,8],[-82,20],[-79,35],[-79,46]],
  [[-57,8],[-59,-6],[-63,-9]], [[-78,8],[-88,8],[-93,14]],
  [[30,16],[42,23],[54,25],[62,29],[69,32],[77,42],[80,46]],
  [[62,29],[69,23],[74,22]], [[54,25],[51,42],[45,55],[47,61]],
];

export const outerLanterns = [[-46,11],[-57,6],[-77,6],[-83,22],[-79,38],
  [43,25],[55,27],[63,27],[71,33],[78,43],[46,53]] as const;

for (const h of HAMLETS) {
  // Route definitions are kept manually curved so they avoid the solid walls.
  if (!outerPaths.some(line => line.some(([x,z]) => Math.hypot(x-h.x,z-h.z)<8))) {
    throw new Error(`Kein Außenweg bei ${h.id}`);
  }
}
