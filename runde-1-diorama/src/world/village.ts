import { buildAmbientMotion } from './ambientMotion';
import { WINDMILL } from './windmill';
import { villageContact, type Contact } from './villageContact';
import { outerLanterns, outerPaths } from './outerPaths';
import { outerHouses } from "./outerHouses";
import { buildBrook } from './brook';
import { bridgeGround, brookBank, brookX, outerTerrain } from './outerTerrain';
import { snowTracks } from './snowTracks';
import { powderRelief, snowRelief } from './snowRelief';
import * as T from 'three';
import type { Built, Quality } from '../core/types';
import { BELL, BIG_TREE, FOREST, GLOBE_CENTER, GLOBE_RADIUS, GROUND_RADIUS, HAMLETS, HOUSES, BROOK, OVERLOOK,
  PLAZA, POND, SLED_HILL, SNOWMAN, STABLE, WALK_RADIUS } from '../config/layout';
import { FEATURES } from '../config/features';
import { ball, box, Cutouts, cylinder, felt, part, pose, seed, stamp } from './craft';
import { house } from './houses';
import { spruce } from './spruce';
import { moonDirection, villageMoon } from './moon';
import { foundation } from './foundation';
import { overlay, surface } from './dorfPbr';
import { villageAtmosphere } from './villageAtmosphere';

// State-dependent fog belongs to the engine: a global Scene.fog would swallow the desk.
export const villageFog = { color: 0x899fbe, near: 24, far: 167 } as const;

/** Boden in Dorfmetern. Spielpunkte in der Mitte bleiben exakt auf der Nullebene. */
function terrainHeight(x: number, z: number) {
  const r = Math.hypot(x, z);
  const d = Math.hypot(x - SLED_HILL.x, z - SLED_HILL.z) / SLED_HILL.radius;
  const hill = Math.max(0, 1 - d * d) ** 2 * SLED_HILL.height;
  const drift = Math.min(1, Math.max(0, (r - (WALK_RADIUS - 6)) / 5)) * (0.25 + 0.19 * Math.sin(x * 0.3 + z * 0.25));
  return brookBank(hill + drift + outerTerrain(x, z), x, z);
}

export function groundHeight(x: number, z: number) { return bridgeGround(terrainHeight(x,z), x,z); }

