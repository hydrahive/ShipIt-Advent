import * as THREE from 'three';
import { WINDOW } from '../../config/layout';
import type { PresentHandle } from '../../core/types';

// Weiche, abgerundete Maske; je nach Grundriss wird dieselbe Fläche gestreckt.
function contactMask(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const size = canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = Math.max(0, Math.abs((x + .5) / size - .5) - .22);
    const dy = Math.max(0, Math.abs((y + .5) / size - .5) - .22);
    const alpha = 1 - THREE.MathUtils.smoothstep(Math.hypot(dx, dy), .06, .27);
    image.data[(y * size + x) * 4 + 3] = Math.round(255 * alpha);
  }
  ctx.putImageData(image, 0, 0);
  return new THREE.CanvasTexture(canvas);
}

export function addContactShadows(room: THREE.Group, presents: readonly PresentHandle[]) {
  const geometry = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const material = new THREE.MeshBasicMaterial({
    map: contactMask(), transparent: true, opacity: .53, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const shadows = new THREE.InstancedMesh(geometry, material, 4 + 2 + presents.length);
  shadows.name = 'stube-kontaktschatten';
  shadows.raycast = () => {}; // Rein optisch; Öffnen und Raumklicks bleiben unverändert.
  const plane = new THREE.Object3D();
  let i = 0;
  const place = (x: number, y: number, z: number, w: number, d: number, yaw: number) => {
    plane.position.set(x, y, z); plane.rotation.y = yaw; plane.scale.set(w, 1, d);
    plane.updateMatrix(); shadows.setMatrixAt(i++, plane.matrix);
  };
  for (const { root, size } of presents) {
    // Oberhalb des Teppichs (.003), unterhalb der Päckchen-Unterkante (.005).
    place(root.position.x, .004, root.position.z, size.x + .17, size.z + .17, root.rotation.y);
  }
  const [wx, wy, wz] = WINDOW.center;
  const sillY = wy - WINDOW.height / 2 + .025;
  const boots = room.getObjectByName('winterfenster')!.children.filter(o => o.name === 'nikolausstiefel');
  for (const boot of boots) {
    const yaw = boot.rotation.y, s = boot.scale.x, toe = -.015 * s;
    // Statische Auflage der Sohle, nicht an den kurz wackelnden Schaft hängen.
    place(wx + boot.position.x + toe * Math.cos(yaw), sillY + .001,
      wz + boot.position.z - toe * Math.sin(yaw), .32 * s, .174 * s, yaw);
  }
  // Fußenden aus life/music-box-model.ts: Mitte und Spreizung der geneigten Zylinder.
  const yaw = .16, tableX = wx - WINDOW.width / 2 - .35, tableZ = wz + .55;
  for (const x of [-.118, .118]) for (const z of [-.105, .105]) {
    const footX = x + .2685 * Math.sin(x * 1.05);
    const footZ = z + .2685 * Math.cos(x * 1.05) * Math.sin(z * 1.22);
    place(tableX + footX * Math.cos(yaw) + footZ * Math.sin(yaw), .001,
      tableZ + footZ * Math.cos(yaw) - footX * Math.sin(yaw), .135, .12, yaw);
  }
  room.add(shadows);
}
