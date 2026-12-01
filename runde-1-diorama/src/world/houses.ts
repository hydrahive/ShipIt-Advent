import { FEATURES } from '../config/features';
import * as T from 'three';
import type { HouseSpec } from '../config/layout';
import { ball, box, Cutouts, cylinder, seed } from './craft';
import { overlay, surface } from './dorfPbr';
import { walnut } from './walnut';

const facade: Record<HouseSpec['id'], [number, number, number]> = {
  bakery: [0xd68d55, 0x923f4a, 0x4c766d], livingroom: [0x82a8b2, 0x425478, 0x305b65],
  workshop: [0x819965, 0x435f53, 0x9b443c], chapel: [0xe3ccab, 0x627694, 0x775346],
  house5: [0xd0948c, 0x724a68, 0x643b48], house6: [0xb09572, 0x3e6460, 0x543a32],
};
const snow = 0xe9f3ff;
const snowPart = 0xe8f1ff; // vertex marker consumed by metric() for the roof's snow surface
const timber = 0xa08a76;
const amber = new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xffa23f, emissiveIntensity: 1.35 });

amber.onBeforeCompile = shader => {
  shader.vertexShader = 'varying vec2 paneUV;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n paneUV = uv;');
  shader.fragmentShader = 'varying vec2 paneUV;\n' + shader.fragmentShader.replace('#include <emissivemap_fragment>', `
    float vignette = smoothstep(0., .24, min(paneUV.x, 1. - paneUV.x));
    float curtain = smoothstep(.08, .27, abs(paneUV.x - .5 + .032 * sin(paneUV.y * 8.)));
    float grad = max(0., 1. - length((paneUV - vec2(.52, .31)) * vec2(1.1, .83)));
    totalEmissiveRadiance *= vColor.rgb * (.35 + .7 * grad * vignette) * (1. - .32 * curtain);
  `);
};