function terrain(root: T.Group) {
  // Denser outer rings follow terraces and stream banks without changing the core.
  const coreRadius = Math.min(GROUND_RADIUS, 55), coreRings = Math.ceil(coreRadius / 1.22);
  const edgeRings = Math.ceil((GROUND_RADIUS - coreRadius) / 1.55);
  const rings = coreRings + edgeRings, slices = 96;
  const positions = [0, 0, 0], indices: number[] = [];
  const colors: number[] = [], uv = [0, 0];
  const rng = seed(77);
  const white = new T.Color(FEATURES.dorfSchnee ? 0xf8faff : 0xf1f6ff);
  const color = (ao = 1) => {
    const shade = ao * (.92 + rng() * .08);
    colors.push(white.r * shade, white.g * shade, white.b * shade);
  };
  color(.63);
  for (let k = 1; k <= rings; k++) for (let i = 0; i < slices; i++) {
    const a = i / slices * Math.PI * 2;
    let r = k <= coreRings ? k * coreRadius / coreRings
      : coreRadius + (k - coreRings) * (GROUND_RADIUS - coreRadius) / edgeRings;
    // Last ring follows the sphere at the actual drift height, not a nominal flat disk.
    if (k === rings) for (let pass = 0; pass < 4; pass++) {
      const dy = terrainHeight(r * Math.cos(a), r * Math.sin(a)) - GLOBE_CENTER.y;
      r = Math.sqrt(GLOBE_RADIUS ** 2 - dy ** 2);
    }
    const x = r * Math.cos(a), z = r * Math.sin(a);
    // Low drifts bank against house walls without changing collision or the rim.
    let bank = 0;
    let contact = .32 * Math.exp(-((x - BIG_TREE.x) ** 2 + (z - BIG_TREE.z) ** 2) / 5.2);
    for (const house of HOUSES) {
      const a = house.rotY ?? Math.atan2(-house.x, -house.z);
      const dx = x - house.x, dz = z - house.z;
      const u = Math.abs(dx * Math.cos(a) - dz * Math.sin(a));
      const v = dx * Math.sin(a) + dz * Math.cos(a);
      const wall = Math.max(u, Math.abs(v));
      const door = v > 0 ? T.MathUtils.smoothstep(u, .7, 1.4) : 1;
      contact = Math.max(contact, .28 * (1 - T.MathUtils.smoothstep(2.8, 4.65, wall)));
      bank = Math.max(bank, .18 * Math.exp(-((wall - 3.05) ** 2) / .64) * door);
    }
    positions.push(x, terrainHeight(x, z) + (k === rings ? 0 : bank), z);
    uv.push(x / 3.6, -z / 3.6);
    color(1 - contact);
    const p = 1 + (k - 1) * slices + i, q = 1 + (k - 1) * slices + (i + 1) % slices;
    if (k === 1) indices.push(0, q, p);
    else indices.push(p - slices, q - slices, p, q - slices, q, p);
  }
  const tile = new T.BufferGeometry();
  tile.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  tile.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  tile.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  tile.setIndex(indices); tile.computeVertexNormals();
  const finish = overlay(surface('schnee', 1.23), 'kopfstein-schnee', `
    ${snowRelief}
    ${FEATURES.dorfSchnee ? powderRelief : ''}
    ${snowTracks}
    float paving(vec2 uv) {
      vec2 p = uv * 3.6 - vec2(${PLAZA.x.toFixed(2)}, ${(-PLAZA.z).toFixed(2)});
      float broken = .56 * sin(p.x * 2.7 + p.y * 1.4) + .29 * cos(p.y * 4.1 - p.x * 2.9);
      float snowPatch = .14 * sin(p.x * 3.7) * cos(p.y * 3.1);
      return (1. - smoothstep(${(PLAZA.radius - 1.4).toFixed(2)}, ${(PLAZA.radius + .9).toFixed(2)}, length(p) + broken)) * (.84 + snowPatch);
    }
  `, 'paving(vMapUv)');
  const blend = finish.onBeforeCompile;
  finish.onBeforeCompile = function (shader, renderer) {
    blend.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader
      .replace('texture2D(normalMap, vNormalMapUv).xyz', 'mix(snowNormalSample(normalMap, vNormalMapUv, 1. - dorfMix), vec3(.5,.5,1.), packedSnow * .67)')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 trails = snowTrail(vMapUv * 3.6) * (1. - dorfMix);
        float packedSnow = max(trails.x, trails.y * .83);
        diffuseColor.rgb *= mix(vec3(1.), vec3(.34,.43,.57), packedSnow);
        diffuseColor.rgb *= 1. + trails.z * .37;
        float snowTone = snowNoise(vMapUv * .36 + 8.9) * 2. - 1.;
        diffuseColor.rgb *= 1. + (1. - dorfMix) * snowTone * vec3(.06,.046,.032);
      `).replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        roughnessFactor = mix(roughnessFactor, .41, packedSnow * .72);
      `).replace('#include <aomap_fragment>', `#include <aomap_fragment>
        // Self-occlusion of wind-carved troughs that the unchanged mesh cannot cast.
        float reliefHeight = snowHeight(vMapUv * 3.6);
        float leeOcclusion = (1. - smoothstep(-.17,.23,reliefHeight)) * (1. - dorfMix);
        reflectedLight.indirectDiffuse *= 1. - .48 * leeOcclusion;
        reflectedLight.directDiffuse *= 1. - .52 * leeOcclusion;
      `).replace('#include <opaque_fragment>', `
        // Stable world-space flakes. Fade before subpixel cells can alias, but
        // keep near-camera glints legible under the actual projection.
        vec2 cells = vMapUv * 56.;
        vec2 cell = floor(cells);
        vec2 jitter = vec2(snowHash(cell + 17.), snowHash(cell - 29.));
        float footprint = max(length(dFdx(cells)), length(dFdy(cells)));
        float dotRadius = .105 + .11 * jitter.x;
        float spark = 1. - smoothstep(dotRadius, dotRadius + max(.04, footprint * .68),
          length(fract(cells) - (.24 + .52 * jitter)));
        vec3 viewToEye = normalize(vViewPosition);
        vec3 moonV = mat3(viewMatrix) * snowMoonDir;
        vec3 halfMoon = normalize(viewToEye + moonV);
        vec3 crystalWorld = normalize(vec3((jitter.x - .5) * 2.8, .68, (jitter.y - .5) * 2.8));
        vec3 crystal = mat3(viewMatrix) * crystalWorld;
        float alignment = smoothstep(.958, .998, dot(crystal, halfMoon));
        float range = (1. - smoothstep(9., 15., length(vViewPosition))) * (1. - smoothstep(.58, 1.45, footprint));
        float crystalLight = smoothstep(.1, .49, length(reflectedLight.directDiffuse));
        float shine = spark * alignment * range * crystalLight * step(.74, snowHash(cell + 95.)) * (1. - dorfMix) * (1. - packedSnow * .72);
        outgoingLight += vec3(.55,.75,1.0) * shine;
        #include <opaque_fragment>
      `);
    shader.uniforms.snowMoonDir = { value: moonDirection };
    shader.fragmentShader = 'uniform vec3 snowMoonDir;\n' + shader.fragmentShader;
  };
  if (FEATURES.dorfSchnee) {
    // Keep paving unchanged; replace only the snow contribution to each channel.
    const legacy = finish.onBeforeCompile;
    finish.onBeforeCompile = function (shader, renderer) {
      legacy.call(this, shader, renderer);
      shader.fragmentShader = shader.fragmentShader
        .replace('texture2D(map, vMapUv)', 'powderAlbedo(map, vMapUv)')
        .replace('snowNormalSample(normalMap, vNormalMapUv, 1. - dorfMix)',
          'powderNormalSample(normalMap, vNormalMapUv, 1. - dorfMix)')
        .replace('return vec3(compact, runner, berm);', 'return vec3(compact, runner, berm) * smoothstep(.22,.65,snowNoise(p * .41 + 24.));')
        .replace('vec3(.34,.43,.57)', 'vec3(.62,.65,.67)')
        .replace('1. + trails.z * .37', '1. + trails.z * .27')
        .replace('roughnessFactor = mix(roughnessFactor, .41, packedSnow * .72);', 'roughnessFactor = mix(.96, roughnessFactor, dorfMix);')
        .replace('step(.74, snowHash(cell + 95.))', '.35 * step(.975, snowHash(cell + 95.))');
    };
    const key = finish.customProgramCacheKey();
    finish.customProgramCacheKey = () => `${key}/dorfSchnee`;
  }
  const ground = part(root, tile, finish);
  ground.name = 'dorf-snow-and-paving'; ground.receiveShadow = true;
  root.add(foundation(positions.slice(-slices * 3)));
}

