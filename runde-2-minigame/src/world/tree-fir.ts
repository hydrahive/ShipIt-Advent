import * as THREE from 'three';

export function treeRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
}

export interface FirBough {
  angle: number;
  length: number;
  at(s: number): THREE.Vector3;
}

/** Needle with a raised midrib; local +Y follows the direction of growth. */
function needleGeometry() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 0, -.5, .32, 0, -.35, .76, 0, 0, 1, 0,
    .35, .76, 0, .5, .32, 0, 0, .48, .24,
  ], 3));
  g.setIndex([0, 6, 1, 1, 6, 2, 2, 6, 3, 3, 6, 4, 4, 6, 5, 5, 6, 0]);
  g.setAttribute('color', new THREE.Float32BufferAttribute([
    .47, .47, .47, .72, .72, .72, .86, .86, .86, .74, .74, .74,
    .86, .86, .86, .72, .72, .72, 1, 1, 1,
  ], 3));
  g.computeVertexNormals();
  return g;
}

export function addFir(root: THREE.Group, height: number): FirBough[][] {
  const rnd = treeRandom(0xf172), scale = height / 2.2;
  const bark = new THREE.MeshStandardMaterial({ color: 0x654731, roughness: .92 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.013, .066, 2.08, 10), bark);
  trunk.position.y = 1.07;
  trunk.rotation.z = .012;
  root.add(trunk);

  const stand = new THREE.LatheGeometry([
    [0, .009], [.185, .009], [.195, .031], [.192, .052], [.176, .060],
    [.089, .087], [.084, .165], [.071, .174], [.069, .098], [0, .098],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 24);
  const foot = new THREE.Mesh(stand, new THREE.MeshStandardMaterial({ color: 0x544234, roughness: .48, metalness: .37 }));
  foot.receiveShadow = true;
  root.add(foot);

  const shoots: [THREE.Vector3, THREE.Vector3, number][] = [];
  const joints: [THREE.Vector3, THREE.Vector3, number][] = [];
  const tiers: FirBough[][] = [];
  const whorls = [
    // Höhe, Ausladung, Zahl der Leitäste: keine geschlossene Mantelfläche.
    [.44, .83, 10], [.66, .76, 9], [.89, .64, 9], [1.12, .55, 8],
    [1.34, .44, 8], [1.56, .34, 7], [1.77, .23, 6], [1.96, .13, 5],
  ];
  for (const [layer, [heightAtTrunk, radius, count]] of whorls.entries()) {
    const tier: FirBough[] = [];
    tiers.push(tier);
    for (let j = 0; j < count; j++) {
      const a = 2 * Math.PI * j / count + layer * .82 + (rnd() - .5) * .28;
      const length = radius * (.86 + rnd() * .24) * scale;
      const y = (heightAtTrunk + (rnd() - .5) * .072) * scale;
      const lift = (.046 + rnd() * .10 + layer * .007) * scale;
      const droop = (.04 + rnd() * .055) * (1 - layer * .075) * scale;
      const curl = (rnd() - .5) * .38;
      const at = (s: number) => new THREE.Vector3(
        Math.sin(a + curl * s) * s * length - .012 * y,
        y - droop * Math.sin(s * Math.PI) + lift * s * s * s,
        Math.cos(a + curl * s) * s * length,
      );
      tier.push({ angle: a + curl, length, at });
      for (let p = 0; p < 4; p++) {
        const start = at(p / 4), end = at((p + 1) / 4);
        joints.push([start, end, (.013 * length + .002) * (1 - p * .22)]);
        if (p) shoots.push([start, end, length]);
      }
      const pairs = layer < 4 ? 5 : layer < 6 ? 4 : 3;
      for (let p = 0; p < pairs; p++) {
        for (const side of [-1, 1]) {
          const s = .25 + p * (.58 / pairs) + rnd() * .065;
          const base = at(s);
          const az = a + curl * s + side * (.55 + rnd() * .69);
          const len = length * (.25 + rnd() * .15) * (1.1 - s * .55);
          const tip = base.clone().add(new THREE.Vector3(Math.sin(az) * len, (.06 + rnd() * .38) * len, Math.cos(az) * len));
          shoots.push([base, tip, length]);
          if (layer < 5) {
            for (const offset of [.42, .69]) {
              const fork = base.clone().lerp(tip, offset);
              const az2 = az - side * (.4 + rnd() * .6);
              const len2 = len * (.40 + rnd() * .20);
              shoots.push([fork, fork.clone().add(new THREE.Vector3(Math.sin(az2) * len2, (.12 + rnd() * .48) * len2, Math.cos(az2) * len2)), length]);
            }
          }
        }
      }
    }
  }
  // Zwischenkränze aus kürzeren, lichten Seitentrieben. Eigener Seed:
  // Die von Kerzen, Kugeln und Finale benutzten FirBoughs bleiben identisch.
  const infill = treeRandom(0x482c);
  for (let layer = 0; layer < tiers.length - 1; layer++) {
    const upper = tiers[layer + 1];
    for (const [j, bough] of tiers[layer].entries()) {
      const lower = bough.at(.40 + infill() * .23), above = upper[j % upper.length].at(0);
      lower.y = THREE.MathUtils.lerp(lower.y, above.y, .26 + infill() * .42);
      const azimuth = bough.angle + (j % 2 ? -1 : 1) * (.28 + infill() * .38);
      const len = bough.length * (.19 + infill() * .25);
      const end = lower.clone().add(new THREE.Vector3(Math.sin(azimuth) * len, (.08 + infill() * .31) * len, Math.cos(azimuth) * len));
      shoots.push([lower, end, len]);
      for (const side of [-1, 1]) {
        const fork = lower.clone().lerp(end, .36 + infill() * .38), a = azimuth + side * (.4 + infill() * .6);
        shoots.push([fork, fork.clone().add(new THREE.Vector3(Math.sin(a), .15 + infill() * .33, Math.cos(a)).multiplyScalar(len * .43)), len]);
      }
    }
  }
  // Neuer Austrieb um den Gipfeltrieb, oberhalb des letzten Astkranzes.
  for (let i = 0; i < 7; i++) {
    const start = new THREE.Vector3(-.024, (1.99 + i * .021) * scale, 0);
    const a = i * 2.39996;
    shoots.push([start, start.clone().add(new THREE.Vector3(Math.sin(a) * .06, .048, Math.cos(a) * .06)), .15]);
  }

  const wood = new THREE.InstancedMesh(new THREE.CylinderGeometry(.55, 1, 1, 5, 1, true), bark, joints.length);
  const tmp = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), direction = new THREE.Vector3();
  for (const [i, [start, end, r]] of joints.entries()) {
    direction.subVectors(end, start);
    tmp.position.copy(start).lerp(end, .5);
    tmp.scale.set(r, direction.length() + .005, r);
    tmp.quaternion.setFromUnitVectors(up, direction.normalize());
    tmp.updateMatrix();
    wood.setMatrixAt(i, tmp.matrix);
  }
  root.add(wood);

  // Vereinfachte Astschatten statt jeder Nadel in allen sechs Punktlicht-Ansichten.
  const boughs = tiers.flat();
  const proxy = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), boughs.length);
  for (const [i, bough] of boughs.entries()) {
    tmp.position.copy(bough.at(.56));
    tmp.rotation.set(0, bough.angle, 0);
    tmp.scale.set(.045 + .13 * bough.length, .027 + .03 * bough.length, .043 + .39 * bough.length);
    tmp.updateMatrix();
    proxy.setMatrixAt(i, tmp.matrix);
  }
  proxy.name = 'tree-shadow-boughs';
  proxy.castShadow = true;
  root.add(proxy);

  const needleCount = (a: THREE.Vector3, b: THREE.Vector3) => Math.max(4, Math.ceil(a.distanceTo(b) * 96));
  const foliage = new THREE.InstancedMesh(needleGeometry(), new THREE.MeshStandardMaterial({
    roughness: 1, side: THREE.DoubleSide, vertexColors: true,
  }), shoots.reduce((n, [a, b]) => n + needleCount(a, b), 0));
  const colors = [0x264533, 0x375c3d, 0x284e3d, 0x4d7041, 0x75915b, 0x58794f].map(c => new THREE.Color(c));
  const axis = new THREE.Vector3(), cross = new THREE.Vector3();
  let i = 0;
  for (const [a, b, d] of shoots) {
    direction.subVectors(b, a).normalize();
    cross.crossVectors(up, direction).normalize();
    const n = needleCount(a, b);
    const shade = colors[Math.floor(rnd() * colors.length)];
    const tone = shade.clone();
    const clusterLength = .68 + rnd() * .47;
    const twist = (rnd() - .5) * 1.65;
    const asymmetry = .65 + rnd() * .70;
    for (let j = 0; j < n; j++) {
      const u = Math.min(1, (j + rnd() + .52 * Math.sin(j * 2.4)) / n);
      tmp.position.copy(a).lerp(b, u);
      // Seitlich aufgefächerte, weich aufwärts gerichtete Nordmann-Nadeln.
      const sign = j % 2 ? 1 : -1;
      const fan = (j % 4 < 2 ? .18 : .58) + rnd() * .34;
      axis.copy(direction).multiplyScalar(.21 + rnd() * .57)
        .addScaledVector(cross, sign * fan * (sign > 0 ? asymmetry : 1.4 - .4 * asymmetry))
        .addScaledVector(up, -.31 + rnd() * .68 + sign * twist * .50).normalize();
      const len = (.027 + rnd() * .051 + .049 * d) * (1.05 - u * .32) * scale * clusterLength;
      tmp.scale.set(.0028 + rnd() * .0053, len, .0045);
      tmp.quaternion.setFromUnitVectors(up, axis);
      tmp.rotateY((rnd() - .5) * 1.75);
      tmp.updateMatrix();
      foliage.setMatrixAt(i, tmp.matrix);
      foliage.setColorAt(i++, tone.copy(shade).lerp(colors[4], (u ** 5) * .30 * rnd()).multiplyScalar(.82 + rnd() * .26));
    }
  }
  foliage.name = 'tree-needles';
  foliage.receiveShadow = true;
  root.add(foliage);
  return tiers;
}
