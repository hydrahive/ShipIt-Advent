import { FEATURES } from '../config/features';
import * as T from 'three';
import type { Built, Quality } from '../core/types';
import { INTERIOR_Y, INTERIORS } from '../config/layout';
import { finishInteriorSurface } from './interiorPbr';
import { nightView } from './interiorNight';
import { spruce } from './spruce';
import { ball, box, Cutouts, cylinder, seed } from './craft';

type RoomId = keyof typeof INTERIORS;
interface InteriorControls {
  setQuality(q: Quality): void;
  setFire(on: boolean): void;
  setTreeLights(on: boolean): void;
  /** Optional: null zeigt alle Räume (Graybox-kompatibel). */
  setActiveRoom(id: RoomId | null): void;
}
const wood = 0x855640, brass = 0xe7b76b, cream = 0xf3dab2;

function roomShell(id: RoomId, wall: number, trim: number, colliders: NonNullable<Built['colliders']>,
  anchors: NonNullable<Built['anchors']>) {
  const { x, z, w, h, d } = INTERIORS[id], hw = w / 2, hd = d / 2;
  const root = new T.Group(); root.name = `room:${id}`; root.position.set(x, INTERIOR_Y, z);
  const solid = new Cutouts();
  const planks = new Cutouts(), plaster = new Cutouts(), panels = new Cutouts();
  const detailed = id === 'livingroom';
  const surfaceBox = (c: number, x: number, y: number, z: number, w: number, h: number, d: number, batch: Cutouts) =>
    batch.add(detailed ? new T.BoxGeometry(w,h,d,Math.ceil(w/.42),Math.ceil(h/.42),Math.ceil(d/.42)) : box(w,h,d),c,x,y,z);
  const put = (c: number, px: number, y: number, pz: number, sx: number, sy: number, sz: number) =>
    solid.add(box(sx, sy, sz), c, px, y, pz);
  const block = (px: number, py: number, pz: number, sx: number, sy: number, sz: number) => colliders.push({ type: 'box',
    min: [x + px - sx / 2, INTERIOR_Y + py - sy / 2, z + pz - sz / 2],
    max: [x + px + sx / 2, INTERIOR_Y + py + sy / 2, z + pz + sz / 2],
  });
  const anchor = (key: string, px: number, pz: number) => { anchors[key.startsWith('npc:') ? key : `${key}:${id}`] = new T.Vector3(x + px, INTERIOR_Y, z + pz); };
  anchor('inside', 0, hd - 1.5); anchor('exit', 0, hd - .5);
  for (const sign of [-1, 1]) {
    surfaceBox(new T.Color(wall).lerp(new T.Color(0xf6e6cb), .73).getHex(), sign * (hw + .15), h / 2, 0, .3, h, d + .3, plaster);
    surfaceBox(new T.Color(trim).lerp(new T.Color(0xf3e7d8), .62).getHex(), sign * (hw - .028), .48, 0, .055, .96, d, panels);
    block(sign * (hw + .5), h / 2, 0, 1, h, d + 2);
    surfaceBox(new T.Color(wall).lerp(new T.Color(0xf6e6cb), .73).getHex(), 0, h / 2, sign * (hd + .15), w, h, .3, plaster);
    surfaceBox(new T.Color(trim).lerp(new T.Color(0xf3e7d8), .62).getHex(), 0, .48, sign * (hd - .028), w, .96, .055, panels);
    block(0, h / 2, sign * (hd + .5), w + 2, h, 1);
    for (const y of [.96, h - .18]) {
      put(wood, sign * (hw - .06), y, 0, .12, .13, d);
      put(wood, 0, y, sign * (hd - .06), w, .13, .12);
    }
  }
  surfaceBox(id === 'chapel' ? 0xcac0b9 : 0xf2e5d6, 0, -.085, 0, w, .17, d, planks);
  put(0x664a42, 0, -.15, 0, w, .16, d);
  put(0xd7b18b, 0, h + .1, 0, w + .3, .2, d + .3);
  for (let pz = -hd + .8; pz < hd; pz += 2.4) put(wood, 0, h - .12, pz, w, .26, .23);
  put(0x663f35, 0, 1.09, hd - .09, 1.5, 2.18, .16);
  for (const px of [-.51, 0, .51]) put(0xb17952, px, 1.08, hd - .19, .48, 2.02, .07);
  put(cream, 0, .04, hd - .275, 1.6, .08, .3);
  solid.add(ball(.078), brass, -.53, 1.06, hd - .27);
  const lightY = id === 'chapel' ? 4.25 : h - .62;
  const glow = new Cutouts();
  solid.add(cylinder(.045, .045, h - lightY), wood, 0, (h + lightY) * .5, .15);
  solid.add(cylinder(.26, .44, .22, 8), brass, 0, lightY, .15);
  glow.add(ball(.21).scale(1.45, .45, 1.45), 0xffca80, 0, lightY - .1, .15);
  const point = new T.PointLight(0xffbf89, id === 'chapel' ? 48 : id === 'livingroom' ? (FEATURES.dorfLook ? 6 : 12) : 34, 15, 2);
  point.position.set(0, lightY - .26, .15); root.add(point);
  glow.finish(root, new T.MeshBasicMaterial({ vertexColors: true }));
  {
    finishInteriorSurface(planks, root, 'eiche', 2, 3.3, {hw,hd,h});
    finishInteriorSurface(plaster, root, 'putz', 1.7, 1.7, {hw,hd,h});
    finishInteriorSurface(panels, root, 'paneel', 1.66, 1.7, {hw,hd,h});
  }
  return { root, solid, put, block, anchor, point };
}
type Room = ReturnType<typeof roomShell>;