function plaza(root: T.Group) {
  const g = new T.Group();
  g.position.set(PLAZA.x, 0, PLAZA.z);
  root.add(g);
  const rng = seed(412);
  const tree = new Cutouts();
  const height = BIG_TREE.height;
  const model = spruce(height - 1.8, 4.55, true);
  const decorated = new T.Group(); decorated.name = 'village-tree';
  decorated.position.set(BIG_TREE.x, 0, BIG_TREE.z);
  root.add(decorated);
  for (const mesh of [model.crown, model.trunk]) {
    mesh.castShadow = mesh.receiveShadow = true;
    decorated.add(mesh);
  }
  model.ornaments.forEach(({ x, y, z }, i) => tree.add(ball((.13 + .10 * rng()) * (FEATURES.dorfLook ? .4 : 1)),
    [0xa92538, 0xe9b754, 0x74a7aa][i % 3], x, y, z));
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .54 : 1.17;
    if (!i) star.moveTo(Math.cos(a) * r, Math.sin(a) * r); else star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  star.closePath();
  tree.add(new T.ExtrudeGeometry(star, { depth: .23, bevelEnabled: false }).rotateY(-.22),
    0xffcf59, 0, height - 1.17, 0);
  const baubles = tree.finish(decorated, new T.MeshStandardMaterial({ vertexColors: true, roughness: .33, metalness: .34, emissive: 0x352913, emissiveIntensity: .35 }));
  baubles.castShadow = true;

  const bell = new Cutouts();
  for (const x of [-.85, .85]) bell.add(box(.2, 2.45, .26), 0x715147, BELL.x + x, 1.225, BELL.z);
  bell.add(box(2.15, .26, .51), 0xcddeee, BELL.x, 2.42, BELL.z);
  bell.add(cylinder(.23, .6, .68), 0xdaaa50, BELL.x, 1.93, BELL.z);
  bell.add(ball(.15), 0x8e5838, BELL.x, 1.54, BELL.z);
  bell.finish(root);
}

