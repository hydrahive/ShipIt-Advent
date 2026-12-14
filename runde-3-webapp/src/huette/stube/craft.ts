import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const felt = (color: number) => new T.MeshStandardMaterial({ color, roughness: 0.94 });
export const box = (w: number, h: number, d: number) => new T.BoxGeometry(w, h, d);
export const ball = (r: number) => new T.IcosahedronGeometry(r, 1);
export const cylinder = (top: number, bottom: number, h: number, sides = 12) =>
  new T.CylinderGeometry(top, bottom, h, sides);

export function part(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material,
  x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

// Lokale Werkstücke je Oberfläche verschweißen; Farbe je Ecke statt Materialgruppen.
export class Cutouts {
  private pieces: T.BufferGeometry[] = [];
  add(g: T.BufferGeometry, color: number, x: number, y: number, z: number) {
    g.translate(x, y, z);
    const flat = g.index ? g.toNonIndexed() : g;
    if (flat !== g) g.dispose();
    const n = flat.attributes.position.count;
    const rgb = new T.Color(color);
    const colors = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) rgb.toArray(colors, 3 * i);
    flat.setAttribute('color', new T.BufferAttribute(colors, 3));
    if (!flat.attributes.uv) flat.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2));
    this.pieces.push(flat);
  }
  finish(parent: T.Object3D): T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  finish<M extends T.Material>(parent: T.Object3D, material: M): T.Mesh<T.BufferGeometry, M>;
  finish(parent: T.Object3D, material: T.Material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.93 })) {
    const merged = mergeGeometries(this.pieces)!;
    for (const piece of this.pieces) piece.dispose();
    this.pieces.length = 0;
    return part(parent, merged, material);
  }
}

export function seed(initial: number) {
  let s = initial;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
