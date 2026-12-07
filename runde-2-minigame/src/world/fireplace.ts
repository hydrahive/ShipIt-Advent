import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Ctx } from '../core/types';
import { brickMaterial, fitBrickUv } from './art/surfaces';
import { batchDetails, box, surface, timber } from './materials';

/** Backstein und Kalkstein um eine tiefe Nische; nur das indirekte Glimmen ist ein echtes Licht. */
export function createFireplace(parent: THREE.Object3D, ctx: Ctx) {
  const root = new THREE.Group();
  root.name = 'kamin';
  // In der rechten hinteren Ecke, leicht zur Kamera eingedreht (rechte Seitenwand wäre außerhalb des Bilds).
  root.position.set(1.94, 0, -2.13);
  root.rotation.y = -.18;
  parent.add(root);
  const brick = brickMaterial();
  const stone = new THREE.MeshStandardMaterial({
    color: 0xc9ac8c, bumpMap: surface('kalkputz-relief', false), bumpScale: .018, roughness: .83,
  });
  const soot = new THREE.MeshStandardMaterial({ color: 0x33231e, map: brick.map, roughness: .98 });
  const mantle = timber(0xb27952);
  const iron = new THREE.MeshStandardMaterial({ color: 0x37302a, metalness: .57, roughness: .56 });
  const hearth = stone.clone();
  hearth.color.setHex(0x947957); hearth.roughness = .96;
  box(root, hearth, 1.35, .065, .82, 0, .0325, .15);
  fitBrickUv(box(root, brick, .22, .72, .52, -.445, .4, 0, true));
  fitBrickUv(box(root, brick, .22, .72, .52, .445, .4, 0, true));
  box(root, soot, .69, .67, .065, 0, .39, -.22);
  fitBrickUv(box(root, brick, 1.11, .26, .52, 0, .78, 0, true));
  box(root, stone, 1.20, .09, .59, 0, .93, .013);
  box(root, mantle, 1.35, .085, .67, 0, 1.00, .033, true);
  fitBrickUv(box(root, brick, .85, 1.75, .35, 0, 1.87, -.095));
  for (const sign of [-1, 1]) {
    box(root, stone, .105, .58, .060, sign * .406, .355, .279);
    box(root, stone, .135, .055, .087, sign * .406, .108, .291);
  }
  const archProfile = new THREE.Shape();
  archProfile.absarc(0, 0, .455, 0, Math.PI, false);
  archProfile.lineTo(-.337, 0);
  archProfile.absarc(0, 0, .337, Math.PI, 0, true);
  archProfile.closePath();
  const arch = new THREE.Mesh(new THREE.ExtrudeGeometry(archProfile, { depth: .06, bevelEnabled: false, curveSegments: 18 }), stone);
  arch.scale.y = .48;
  arch.position.set(0, .54, .244);
  arch.receiveShadow = true;
  root.add(arch);
  const recessMask = new THREE.Shape();
  recessMask.moveTo(-.35, .53);
  recessMask.absarc(0, .53, .35, Math.PI, 0, true);
  recessMask.lineTo(.35, .9);
  recessMask.lineTo(-.35, .9);
  recessMask.closePath();
  const mask = new THREE.Mesh(new THREE.ShapeGeometry(recessMask, 18), brick);
  mask.scale.y = .48;
  mask.position.set(0, .2856, .261);
  mask.receiveShadow = true;
  root.add(mask);
  box(root, iron, .64, .040, .050, 0, .115, .181);
  const grate = new THREE.InstancedMesh(new THREE.BoxGeometry(.012, .075, .021), iron, 9);
  for (let i = 0; i < 9; i++) grate.setMatrixAt(i, new THREE.Matrix4().makeTranslation((i - 4) * .069, .14, .196));
  root.add(grate);

  const bark = timber(0x825342);
  const emberMat = new THREE.MeshStandardMaterial({ color: 0x963c1e, emissive: 0xff3d06, emissiveIntensity: .65, roughness: 1 });
  const log = new THREE.CylinderGeometry(.040, .051, .47, 10);
  // Statische Scheite: identische Zylinderflächen, je ein Batch für Rinde und Schnittflächen.
  // Das nachlegbare, animierte Scheit nutzt weiterhin den unveränderten Zylinder.
  const logSides: THREE.BufferGeometry[] = [], logEnds: THREE.BufferGeometry[] = [];
  const expanded = log.toNonIndexed();
  const pose = new THREE.Object3D();
  for (let i = 0; i < 3; i++) {
    pose.position.set((i - 1) * .045, .15 + (i % 2) * .050, -.073 + i * .094);
    pose.rotation.set(.28 + i * .20, -.20, Math.PI / 2 + i * .16);
    pose.updateMatrix();
    for (const { start, count, materialIndex } of expanded.groups) {
      const part = new THREE.BufferGeometry();
      for (const [name, attr] of Object.entries(expanded.attributes)) {
        part.setAttribute(name, new THREE.BufferAttribute(attr.array.slice(start * attr.itemSize, (start + count) * attr.itemSize), attr.itemSize));
      }
      (materialIndex === 0 ? logSides : logEnds).push(part.applyMatrix4(pose.matrix));
    }
  }
  expanded.dispose();
  for (const [parts, material] of [[logSides, bark], [logEnds, emberMat]] as const) {
    const merged = mergeGeometries(parts)!;
    for (const part of parts) part.dispose();
    root.add(new THREE.Mesh(merged, material));
  }
  batchDetails(root, [stone]);
  const embers = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.021, 0), emberMat, 25);
  const obj = new THREE.Object3D();
  for (let i = 0; i < embers.count; i++) {
    obj.position.set(Math.sin(31.87 * i) * .27, .104 + i % 4 * .015, Math.cos(78.71 * i) * .16);
    obj.rotation.y = i;
    obj.scale.setScalar(.43 + i % 5 * .15);
    obj.updateMatrix(); embers.setMatrixAt(i, obj.matrix);
  }
  root.add(embers);
  const flameMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv;
      void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 vUv; uniform float uTime;
      float tongue(vec2 p,float width,float speed,float seed) {
        float phase=uTime*speed+seed;
        p.y /= .81+.082*sin(phase)+.030*sin(phase*2.7);
        p.x += (.025*sin(phase-p.y*8.)+.050*sin(phase*.73-p.y*5.))*p.y;
        float shape=1.-abs(p.x)/(width*(.96-.82*clamp(p.y,0.,1.)))-p.y*.65;
        return smoothstep(-.30,.65,shape)*(1.-smoothstep(.51,1.,p.y))*smoothstep(.0,.13,p.y);
      }
      void main(){
        vec2 p=vUv;
        float a=tongue(p-vec2(.31,.02),.135,5.9,1.7);
        float b=tongue(vec2(p.x-.50,p.y*.86),.163,5.1,3.8);
        float c=tongue(vec2(p.x-.67,p.y*1.12),.125,7.2,.7);
        float shape=clamp(a+b+c,0.,1.);
        vec3 hue=mix(vec3(1.59,.18,.017),vec3(2.35,.76,.14),clamp(shape*(1.3-p.y),0.,1.));
        gl_FragColor=vec4(hue,shape*.58);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(.66, .53), flameMat);
  flame.position.set(0, .372, .109);
  root.add(flame);
  // Die Flammen bleiben emissiv; das höher und weiter vorn gesetzte Fülllicht schont den Sockel.
  const glow = new THREE.PointLight(0xff9548, 2.85, 4.0, 2);
  glow.position.set(0, .48, .50);
  root.add(glow);
  const freshLog = new THREE.Mesh(log, bark);
  freshLog.name = 'kamin-scheit';
  freshLog.visible = false;
  root.add(freshLog);

  // Funken und Rauch teilen sich einen Draw Call. Gezündet wird hinter der Bogenkante.
  const drift = 12, burst = 16, smoke = 6;
  const positions = new THREE.BufferAttribute(new Float32Array((drift + burst + smoke) * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const style = positions.clone(); // Größe in Metern, Deckkraft, Rauchanteil
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', positions);
  geo.setAttribute('aStyle', style);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uHeight: { value: 720 } },
    vertexShader: `attribute vec3 aStyle; varying vec2 vStyle; uniform float uHeight;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aStyle.x * uHeight * projectionMatrix[1][1] / (-2. * mv.z), 1., 28.);
        vStyle = aStyle.yz;
      }`,
    fragmentShader: `varying vec2 vStyle;
      void main() {
        float r = length(gl_PointCoord - .5);
        vec3 spark = mix(vec3(2.9, 1.25, .26), vec3(1.7, .33, .045), smoothstep(.06, .5, r));
        gl_FragColor = vec4(mix(spark, vec3(.24, .20, .17), vStyle.y), (1. - smoothstep(.10, .5, r)) * vStyle.x);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const particles = new THREE.Points(geo, mat);
  particles.name = 'kamin-funken-rauch';
  particles.frustumCulled = false;
  particles.raycast = () => {}; // Nur der Kamin selbst ist ein Klickziel.
  root.add(particles);

  const viewport = new THREE.Vector2();
  let hovered = false, now = 0, tappedAt = -Infinity;
  ctx.picker.register({
    id: 'fireplace', object: root, priority: 0,
    enabled: () => ctx.state.current === 'room',
    hover: on => { hovered = on; },
    tap: () => { tappedAt = now; ctx.events.emit('room:tap', { id: 'fireplace' }); },
  });
  return (t: number, hint: number) => {
    now = t;
    const age = t - tappedAt;
    const heat = Math.max(0, 1 - age / 1.2);
    const highlight = ctx.state.current === 'room' ? Math.max(Number(hovered), hint) : 0;
    // Ein Scheit bleibt auf dem Stapel; wiederholtes Nachlegen erzeugt keine neuen Objekte.
    const slide = 1 - (1 - Math.min(1, age / .46)) ** 3;
    freshLog.visible = Number.isFinite(tappedAt);
    if (freshLog.visible) {
      freshLog.position.set(.085 * (1 - slide), .25 + .16 * (1 - slide), .08 + .055 * slide);
      freshLog.rotation.set(.16 + .6 * (1 - slide), .12, 1.63 - .38 * (1 - slide));
    }

    const low = ctx.quality.level === 'low';
    mat.uniforms.uHeight.value = ctx.renderer.getDrawingBufferSize(viewport).y;
    for (let i = 0; i < positions.count; i++) {
      const isSmoke = i >= drift + burst, isBurst = i >= drift && !isSmoke;
      const seed = i * 2.39996;
      const phase = ((t * (.67 + i % 4 * .081)) + i * .38197) % 1;
      const flight = isBurst ? (age - .16 - i % 4 * .038) / (.52 + i % 5 * .063) : phase;
      const p = THREE.MathUtils.clamp(flight, 0, 1);
      const fade = flight < 0 || flight >= 1 || (low && i % 2 !== 0) ? 0 :
        (1 - p) * Math.min(1, p * 16);
      const x = Math.sin(seed) * (isBurst ? .055 + .23 * p : .135) + .038 * Math.sin(seed + p * 6) * p;
      const y = isSmoke ? .41 + p * .25 : .21 + p * (isBurst ? .60 - .18 * p : .42);
      positions.setXYZ(i, x, y, isSmoke ? .04 : .131 + Math.cos(seed) * .026);
      style.setXYZ(i, isSmoke ? .050 + .09 * p : .018 + (i % 4) * .004,
        fade * (isSmoke ? .13 : isBurst ? .98 : .80), Number(isSmoke));
    }
    positions.needsUpdate = style.needsUpdate = true;
    flameMat.uniforms.uTime.value = t;
    const flicker = .53 * Math.sin(t * 5.2) + .27 * Math.sin(t * 12.7) + .13 * Math.sin(t * 19.1);
    glow.intensity = 2.85 + .22 * flicker + .95 * heat + .37 * highlight;
    emberMat.emissiveIntensity = .68 + .15 * flicker + .58 * heat + .33 * highlight;
  };
}