function carpet(r: Room, x: number, z: number, w: number, d: number, color: number) {
  r.put(cream, x, .018, z, w + .13, .036, d);
  r.put(color, x, .035, z, w, .035, d);
  for (const side of [-1, 1]) r.put(brass, x + side * (w / 2 - .14), .055, z, .043, .01, d - .16);
  for (const edge of [-1, 1]) for (let i = 0; i < Math.floor(w * 10); i++) {
    r.put(i % 3 === 0 ? cream : brass, x - w / 2 + i * .1, .019, z + edge * (d / 2 + .05), .036, .026, .16);
  }
}
function windowCard(r: Room, x: number, y: number, z: number) {
  r.put(wood, x, y, z, 1.55, 1.44, .12);
  const art = new Cutouts();
  art.add(box(1.32, 1.21, .035), 0x263953, x, y, z + .07);
  art.add(box(1.31, .24, .032), 0x9eaecc, x, y - .48, z + .09);
  art.add(ball(.18).scale(1, 1, .14), 0xf7dfab, x + .32, y + .29, z + .105);
  for (const [dx, dy] of [[-.43, .28], [-.21, .09], [.07, .42], [.43, -.15], [-.36, -.23]])
    art.add(box(.052, .052, .028).rotateZ(Math.PI / 4), 0xf8e8ce, x + dx, y + dy, z + .105);
  art.finish(r.root, new T.MeshBasicMaterial({ vertexColors: true }));
  for (const dx of [-.86, .86]) {
    r.put(0xb75c50, x + dx, y + .04, z + .14, .25, 1.67, .13);
    r.put(brass, x + dx, y - .17, z + .23, .27, .05, .053);
  }
  r.put(wood, x, y - .69, z + .15, 1.78, .11, .33);
}
const lampMaterial = () => new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xff8e37, emissiveIntensity: .7, roughness: .8 });
function flames(pieces: Cutouts, x: number, y: number, z: number, size: number) {
  pieces.add(ball(size).scale(.57, 1.45, .64).rotateZ(-.22), 0xff9b37, x, y, z);
  pieces.add(ball(size * .58).scale(.53, 1.27, .65), 0xffdf8d, x, y - size * .29, z + size * .31);
}