function stable(root: T.Group) {
  const g = new T.Group();
  g.position.set(STABLE.x, 0, STABLE.z);
  g.rotation.y = STABLE.rotY;
  root.add(g);
  const b = new Cutouts();
  for (const x of [-2.7, 2.7]) {
    b.add(box(.26, 3.8, 7.9), 0x925c45, x, 1.9, 0);
    for (const z of [-3.65, 3.65]) b.add(box(.35, 3.9, .36), 0x58413b, x, 1.95, z);
  }
  b.add(box(5.5, 3.7, .28), 0x77523e, 0, 1.85, -3.76);
  b.add(box(5.55, .28, .32), 0x715044, 0, 3.57, 3.87);
  for (const s of [-1, 1]) {
    b.add(box(3.65, .28, 8.6).rotateZ(-s * .5), 0x775260, s * 1.5, 4.37, 0);
    b.add(box(3.59, .29, 8.48).rotateZ(-s * .5), 0xe7f0ff, s * 1.46, 4.58, 0);
  }
  for (let i = 0; i < 3; i++) {
    b.add(box(1.45, .69, 1.12), 0xcaa569, -1.6 + i * 1.55, .345, -2.35);
    b.add(box(1.46, .71, .06), 0x9c7652, -1.6 + i * 1.55, .355, -2.37);
  }
  b.finish(g).castShadow = true;
}

const nearWindmill = (x:number,z:number) => Math.hypot(x-WINDMILL.x,z-WINDMILL.z)<WINDMILL.clearing;