// Brightness and color share the existing vertex-color channel; no extra batch.
const windowLight = new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 1 });
windowLight.onBeforeCompile = shader => {
  shader.vertexShader = 'varying vec2 paneUV;\n' + shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n paneUV = uv;');
  shader.fragmentShader = 'varying vec2 paneUV;\n' + shader.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb = vec3(.022, .027, .031);`)
    .replace('#include <emissivemap_fragment>', `
      vec2 p = paneUV;
      float cross = smoothstep(.024, .044, abs(p.x-.5)) * smoothstep(.029,.053,abs(p.y-.426));
      float hem = .18 + .16*p.y + .025*sin(p.y*8.);
      float open = smoothstep(hem-.016, hem+.022, min(p.x,1.-p.x));
      float folds = .17 + .08*sin(p.x*66.) + .045*sin(p.x*101.);
      // Trace into a shallow room in pane space. Derivatives recover the UV
      // basis even on rotated panes and houses merged in world coordinates.
      vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
      vec2 ux = dFdx(p), uy = dFdy(p);
      float det = ux.x*uy.y-ux.y*uy.x;
      float signUV = det < 0. ? -1. : 1.;
      vec3 tx = normalize(signUV*(dx*uy.y-dy*ux.y)+vec3(1e-10));
      vec3 ty = normalize(signUV*(dy*ux.x-dx*uy.x)+vec3(1e-10));
      vec3 view = normalize(vViewPosition);
      vec2 ray = clamp(-vec2(dot(view,tx),dot(view,ty))/max(.30,abs(dot(view,normal))),-2.,2.);
      vec2 bounds = mix(vec2(-.21,-.19),vec2(1.21,1.08),step(vec2(0.),ray));
      vec2 hit = (bounds-p)/mix(vec2(-1.),vec2(1.),step(vec2(0.),ray))/max(abs(ray),vec2(.001));
      float depth = min(.67,min(hit.x,hit.y));
      vec2 roomUV = p+depth*ray;
      float floorLit = 1.-smoothstep(-.19,.25,roomUV.y);
      float lamp = exp(-12.*dot(roomUV-vec2(.60,.16),roomUV-vec2(.60,.16)));
      float room = .16+.56*floorLit+.60*lamp;
      // A low shelf or sill in the recess, and warm grazing light on the reveal.
      room *= 1.-.52*(1.-smoothstep(.017,.041,abs(roomUV.y-.11)));
      float rim = 1.-smoothstep(.014,.083,min(min(p.x,1.-p.x), p.y));
      totalEmissiveRadiance *= vColor.rgb * (cross * mix(folds,room,open) + .18*rim);

    `);
};

export interface WindowPool { position: T.Vector3; tint: T.Color; radius: number; outward: T.Vector3 }

let materials: ReturnType<typeof houseMaterials> | undefined;
function houseMaterials() {
  const oak = walnut(1, 1, false); oak.vertexColors = true; oak.normalScale.set(.7, .7);
  return { wall: overlay(surface('fachwerk', .84), 'kopfstein-schnee', '', 'float(vMapUv.y < .23)'),
    roof: overlay(surface('schindeldach-schnee', 1.04), 'schnee', '', 'float(vMapUv.y > 32.)'), oak };
}

// A metric projection in house space: no per-piece UV stretch. Roof planes use
// their actual sloped cross-section; opposite faces flip the tangent direction.
function metric(mesh: T.Mesh<T.BufferGeometry>, tile: number, roof = false) {
  const { position: p, normal: n, uv, color } = mesh.geometry.attributes;
  const marker = new T.Color(snowPart);
  const side = roof ? 1 : 0;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
    let u, v;
    if (side && Math.abs(ny) > .5) {
      u = z; v = x * ny - y * nx;
    } else if (Math.abs(ny) > .6) { u = x; v = -z * Math.sign(ny); }
    else if (Math.abs(nx) > Math.abs(nz)) { u = -z * Math.sign(nx); v = y; }
    else { u = x * Math.sign(nz); v = y; }
    uv.setXY(i, u / tile, v / tile + (roof && Math.abs(color.getX(i) - marker.r) < 1e-5 ? 64 : 0));
  }
  return mesh;
}

/** Unregelmäßige Schneewulst mit geschlossenen Enden, eine Fläche statt Einzelkugeln. */
function snowLip(length: number, depth: number, height: number, phase: number) {
  const segments = 28, sides = 10, vertices: number[] = [], indices: number[] = [];
  for (let j = 0; j <= segments; j++) {
    const t = j / segments, z = (t - .5) * length;
    const taper = Math.max(.02, Math.min(1, Math.min(j, segments - j) / 2));
    for (let i = 0; i < sides; i++) {
      const a = i * 2 * Math.PI / sides;
      vertices.push(Math.cos(a) * depth * taper + .035 * Math.sin(z * 4 + phase),
        Math.sin(a) * height * taper * (.83 + .14 * Math.sin(z * 2.7 + phase) + .09 * Math.cos(z * 7.7)), z);
      if (j) {
        const p = (j - 1) * sides + i, q = (j - 1) * sides + ((i + 1) % sides);
        indices.push(p, q, p + sides, q, q + sides, p + sides);
      }
    }
  }
  const result = new T.BufferGeometry();
  result.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  result.setIndex(indices); result.computeVertexNormals();
  return result;
}

export function house(spec: Pick<HouseSpec, 'id'>, outside?: 'mill' | 'wood' | 'farm' | 'barn', instanceId: string = spec.id, millShaft?: {x:number; y:number}) {
  const g = new T.Group();
  const d4 = FEATURES.dorfLook;
  const random = seed([...instanceId].reduce((n,c) => Math.imul(n,31)+c.charCodeAt(0),16));
  const pools: WindowPool[] = [];
  if (d4) g.userData.windowPools = pools;
  function pane(legacy: number, spill?: T.Vector3, outward?: T.Vector3) {
    if (!d4) return legacy;
    const t = random(), brightness = random() < .20 ? 0 : .46 + .50 * random();
    // sRGB endpoints approximate 2200 and 3200 K before linearization.
    const tint = new T.Color().setRGB(1, .58+.14*t, .23+.24*t, T.SRGBColorSpace);
    if (spill && outward && brightness > 0) pools.push({position:spill,tint:tint.clone().multiplyScalar(.40+.72*brightness),radius:2.58,outward});
    return tint.multiplyScalar(brightness).getHex();
  }
  const [wall, roof, accent] = outside === 'barn' ? [0xa76c57,0x714431,0x995443] : outside === 'mill' ? [0xabb9c5,0x4f6c83,0x526d61] : facade[spec.id];
  const h = spec.id === 'chapel' ? 4.7 : spec.id === 'house6' ? 3.65 : 4.2;
  const rise = 2.45;
  const p = new Cutouts(), lit = new Cutouts(), masonry = new Cutouts(), roofing = new Cutouts();
  materials ??= houseMaterials();
  const wallTint = new T.Color(wall).lerp(new T.Color(0xffffff), .67).getHex();
  const roofTint = new T.Color(roof).lerp(new T.Color(0xffffff), .78).getHex();
  const walls = outside === 'wood' || outside === 'barn' ? p : masonry;
  walls.add(box(5.85, h - .64, 5.85), wallTint, 0, (h + .64) / 2, 0);
  masonry.add(box(5.94, .64, 5.94), 0xbfc4c7, 0, .32, 0);
  // Geschlossener Fachwerkgiebel mit überstehendem Satteldach.
  const profile = new T.Shape().moveTo(-3, 0).lineTo(3, 0).lineTo(0, rise).closePath();
  walls.add(new T.ExtrudeGeometry(profile, { depth: 5.85, bevelEnabled: false }), wallTint, 0, h, -2.925);
  const slope = Math.atan2(rise, 3), length = 4.25;
  for (const s of [-1, 1]) {
    roofing.add(box(length, 0.32, 6.55).rotateZ(-s * slope), roofTint, s * 1.56, h + 1.22, 0);
    roofing.add(snowLip(6.46, .22, .21, s * 1.8), snowPart, s * 3.14, h + .25, 0);
    p.add(box(.15, .16, 6.40), timber, s * 3.17, h + .06, 0);
    for (let i = 0; i < 5; i++) {
      const length = [.18, .34, .23, .42, .16][i];
      roofing.add(cylinder(.045, .008, length, 5), snowPart, s * 3.26, h + .12 - length / 2, -2.35 + i * 1.11 + s * .16);
    }
    p.add(box(.2, h, .19), accent, s * 2.8, h / 2, 2.96);
    window(s * 1.78, 2.25, 3.01, 0);
    window(s * 3.01, 2.19, -.35, s * Math.PI / 2);
    window(s * 1.54, 2.32, -3.01, Math.PI);
  }
  roofing.add(snowLip(6.47, .24, .12, 4), snowPart, 0, h + 2.66, 0);

  function window(x: number, y: number, z: number, angle: number) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const piece = (batch: Cutouts, color: number, w: number, h: number, d: number, u: number, v: number, depth: number) =>
      batch.add(box(w, h, d).rotateY(angle), color, x + c * u + s * depth, y + v, z - s * u + c * depth);
    piece(lit, pane(0xffc270, new T.Vector3(x+s*1.62,y,z+c*1.62), new T.Vector3(s,0,c)), 1.09, 1.35, .038, 0, 0, .04);
    for (const sign of [-1, 1]) {
      piece(p, timber, .12, 1.55, .17, sign * .58, 0, .10);
      piece(p, timber, 1.25, .12, .17, 0, sign * .71, .10);
      for (let i = 0; i < 3; i++) piece(p, accent, .112, 1.42, .115, sign * (.71 + i * .12), 0, .091);
      for (const rail of [-.47, .47]) piece(p, timber, .34, .072, .035, sign * .83, rail, .17);
    }
    piece(p, timber, .067, 1.36, .12, 0, 0, .116);
    piece(p, timber, 1.09, .084, .12, 0, -.10, .116);
    piece(p, timber, 1.32, .14, .29, 0, -.78, .12);
    piece(roofing, snowPart, 1.23, .05, .24, 0, -.70, .12);
  }
  for (const z of [-2.95, 2.95]) {
    p.add(box(5.85, .19, .13), accent, 0, .39, z);
    p.add(box(5.85, .19, .13), accent, 0, h - .12, z);
  }
  p.add(box(1.62, 2.62, .18), accent, 0, 1.31, 2.99);
  for (let plank = -2; plank <= 2; plank++) {
    p.add(box(.242, 2.35, .12), plank % 2 ? 0x977260 : 0xa37e6b, plank * .25, 1.18, 3.09);
  }
  for (const y of [.48, 1.87]) p.add(box(1.17, .12, .052), timber, 0, y, 3.17);
  p.add(box(1.86, .23, .62), 0xb9c7d7, 0, .13, 3.19);
  p.add(ball(.09), 0xe9b860, .43, 1.14, 3.2);
  // Kaminöffnung bleibt genau am alten Gameplay-Anker (0, 7, 0).
  p.add(box(.86, 1.6, .9), 0x835354, 0, 6.08, 0);
  p.add(box(1.08, .21, 1.03), 0xc68a77, 0, 6.86, 0);
  p.add(box(.6, .025, .57), 0x413143, 0, 6.98, 0);

  if (spec.id === 'bakery') {
    p.add(box(2.4, .94, .17), 0x694234, 0, 3.35, 3.17);
    for (const x of [-.28, .28]) {
      p.add(new T.TorusGeometry(.24, .056, 6, 14).scale(1.35, 1, 1), 0xe89b4e, x, 3.34, 3.30);
      p.add(box(.61, .09, .1).rotateZ(x > 0 ? -.38 : .38), 0xffbd63, x * .49, 3.30, 3.31);
    }
    for (let i = 0; i < 5; i++) p.add(box(.07, .035, .035), snow, (i - 2) * .17, 3.51 + .034 * (i % 2), 3.36);
  } else if (spec.id === 'chapel') {
    masonry.add(box(1.75, 4.7, 1.85), wallTint, 0, 6.22, 2.33);
    roofing.add(cylinder(0, 1.57, 2.7, 4).rotateY(Math.PI / 4), roofTint, 0, 9.75, 2.33);
    p.add(ball(.22), 0xf6c566, 0, 11.19, 2.33);
    p.add(new T.TorusGeometry(.57, .12, 6, 12), accent, 0, 6.9, 3.3);
    lit.add(cylinder(.49, .49, .12).rotateX(Math.PI / 2), pane(0xffc778), 0, 6.9, 3.32);
    p.add(box(.12, .95, .19), roof, 0, 6.9, 3.4);
    p.add(box(.95, .12, .19), roof, 0, 6.9, 3.4);
  } else {
    p.add(box(1.35, .95, .17), accent, 0, h + .70, 2.99);
    if (d4) lit.add(box(1.05, .71, .1), pane(0xffca7d), 0, h + .70, 3.09);
    else for (const x of [-.28, .28]) lit.add(box(.46, .71, .1), 0xffca7d, x, h + .70, 3.09);
  }
  if (millShaft) {
    const start = 2.85, span = millShaft.x - start;
    p.add(cylinder(.19,.21,span,10).rotateZ(Math.PI/2), 0x9e8a77, start+span/2,millShaft.y,0);
  } else if (outside === 'mill') {
    const x = 3.17, y = 1.90;
    p.add(new T.TorusGeometry(1.47,.13,7,28).rotateY(Math.PI / 2), 0x9a7051, x, y, 0);
    p.add(cylinder(.20,.20,.63,10).rotateZ(Math.PI / 2), 0x9e8a77, x, y, 0);
    for (let i=0; i<10; i++) {
      const a=i*Math.PI/5;
      p.add(box(.14,1.53,.125).rotateX(a),0x9a765c,x,y+.74*Math.cos(a),.74*Math.sin(a));
      p.add(box(.38,.34,.15).rotateX(a),0x7d563e,x,y+1.50*Math.cos(a),1.50*Math.sin(a));
    }
  }
  for (const batch of [metric(masonry.finish(g, materials.wall), 3),
    metric(roofing.finish(g, materials.roof), 2.8, true), metric(p.finish(g, materials.oak), 1.6)]) {
    batch.castShadow = batch.receiveShadow = true;
  }
  lit.finish(g, d4 ? windowLight : amber);
  return g;
}