function bakery(r: Room) {
  const { put: p, solid: g, block } = r;
  r.anchor('oven', 0, -3); r.anchor('npc:baker', 1.27, -1.93);
  windowCard(r, 3.32, 2.53, -3.86);
  p(0x7b433d, 0, .12, -3.36, 2.26, .24, 1.13);
  p(0x9d5a48, 0, 1.77, -3.63, 2.03, .31, .68);
  p(0x583a36, 0, 1.05, -3.68, 1.9, 1.35, .43);
  p(0x392c31, 0, .93, -3.441, 1.43, 1.03, .05);
  for (let i = 0; i < 9; i++) {
    const a = i * Math.PI / 8;
    g.add(box(.215, .275, .36).rotateZ(a - Math.PI / 2), i % 2 ? 0xb67256 : 0xba745e,
      .91 * Math.cos(a), 1.04 + .76 * Math.sin(a), -3.46);
  }
  for (const x of [-.91, .91]) for (let i = 0; i < 3; i++) p(i % 2 ? 0xb67256 : 0xba745e, x, .3 + i * .237, -3.46, .205, .222, .36);
  p(wood, 0, 2.04, -3.63, 2.28, .18, .73);
  p(0x6a4942, 0, 2.92, -3.73, .62, 1.6, .48);
  // Backkammer mit gusseiserner Einfassung, heißem Backstein und sichtbaren Broten.
  p(0x513f42, 0, .51, -3.38, 1.46, .10, .2);
  for (const x of [-.688, .688]) p(0x46424a, x, .89, -3.32, .096, .82, .106);
  for (let i = 0; i < 7; i++) {
    const a = i * Math.PI / 6;
    g.add(box(.325, .095, .09).rotateZ(a - Math.PI / 2), 0x46424a, .683 * Math.cos(a), 1.246 + .306 * Math.sin(a), -3.34);
  }
  p(0xc1895f, 0, .573, -3.47, 1.29, .046, .44);
  for (const x of [-.39, .03, .44]) g.add(ball(1).scale(.174, .097, .143), 0xd69558, x, .64, -3.404);
  const coals = new Cutouts();
  coals.add(box(1.16, .061, .07), 0xf1a355, 0, .357, -3.37);
  coals.finish(r.root, lampMaterial());
  block(0, 1, -3.55, 2.25, 2, .9);
  // Mehltheke mit geriffelter Front und Verkaufsauslage.
  p(wood, 2.82, .57, -.78, 3.43, 1.08, 1.06);
  for (let i = 0; i < 16; i++) p(i % 2 ? 0xa9704f : 0xb9845c, 1.24 + i * .21, .58, -.229, .193, .91, .063);
  p(cream, 2.82, 1.15, -.78, 3.68, .15, 1.23);
  block(2.82, .61, -.78, 3.68, 1.22, 1.23);
  // Wandregal und Plätzchenbleche sind aus Holz- bzw. Tonstücken gebündelt.
  const bread = (x: number, y: number, z: number) => {
    g.add(ball(1).scale(.31, .15, .16).rotateY(-.1), 0xd89556, x, y, z);
    for (const dx of [-.13, 0, .13]) g.add(box(.038, .025, .132).rotateY(.34), cream, x + dx, y + .133, z);
  };
  const cookie = new T.Shape();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, radius = i % 2 ? .054 : .103;
    if (!i) cookie.moveTo(radius, 0); else cookie.lineTo(radius * Math.cos(a), radius * Math.sin(a));
  }
  cookie.closePath();
  const tray = (x: number, y: number, z: number) => {
    p(0x5c5350, x, y, z, .91, .045, .49);
    for (let i = 0; i < 6; i++) {
      const cx = x + (i % 3 - 1) * .26, cz = z + (i < 3 ? -.112 : .112);
      g.add(new T.ExtrudeGeometry(cookie, { depth: .033, bevelEnabled: false }).rotateX(-Math.PI / 2).rotateY(i), 0xcc854e, cx, y + .024, cz);
      g.add(box(.085, .015, .034).rotateY(i), cream, cx, y + .065, cz);
    }
  };
  for (const sx of [-4.54, -2.02]) p(wood, sx, 1.65, -3.6, .16, 2.75, .68);
  for (const y of [.6, 1.32, 2.04, 2.75]) {
    p(wood, -3.29, y, -3.6, 2.65, .12, .69);
    for (const x of [-4.11, -3.32, -2.53]) y === 1.32 ? tray(x, y + .086, -3.54) : bread(x, y + .16, -3.53);
  }
  block(-3.29, 1.54, -3.61, 2.65, 3.08, .76);
  tray(2.88, 1.24, -.77); bread(1.62, 1.36, -.79); bread(4.02, 1.36, -.79);
  carpet(r, -1.96, .92, 1.68, 3.42, 0x8c4a4b);
}

