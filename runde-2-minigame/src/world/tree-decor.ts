import * as THREE from 'three';
import type { FirBough } from './tree-fir';
import { treeRandom } from './tree-fir';

// A small, procedural reflection atlas for the ornaments only. Use the actual
// room environment when supplied, without touching scene.environment.
function warmReflections() {
  const w = 128, h = 64, rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h;
      const window = Math.exp(-((u - .73) ** 2 * 830 + (v - .42) ** 2 * 99));
      const glow = Math.exp(-((u - .3) ** 2 * 140 + (v - .47) ** 2 * 85));
      const ceiling = Math.exp(-((v - .24) ** 2 * 50)) * .42;
      const i = (y * w + x) * 4;
      rgba[i] = Math.min(255, 31 + 120 * glow + 140 * window + 93 * ceiling);
      rgba[i + 1] = Math.min(255, 23 + 65 * glow + 166 * window + 84 * ceiling);
      rgba[i + 2] = Math.min(255, 22 + 39 * glow + 205 * window + 68 * ceiling);
      rgba[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(rgba, w, h);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function starGeometry() {
  const xyz: number[] = [];
  const outer = .129;
  for (const sign of [1, -1]) {
    const edge = (i: number) => {
      const a = i * Math.PI / 5, r = outer * (i % 2 ? .46 : 1);
      return [-Math.sin(a) * r, Math.cos(a) * r, sign * .009];
    };
    for (let i = 0; i < 10; i++) {
      const a = edge(i), b = edge(i + 1);
      const front = (p: number[]) => [p[0], p[1], sign * .009];
      const back = (p: number[]) => [p[0], p[1], -sign * .009];
      xyz.push(0, 0, sign * .037, ...(sign > 0 ? [...a, ...b] : [...b, ...a]));
      if (sign > 0) xyz.push(...front(b), ...front(a), ...back(a), ...front(b), ...back(a), ...back(b));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  g.computeVertexNormals();
  return g;
}

export function addTreeDecor(root: THREE.Group, tiers: FirBough[][], height: number, sceneEnv: THREE.Texture | null) {
  const env = sceneEnv ?? warmReflections();
  const gold = new THREE.MeshStandardMaterial({ color: 0xe9ad52, metalness: .78, roughness: .26, envMap: env, envMapIntensity: .7 });
  const glass = new THREE.MeshPhysicalMaterial({ metalness: .56, roughness: .19, clearcoat: .92, clearcoatRoughness: .13, envMap: env, envMapIntensity: 1.15 });
  const star = new THREE.Mesh(starGeometry(), gold);
  star.name = 'tree-star';
  star.position.set(-.024, height - .047, .015);
  star.rotation.y = .3;
  root.add(star);

  const rnd = treeRandom(0xb411);
  const ornaments = tiers.slice(0, 7).flatMap((tier, i) => tier.filter((_, j) => (j + i) % 2 === 0));
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), glass, ornaments.length);
  const caps = new THREE.InstancedMesh(new THREE.CylinderGeometry(.76, 1, 1, 9), gold, ornaments.length);
  const loops = new THREE.InstancedMesh(new THREE.TorusGeometry(1, .19, 4, 8), gold, ornaments.length);
  const red = new THREE.Color(0xad202a), ochre = new THREE.Color(0xe6a43b), burgundy = new THREE.Color(0x7d1422);
  const tmp = new THREE.Object3D();
  for (const [i, bough] of ornaments.entries()) {
    const r = (.035 + rnd() * .025) * (1 - .20 * i / ornaments.length);
    const tip = bough.at(.86 + rnd() * .12);
    tip.y -= r + .042;
    tmp.position.copy(tip);
    tmp.scale.set(r, r * (1.01 + rnd() * .13), r);
    tmp.updateMatrix();
    balls.setMatrixAt(i, tmp.matrix);
    balls.setColorAt(i, i % 3 === 1 ? ochre : i % 4 === 2 ? burgundy : red);
    tmp.position.y += tmp.scale.y * .99;
    tmp.scale.set(r * .33, .013, r * .33);
    tmp.updateMatrix();
    caps.setMatrixAt(i, tmp.matrix);
    tmp.position.y += .014;
    tmp.scale.set(.011, .016, .011);
    tmp.updateMatrix();
    loops.setMatrixAt(i, tmp.matrix);
  }
  root.add(balls, caps, loops);

  // Lametta: einzeln über Zweigspitzen gelegte, verdrehte Silberstreifen.
  const positions: number[] = [], indices: number[] = [], colors: number[] = [];
  for (const tier of tiers.slice(0, 7)) {
    for (const bough of tier) {
      for (let strand = 0; strand < 4; strand++) {
        const tip = bough.at(.74 + rnd() * .24);
        tip.x += (rnd() - .5) * .095;
        tip.z += (rnd() - .5) * .095;
        const length = .055 + rnd() * .125, width = .0027 + rnd() * .0032;
        const phase = rnd() * Math.PI * 2, bend = (rnd() - .5) * .06;
        const value = .49 + rnd() * .45;
        const first = positions.length / 3;
        for (let row = 0; row <= 7; row++) {
          const t = row / 7, a = phase + 4.3 * t + .7 * Math.sin(t * 7);
          const radial = Math.sin(t * Math.PI * 2) * .011 + bend * t;
          const x = tip.x + Math.sin(bough.angle) * radial, z = tip.z + Math.cos(bough.angle) * radial;
          for (const side of [-.5, .5]) {
            positions.push(x + Math.sin(a) * width * side, tip.y - t * length, z + Math.cos(a) * width * side);
            colors.push(value * .91, value * .95, value);
          }
          if (row > 0) {
            const j = first + row * 2;
            indices.push(j - 2, j - 1, j, j, j - 1, j + 1);
          }
        }
      }
    }
  }
  const foil = new THREE.BufferGeometry();
  foil.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  foil.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  foil.setIndex(indices);
  foil.computeVertexNormals();
  const lametta = new THREE.Mesh(foil, new THREE.MeshStandardMaterial({
    side: THREE.DoubleSide, vertexColors: true, envMap: env, envMapIntensity: 1.4,
    metalness: .73, roughness: .21, emissive: 0x2d2720, emissiveIntensity: .48,
  }));
  lametta.name = 'tree-lametta';
  root.add(lametta);
}
