import * as THREE from 'three';
import { surface } from '../materials';

// Oberflächen-Fabriken der Stube; keine zusätzlichen Meshes oder Materialgruppen.
function raster(w: number, h: number, srgb: boolean, paint: (pixels: Uint8ClampedArray) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const image = ctx.createImageData(w, h);
  paint(image.data);
  ctx.putImageData(image, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  if (srgb) map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// Deterministische Zufallswerte pro Brett, Zellenpunkt und Wollfaser.
function sample(x: number, y: number) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function floorMaterial(): THREE.MeshStandardMaterial {
  // Ein Atlas über die komplette Bodenfläche: 30 Längsbahnen, ungleich verlegte Stirnfugen,
  // eigene Grundtöne sowie gebogene Früh-/Spätholzlinien je Brett statt Kachel-Repeat.
  const w = 1536, h = 1024, lanes = 30;
  const detail = new Uint8ClampedArray(w * h * 4);
  const map = raster(w, h, true, rgb => {
    for (let lane = 0; lane < lanes; lane++) {
      let start = -sample(lane, 50) * 370;
      for (let board = 0; start < h; board++) {
        const id = lane * 19 + board;
        const end = start + 210 + sample(id, 4) * 220;
        const tint = (sample(id, 8) - .5) * 28;
        const phase = sample(id, 12) * 6.28;
        const knotX = .20 + sample(id, 25) * .60;
        const knotY = .16 + sample(id, 31) * .68;
        const hasKnot = sample(id, 37) > .52;
        for (let y = Math.max(0, Math.ceil(start)); y < Math.min(h, end); y++) {
          const v = (y + .5 - start) / (end - start);
          const bend = .035 * Math.sin(v * 7 + phase) + .021 * Math.sin(v * 17 + phase * 2);
          const nearKnot = hasKnot ? Math.exp(-Math.pow((v - knotY) * 9, 2)) : 0;
          for (let x = Math.ceil(lane * w / lanes); x < (lane + 1) * w / lanes; x++) {
            const u = (x + .5) * lanes / w - lane;
            const edge = Math.min(u * w / lanes, (1 - u) * w / lanes, y + .5 - start, end - y - .5);
            const k = (u - knotX) * 4;
            const grain = u + bend + nearKnot * .18 * k / (.2 + k * k);
            const rings = Math.sin(grain * 55 + phase) + .52 * Math.sin(grain * 143 + phase * 3);
            const pore = sample(x, y);
            const knot = nearKnot * Math.exp(-k * k * 14);
            const variation = tint + rings * 5 + (pore - .5) * 8 - knot * 39;
            const bevel = THREE.MathUtils.smoothstep(edge, .1, 1.65);
            const j = (y * w + x) * 4;
            rgb[j] = 63 + (92 + variation) * bevel;
            rgb[j + 1] = 42 + (65 + variation * .82) * bevel;
            rgb[j + 2] = 30 + (42 + variation * .65) * bevel;
            rgb[j + 3] = 255;
            detail[j] = (146 + rings * 13 + pore * 16 - knot * 42) * bevel;
            detail[j + 1] = THREE.MathUtils.lerp(247, 188 - tint + rings * 17 + pore * 18, bevel);
            detail[j + 2] = 255; detail[j + 3] = 255;
          }
        }
        start = end;
      }
    }
  });
  // Rot = Höhe (bumpMap), Grün = Rauheit (roughnessMap), beide linear.
  const relief = raster(w, h, false, pixels => pixels.set(detail));
  return new THREE.MeshStandardMaterial({
    map, bumpMap: relief, roughnessMap: relief, bumpScale: .011, roughness: .88, vertexColors: true,
  });
}

export function rugMaterial(): THREE.MeshStandardMaterial {
  const size = 128;
  const fiberHeight = (x: number, y: number) => {
    const lx = (x + size) % size, ly = (y + size) % size;
    const strand = Math.sin(lx * Math.PI / 2) * Math.sin(ly * Math.PI / 4);
    return .66 * strand + .34 * (sample(lx, ly >> 1) - .5);
  };
  const normalMap = raster(size, size, false, rgb => {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const nx = fiberHeight(x - 1, y) - fiberHeight(x + 1, y);
      const ny = fiberHeight(x, y + 1) - fiberHeight(x, y - 1);
      const inv = 127.5 / Math.hypot(nx, ny, 2.8);
      const j = (y * size + x) * 4;
      rgb[j] = 127.5 + nx * inv; rgb[j + 1] = 127.5 + ny * inv;
      rgb[j + 2] = 127.5 + 2.8 * inv; rgb[j + 3] = 255;
    }
  });
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(7, 4);
  return new THREE.MeshStandardMaterial({
    map: surface('wollteppich'), normalMap, normalScale: new THREE.Vector2(.53, .53), roughness: 1, vertexColors: true,
  });
}

export function brickMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: surface('ziegel'), bumpMap: surface('ziegel-relief', false), bumpScale: .009,
    roughness: .93, vertexColors: true,
  });
}

/** Ein Atlas enthält vier Ziegellängen und acht Lagen: .24 m × .085 m je Stein inklusive Fuge.
 * Fassadenhöhe am ganzen Kamin gleich phasen; die Seiten rollen das Raster über die Ecke weiter. */
export function fitBrickUv(mesh: THREE.Mesh): void {
  if (!(mesh.geometry instanceof THREE.BoxGeometry)) return;
  const { width, depth } = mesh.geometry.parameters;
  const { position, normal, uv } = mesh.geometry.attributes;
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const side = normal.getX(i), cap = normal.getY(i), rear = normal.getZ(i) < 0;
    const along = side ? side * (width / 2 + depth / 2 - z) : rear ? width + depth - x : x;
    uv.setXY(i, (along + mesh.position.x + .12) / .96,
      (mesh.position.y + (cap ? z : y) - .035) / .68);
    const shade = .95 + .05 * Math.sin((x + mesh.position.x) * 5 + y * 4 + z * 2);
    colors.set([shade, shade * .988, shade * .975], i * 3);
  }
  mesh.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  uv.needsUpdate = true;
}
