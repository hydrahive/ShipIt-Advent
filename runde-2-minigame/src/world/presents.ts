import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { GameId, PresentHandle } from '../core/types';
import { recipients, senderTag, wrapping } from './art/gift-print';

interface Spec { position: readonly number[]; size: readonly number[]; color: number; ribbon: number }
type Block = [w: number, h: number, d: number, x: number, y: number, z: number];

// Moderate Staffelung innerhalb der Layout-Toleranz, damit die hinteren Päckchen frei stehen.
const placement: Record<GameId, [number, number, number]> = {
  puzzle: [-.065, .141, -.13], memory: [-.075, .125, .09], simon: [-.105, -.02, .10],
  catch: [.149, -.13, -.09], boots: [.148, -.125, .10],
};

function blockGeometry([w, h, d, x, y, z]: Block) {
  return new THREE.BoxGeometry(w, h, d).translate(x, y, z);
}

function grouped(parent: THREE.Object3D, mat: THREE.Material, geos: THREE.BufferGeometry[], shadow = false) {
  const geometry = mergeGeometries(geos)!;
  geos.forEach(g => g.dispose());
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Satinband mit flacher, abgeschlossener Querschnittsform statt Ringen. */
function ribbonStrip(curve: THREE.Curve<THREE.Vector3>, widthAt: (t: number) => number) {
  const positions: number[] = [], indices: number[] = [];
  const corners = [[-1, -.0017], [1, -.0017], [1, .0017], [-1, .0017]];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    const p = curve.getPoint(t), tangent = curve.getTangent(t);
    const normal = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize();
    for (const [s, n] of corners) positions.push(p.x + normal.x * n, p.y + normal.y * n, p.z + s * widthAt(t) / 2);
    if (i < 30) for (let j = 0; j < 4; j++) {
      const a = 4 * i + j, b = 4 * i + (j + 1) % 4;
      indices.push(a, b, a + 4, b, b + 4, a + 4);
    }
  }
  indices.push(0, 2, 1, 0, 3, 2, 120, 121, 122, 120, 122, 123);
  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices); geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  // Damit alle Streifen mit Knotengeometrie zusammengeführt werden können.
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(positions.length / 3 * 2), 2));
  geo.computeVertexNormals();
  return geo;
}

