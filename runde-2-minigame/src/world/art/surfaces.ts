import * as THREE from 'three';
import { surface } from '../materials';

// Oberflächen-Fabriken der Stube (Besitz Paket C „Materialien“). Geometrie bleibt bei world/index.ts bzw. fireplace.ts.
export function floorMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: surface('eiche', true, 4, 2.5), bumpMap: surface('eiche-relief', false, 4, 2.5),
    bumpScale: .018, roughness: .66, vertexColors: true,
  });
}

export function rugMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ map: surface('wollteppich'), roughness: 1, vertexColors: true });
}

export function brickMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: surface('ziegel'), bumpMap: surface('ziegel-relief', false), bumpScale: .014, roughness: .93,
  });
}

/** Nachbearbeitung der Kamin-Ziegelgeometrie (z. B. UV nach Weltmaß); Standard: unverändert. */
export function fitBrickUv(_mesh: THREE.Mesh): void { /* Paket C */ }