function scenery(root: T.Group, colliders: NonNullable<Built['colliders']>) {
  if (FEATURES.pond) {
    const ice = new Cutouts();
    ice.add(cylinder(POND.radius, POND.radius, .11, 40), 0x9ac4dc, POND.x, .08, POND.z);
    ice.add(new T.RingGeometry(POND.radius * .86, POND.radius + .18, 40).rotateX(-Math.PI / 2),
      0xcddeed, POND.x, .14, POND.z);
    for (let i = 0; i < 8; i++) {
      ice.add(box(2.25, .02, .055).rotateY(i * .74), 0xd4e9f4,
        POND.x + Math.cos(i * 2.39) * 4.7, .14, POND.z + Math.sin(i * 2.39) * 4.7);
    }
    ice.finish(root, new T.MeshStandardMaterial({ vertexColors: true, roughness: .32 }));
  }
  const trees: T.Object3D[] = [], drifts: T.Object3D[] = [];
  const rng = seed(137);
  for (let i = 0; i < FOREST.count; i++) {
    const a = i * 2.399, r = Math.sqrt((i + .5) / FOREST.count) * FOREST.radius;
    const x = FOREST.x + Math.cos(a) * r, z = FOREST.z + Math.sin(a) * r;
    const size = .64 + rng() * .55, y = groundHeight(x, z);
    if (Math.hypot(x, z) > WALK_RADIUS - 1) continue;
    trees.push(pose(x, y, z, a, size));
    colliders.push({ type: 'cylinder', x, z, r: .8 * size, yMin: y, yMax: y + 6.4 * size });
  }
  const outerTrees: T.Object3D[] = [];
  const farTrees: T.Object3D[] = [];
  const ringRng = seed(2309);
  function pathClear(x: number, z: number) {
    return outerPaths.every(path => path.slice(1).every(([bx,bz], i) => {
      const [ax,az] = path[i], dx = bx - ax, dz = bz - az;
      const u = T.MathUtils.clamp(((x-ax)*dx + (z-az)*dz)/(dx*dx + dz*dz), 0, 1);
      return Math.hypot(x-ax-u*dx, z-az-u*dz) > 4.1;
    }));
  }
  // Smooth angular density variation makes small glades without clearing a whole sector.
  for (const [belt, radius, count] of [[0,91,66], [1,99,81], [2,107,105]] as const) {
    for (let i=0; i<count; i++) {
      const a = 2*Math.PI*(i + belt*.37 + (ringRng()-.5)*1.48)/count;
      const cluster = .54 + .23*Math.sin(9*a + .73) + .18*Math.cos(17*a - 1.21);
      if (belt < 2 && ringRng() > .83 + .17*cluster) continue;
      const r = radius + 2.5*Math.sin(5*a + belt) + (ringRng()-.5)*9;
      const x = r*Math.cos(a), z = r*Math.sin(a);
      const nearWater = z > BROOK.fromZ-4 && z < BROOK.toZ+4 && Math.abs(x-brookX(z)) < BROOK.halfWidth+3.1;
      if (r > 110 || nearWater || Math.hypot(x-OVERLOOK.x,z-OVERLOOK.z)<7.8 ||
          HAMLETS.some(h=>Math.hypot(x-h.x,z-h.z)<h.size*4.7+2.2) || !pathClear(x,z) ||
          outerTrees.some(o=>Math.hypot(x-o.position.x,z-o.position.z)<3.35+1.6*(1-cluster))) continue;
      const size = .50 + .90 * ringRng();
      const yaw=ringRng()*Math.PI*2, leanX=(ringRng()-.5)*.11, leanZ=(ringRng()-.5)*.11;
      const ground = groundHeight(x,z);
      let low = ground;
      for(let j=0;j<8;j++) {
        const angle=j*Math.PI/4;
        low=Math.min(low,groundHeight(x+Math.cos(angle)*2.12*size,z+Math.sin(angle)*2.12*size));
      }
      const tree = pose(x, low, z, yaw, size);
      tree.rotation.x=leanX; tree.rotation.z=leanZ;
      outerTrees.push(tree);
      if (belt === 2) farTrees.push(tree);
      if (r < WALK_RADIUS && !(FEATURES.kugelLeben && nearWindmill(x,z))) colliders.push({type:'cylinder',x,z,r:.68*size,yMin:low-.12,yMax:ground+6.7*size});
    }
  }
  // One trunk batch, two crown meshes; the established 057 silhouette is
  // retained in the last belt, using fewer longitudinal subdivisions there.
  const grove = spruce(6.7,2.60,false,true,true);
  const rim = spruce(6.7,2.60,false,true,true, true);
  const rimSet = new Set(farTrees);
  for (const [name, model, instances] of [
    ['outer-groves',grove.crown,outerTrees.filter(tree=>!rimSet.has(tree))],
    ['outer-grove-rim-lod',rim.crown,farTrees], ['outer-grove-trunks',grove.trunk,outerTrees],
  ] as const) {
    const shown=FEATURES.kugelLeben ? instances.filter(({position:p})=>!nearWindmill(p.x,p.z)) : instances;
    const mesh=stamp(model.geometry,model.material,shown);
    mesh.name=name; mesh.receiveShadow=true; root.add(mesh);
  }
  rim.trunk.geometry.dispose();
  const detail = new Cutouts();
  for (const [x,z] of [[-80,48],[-72,46],[-58,-48],[63,53],[88,39],[37,62],[-30,-79]]) {
    const y=groundHeight(x,z), a=rng()*6;
    detail.add(ball(1).scale(1.6,.83,1.05).rotateY(a),0x6d7787,x,y+.20,z);
    detail.add(ball(1).scale(1.42,.27,.87).rotateY(a),0xdbe7f3,x,y+.77,z);
    colliders.push({type:'cylinder',x,z,r:.98,yMin:y-.35,yMax:y+1.02});
  }
  for (const h of HAMLETS.filter(h=>h.style==='wood'||h.style==='barn')) {
    const x=h.x+4.4*h.size,z=h.z-2.6,y=groundHeight(x,z);
    for (let i=0;i<7;i++) detail.add(cylinder(.16,.19,1.37,7).rotateX(Math.PI/2),i%2?0xa98b6f:0x765a51,
      x+(i%3)*.31,y+.16+Math.floor(i/3)*.31,z);
    colliders.push({type:'box',min:[x-.18,y-.15,z-.71],max:[x+.82,y+.93,z+.71]});
  }
  detail.finish(root).name='outer-rocks-and-firewood';
  const pine = spruce(6.2, 2.48);
  const forest = stamp(pine.crown.geometry, pine.crown.material, trees);
  const trunks = stamp(pine.trunk.geometry, pine.trunk.material, trees);
  forest.name = 'forest-instances'; trunks.name = 'forest-trunks';
  for (const mesh of [forest, trunks]) {
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
  }
  for (let i = 0; i < 74; i++) {
    const tree = outerTrees[Math.floor(i * outerTrees.length / 74)];
    const a = i * 2.399, offset = 1.5 + rng() * 1.5;
    const x = tree.position.x + Math.cos(a) * offset, z = tree.position.z + Math.sin(a) * offset;
    if (Math.hypot(x,z) > 111 || !pathClear(x,z) || (FEATURES.kugelLeben && nearWindmill(x,z))) continue;
    const o = pose(x, groundHeight(x, z), z, a);
    o.scale.set(1 + rng() * 1.35, .29 + rng() * .52, .68 + rng() * .82);
    drifts.push(o);
  }
  root.add(stamp(ball(1), felt(0xf0f6ff), drifts));

  const fence = new Cutouts();
  fence.add(box(.24, 1.3, .24), 0x886354, 0, .62, 0);
  for (const y of [.48, .95]) fence.add(box(2.28, .14, .14), 0xad8065, 1.11, y, 0);
  fence.add(ball(.22).scale(1, .52, 1), 0xe7eff8, 0, 1.26, 0);
  const fenceModel = fence.finish(new T.Group());
  const fences: T.Object3D[] = [];
  for (const h of HOUSES) {
    const a = h.rotY ?? Math.atan2(-h.x, -h.z);
    for (let i = 0; i < 4; i++) {
      const x = h.x + Math.cos(a) * (i * 2.25 - 4.5) - Math.sin(a) * 4.1;
      const z = h.z - Math.sin(a) * (i * 2.25 - 4.5) - Math.cos(a) * 4.1;
      fences.push(pose(x, groundHeight(x, z), z, a));
    }
  }
  for (const h of HAMLETS) for (let i=0;i<3;i++) {
    const x=h.x+(i-1)*2.1,z=h.z-4.9*h.size;
    fences.push(pose(x,groundHeight(x,z),z));
    colliders.push({type:'box',min:[x-.14,groundHeight(x,z)-.25,z-.15],max:[x+2.25,groundHeight(x,z)+1.55,z+.15]});
  }
  const fenceMesh = stamp(fenceModel.geometry, fenceModel.material, fences);
  fenceMesh.name = 'fence-instances'; root.add(fenceMesh);

  const lanterns = Array.from({ length: 8 }, (_, i) => {
    const a = (i + .5) * Math.PI / 4;
    return pose(PLAZA.x + PLAZA.radius * Math.cos(a), 0, PLAZA.z + PLAZA.radius * Math.sin(a), a);
  });
  for (const [x,z] of outerLanterns) lanterns.push(pose(x, groundHeight(x,z), z));
  if (FEATURES.dorfLook) lanterns.forEach(lantern => lantern.scale.setScalar(.7));
  const lamp = new Cutouts();
  lamp.add(cylinder(.065, .18, 2.55, 8), 0x526271, 0, 1.275, 0);
  lamp.add(box(.48, .11, .48), 0x514657, 0, 2.44, 0);
  lamp.add(cylinder(0, .42, .32, 4).rotateY(Math.PI / 4), 0xd9e8f4, 0, 3.01, 0);
  const lampModel = lamp.finish(new T.Group());
  const lampPosts = stamp(lampModel.geometry, lampModel.material, lanterns);
  lampPosts.name = 'village-lamp-posts'; root.add(lampPosts);
  root.add(stamp(box(.36, .44, .36).translate(0, 2.71, 0),
    new T.MeshStandardMaterial({ color: 0xffd49d, emissive: 0xff992f, emissiveIntensity: 1.1 }), lanterns));
  if (FEATURES.dorfLook) {
    const feet: Contact[] = [[BIG_TREE.x,BIG_TREE.z,2.1,1.85,.63],
      // Snowman has no static base mesh; the character contact batch owns it.
      ...lanterns.map(({position:p}): Contact=>[p.x,p.z,.75,.70,.70]),
      ...fences.map(({position:p}): Contact=>[p.x,p.z,.43,.39,.61])];
    for (const h of [...HOUSES,...HAMLETS]) {
      const a = 'style' in h && h.style === 'mill' ? Math.PI
        : ('rotY' in h ? h.rotY : undefined) ?? Math.atan2(-h.x,-h.z);
      const size = 'size' in h ? h.size : 1;
      const depth = 'style' in h && h.style === 'barn' ? 3.55 : 2.84;
      for (const x of [-2.84,2.84]) for (const z of [-depth,depth]) feet.push([
        h.x+size*(x*Math.cos(a)+z*Math.sin(a)), h.z+size*(-x*Math.sin(a)+z*Math.cos(a)),
        1.15*size,.96*size,.61,
      ]);
    }
    root.add(villageContact(feet,groundHeight));
  }
}