function starShape(radius: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, r = radius * (i % 2 ? .45 : 1);
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

export function createPresent(id: GameId, spec: Spec, tagPrint = senderTag(recipients[id])): PresentHandle {
  const [w, h, d] = spec.size;
  const root = new THREE.Group(); root.name = `present-${id}`;
  const [dx, dz, angle] = placement[id];
  root.position.set(spec.position[0] + dx, spec.position[1] + .005, spec.position[2] + dz);
  root.rotation.y = angle;
  const print = wrapping(id, spec.color);
  const paper = new THREE.MeshStandardMaterial({
    map: print.map, bumpMap: print.relief, roughnessMap: print.relief, bumpScale: .0045,
    roughness: .92, emissive: 0xffffff, emissiveIntensity: .27,
  });
  paper.emissiveMap = paper.map;
  const satin = new THREE.MeshPhysicalMaterial({
    color: spec.ribbon, roughness: .38, metalness: .17, sheen: .65,
    sheenColor: new THREE.Color(spec.ribbon).lerp(new THREE.Color(0xffefd7), .32), sheenRoughness: .36,
    side: THREE.DoubleSide,
  });
  const lidH = h * .19, bodyH = h - lidH, edge = .011;
  const bodyParts: Block[] = [
    [w, edge, d, 0, edge / 2, 0],
    [w, bodyH, edge, 0, bodyH / 2, (d - edge) / 2],
    [w, bodyH, edge, 0, bodyH / 2, -(d - edge) / 2],
    [edge, bodyH, d - edge * 2, (w - edge) / 2, bodyH / 2, 0],
    [edge, bodyH, d - edge * 2, -(w - edge) / 2, bodyH / 2, 0],
  ];
  const body = grouped(root, paper, bodyParts.map(blockGeometry), true);
  body.name = 'geschenkpapier';
  const band = w * .15;
  const bands = (wp: number, hp: number, dp: number, z: number, top: boolean): Block[] => {
    const epsilon = .0013;
    const out: Block[] = [
      [band, hp, .0024, 0, hp / 2, z - dp / 2 - epsilon],
      [band, hp, .0024, 0, hp / 2, z + dp / 2 + epsilon],
      [.0024, hp, band, wp / 2 + epsilon, hp / 2, z],
      [.0024, hp, band, -wp / 2 - epsilon, hp / 2, z],
    ];
    if (top) out.push([band, .0024, dp + .003, 0, hp + epsilon, z], [wp + .003, .0024, band, 0, hp + epsilon + .0013, z]);
    return out;
  };
  grouped(root, satin, bands(w, bodyH, d, 0, false).map(blockGeometry));
  const lid = new THREE.Group(); lid.name = 'lid';
  lid.position.set(0, bodyH, -d / 2 - .005);
  root.add(lid);
  const lidZ = d / 2 + .005;
  grouped(lid, paper, [blockGeometry([w * 1.045, lidH, d * 1.045, 0, lidH / 2, lidZ])], true);
  grouped(lid, satin, bands(w * 1.045, lidH, d * 1.045, lidZ, true).map(blockGeometry));
  const bow = new THREE.Group(); bow.name = 'bow'; bow.position.set(0, lidH, lidZ); lid.add(bow);
  const knot = new THREE.SphereGeometry(1, 16, 8).scale(band * .55, band * .32, band * .66).translate(0, band * .35, 0);
  const bows: THREE.BufferGeometry[] = [knot];
  for (const side of [-1, 1]) {
    const pts = [
      [0, .040, -.015], [.12, .049, -.005], [.31, .092, -.012], [.26, .185, -.027], [.12, .164, -.008], [0, .057, .008],
    ].map(([x, y, z]) => new THREE.Vector3(side * w * x, w * y, w * z));
    bows.push(ribbonStrip(new THREE.CatmullRomCurve3(pts), t => band * (.70 + Math.sin(t * Math.PI) * .55)));
    const tail = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, .015, 0), new THREE.Vector3(side * w * .15, .023, d * .15),
      new THREE.Vector3(side * w * .29, .007, d * .23), new THREE.Vector3(side * w * .37, .007, d * .30),
    ]);
    bows.push(ribbonStrip(tail, t => band * (.78 - t * .24)));
  }
  grouped(bow, satin, bows, true);

  const tag = new THREE.Mesh(new THREE.PlaneGeometry(w * .47, w * .47 * 288 / 512), new THREE.MeshStandardMaterial({
    map: tagPrint, roughness: .94, side: THREE.DoubleSide,
  }));
  tag.name = 'geschenkanhaenger';
  const tagY = lidH * .37, tagZ = lidZ + d * .525 + .005;
  tag.position.set(-w * .25, tagY, tagZ); tag.rotation.set(-.31, .045, .15); lid.add(tag);
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.007, lidH + .016, lidZ), new THREE.Vector3(-w * .19, lidH + .011, lidZ + d * .26),
    new THREE.Vector3(-w * .36, lidH + .007, tagZ), new THREE.Vector3(-w * .42, tagY + w * .076, tagZ + .010),
  ]);
  lid.add(new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 14, .0017, 5, false),
    new THREE.MeshStandardMaterial({ color: 0xe7be7e, roughness: .77 })));

  const gold = new THREE.MeshStandardMaterial({
    color: 0xffc246, emissive: 0xffa525, emissiveIntensity: 1.05, roughness: .34, metalness: .28,
  });
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(w * .285), {
    bevelEnabled: true, bevelSize: .005, bevelThickness: .004, bevelSegments: 2, depth: .012,
  }), gold);
  star.name = 'stern'; star.position.set(0, h + w * .46, d * .60);
  star.visible = false; star.raycast = () => {}; root.add(star);

  // Weicher Bernsteinschein (kein Licht). Das dunkle Gold am inneren Rand
  // trennt die Spitzen vom kleinteiligen Geäst und von hellen Schleifen.
  const glow = document.createElement('canvas'); glow.width = glow.height = 64;
  const g = glow.getContext('2d')!;
  const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(80,38,10,.88)');
  gradient.addColorStop(.58, 'rgba(57,24,7,.90)');
  gradient.addColorStop(.77, 'rgba(168,89,29,.42)');
  gradient.addColorStop(1, 'rgba(215,131,39,0)');
  g.fillStyle = gradient; g.fillRect(0, 0, 64, 64);
  const glowTexture = new THREE.CanvasTexture(glow);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  const starGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, depthWrite: false, toneMapped: false }));
  starGlow.scale.setScalar(w * 1.02); starGlow.position.z = -.025;
  starGlow.visible = false; starGlow.raycast = () => {}; star.add(starGlow);

  const eye = new THREE.Vector3();
  star.onBeforeRender = (_renderer, _scene, camera) => {
    const portrait = (camera as THREE.PerspectiveCamera).aspect < .8;
    star.scale.setScalar(portrait ? 1.62 : 1);
    // Das hintere gelbe Päckchen steht unter ausladenden Zweigen. Den Stern
    // vor die Nadeln setzen, nicht über die Geometrie hinweg rendern.
    const forward = id === 'catch' ? .23 : 0;
    star.position.set(0, h + w * (portrait ? .64 : .46), d * (portrait ? .91 : .60) + forward);
    starGlow.visible = portrait;
    // Dezentes Pendeln um die Blickrichtung; die fünf Zacken bleiben auch hochkant lesbar.
    root.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld)).sub(star.position);
    const phase = performance.now() * .0024 + dx * 10;
    star.rotation.y = Math.atan2(eye.x, eye.z) + Math.sin(phase) * .17;
    star.rotation.x = -.12;
    star.rotation.z = Math.sin(phase + .5) * .06;
    star.updateMatrixWorld();
    gold.emissiveIntensity = (portrait ? 1.57 : 1.05) + .20 * Math.pow(.5 + .5 * Math.sin(phase + 1), 4);
  };

  const haloMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uGlow: { value: 0 } },
    vertexShader: `varying vec2 vUv;
      void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vUv; uniform float uGlow;
      void main(){float r=length((vUv-.5)*2.);
        float a=(1.-smoothstep(.20,1.,r))*.37 + exp(-pow((r-.61)*10.,2.))*.19;
        gl_FragColor=vec4(1.,.51,.19,uGlow*a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(w * 2.4, d * 2.4), haloMat);
  halo.name = 'auswahllicht'; halo.rotation.x = -Math.PI / 2; halo.position.y = .001;
  halo.visible = false; halo.raycast = () => {}; root.add(halo);
  return {
    id, root, lid, bow, size: new THREE.Vector3(w * 1.045, h, d * 1.045),
    topCenter: () => lid.localToWorld(new THREE.Vector3(0, lidH, lidZ)),
    setGlow(v) {
      const glow = THREE.MathUtils.clamp(v, 0, 1);
      paper.emissiveIntensity = .27 + 1.08 * glow;
      halo.visible = glow > 0;
      haloMat.uniforms.uGlow.value = glow;
    },
    setStar(on) { star.visible = on; },
  };
}