function nightWindow(r: Room, x: number, y: number) {
  const z = -3.94;
  const glass = new T.Mesh(new T.PlaneGeometry(1.95,1.52), new T.MeshBasicMaterial({map:nightView(),toneMapped:false}));
  glass.position.set(x,y,z); r.root.add(glass);
  const profile = new Cutouts();
  for (const dx of [-.99,0,.99]) profile.add(box(dx ? .14 : .052,1.68,.17), 0xeee2cf,x+dx,y,z+.08);
  for (const dy of [-.79,.15,.79]) profile.add(box(2.07,dy===.15?.044:.12,.17),0xe9d9c3,x,y+dy,z+.081);
  profile.add(box(2.31,.10,.39),0xf5ebd7,x,y-.85,z+.143);
  finishInteriorSurface(profile,r.root,'paneel',1.68,1.68);
}

function livingroom(r: Room) {
  const { put: p, solid: g, block } = r;
  r.anchor('fireplace', 0, -3); r.anchor('tree', 3, -2);
  r.anchor('stocking', -1.3, -2.65); r.anchor('gramophone', -3.17, .18);
  nightWindow(r, -3.44, 2.45);
  const masonry = new Cutouts();
  const arch = new T.Shape();
  arch.moveTo(-1.3,0); arch.lineTo(-.64,0); arch.lineTo(-.64,.82);
  arch.absarc(0,.82,.64,Math.PI,0,true);
  arch.lineTo(.64,0); arch.lineTo(1.3,0); arch.lineTo(1.25,2.13);
  arch.lineTo(-1.25,2.13); arch.closePath();
  masonry.add(new T.ExtrudeGeometry(arch,{depth:.47,bevelEnabled:true,bevelThickness:.033,bevelSize:.038,bevelSegments:2,steps:1}),0xf5f2ea,0,.015,-3.93);
  masonry.add(box(2.67,.17,1.29),0xaba6a0,0,.085,-3.31);
  masonry.add(box(1.34,1.42,.09),0x57524f,0,.72,-3.88);
  finishInteriorSurface(masonry,r.root,'stein',1.54,1.4);
  p(wood, 0, 2.14, -3.52, 2.72, .15, .81);
  block(0, 1.1, -3.55, 2.68, 2.2, .9);
  for (const s of [-1, 1]) g.add(cylinder(.102, .116, .77, 8).rotateZ(Math.PI / 2).rotateY(s * .53), wood, 0, .27, -3.49 + s * .13);
  const fire = new Cutouts();
  for (let i = 0; i < 6; i++) flames(fire, -.49 + i * .197, .42 + Math.sin(i * 1.8) * .11, -3.42, .16 + .035 * (i % 3));
  const fireMaterial = lampMaterial(), fireMesh = fire.finish(r.root, fireMaterial); fireMesh.visible = false;
  const stockingX = -1.06;
  g.add(box(.225, .48, .12).rotateZ(.23), 0xb63b43, stockingX, 1.79, -3.04);
  g.add(ball(.15).scale(1.23, .8, .63), 0xb63b43, stockingX - .092, 1.56, -3.04);
  g.add(box(.26, .105, .13).rotateZ(.23), cream, stockingX - .049, 2.01, -3.04);
  g.add(ball(.055), brass, stockingX, 2.112, -3.053);
  carpet(r, .05, .83, 3.42, 3.08, 0xa05253);
  const tx = 3.52, tz = -2.87;
  g.add(cylinder(.48, .4, .27), 0x826b50, tx, .135, tz);
  const tree = spruce(2.49,.97,true,false);
  tree.crown.position.set(tx,.18,tz); tree.trunk.position.copy(tree.crown.position);
  r.root.add(tree.crown,tree.trunk);
  tree.crown.receiveShadow = tree.trunk.receiveShadow = true;
  const candles = new Cutouts(), ornaments = new Cutouts();
  const rng = seed(351);
  tree.ornaments.forEach(({x,y,z}, i) => {
    const px=tx+x, py=.18+y, pz=tz+z;
    if (i%2===0) {
      g.add(cylinder(.024,.031,.13,8),cream,px,py+.065,pz);
      flames(candles,px,py+.155,pz,.032);
      g.add(cylinder(.055,.032,.025,9),brass,px,py,pz);
    } else ornaments.add(ball(.055 + rng()*.029),i%3 ? 0x91342c : 0xbc9150,px,py-.06,pz);
  });
  ornaments.finish(r.root,new T.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.36}));
  const candleMesh = candles.finish(r.root, lampMaterial()); candleMesh.visible = false;
  block(tx, 1.24, tz, 1.66, 2.48, 1.67);
  // Sessel: Kissen, separate Armlehnen, Paspel und Knöpfe.
  const cx = 3.49, cz = 1.15;
  const chair = (geo: T.BufferGeometry, color: number, x: number, y: number, z: number) =>
    g.add(geo.rotateY(-.28), color, cx + x * .961 - z * .276, y, cz + x * .276 + z * .961);
  for (const x of [-.52, .52]) {
    for (const z of [-.48, .48]) chair(box(.16, .25, .16), wood, x, .125, z);
    chair(ball(1).scale(.22, .21, .63), 0x6d586e, x, .93, .02);
    chair(box(.23, .54, 1.02), 0x715269, x, .67, .01);
  }
  chair(ball(1).scale(.64, .24, .62), 0x9e7782, 0, .51, .035);
  chair(ball(1).scale(.64, .86, .24).rotateX(-.15), 0x815e74, 0, 1.03, -.48);
  for (const x of [-.23, .23]) for (const y of [1.12, 1.43]) chair(ball(.043), cream, x, y, -.23);
  block(cx, .9, cz, 1.49, 1.8, 1.45);
  // Filztischchen mit Schallplatte und gefalztem Papptrichter.
  const gx = -3.8, gz = -.18;
  for (const x of [-.42, .42]) for (const z of [-.33, .33]) p(wood, gx + x, .46, gz + z, .13, .92, .13);
  p(0xb8845e, gx, .94, gz, 1.17, .12, .92);
  p(0x6b403a, gx, 1.13, gz, .86, .27, .66);
  g.add(cylinder(.29, .29, .022, 20), 0x343243, gx, 1.279, gz + .019);
  g.add(cylinder(.082, .082, .024), 0xb94748, gx, 1.29, gz + .019);
  g.add(cylinder(.05, .088, .38).rotateZ(-.37), wood, gx + .24, 1.46, gz - .23);
  g.add(new T.CylinderGeometry(.325, .067, .53, 10, 1, true).rotateX(.63).rotateZ(-.6), brass, gx + .456, 1.85, gz - .06);
  g.add(new T.TorusGeometry(.325, .025, 6, 10).rotateX(Math.PI / 2 + .63).rotateZ(-.6), brass, gx + .581, 2.024, gz + .096);
  block(gx, .62, gz, 1.17, 1.24, .92);
  const hearth = new T.PointLight(0xff8a43, 21, 8, 2);
  hearth.name = 'livingroom-hearth-shadow'; hearth.position.set(0,.61,-3.15);
  hearth.castShadow = true; hearth.shadow.mapSize.set(256,256); hearth.shadow.bias = -.001;
  hearth.shadow.camera.near = .12; hearth.shadow.camera.far = 8; hearth.visible = false;
  r.root.add(hearth);
  const glowMaterial = new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{flicker:{value:.65}},
    vertexShader:`varying vec2 tile; void main(){tile=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 tile; uniform float flicker; void main(){
      float x=abs(tile.x*2.-1.), y=tile.y;
      float a=exp(-4.8*x*x-3.6*y)*(1.-smoothstep(.76,1.,x))*(1.-smoothstep(.73,1.,y));
      gl_FragColor=vec4(.92,.24,.055,a*flicker*.32);
      #include <colorspace_fragment>
    }`});
  const hearthGlow = new T.Mesh(new T.PlaneGeometry(4.6,4).rotateX(-Math.PI/2),glowMaterial);
  hearthGlow.name='livingroom-hearth-pool'; hearthGlow.position.set(0,.065,-.83); hearthGlow.visible=false;
  r.root.add(hearthGlow);
  return { fireMesh, candleMesh, fireMaterial, hearth, hearthGlow, glowMaterial };
}