function snowfall(root: T.Group, q: Quality) {
  const rng = seed(161), n = q === 'low' ? 100 : q === 'medium' ? 220 : 380;
  const flakes = new T.InstancedMesh(ball(1), new T.MeshBasicMaterial({ color: 0xf1f6ff }), n);
  flakes.name = 'snowfall-instances'; flakes.frustumCulled = false;
  root.add(flakes);
  const particles = Array.from({ length: n }, () => {
    const r = Math.sqrt(rng()) * (WALK_RADIUS - 2), a = rng() * 2 * Math.PI;
    return { x: r * Math.cos(a), z: r * Math.sin(a), phase: rng(), speed: 1.05 + rng() * 1.6, s: .077 + rng() * .10 };
  });
  const dummy = new T.Object3D();
  flakes.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return (t: number) => {
    particles.forEach(({ x, z, phase, speed, s }, i) => {
      const dx = x + Math.sin(t * .62 + i) * 1.03, dz = z + Math.cos(t * .40 + i) * 1.03;
      const floor = groundHeight(dx, dz), ceiling = GLOBE_CENTER.y + Math.sqrt(GLOBE_RADIUS ** 2 - dx ** 2 - dz ** 2) - 1;
      const span = ceiling - floor;
      dummy.position.set(dx, ceiling - span * ((phase + t * speed / span) % 1), dz);
      dummy.scale.setScalar(s);
      dummy.updateMatrix(); flakes.setMatrixAt(i, dummy.matrix);
    });
    flakes.instanceMatrix.needsUpdate = true;
  };
}

