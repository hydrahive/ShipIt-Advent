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
  const widths = Array.from({ length: lanes }, (_, i) => .70 + sample(i, 61) * .60);
  const total = widths.reduce((a, b) => a + b, 0);
  const detail = new Uint8ClampedArray(w * h * 4);
  const map = raster(w, h, true, rgb => {
    let left = 0;
    for (let lane = 0; lane < lanes; lane++) {
      const laneWidth = widths[lane] * w / total;
      const right = left + laneWidth;
      let start = -sample(lane, 50) * 370;
      for (let board = 0; start < h; board++) {
        const id = lane * 19 + board;
        const end = start + 210 + sample(id, 4) * 220;
        const tint = (sample(id, 8) - .5) * 36;
        const phase = sample(id, 12) * 6.28;
        const knotX = .20 + sample(id, 25) * .60;
        const knotY = .16 + sample(id, 31) * .68;
        const hasKnot = sample(id, 37) > .52;
        for (let y = Math.max(0, Math.ceil(start)); y < Math.min(h, end); y++) {
          const v = (y + .5 - start) / (end - start);
          const bend = .035 * Math.sin(v * 7 + phase) + .021 * Math.sin(v * 17 + phase * 2);
          const nearKnot = hasKnot ? Math.exp(-Math.pow((v - knotY) * 9, 2)) : 0;
          for (let x = Math.max(0, Math.ceil(left - .5)); x < Math.min(w, right - .5); x++) {
            const u = (x + .5 - left) / laneWidth;
            const edge = Math.min(u * laneWidth, (1 - u) * laneWidth, y + .5 - start, end - y - .5);
            const k = (u - knotX) * 4;
            const grain = u + bend + nearKnot * .18 * k / (.2 + k * k);
            const rings = Math.sin(grain * 55 + phase) + .52 * Math.sin(grain * 143 + phase * 3);
            const pore = sample(x, y);
            const knot = nearKnot * Math.exp(-k * k * 14);
            const variation = tint + rings * 5 + (pore - .5) * 8 - knot * 39;
            const bevel = THREE.MathUtils.smoothstep(edge, -.15, 1.52);
            const j = (y * w + x) * 4;
            rgb[j] = 73 + (85 + variation) * bevel;
            rgb[j + 1] = 46 + (63 + variation * .82) * bevel;
            rgb[j + 2] = 31 + (43 + variation * .65) * bevel;
            rgb[j + 3] = 255;
            detail[j] = (146 + rings * 13 + pore * 16 - knot * 42) * bevel;
            detail[j + 1] = THREE.MathUtils.lerp(247, 188 - tint + rings * 17 + pore * 18, bevel);
            detail[j + 2] = 255; detail[j + 3] = 255;
          }
        }
        start = end;
      }
      left = right;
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

// Durchgehender Läuferverband mit ausreichend großer Periode für den gesamten Kamin.
const brickColumns = 16, brickCourses = 32;
const brickWidth = .24, courseHeight = .078;

export function brickMaterial(): THREE.MeshStandardMaterial {
  const size = 1024;
  const detail = new Uint8ClampedArray(size * size * 4);
  const map = raster(size, size, true, rgb => {
    const palette = Array.from({ length: brickCourses }, (_, row) =>
      Array.from({ length: brickColumns }, (_, col) => ({
        tint: (sample(col + 13, row) - .5) * 48,
        fired: (sample(col + 47, row) - .5) * 29,
        width: .037 + sample(col + 21, row) * .036,
      })));
    for (let y = 0; y < size; y++) {
      const v = ((size - y - .5) / size) * brickCourses;
      const row = Math.floor(v);
      for (let x = 0; x < size; x++) {
        const u = (x + .5) * brickColumns / size + (row % 2) * .5;
        const index = Math.floor(u);
        const brick = palette[row][index % brickColumns];
        const grain = sample(x, y) - .5;
        const largeGrain = sample(x >> 2, y >> 2) - .5;
        const vy = v - row;
        const ux = u - index;
        const joint = Math.min(Math.min(ux, 1 - ux) * 2.9, Math.min(vy, 1 - vy));
        const bevel = THREE.MathUtils.smoothstep(joint + largeGrain * .062, brick.width, brick.width + .074);
        // Poren, Schrumpfrillen und beidseitig ungleichmäßig gebrannte Kanten.
        const striae = Math.sin(vy * 62 + Math.sin(ux * 11) * 1.3) * Math.sin(ux * 4 + brick.fired);
        const mottling = grain * 15 + largeGrain * 17 + striae * 4 - 15 * (1 - vy) ** 3;
        const pit = grain < -.45 && largeGrain < -.19 ? 25 : 0;
        const solid = brick.tint + mottling - pit;
        const j = (y * size + x) * 4;
        rgb[j] = THREE.MathUtils.lerp(106 + grain * 20, 161 + solid, bevel);
        rgb[j + 1] = THREE.MathUtils.lerp(94 + grain * 20, 88 + solid * .75 + brick.fired, bevel);
        rgb[j + 2] = THREE.MathUtils.lerp(78 + grain * 18, 62 + solid * .64 + brick.fired * .68, bevel);
        rgb[j + 3] = 255;
        detail[j] = 44 + grain * 14 + (116 + striae * 8 + largeGrain * 30 - pit) * bevel;
        detail[j + 1] = 245 - (52 + brick.tint * .6) * bevel;
        detail[j + 2] = 255; detail[j + 3] = 255;
      }
    }
  });
  const relief = raster(size, size, false, pixels => pixels.set(detail));
  map.wrapS = map.wrapT = relief.wrapS = relief.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshStandardMaterial({
    map, bumpMap: relief, roughnessMap: relief, bumpScale: .015, roughness: .97, vertexColors: true,
  });
}

/** UV je Fläche nach Bauteilmaßen. Vorderseite ist die durchgehende Bezugsebene für alle vier Boxen. */
export function fitBrickUv(mesh: THREE.Mesh): void {
  if (!(mesh.geometry instanceof THREE.BoxGeometry)) return;
  const { width, depth } = mesh.geometry.parameters;
  const { position, normal, uv } = mesh.geometry.attributes;
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const side = normal.getX(i), cap = normal.getY(i), rear = normal.getZ(i) < 0;
    const along = side ? side * (width / 2 + depth / 2 - z) : rear ? width + depth - x : x;
    uv.setXY(i, (along + mesh.position.x + .12) / (brickColumns * brickWidth),
      (mesh.position.y + (cap ? z : y) - .035) / (brickCourses * courseHeight));
    const shade = .95 + .05 * Math.sin((x + mesh.position.x) * 5 + y * 4 + z * 2);
    colors.set([shade, shade * .988, shade * .975], i * 3);
  }
  mesh.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  uv.needsUpdate = true;
}