function workshop(r: Room) {
  const { put: p, solid: g, block } = r;
  r.anchor('bench', -.6, -2.13); r.anchor('npc:foreman', -2.84, -2.7); r.anchor('cinnamon', 3.2, -3.51);
  windowCard(r, -3.83, 3.07, -4.85);
  const bench = (x: number, z: number, w: number) => {
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) p(wood, x + dx * (w / 2 - .24), .54, z + dz * .41, .18, 1.08, .18);
    p(0xb2835f, x, 1.06, z, w, .19, 1.19);
    p(0x9b6b51, x, .27, z, w - .24, .12, .91);
    block(x, .575, z, w, 1.15, 1.19);
  };
  bench(-.62, -3.02, 3.56); bench(-3.62, .32, 3.08);
  const toy = (x: number, y: number, z: number, color: number) => {
    p(color, x, y + .17, z, .65, .21, .29);
    p(0x7d5748, x - .165, y + .354, z, .25, .21, .28);
    p(cream, x + .21, y + .315, z, .13, .22, .13);
    g.add(cylinder(.079, .08, .16, 8), color, x + .21, y + .39, z);
    for (const dx of [-.213, .213]) for (const s of [-1, 1])
      g.add(cylinder(.114, .114, .064, 10).rotateX(Math.PI / 2), 0x574348, x + dx, y + .107, z + s * .158);
  };
  toy(-1.25, 1.155, -3.04, 0x597c73); toy(-4.08, 1.155, .22, 0xa7494e);
  for (const x of [-4.56, -3.59]) {
    p(0xa65c48, x, 1.34, .18, .27, .37, .31);
    p(cream, x, 1.486, .18, .281, .056, .321);
  }
  p(0x805241, .14, 1.195, -3.02, .87, .08, .56);
  g.add(cylinder(.061, .07, .42, 8).rotateZ(Math.PI / 2), 0xd4a365, .2, 1.27, -2.97);
  p(0x666671, .37, 1.31, -2.97, .102, .16, .225);
  for (const x of [.86, 5.29]) p(wood, x, 1.54, -4.62, .15, 3.08, .67);
  for (const y of [.48, 1.1, 1.78, 2.45, 3.04]) p(wood, 3.08, y, -4.62, 4.55, .136, .72);
  for (const [i, x] of [1.32, 1.87, 2.42, 3.66, 4.22, 4.77].entries()) {
    for (const y of [.73, 2.02, 2.68]) {
      p([0x738a83, 0xba8558, 0xd0a466, 0x996c77][i % 4], x, y, -4.55, .45, .34, .46);
      p(cream, x, y + .033, -4.31, .18, .078, .019);
    }
  }
  toy(1.7, 1.168, -4.52, 0xa7494e); toy(4.44, 1.168, -4.53, 0x58788b);
  block(3.08, 1.54, -4.62, 4.55, 3.08, .74);
  // Auf dem vorderen Regalbrett: rot verknotetes Zimtbündel.
  for (let i = 0; i < 4; i++) g.add(cylinder(.054, .05, .37, 8).rotateZ(Math.PI / 2), 0xa75a41, 3.2, 1.235 + (i % 2) * .063, -4.42 - Math.floor(i / 2) * .08);
  g.add(box(.052, .148, .186), 0xbd4751, 3.2, 1.268, -4.463);
  carpet(r, .43, .73, 3.03, 3.72, 0x647d74);
}

