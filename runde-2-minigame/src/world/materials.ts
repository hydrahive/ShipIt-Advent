import * as THREE from 'three';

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
