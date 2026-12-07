import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function surface(name: string, srgb = true, u = 1, v = 1): THREE.Texture {
  const tex = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}textures/stube/${name}.webp`);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(u, v);
  tex.anisotropy = 4;
  return tex;
}

export function box(parent: THREE.Object3D, mat: THREE.Material,
  w: number, h: number, d: number, x: number, y: number, z: number,
  cast = false, receive = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

export const timber = (color = 0xc98d61, repeat = 1) => new THREE.MeshStandardMaterial({
  color, map: surface('eiche', true, repeat, 1), roughness: .69,
});

/** Statische, nicht schattenwerfende Teile je Material bündeln; nur innerhalb derselben Gruppe. */
export function batchDetails(group: THREE.Group, materials: ReadonlyArray<THREE.Material>) {
  for (const material of materials) {
    const parts = group.children.filter((o): o is THREE.Mesh =>
      o instanceof THREE.Mesh && o.material === material && !o.castShadow && o.receiveShadow && o.geometry.isBufferGeometry);
    if (parts.length < 2) continue;
    const indexed = parts.every(part => part.geometry.index !== null);
    const geometries = parts.map(part => {
      part.updateMatrix();
      const geometry = !indexed && part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
      geometry.clearGroups();
      return geometry.applyMatrix4(part.matrix);
    });
    const merged = mergeGeometries(geometries);
    geometries.forEach(geo => geo.dispose());
    if (!merged) continue;
    for (const part of parts) { group.remove(part); part.geometry.dispose(); }
    const mesh = new THREE.Mesh(merged, material);
    mesh.receiveShadow = true;
    group.add(mesh);
  }
}
