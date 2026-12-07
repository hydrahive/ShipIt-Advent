import * as THREE from 'three';
import { WINDOW } from '../config/layout';
import type { Ctx } from '../core/types';
import { batchDetails, box, surface, timber } from './materials';

function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/** Mehrere getrennte Ebenen hinter der Wandöffnung ergeben echte Tiefenstaffelung bei Parallax. */
function landscape(parent: THREE.Object3D) {
  const sky = new THREE.ShaderMaterial({
    vertexShader: `varying vec2 vUv;
      void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 vUv;
      float hash(vec2 p){return fract(sin(dot(p,vec2(57.31,113.7)))*43758.54);}
      float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
      void main(){
        vec2 p=vUv;
        vec3 blue=mix(vec3(.23,.36,.53),vec3(.014,.042,.105),smoothstep(.26,.86,p.y));
        vec2 m=(p-vec2(.25,.367))*vec2(1.19,1.);
        float dist=length(m), radius=.023;
        float halo=exp(-dist*20.);
        blue+=vec3(.21,.32,.54)*halo*.78;
        vec2 cell=p*vec2(102.,72.);
        float r=hash(floor(cell)), s=length(fract(cell)-.5);
        blue+=vec3(.62,.79,1.)*step(.978,r)*(1.-smoothstep(.025,.16,s))*.65;
        float clouds=noise(vec2(p.x*11.+p.y*7.,p.y*39.))*.65+noise(p*vec2(27.,91.))*.35;
        blue=mix(blue,vec3(.18,.28,.44),smoothstep(.44,.8,clouds)*.24*(.55+halo));
        float maria=noise(m*154.+4.)*.52+noise(m*344.)*.30+noise(m*721.)*.18;
        float lambert=sqrt(max(0.,1.-pow(dist/radius,2.)));
        vec3 moon=mix(vec3(.62,.73,.96),vec3(3.2,2.9,2.22),(.64+.36*lambert)*smoothstep(.08,.78,maria));
        gl_FragColor=vec4(mix(blue,moon,1.-smoothstep(radius-.0008,radius+.0008,dist)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.PlaneGeometry(5.45, 4.58), sky);
  dome.position.set(1.02, 1.15, -.96);
  parent.add(dome);
  const low = (x: number) => -.34 + .11 * Math.sin(x * 2.45 + .6) + .065 * Math.cos(x * 4.9);
  const high = (x: number) => -.11 + .16 * Math.sin(x * 1.8 + .7) + .10 * Math.cos(x * 3.2);
  const rand = randomSource(74290);
  function hills(height: (x: number) => number, z: number, light: number, shade: number) {
    const pos = [], colors = [], indices = [];
    const c1 = new THREE.Color(light), c2 = new THREE.Color(shade);
    for (let i = 0; i <= 88; i++) {
      const x = (i / 88) * 5 - 2.5;
      const crest = height(x);
      const variation = .08 * (1 + Math.cos(x * 7.3));
      for (let j = 0; j < 5; j++) {
        const v = j / 4;
        pos.push(x, crest - v * (1.66 + crest), z);
        const c = c1.clone().lerp(c2, Math.min(1, v * .86 + variation));
        colors.push(c.r, c.g, c.b);
        if (i < 88 && j < 4) {
          const k = i * 5 + j;
          indices.push(k, k + 1, k + 5, k + 1, k + 6, k + 5);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setIndex(indices); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    parent.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  }
  function forest(count: number, z: number, base: (x: number) => number, size: number, shade: number, light: number, snow: number) {
    const positions: number[] = [], colors: number[] = [];
    const shadow = new THREE.Color(shade), lit = new THREE.Color(light), ice = new THREE.Color(snow);
    type Point = [number, number];
    function triangle(a: Point, b: Point, c: Point, ca: THREE.Color, cb = ca, cc = ca) {
      positions.push(...a, z, ...b, z, ...c, z);
      colors.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
    }
    for (let i = 0; i < count; i++) {
      const x = (i + rand()) / count * 5 - 2.5;
      const y = base(x) - (.036 + rand() * .11);
      const h = size * (.36 + rand() * .72), w = h * (.15 + rand() * .19), lean = (rand() - .5) * w * .58;
      const deep = shadow.clone().lerp(lit, rand() * .22);
      const face = deep.clone().lerp(lit, .20 + rand() * .36);
      triangle([x - w * .075, y], [x + w * .073, y], [x + lean, y + h], deep, deep, face);
      const tiers = 8 + Math.floor(rand() * 5);
      for (let b = tiers - 1; b >= 0; b--) {
        const v = (b + .65) / tiers;
        const mid = x + lean * (1 - v), yy = y + h * (1 - v);
        for (const sign of [-1, 1]) {
          const l = sign * w * v ** .8 * (.52 + rand() * .65);
          const dy = h * (.045 + rand() * .095);
          const q = h * (.025 + rand() * .032);
          const a: Point = [mid, yy + q], b: Point = [mid + l * .51, yy - dy * .40 + q * .61];
          const c: Point = [mid + l, yy - dy], d: Point = [mid + l * .73, yy - dy * .80 - q * .57];
          const e: Point = [mid + l * .26, yy - dy * .80 - q], f: Point = [mid, yy - q * 1.46];
          triangle(a, b, d, face, face, deep); triangle(b, c, d, face, face, deep);
          triangle(a, d, e, face, deep, deep); triangle(a, e, f, face, deep, deep);
          if (v > .16 && rand() > .27) {
            const cap = ice.clone().lerp(face, rand() * .44);
            const underside = cap.clone().lerp(face, .56);
            const lip: Point = [mid + l * (.71 + rand() * .18), yy - dy * .86];
            const fold: Point = [mid + l * .39, yy - dy * .57 - q * .22];
            const inner: Point = [mid + l * .11, yy - q * .31];
            triangle(a, b, fold, cap, cap, underside); triangle(a, fold, inner, cap, underside, underside);
            triangle(b, lip, fold, cap, underside, underside);
          }
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    parent.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  }
  forest(73, -.89, x => high(x + .24) + .13, .47, 0x4b6584, 0x6a87a5, 0x8fa7c0);
  forest(55, -.78, high, .58, 0x2a415d, 0x526d88, 0x839fb8);
  hills(high, -.74, 0x8cabc7, 0x435a78);
  forest(35, -.57, low, .91, 0x152a39, 0x375364, 0x8daac0);
  hills(low, -.52, 0xabbfd2, 0x526d91);
  forest(19, -.39, x => low(x + .47) - .29, .72, 0x132b35, 0x31535f, 0x9eb8ca);
  hills(x => low(x + .47) - .22, -.31, 0x9caec9, 0x506286);
}

function nikolausBoot(parent: THREE.Object3D, ctx: Ctx, x: number, direction: number, scale: number) {
  const boot = new THREE.Group(); boot.name = 'nikolausstiefel';
  boot.position.set(x, -.727, .188);
  boot.rotation.y = direction;
  boot.scale.setScalar(scale);
  parent.add(boot);
  const red = new THREE.MeshStandardMaterial({ color: 0xaa2621, emissive: 0xc13a24, emissiveIntensity: 0, bumpMap: surface('kalkputz-relief', false), bumpScale: .024, roughness: .68 });
  const sole = new THREE.MeshStandardMaterial({ color: 0x38201c, roughness: .87 });
  const fur = new THREE.MeshStandardMaterial({ color: 0xf3e7d2, emissive: 0xe9a475, emissiveIntensity: 0, roughness: 1 });
  const inner = new THREE.MeshStandardMaterial({ color: 0x412b25, roughness: .92 });
  const shape = new THREE.Shape();
  shape.moveTo(-.096, .022); shape.bezierCurveTo(-.16, .025, -.16, .101, -.089, .111);
  shape.bezierCurveTo(-.04, .119, -.022, .124, -.025, .195);
  shape.lineTo(.103, .202); shape.bezierCurveTo(.091, .105, .135, .080, .105, .030);
  shape.bezierCurveTo(.078, .004, -.043, .016, -.096, .022);
  const foot = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .076, bevelEnabled: true, bevelSize: .013, bevelThickness: .022, bevelSegments: 3, steps: 1, curveSegments: 14 }), red);
  foot.position.z = -.038; foot.castShadow = true;
  boot.add(foot);
  const base = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), sole);
  base.scale.set(.131, .024, .077); base.position.set(-.015, .020, 0); boot.add(base);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.076, .056, .17, 24, 1, true), red);
  shaft.scale.z = .85; shaft.position.set(.038, .223, 0); boot.add(shaft);
  const opening = new THREE.Mesh(new THREE.CircleGeometry(.069, 24), inner);
  opening.rotation.x = -Math.PI / 2; opening.scale.y = .86; opening.position.set(.038, .282, 0); boot.add(opening);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(.070, .022, 10, 28), fur);
  collar.rotation.x = Math.PI / 2; collar.scale.y = .86; collar.position.set(.038, .303, 0); boot.add(collar);
  const fluff = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.021, 1), fur, 30);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < fluff.count; i++) {
    const a = i * Math.PI * 2 / fluff.count;
    dummy.position.set(.038 + Math.cos(a) * .071, .305 + .008 * Math.cos(i * 6.3), .063 * Math.sin(a));
    dummy.scale.setScalar(.81 + (i % 5) * .071);
    dummy.updateMatrix(); fluff.setMatrixAt(i, dummy.matrix);
  }
  boot.add(fluff);
  // Farbakzent und leicht abgeflachte Schale mit grünem Stielansatz in einem Mesh.
  const peel = new THREE.SphereGeometry(.055, 20, 12);
  const vertexColors = [];
  const oranges = [new THREE.Color(0xf79a26), new THREE.Color(0xec7e19), new THREE.Color(0x697733)];
  const vertices = peel.getAttribute('position');
  for (let i = 0; i < vertices.count; i++) {
    const y = vertices.getY(i);
    const c = oranges[y > .052 ? 2 : i % 4 === 0 ? 1 : 0];
    vertexColors.push(c.r, c.g, c.b);
  }
  peel.setAttribute('color', new THREE.Float32BufferAttribute(vertexColors, 3));
  const fruit = new THREE.Mesh(peel, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72 }));
  fruit.name = 'mandarine';
  fruit.scale.y = .82;
  fruit.position.set(.038, .319, 0);
  fruit.raycast = () => {};
  boot.add(fruit);

  let hovered = false, now = 0, tappedAt = -Infinity;
  ctx.picker.register({
    id: 'boot', object: boot, priority: 0,
    enabled: () => ctx.state.current === 'room',
    hover: on => { hovered = on; },
    tap: () => { tappedAt = now; ctx.events.emit('room:tap', { id: 'boot' }); },
  });
  return (t: number, hint: number) => {
    now = t;
    const age = Math.min(1, t - tappedAt);
    const wobble = Math.exp(-5.3 * age) * Math.sin(23 * age) * (1 - age);
    boot.rotation.set(-.24 * wobble, direction, .40 * wobble);
    const flight = THREE.MathUtils.clamp((age - .04) / .86, 0, 1);
    const lift = 4 * flight * (1 - flight);
    fruit.position.set(.038 - .10 * Math.sin(Math.PI * flight) * flight, .319 + .245 * lift, .040 * lift);
    fruit.rotation.z = lift * 1.8;
    const highlight = ctx.state.current === 'room' ? Math.max(Number(hovered), hint) : 0;
    red.emissiveIntensity = .32 * highlight;
    fur.emissiveIntensity = .16 * highlight;
  };
}

export function createWindow(parent: THREE.Object3D, ctx: Ctx) {
  const [x, y, z] = WINDOW.center;
  const w = WINDOW.width, h = WINDOW.height;
  const root = new THREE.Group(); root.name = 'winterfenster';
  root.position.set(x, y, z); parent.add(root);
  landscape(root);

  const oak = timber(0xb78a63), bevel = timber(0xe4c49a);
  for (const side of [-1, 1]) {
    box(root, oak, .105, h + .14, .16, side * w / 2, 0, -.024);
    box(root, bevel, .032, h + .07, .034, side * (w / 2 - .055), 0, .046);
    box(root, oak, w + .22, .102, .16, 0, side * h / 2, -.024);
    box(root, bevel, w + .08, .031, .031, 0, side * (h / 2 - .055), .047);
  }
  box(root, oak, .045, h, .065, .065, 0, -.024);
  box(root, bevel, .018, h, .021, .065, 0, .012);
  box(root, oak, w, .040, .059, 0, .201, -.020);
  box(root, bevel, w, .012, .023, 0, .205, .012);
  box(root, oak, w + .29, .064, .334, 0, -h / 2 - .019, .096, true);
  box(root, bevel, w + .32, .026, .348, 0, -h / 2 + .012, .095);
  batchDetails(root, [oak, bevel]);
  const boots = [nikolausBoot(root, ctx, -.41, -.33, 1.0), nikolausBoot(root, ctx, -.11, .38, .82)];

  // Die Flocken bleiben hinter Rahmen/Laibung; bei niedriger Qualität wird nur der erste Teil gerendert.
  const rand = randomSource(2026);
  const flakes = Array.from({ length: 174 }, () => ({
    x: rand() * 2.1 - 1.05, y: rand() * 1.92, z: -.13 - rand() * .51,
    fall: .13 + rand() * .18, phase: rand() * 6.28, strength: .36 + rand() * .63,
  }));
  const positions = new Float32Array(flakes.length * 3);
  const brightness = new Float32Array(flakes.map(p => p.strength));
  const geo = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', pos); geo.setAttribute('aBrightness', new THREE.BufferAttribute(brightness, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uHeight: { value: 720 } },
    vertexShader: `attribute float aBrightness; varying float vBrightness; uniform float uHeight;
      void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(uHeight*.014*aBrightness/-mv.z,1.,8.); vBrightness=aBrightness; }`,
    fragmentShader: `varying float vBrightness;
      void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(.64,.77,.94,(1.-smoothstep(.08,.50,r))*vBrightness*.90);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const snow = new THREE.Points(geo, mat); snow.frustumCulled = false; root.add(snow);
  const viewport = new THREE.Vector2();
  return (t: number, hint: number) => {
    for (const tick of boots) tick(t, hint);
    const count = ctx.quality.level === 'low' ? 77 : ctx.quality.level === 'medium' ? 122 : flakes.length;
    geo.setDrawRange(0, count);
    mat.uniforms.uHeight.value = ctx.renderer.getDrawingBufferSize(viewport).y;
    for (let i = 0; i < count; i++) {
      const f = flakes[i];
      const y = .96 - ((f.y + t * f.fall) % 1.92);
      pos.setXYZ(i, f.x + .085 * Math.sin(t * .81 + f.phase) + .075 * Math.sin(3 * y + f.phase), y, f.z);
    }
    pos.needsUpdate = true;
  };
}