/** Pflicht-Anker bleiben an den Weltkoordinaten der M0-Graybox. */
export function buildVillage(q: Quality): Built {
  const root = new T.Group(); root.name = 'village';
  const anchors: NonNullable<Built['anchors']> = {
    tree: new T.Vector3(BIG_TREE.x, 0, BIG_TREE.z), bell: new T.Vector3(BELL.x, 0, BELL.z),
    stable: new T.Vector3(STABLE.x - 6, 0, STABLE.z), sleigh: new T.Vector3(STABLE.x - 8, 0, STABLE.z + 4),
    'npc:snowman': new T.Vector3(SNOWMAN.x, 0, SNOWMAN.z),
  };
  const colliders: NonNullable<Built['colliders']> = [
    { type: 'cylinder', x: BIG_TREE.x, z: BIG_TREE.z, r: 2.5, yMin: 0, yMax: BIG_TREE.height },
    { type: 'box', min: [STABLE.x - 4, 0, STABLE.z - 3], max: [STABLE.x + 4, 4, STABLE.z + 3] },
  ];
  terrain(root); plaza(root); stable(root);
  for (const h of HOUSES) {
    const rot = h.rotY ?? Math.atan2(-h.x, -h.z);
    const g = house(h); g.name = h.id; g.position.set(h.x, 0, h.z); g.rotation.y = rot; root.add(g);
    anchors[`door:${h.id}`] = new T.Vector3(h.x + Math.sin(rot) * 4.2, 0, h.z + Math.cos(rot) * 4.2);
    anchors[`chimney:${h.id}`] = new T.Vector3(h.x, 7, h.z);
    colliders.push({ type: 'cylinder', x: h.x, z: h.z, r: 4, yMin: 0, yMax: h.id === 'chapel' ? 11.4 : 7 });
  }
  outerHouses(root, anchors, colliders);
  const updateBrook = buildBrook(root, colliders, terrainHeight);
  scenery(root, colliders);
  const ambient = FEATURES.kugelLeben ? buildAmbientMotion(root, groundHeight) : undefined;
  if (ambient) {
    const {x,z}=WINDMILL, y=groundHeight(x,z);
    colliders.push({type:'cylinder',x,z,r:2.7,yMin:y-.55,yMax:y+11.6});
  }
  villageAtmosphere(root);
  const moon = villageMoon();
  root.add(moon, moon.target, new T.HemisphereLight(0xa6c6ff, 0x726678, .31));
  const snow = snowfall(root, q); snow(0);
  return { root, anchors, colliders, update: (_dt, t) => { snow(t); updateBrook(t); ambient?.(t); } };
}