function chapel(r: Room) {
  const { put: p, solid: g, block } = r;
  r.anchor('npc:choir', 2.35, -5.27); r.anchor('candle', 0, -5.21);
  carpet(r, 0, .28, 1.78, 10.44, 0x8c4f60);
  for (const side of [-1, 1]) for (const z of [-3.34, -1.6, .14, 1.88]) {
    const x = side * 2.79;
    p(wood, x, .53, z, 2.52, .13, .68);
    p(0xa16e56, x, .85, z + .29, 2.51, .59, .13);
    p(0xc3966f, x, 1.16, z + .29, 2.56, .09, .18);
    for (const end of [-1, 1]) {
      p(wood, x + end * 1.2, .53, z, .138, 1.06, .65);
      g.add(ball(.13).scale(.57, 1, .6), 0xb68262, x + end * 1.2, 1.065, z - .19);
    }
    block(x, .58, z, 2.57, 1.16, .72);
  }
  p(0xa07d72, 0, .11, -6.94, 4.15, .22, 1.66);
  p(wood, 0, .66, -6.69, 2.87, 1.05, .96);
  p(cream, 0, 1.23, -6.69, 3.02, .19, 1.1);
  p(0x915e74, 0, .91, -6.121, .74, .57, .049);
  p(brass, 0, .91, -6.09, .062, .36, .035);
  p(brass, 0, .96, -6.088, .243, .066, .035);
  block(0, .66, -6.7, 3.02, 1.32, 1.1);
  const lights = new Cutouts();
  for (const x of [-1.12, -.77, .77, 1.12]) {
    const h = Math.abs(x) > 1 ? .33 : .47;
    g.add(cylinder(.088, .123, .07, 9), brass, x, 1.35, -6.55);
    g.add(cylinder(.053, .059, h, 8), cream, x, 1.39 + h / 2, -6.55);
    flames(lights, x, 1.434 + h, -6.55, .047);
  }
  lights.finish(r.root, lampMaterial());
  const glass = new Cutouts();
  function panel(x: number, y: number, z: number, a: number, scale: number) {
    const cut = (points: number[][], color: number, front = .02, frame = false) => {
      const shape = new T.Shape();
      points.forEach(([px, py], i) => { if (!i) shape.moveTo(px, py); else shape.lineTo(px, py); }); shape.closePath();
      (frame ? g : glass).add(new T.ShapeGeometry(shape).translate(0, 0, front).scale(scale, scale, scale).rotateY(a), color, x, y, z);
    };
    cut([[-.81, -1.32], [.81, -1.32], [.81, .48], [.51, .97], [0, 1.38], [-.51, .97], [-.81, .48]], 0x4b3b4e, 0, true);
    const blue = 0x769dbf, violet = 0x867bae, teal = 0x79a89f, rose = 0xb36a83;
    for (const s of [-1, 1]) {
      const pane = (points: number[][], c: number) => cut(s < 0 ? points.map(([px, py]) => [-px, py]).reverse() : points, c);
      pane([[.03, .76], [.26, .53], [.47, .76], [.03, 1.25]], blue);
      pane([[.51, .019], [.746, .28], [.746, .456], [.49, .72], [.29, .49]], violet);
      pane([[.56, -.03], [.747, -.26], [.747, .21]], rose);
      pane([[.025, -.79], [.48, -.1], [.741, -.334], [.741, -.85], [.025, -.85]], teal);
      pane([[.025, -.906], [.748, -.906], [.748, -1.25], [.025, -1.25]], blue);
      pane([[.03, -.71], [.438, -.05], [.03, -.065]], rose);
      pane([[.03, .015], [.449, .015], [.03, .693]], 0xf3cb85);
    }
  }
  panel(0, 4.22, -7.94, 0, 1.4);
  for (const side of [-1, 1]) for (const z of [-4.27, -.7, 2.9]) panel(side * 4.95, 3.73, z, -side * Math.PI / 2, .95);
  glass.finish(r.root, new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xc27ca9, emissiveIntensity: .45, roughness: .8 }));
}

