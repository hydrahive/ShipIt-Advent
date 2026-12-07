import * as THREE from 'three';
import type { Ctx } from '../core/types';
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
      xyz.push(0, 0, sign * .037, ...(sign > 0 ? [...a, ...b] : [...b, ...a]));
      if (sign > 0) {
        const c = edge(i).slice(0, 2).concat(-.009), d = edge(i + 1).slice(0, 2).concat(-.009);
        xyz.push(...a, ...c, ...d, ...a, ...d, ...b);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  g.computeVertexNormals();
  return g;
}

export function addTreeDecor(root: THREE.Group, tiers: FirBough[][], height: number, ctx: Ctx) {
  const env = ctx.scene.environment ?? warmReflections();
  const gold = new THREE.MeshStandardMaterial({ color: 0xe9ad52, metalness: .78, roughness: .26, envMap: env, envMapIntensity: .7 });
  const glass = new THREE.MeshPhysicalMaterial({ metalness: .56, roughness: .19, clearcoat: .92, clearcoatRoughness: .13, envMap: env, envMapIntensity: 1.15 });
  const star = new THREE.Mesh(starGeometry(), gold.clone());
  star.material.emissive.setHex(0xffbf55);
  star.material.emissiveIntensity = 0;
  glass.emissive.setHex(0xffb051);
  glass.emissiveIntensity = 0;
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
  balls.name = 'tree-ornament-balls';
  caps.name = 'tree-ornament-caps';
  loops.name = 'tree-ornament-loops';
  const batches = [balls, caps, loops];
  // Bewegliche Instanzen können die ursprüngliche Sammel-BoundingSphere verlassen.
  for (const batch of batches) {
    batch.frustumCulled = false;
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }
  const tmp = new THREE.Object3D();
  const hitMaterial = new THREE.MeshBasicMaterial();
  const swing = new THREE.Matrix4(), matrix = new THREE.Matrix4();
  const axis = new THREE.Vector3(), localPoint = new THREE.Vector3();
  const color = new THREE.Color();
  const glowColor = new THREE.Color(0xffcc79);
  const states = ornaments.map((bough, i) => {
    const r = (.035 + rnd() * .025) * (1 - .20 * i / ornaments.length);
    const tip = bough.at(.86 + rnd() * .12);
    tip.y -= r + .042;
    tmp.position.copy(tip);
    tmp.scale.set(r, r * (1.01 + rnd() * .13), r);
    tmp.updateMatrix();
    balls.setMatrixAt(i, tmp.matrix);
    const baseColor = i % 3 === 1 ? ochre : i % 4 === 2 ? burgundy : red;
    balls.setColorAt(i, baseColor);
    tmp.position.y += tmp.scale.y * .99;
    tmp.scale.set(r * .33, .013, r * .33);
    tmp.updateMatrix();
    caps.setMatrixAt(i, tmp.matrix);
    tmp.position.y += .014;
    tmp.scale.set(.011, .016, .011);
    tmp.updateMatrix();
    loops.setMatrixAt(i, tmp.matrix);
    const pivot = tmp.position.clone().add(new THREE.Vector3(0, .016, 0));
    const rest = batches.map(batch => {
      const m = new THREE.Matrix4();
      batch.getMatrixAt(i, m);
      m.elements[12] -= pivot.x; m.elements[13] -= pivot.y; m.elements[14] -= pivot.z;
      return m;
    });
    // Der Picker übergibt keinen instanceId und verwaltet Hover je Pickable.
    // Deshalb eine unsichtbare, mitbewegte Raycast-Hülle je Instanz (kein Draw Call).
    const hit = new THREE.Mesh(balls.geometry, hitMaterial);
    hit.name = `tree-ornament-hit-${i + 1}`;
    hit.visible = false;
    balls.getMatrixAt(i, matrix);
    matrix.decompose(hit.position, hit.quaternion, hit.scale);
    root.add(hit);
    const state = { pivot, hit, rest, baseColor, radius: r, hovered: false, glow: 0,
      kick: 0, at: -Infinity, animatedAt: 0, age: 0, axis: new THREE.Vector3(0, 0, 1), neighbors: [] as number[] };
    ctx.picker.register({
      id: hit.name, object: hit, priority: 0, enabled: () => ctx.state.current === 'room',
      hover: on => { state.hovered = on; },
      tap(point) {
        root.worldToLocal(axis.copy(ctx.camera.position)).sub(state.pivot);
        axis.y = 0;
        axis.normalize();
        root.worldToLocal(localPoint.copy(point)).sub(hit.position);
        const side = Math.sign(axis.z * localPoint.x - axis.x * localPoint.z) || 1;
        const now = performance.now();
        impulse(i, now, .76 * side);
        for (const j of state.neighbors) if (now - states[j].at > 550) impulse(j, now, -.16 * side);
        const pitch = THREE.MathUtils.clamp((.06 - r) / .032, 0, 1);
        ctx.events.emit('room:tap', { id: `ornament:${pitch.toFixed(2)}` });
      },
    });
    return state;
  });
  root.add(balls, caps, loops);
  // Weitere Anhänger zwischen den Ornamenten: gerippte Glaszapfen und
  // matte, abgeflachte Strohsterne. Kugel-Picker bleibt unangetastet.
  const extraRng = treeRandom(0x3a57);
  const spare = tiers.slice(0, 7).flatMap((tier, i) => tier.filter((_, j) => (j + i) % 2 !== 0));
  const icicle = new THREE.LatheGeometry([
    [0, -1], [.11, -.86], [.28, -.66], [.25, -.59], [.45, -.48], [.39, -.36], [.68, -.23],
    [.62, -.11], [.88, .04], [.81, .18], [.94, .36], [.70, .62], [.35, .76], [.30, .98], [0, 1],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 12);
  const pinecones = new THREE.InstancedMesh(icicle, new THREE.MeshPhysicalMaterial({
    envMap: env, envMapIntensity: .9, metalness: .18, roughness: .31, clearcoat: .80,
  }), Math.ceil(spare.length / 2));
  const straw = new THREE.InstancedMesh(starGeometry(), new THREE.MeshStandardMaterial({ roughness: .91 }), Math.floor(spare.length / 2));
  pinecones.name = 'tree-ornament-glass-cones';
  straw.name = 'tree-ornament-straw-stars';
  for (const [i, bough] of spare.entries()) {
    const isStar = i % 2 !== 0, batch = isStar ? straw : pinecones;
    tmp.position.copy(bough.at(.80 + .16 * extraRng()));
    tmp.position.y -= isStar ? .083 : .097;
    if (isStar) tmp.scale.set(.48, .48, .17);
    else tmp.scale.set(.028, .064, .028);
    tmp.rotation.set((extraRng() - .5) * .27, bough.angle, (extraRng() - .5) * .32);
    tmp.updateMatrix();
    batch.setMatrixAt(Math.floor(i / 2), tmp.matrix);
    batch.setColorAt(Math.floor(i / 2), new THREE.Color(isStar ? (i % 3 ? 0xdfbb78 : 0xab7848) : (i % 3 ? 0x91afb0 : 0xa64032)));
  }
  root.add(pinecones, straw);
  for (const [i, s] of states.entries()) {
    s.neighbors = states.map(({ pivot }, j) => ({ j, d: s.pivot.distanceToSquared(pivot) }))
      .filter(({ j, d }) => j !== i && d < .53 ** 2).sort((a, b) => a.d - b.d).slice(0, 2).map(({ j }) => j);
  }

  function impulse(i: number, at: number, kick: number) {
    const s = states[i];
    s.at = at;
    s.animatedAt = at;
    s.age = 0;
    s.kick = kick;
    s.axis.copy(axis);
  }

  let wasSparkling = false;
  function update(hint: number, sparkle: number, starGlow: number, finaleAge: number) {
    star.material.emissiveIntensity = starGlow;
    glass.emissiveIntensity = .13 * sparkle;
    lametta.material.emissiveIntensity = .43 + sparkle * (1.55 + .52 * Math.sin(finaleAge * 5));
    const now = performance.now();
    let moved = false, tinted = false;
    for (const [i, s] of states.entries()) {
      const glow = ctx.state.current === 'room' && s.hovered ? 1 : hint;
      if (glow !== s.glow || sparkle > 0 || wasSparkling) {
        s.glow = glow;
        const glint = sparkle * Math.max(0, Math.sin(finaleAge * 6 + i * 2.4)) ** 4;
        balls.setColorAt(i, color.copy(s.baseColor).lerp(glowColor, .34 * glow + .28 * glint)
          .multiplyScalar(1 + .42 * glow + .58 * glint));
        tinted = true;
      }
      if (s.kick === 0) continue;
      // Wie bei der restlichen Raumanimation den Schritt begrenzen: Ein
      // langer Renderframe darf den sichtbaren ersten Ausschlag nicht überspringen.
      s.age += Math.min(.09, (now - s.animatedAt) * .001);
      s.animatedAt = now;
      const age = s.age;
      const angle = age < 2.5 ? s.kick * Math.sin(age * (12 - 34 * s.radius)) * Math.exp(-1.75 * age) : 0;
      if (age >= 2.5) s.kick = 0;
      swing.makeRotationAxis(s.axis, angle).setPosition(s.pivot);
      for (const [part, batch] of batches.entries()) {
        matrix.multiplyMatrices(swing, s.rest[part]);
        batch.setMatrixAt(i, matrix);
        if (part === 0) matrix.decompose(s.hit.position, s.hit.quaternion, s.hit.scale);
      }
      moved = true;
    }
    wasSparkling = sparkle > 0;
    if (moved) for (const batch of batches) batch.instanceMatrix.needsUpdate = true;
    if (tinted && balls.instanceColor) balls.instanceColor.needsUpdate = true;
  }

  // Lametta: einzeln über Zweigspitzen gelegte, verdrehte Silberstreifen.
  const positions: number[] = [], indices: number[] = [], colors: number[] = [];
  for (const tier of tiers.slice(0, 7)) {
    for (const bough of tier) {
      for (let strand = 0; strand < 3; strand++) {
        const tip = bough.at(.74 + rnd() * .24);
        tip.x += (rnd() - .5) * .095;
        tip.z += (rnd() - .5) * .095;
        const length = .075 + rnd() * .135, width = .0018 + rnd() * .0028;
        const phase = rnd() * Math.PI * 2, bend = (rnd() - .5) * .06;
        const value = .59 + rnd() * .40;
        const first = positions.length / 3;
        for (let row = 0; row <= 7; row++) {
          const t = row / 7, a = phase + 4.3 * t + .7 * Math.sin(t * 7);
          const radial = Math.sin(t * Math.PI * 2) * .011 + bend * t + .027 * t;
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
    side: THREE.DoubleSide, vertexColors: true, envMap: env, envMapIntensity: 1.65,
    metalness: .77, roughness: .19, emissive: 0x34312b, emissiveIntensity: .43,
  }));
  lametta.name = 'tree-lametta';
  root.add(lametta);
  return update;
}
