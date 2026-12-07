import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function pose(x: number, y: number, z: number, ry = 0, rz = 0, rx = 0) {
  const object = new T.Object3D();
  object.position.set(x, y, z);
  return object.rotateY(ry).rotateZ(rz).rotateX(rx);
}

export class Batch {
  private pieces: T.BufferGeometry[] = [];
  constructor(private readonly material: T.Material, private readonly root: T.Group) {}
  add(geometry: T.BufferGeometry, at: T.Object3D, tint = 0xffffff, space?: T.Object3D, weave?: (u: number, v: number) => number) {
    at.updateMatrix();
    const item = geometry.index ? geometry.toNonIndexed() : geometry;
    if (item !== geometry) geometry.dispose();
    item.clearGroups();
    item.applyMatrix4(at.matrix);
    if (space) { space.updateMatrix(); item.applyMatrix4(space.matrix); }
    const count = item.getAttribute('position').count;
    const colors = new Float32Array(count * 3);
    const c = new T.Color(tint);
    const uv = item.getAttribute('uv');
    for (let i = 0; i < count; i++) {
      const shade = weave ? weave(uv.getX(i), uv.getY(i)) : 1;
      colors[i * 3] = c.r * shade; colors[i * 3 + 1] = c.g * shade; colors[i * 3 + 2] = c.b * shade;
    }
    item.setAttribute('color', new T.BufferAttribute(colors, 3));
    this.pieces.push(item);
  }
  flush(cast = false) {
    const geo = mergeGeometries(this.pieces);
    this.pieces.forEach(g => g.dispose());
    this.pieces = [];
    if (!geo) throw Error('Dekor-Geometrien lassen sich nicht bündeln');
    const mesh = new T.Mesh(geo, this.material);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    this.root.add(mesh);
  }
}

/** Abgerundetes Polsterprofil; die Stirn wird durch den Bevel selbst gewölbt. */
export function cushion(w: number, h: number, d: number, r: number, bevel: number) {
  const s = new T.Shape(), x = w / 2 - bevel, y = h / 2 - bevel;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const depth = d - 2 * bevel;
  return new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel,
    bevelThickness: bevel, bevelSegments: 4, curveSegments: 7 }).translate(0, 0, -depth / 2);
}

export function textileBump() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!, data = ctx.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const i = (y * 128 + x) * 4;
    const v = 128 + 19 * Math.sin(x * Math.PI / 2) * Math.cos(y * Math.PI / 4)
      + 15 * Math.cos(y * Math.PI / 2 + Math.floor(x / 4) * Math.PI);
    data.data.set([v, v, v, 255], i);
  }
  ctx.putImageData(data, 0, 0);
  const tex = new T.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}