export function buildInteriors(q: Quality): Built & { controls: InteriorControls } {
  const root = new T.Group(); root.name = 'interiors';
  const anchors: Record<string, T.Vector3> = {};
  const colliders: NonNullable<Built['colliders']> = [];
  const rooms = {
    bakery: roomShell('bakery', 0xe9b789, 0xa0574c, colliders, anchors),
    livingroom: roomShell('livingroom', 0xcaa88b, 0x6c867c, colliders, anchors),
    workshop: roomShell('workshop', 0xcfac87, 0x8d7359, colliders, anchors),
    chapel: roomShell('chapel', 0xc7b5ae, 0x806778, colliders, anchors),
  };
  bakery(rooms.bakery);
  const { fireMesh, candleMesh, fireMaterial, hearth, hearthGlow, glowMaterial } = livingroom(rooms.livingroom);
  let fireOn = false;
  const syncFireLight = () => {
    if (FEATURES.dorfLook) {
      // Die ausgeschaltete Interaktion lässt nur Restglut, keine Flammen oder Kamingeräusche.
      fireMesh.visible = true; hearth.visible = true; hearth.castShadow = false;
      hearthGlow.visible = fireOn && q !== 'high';
      fireMesh.scale.y = fireOn ? 1 : .40;
      fireMaterial.emissiveIntensity = fireOn ? .75 : .38;
      hearth.intensity = fireOn ? 32 : 19;
      return;
    }
    hearth.visible = fireMesh.visible && q === 'high';
    hearthGlow.visible = fireMesh.visible && q !== 'high';
  };
  syncFireLight();
  workshop(rooms.workshop); chapel(rooms.chapel);
  Object.values(rooms).forEach(room => {
    const furniture=room.solid.finish(room.root);
    if (room === rooms.livingroom) furniture.castShadow = furniture.receiveShadow = true;
    root.add(room.root);
  });
  return { root, colliders, anchors,
    controls: {
      setFire(on) { fireOn = on; fireMesh.visible = on; syncFireLight(); },
      setQuality(next) { q = next; syncFireLight(); },
      setTreeLights(on) { candleMesh.visible = on; },
      setActiveRoom(id) { for (const [name, room] of Object.entries(rooms)) room.root.visible = id === null || id === name; },
    },
    update(_dt, t) {
      if (!fireMesh.visible || !rooms.livingroom.root.visible) return;
      const flicker=.86 + .091*Math.sin(t*12.7) + .059*Math.sin(t*21.3);
      if (FEATURES.dorfLook && !fireOn) {
        hearth.intensity = 19 + 1.5 * Math.sin(t * 3.4);
        return;
      }
      hearth.intensity=(FEATURES.dorfLook ? 36 : 25)*flicker;
      glowMaterial.uniforms.flicker.value=flicker;
      fireMaterial.emissiveIntensity = .75 + Math.sin(t * 15) * .13 + Math.sin(t * 8.3) * .12;
      fireMesh.scale.y = .95 + Math.sin(t * 11.2) * .07;
    },
  };
}
