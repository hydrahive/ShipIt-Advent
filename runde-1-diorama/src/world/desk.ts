import { candleFlame } from './candleFlame';
import { marshmallows } from './cabin/marshmallows';
import { floorContact, lathe, steamRibbon } from './cabin/propsFinish';
import { bevel, timberUV } from './cabin/propsWood';
import * as T from 'three';
import { DESK_SCALE, GLOBE_RADIUS } from '../config/layout';
import type { Built, Quality } from '../core/types';
import { walnut } from './walnut';
import { ball, box, Cutouts, cylinder, part, pose, seed, stamp } from './craft';

// Echte Meter: dieselbe Tisch-/Sockelhöhe wie die Graybox, nicht der Dorfmaßstab.
const TABLE = .775, BASE = .07, RADIUS = GLOBE_RADIUS / DESK_SCALE;

function ink(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d')!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function room(root: T.Group, q: Quality) {
  const b = new Cutouts();
  const wallZ = -.65, windowX = -.16, windowY = 1.19, w = .82, h = .60;
  const left = windowX - w / 2, right = windowX + w / 2, top = windowY + h / 2, bottom = windowY - h / 2;
  b.add(box(4, .08, 3.8), 0x5c4549, 0, -.04, 0);
  b.add(box(2 + left, 2.48, .065), 0x575465, (left - 2) / 2, 1.24, wallZ);
  b.add(box(2 - right, 2.48, .065), 0x575465, (right + 2) / 2, 1.24, wallZ);
  b.add(box(w, bottom, .065), 0x575465, windowX, bottom / 2, wallZ);
  b.add(box(w, 2.48 - top, .065), 0x575465, windowX, (2.48 + top) / 2, wallZ);
  for (const x of [-1.25, 1.25]) b.add(box(.08, 2.5, 3.1), 0x4c414e, x, 1.25, .75);
  for (let i = 0; i < 29; i++) b.add(box(.008, bottom, .012), 0x61596a, (i - 14) * .084, bottom / 2, wallZ + .036);
  b.add(box(2.5, .08, .045), 0x8e6961, 0, bottom - .04, wallZ + .044);
  for (const x of [left, windowX, right]) b.add(box(.033, h + .038, .046), 0x966e60, x, windowY, wallZ + .045);
  for (const y of [bottom, windowY, top]) b.add(box(w, .031, .046), 0x966e60, windowX, y, wallZ + .045);
  b.add(box(w + .085, .032, .10), 0xa28473, windowX, bottom - .022, wallZ + .084);
  for (const side of [-1, 1]) {
    // Smooth fabric folds with a thicker hem; still in the existing room batch.
    const drape = new T.PlaneGeometry(.196, h + .13, 48, 16), pos = drape.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setXYZ(i, x + side * (.018 * Math.sin(y * 6.7) - .019 * y), y,
        .026 * Math.sin(x * 165 + .44 * Math.sin(y * 7.)) + .014 * Math.cos(x * 57));
    }
    drape.computeVertexNormals();
    b.add(drape, 0x783c50, windowX + side * (w * .50 + .064), windowY, wallZ + .108);
  }
  b.finish(root);
  const outside = new T.TextureLoader().load(`${import.meta.env.BASE_URL}textures/realismus/window-winter.webp`);
  outside.colorSpace = T.SRGBColorSpace;
  outside.anisotropy = 4;
  const window = part(root, new T.PlaneGeometry(w + .015, h + .015), new T.MeshBasicMaterial({ map: outside, toneMapped: false }),
    windowX, windowY, wallZ - .075);
  window.userData.interact = 'window';
  const rng = seed(729);
  const n = q === 'low' ? 30 : 63;
  const wind = Array.from({ length: n }, () => ({ x: rng(), y: rng(), depth: rng(), size: .45 + rng() * .75 }));
  const flakes = stamp(ball(.003), new T.MeshBasicMaterial({ color: 0xd4e7fd }), wind.map(() => pose(0, 0, 0)));
  flakes.name = 'window-snow-instances'; flakes.frustumCulled = false;
  flakes.instanceMatrix.setUsage(T.DynamicDrawUsage); root.add(flakes);
  const o = new T.Object3D();
  return (t: number) => {
    wind.forEach(({ x, y, depth, size }, i) => {
      const u = (x + .017 * t + .025 * Math.sin(t + i) + 1) % 1;
      o.position.set(left + w * u, top - h * ((y + t * (.055 + depth * .059)) % 1), wallZ - .065 + depth * .028);
      o.scale.setScalar(size); o.updateMatrix(); flakes.setMatrixAt(i, o.matrix);
    });
    flakes.instanceMatrix.needsUpdate = true;
  };
}

// A small analytic ambient contact footprint stays in the opaque transmission pass.
function contact(material: T.MeshStandardMaterial, clock: { value: number }, timber = false) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.deskClock = clock;
    shader.vertexShader = 'varying vec2 deskXZ; varying float deskHeight;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n deskXZ = position.xz; deskHeight = position.y;');
    shader.fragmentShader = 'varying vec2 deskXZ; varying float deskHeight; uniform float deskClock;\n' + shader.fragmentShader.replace('#include <aomap_fragment>', `
      #include <aomap_fragment>
      float pedestal = 1. - smoothstep(.124, .170, length(deskXZ * vec2(1.,.94)));
      float lamp = 1. - smoothstep(.061, .080, length(deskXZ - vec2(-.267,-.133)));
      float plate = 1. - smoothstep(.057, .092, length(deskXZ - vec2(-.238,.092)));
      float mug = 1. - smoothstep(.024, .053, length(deskXZ - vec2(.283,.154)));
      float candle = 1. - smoothstep(.029, .048, length(deskXZ - vec2(.211,.051)));
      // Projected penumbra of the vessel, opposite the upper-left window.
      // Glass transmits part of the window light; the opaque foot remains darker.
      vec2 shadowDir = normalize(vec2(1.06,-.40));
      vec2 projected = deskXZ - shadowDir * .145;
      float major = dot(projected,shadowDir) / .252;
      float minor = dot(projected,vec2(-shadowDir.y,shadowDir.x)) / .148;
      float vessel = 1. - smoothstep(.47, 1., length(vec2(major, minor)));
      float ao = 1. - max(.78*pedestal, .48*max(max(lamp,plate),max(mug,candle)));
      reflectedLight.indirectDiffuse *= ao;
      reflectedLight.indirectSpecular *= ao;
      reflectedLight.directDiffuse *= mix(.50,1.,ao) * (1. - .49 * vessel);
      reflectedLight.directSpecular *= 1. - .38 * vessel;
      // A broken warm caustic opposite the flame. It rides in the opaque
      // receiver shader and cannot shine through the pedestal or on the legs.
      vec2 causticUv = (deskXZ - vec2(-.155,.036)) * vec2(8.,13.);
      float arc = length(causticUv) + .073 * sin(causticUv.x * 6.4 + deskClock * 1.8);
      float width = .045 + fwidth(arc);
      float ridge = 1. - smoothstep(.015,width,abs(arc - .74));
      float echo = 1. - smoothstep(.02,width * 1.6,abs(arc - .87));
      float receiver = smoothstep(.774,.775,deskHeight) * (1. - pedestal);
      float caustic = (ridge + echo * .25) * receiver * smoothstep(.13,.96,causticUv.y);
      totalEmissiveRadiance += vec3(.34,.16,.047) * caustic * (.83 + .17 * sin(deskClock * 11.4));
    `);
    if (timber) {
      shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', `
        #include <normal_fragment_maps>
        // Fine open pores follow the longitudinal walnut grain. Filter out
        // striations that fall below a pixel as the tabletop recedes.
        float phase = deskXZ.y * 1530. + 2. * sin(deskXZ.x * 23. + deskXZ.y * 48.);
        float poreFilter = 1. - smoothstep(.5, 2.7, fwidth(phase));
        float pore = sin(phase) * poreFilter * smoothstep(.65,.756,deskHeight);
        #ifdef USE_NORMALMAP_TANGENTSPACE
          normal = normalize(normal + tbn[1] * (.085 * pore));
        #endif
      `);
    }
  };
  material.customProgramCacheKey = () => `desk-receiver-${timber}`;
  return material;
}

function table(root: T.Group, clock: { value: number }, physical = false) {
  const wood = new Cutouts();
  for (let i = 0; i < 7; i++) {
    const plank = physical ? timberUV(bevel(1.6,.05,.1134,.006),'x',i*.43) : box(1.6,.05,.1135);
    const uv = plank.attributes.uv;
    if (!physical) for (let j = 0; j < uv.count; j++) uv.setY(j, uv.getY(j) * .17 + i * .30);
    wood.add(plank, [0xffffff, 0xf1dfd1, 0xfff0e2][i % 3], 0, TABLE - .025, (i - 3) * .114);
  }
  wood.add(box(1.57, .07, .037), 0xead8ca, 0, .701, .365);
  for (const x of [-.70, .70]) for (const z of [-.325, .325]) wood.add(box(.064, .72, .065), 0xffe6d3, x, .36, z);
  const finish = walnut(1.15, 1, false); finish.vertexColors = true; finish.normalScale.set(.62,.54);
  if (physical) { finish.clearcoat=0; finish.roughness=1; finish.roughnessMap=null; finish.envMapIntensity=.16; }
  wood.finish(root, physical ? finish : contact(finish, clock, true)).receiveShadow = true;
  if (physical) {
    const wear=new Cutouts(), rng=seed(456);
    for(let j=0;j<26;j++) {
      const x=-.74+rng()*1.48,z=.30+rng()*.06;
      wear.add(box(.012+rng()*.057,.00035,.00068).rotateY((rng()-.5)*.49),[0x956447,0xa77b54,0x684732][j%3],x,TABLE+.0007,z);
    }
    wear.finish(root).name='cabin-table-wear';
  }
  const linen = new Cutouts();
  linen.add(box(.43, .003, .63), 0x694052, -.012, TABLE + .0015, .058);
  for (const x of [-.207, .183]) {
    linen.add(box(.006, .001, .626), 0xac777d, x, TABLE + .0034, .058);
    for (let i = 0; i < 42; i++) linen.add(box(.012, .0015, .006), 0x946471, x, TABLE + .0038, (i - 16) * .0145);
  }
  const weave = ink(64, 64, (c) => {
    c.fillStyle = '#777'; c.fillRect(0, 0, 64, 64);
    for (let x = 0; x < 64; x += 8) for (let y = 0; y < 64; y += 8) {
      c.fillStyle = '#b1b1b1';
      if ((x + y) % 16 === 0) c.fillRect(x, y + 2, 8, 4);
      else c.fillRect(x + 2, y, 4, 8);
    }
  });
  weave.colorSpace = T.NoColorSpace; weave.wrapS = weave.wrapT = T.RepeatWrapping; weave.repeat.set(28, 38);
  const textile = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, bumpMap: weave, bumpScale: .0018 });
  linen.finish(root, physical ? textile : contact(textile, clock)).receiveShadow = physical;
  pedestal(root);
}

function pedestal(root: T.Group) {
  // Measured in desk metres. The spherical socket receives the lower 12% of the glass diameter.
  const lipY = BASE + .036;
  const socket = (height: number) => Math.sqrt(Math.max(0, RADIUS ** 2 - (height - BASE - RADIUS) ** 2));
  const inner = socket(lipY) + .002;
  const profile = [[0, .003], [.124, .003], [.130, .004], [.134, .008], [.134, .014], [.132, .018],
    [.127, .021], [.124, .026], [.125, .033], [.126, .056], [.125, .062], [.121, .067],
    [.114, .071], [.108, .078], [.105, .086], [.105, .095], [.104, .101], [.102, .105],
    [inner, lipY], ...Array.from({ length: 10 }, (_, i) => {
      const y = lipY - (i + 1) * .0036;
      return [socket(y) + .002 * (1 - (i + 1) / 10), y];
    }), [0, BASE]];
  const profileGeometry = new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), 128);
  // The lathe's default V uses profile arc length; height-based V prevents stretches at the moulding.
  const uv = profileGeometry.attributes.uv, pos = profileGeometry.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / .106);
  const base = part(root, profileGeometry, walnut(), 0, TABLE + .003, 0);
  base.name = 'walnut-pedestal';
  const brass = new T.MeshStandardMaterial({ color: 0xc49956, metalness: .77, roughness: .29 });
  part(root, new T.TorusGeometry(.105, .0013, 10, 128).rotateX(-Math.PI / 2), brass, 0, TABLE + .097, 0);

  const engraving = (c: CanvasRenderingContext2D, color: string) => {
    c.strokeStyle = color; c.lineWidth = 3; c.beginPath(); c.roundRect(11, 12, 490, 104, 13); c.stroke();
    c.font = 'bold 53px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = color; c.fillText('Die Schneekugel', 256, 65);
    for (const x of [25, 487]) {
      c.beginPath(); c.arc(x, 64, 5, 0, Math.PI * 2); c.fill();
    }
  };
  const plaque = ink(512, 128, (c) => {
    c.fillStyle = '#d7ad6e'; c.fillRect(0, 0, 512, 128);
    const rng = seed(99);
    for (let i = 0; i < 420; i++) {
      c.fillStyle = i % 2 ? '#744a2226' : '#fcdc9a30';
      c.fillRect(rng() * 512, rng() * 128, 12 + rng() * 150, .4 + rng());
    }
    engraving(c, '#533819');
  });
  const relief = ink(512, 128, (c) => {
    c.fillStyle = '#bbbbbb'; c.fillRect(0, 0, 512, 128); engraving(c, '#414141');
  });
  relief.colorSpace = T.NoColorSpace;
  const arc = 1.10;
  const title = part(root, new T.CylinderGeometry(.127, .126, .031, 48, 1, true, -arc / 2, arc),
    new T.MeshStandardMaterial({ map: plaque, bumpMap: relief, bumpScale: .0018, metalness: .63, roughness: .36 }),
    0, TABLE + .049, .0013);
  title.name = 'engraved-title';
}

function props(root: T.Group, cabin=false) {
  const b = new Cutouts(), rng = seed(119);
  // Kerze, kleiner Wachsteller und Pappschirm der Lampe.
  const candle = { x: .211, z: .051 };
  b.add(cabin?lathe([[0,0],[.030,0],[.036,.005],[.037,.010],[.032,.011],[0,.008]]):cylinder(.036, .029, .008), 0x5a766f, candle.x, TABLE+(cabin?0:.005), candle.z);
  const wax=cabin?lathe([[0,0],[.018,0],[.020,.005],[.018,.069],[.0181,.088],[.015,.091],[.013,.083],[.011,.078],[.006,.076],[0,.075]]):cylinder(.0175,.019,.089);
  if(cabin) {
    const a=wax.attributes.position; for(let i=0;i<a.count;i++){const y=a.getY(i),r=Math.atan2(a.getX(i),a.getZ(i));a.setY(i,y+Math.max(0,(y-.075)/.016)*(.0014*Math.sin(r*5)+.0023*Math.cos(r*3)));} wax.computeVertexNormals();
    b.add(ball(.008).scale(.42,2.4,.48),0xe2bb90,candle.x-.014,TABLE+.065,candle.z+.011);
  }
  if(cabin) {
    const waxBatch=new Cutouts();
    waxBatch.add(wax,0xf2cda5,candle.x,TABLE+.011,candle.z);
    const mesh=waxBatch.finish(root,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.79,sheen:.21,sheenColor:new T.Color(0xeeb687)}));
    mesh.name='cabin-candle-wax'; mesh.castShadow=true; mesh.layers.enable(1);
  } else b.add(wax,0xf0cdab,candle.x,TABLE+.049,candle.z);
  b.add(ball(.009).scale(.35, 1.25, .48), 0xffe6c6, candle.x + .017, TABLE + .073, candle.z + .003);
  const wickBase = TABLE + (cabin ? .0858 : .093);
  const wickHeight = .0048, wickBend = .00135;
  const wick = new T.CylinderGeometry(.00058, .00086, wickHeight, 8, 4).translate(0, wickHeight / 2, 0);
  const fibers = wick.attributes.position;
  for (let i = 0; i < fibers.count; i++) fibers.setX(i, fibers.getX(i) + wickBend * (fibers.getY(i) / wickHeight) ** 2);
  wick.computeVertexNormals();
  b.add(wick, 0x211514, candle.x, wickBase, candle.z);
  // In the cabin keep the lamp on the near side of the globe from the seated eye.
  const lampX = cabin ? -.45 : -.267, lampZ = cabin ? .19 : -.133;
  b.add(cabin?lathe([[0,0],[.064,0],[.068,.004],[.065,.009],[.057,.015],[.035,.021],[.010,.018],[0,.018]]):cylinder(.062,.069,.015,20),0x26716d,lampX,TABLE+(cabin?0:.008),lampZ);
  b.add(cylinder(.008, .012, .244), 0xa87a4a, lampX, TABLE + .129, lampZ);
  b.add(cylinder(.018, .013, .020), 0xc29658, lampX, TABLE + .251, lampZ);
  const shade = .24;
  const open = cabin?lathe([[.083,-.042],[.080,-.035],[.068,-.011],[.055,.019],[.043,.038],[.042,.044]],48):new T.CylinderGeometry(.040,.080,.083,64,1,true);
  const paperWeave = ink(128, 128, c => {
    const rng = seed(47);
    const pixels = c.createImageData(128, 128);
    for (let i = 0; i < 128 * 128; i++) {
      const x = i % 128, y = Math.floor(i / 128);
      const fiber = Math.sin(x * Math.PI / 2) * Math.cos(y * Math.PI * .375);
      const value = 206 + 19 * fiber + 17 * rng();
      pixels.data.set([value, value, value, 255], i * 4);
    }
    c.putImageData(pixels, 0, 0);
  });
  paperWeave.wrapS = paperWeave.wrapT = T.RepeatWrapping;
  paperWeave.repeat.set(8, 2);
  const shadeMaterial = new T.MeshStandardMaterial({ color: 0x83a795, side: T.DoubleSide,
    roughness: .86, map: paperWeave, bumpMap: paperWeave, bumpScale: .0018,
    emissive: 0xffc97c, emissiveIntensity: .16 });
  shadeMaterial.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance *= (1. - .89 * smoothstep(.10, 1.75, vMapUv.y));');
  };
  part(root, open, shadeMaterial, lampX, TABLE + shade, lampZ).userData.interact = 'lamp';
  b.add(new T.TorusGeometry(.079, .0034, 6, 24).rotateX(-Math.PI / 2), 0xc29760, lampX, TABLE + shade - .041, lampZ);
  const bulb = part(root, ball(.022), new T.MeshBasicMaterial({ color: 0xffd692 }), lampX, TABLE + shade - .038, lampZ);
  bulb.userData.cabinLamp = true;

  const plate = { x: -.238, z: .092 };
  const plateProfile = [[0, .003], [.052, .003], [.055, .004], [.057, .007], [.069, .009], [.079, .013],
    [.081, .016], [.079, .018], [.076, .017], [.065, .012], [.054, .009], [0, .009]];
  part(root, new T.LatheGeometry(plateProfile.map(([r,y]) => new T.Vector2(r,y)), 48),
    new T.MeshPhysicalMaterial({ color: 0xccdfd6, roughness: .31, clearcoat: .57 }), plate.x, TABLE, plate.z);
  b.add(new T.TorusGeometry(.076, .0012, 8, 48).rotateX(-Math.PI / 2), 0x4c8f89, plate.x, TABLE + .017, plate.z);
  for (let i = 0; i < 5; i++) {
    const a = i * 2.40, x = plate.x + Math.cos(a) * .041, z = plate.z + Math.sin(a) * .042;
    b.add(cylinder(.020, .022, .009, 10).rotateY(a), i % 2 ? 0xc58546 : 0xd6985a, x, TABLE + .014, z);
    for (let j = 0; j < 5; j++) b.add(ball(.003).scale(1, .53, 1), j % 3 ? 0x693c32 : 0xf5dfb9,
      x + (rng() - .5) * .027, TABLE + .019, z + (rng() - .5) * .026);
  }
  const cocoa = new T.Vector3(.283, TABLE + .100, .154);
  const mugProfile = [[.001, 0], [.027, 0], [.042, .008], [.044, .017], [.047, .092], [.045, .096], [.041, .095], [.039, .017], [.001, .015]];
  const glaze = new T.MeshPhysicalMaterial({ color: 0x92292e, roughness: .33, clearcoat: .64, clearcoatRoughness: .15 });
  if(cabin) {
    const cup=new Cutouts();
    const profile=[[0,0],[.029,0],[.031,.003],[.031,.009],[.034,.010],[.038,.017],[.040,.033],[.043,.063],[.048,.091],[.048,.096],[.045,.098],[.042,.095],[.040,.086],[.035,.029],[.031,.019],[0,.018]];
    const shape=lathe(profile,52), m=shape.attributes.position;
    for(let i=0;i<m.count;i++) {
      const x=m.getX(i),z=m.getZ(i),a=Math.atan2(x,z), f=1+.025*Math.cos(3*a)+.014*Math.sin(5*a);
      m.setXYZ(i,x*f,m.getY(i)+.001*Math.sin(a*3)*(m.getY(i)/.098)**3,z*f);
    }
    shape.computeVertexNormals();cup.add(shape,0xa44942,cocoa.x,TABLE,cocoa.z);
    const grip=new T.CatmullRomCurve3([[.041,.079,0],[.066,.084,.002],[.078,.068,.001],[.075,.046,0],[.055,.03,-.001],[.039,.030,0]].map(([x,y,z])=>new T.Vector3(x,y,z)));
    cup.add(new T.TubeGeometry(grip,24,.0058,9,false),0x914939,cocoa.x,TABLE,cocoa.z);
    const mug=cup.finish(root,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.35,clearcoat:.46,clearcoatRoughness:.23}));
    mug.name='cabin-glazed-mug'; mug.castShadow=true;mug.receiveShadow=true;mug.layers.enable(1);
  } else {
    part(root, new T.LatheGeometry(mugProfile.map(([x, y]) => new T.Vector2(x, y)), 48), glaze, cocoa.x, TABLE, cocoa.z);
    part(root, new T.TorusGeometry(.026, .007, 12, 32), glaze, cocoa.x + .047, TABLE + .054, cocoa.z);
  }
  b.add(cylinder(.0405, .04, .002, 26), 0x613a31, cocoa.x, TABLE + .083, cocoa.z);
  if (!cabin) b.add(new T.TorusGeometry(.045, .0022, 6, 26).rotateX(-Math.PI / 2), 0xf3ddc2, cocoa.x, TABLE + .094, cocoa.z);
  if (!cabin) for (let i = 0; i < 3; i++) b.add(box(.009, .004, .008).rotateY(i), 0xefdbcd,
    cocoa.x + (i - 1) * .015, TABLE + .085, cocoa.z + Math.sin(i * 2.4) * .02);

  // Zweig aus gefalteten, mehrfach gefiederten Filzkeilen.
  const twig = new T.Group(); root.add(twig); twig.position.set(.193, TABLE + .012, -.101); twig.rotation.y = -.48;
  const greens = new Cutouts();
  greens.add(box(.208, .006, .007), 0x75513b, .069, 0, 0);
  for (let i = 0; i < 18; i++) for (const s of [-1, 1]) {
    const geo = ball(1).scale(.046 - i * .0012, .0022, .004 + rng() * .004).rotateY(-s * (.42 + rng() * .4));
    greens.add(geo, [0x2d594d, 0x356958, 0x4a7760][i % 3], i * .01 - .025, rng() * .011, s * (.015 + rng() * .014));
  }
  for (let i = 0; i < 5; i++) greens.add(ball(.006), 0xad4f51, .025 + i * .017, .014, Math.sin(i * 8) * .022);
  greens.finish(twig);
  b.finish(root);

  const paper = ink(384, 512, (c) => {
    c.fillStyle = '#efdbc0'; c.fillRect(0, 0, 384, 512);
    c.strokeStyle = '#ae7166'; c.lineWidth = 3; c.strokeRect(16, 16, 352, 480);
    c.fillStyle = '#7b3b40'; c.font = 'bold 38px Georgia'; c.fillText('Wunschzettel', 41, 81);
    c.font = 'italic 25px Georgia';
    ['Lieber Nikolaus,', 'ein Buch für Oma,', 'warme Socken', 'und Schnee für alle!'].forEach((line, i) => c.fillText(line, 41, 145 + i * 48));
    c.fillStyle = '#aa5055'; c.font = '48px Georgia'; c.fillText('♥', 161, 423);
  });
  const letter = new T.Group(); letter.position.set(.097, TABLE + .006, .211); letter.rotation.y = -.39; root.add(letter);
  letter.name = 'desk-wish-letter';
  part(letter, new T.PlaneGeometry(.128, .163).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: paper }));

  const flame = candleFlame();
  flame.name = 'desk-candle-flame';
  flame.position.set(candle.x + wickBend, wickBase + wickHeight, candle.z); root.add(flame);
  const core = part(root, ball(.00067), new T.MeshBasicMaterial({ color: 0xe94e12 }), candle.x + wickBend, wickBase + wickHeight, candle.z);
  flame.userData.interact = 'candle';
  core.userData.cabinCandle = true;
  core.scale.set(.73, 1.1, .73);
  const spark = new T.PointLight(0xffa45d, .035 * DESK_SCALE ** 2, .40 * DESK_SCALE, 2);
  spark.name = 'desk-candle-light';
  spark.position.set(candle.x, TABLE + .119, candle.z); root.add(spark);
  const warm = new T.PointLight(0xffcc92, .21 * DESK_SCALE ** 2, .92 * DESK_SCALE, 2);
  warm.userData.cabinLamp = true;
  warm.position.set(lampX, TABLE + .193, lampZ); root.add(warm);

  const ribbon=cabin ? steamRibbon(root,cocoa.x,cocoa.y-.003,cocoa.z) : undefined;
  if(cabin) floorContact(root,'cabin-table-contact',[[0,TABLE+.004,0,.158,.155],[lampX,TABLE+.003,lampZ,.086,.084],[candle.x,TABLE+.004,candle.z,.052,.049],[cocoa.x,TABLE+.004,cocoa.z,.060,.058],[plate.x,TABLE+.003,plate.z,.09,.09],[.097,TABLE+.0045,.211,.098,.101]]);
  const steam = Array.from({ length: cabin?0:5 }, () => part(root, ball(.01),
    new T.MeshBasicMaterial({ color: 0xdedff0, opacity: .12, transparent: true, depthWrite: false })));
  const flameSeed = seed(7619);
  const flickerKeys = Array.from({ length: 64 }, () => flameSeed() * 2 - 1);
  const flickerAt = (t: number) => {
    const i = Math.floor(t), f = t - i;
    return T.MathUtils.lerp(flickerKeys[i % 64], flickerKeys[(i + 1) % 64], f * f * (3 - 2 * f));
  };
  return { cocoa, flame, core, bulb, spark, warm, shadeMaterial, lampAnchor: new T.Vector3(lampX, TABLE + shade, lampZ), update: (t: number) => {
    const flutter = flickerAt(t * 3.1) * .69 + flickerAt(t * 7.2 + 11) * .31;
    spark.intensity = (.035 + flutter * .009) * DESK_SCALE ** 2;
    flame.scale.set(1 - flutter * .075, 1 + flutter * .12, 1);
    flame.material.uniforms.lean.value = .12 + .31 * flutter;
    ribbon?.(t);
    steam.forEach((v, i) => {
      const p = (t * .39 + i / steam.length) % 1;
      v.position.set(cocoa.x + Math.sin(p * 4.8 + i) * .017 * p, cocoa.y + .012 + .102 * p,
        cocoa.z + .017 * p);
      v.scale.set(.76 + p, .64 + p * 1.45, .70 + p);
      v.material.opacity = Math.sin(p * Math.PI) * .21;
    });
  } };
}

/** Shared preserved pedestal and practical fixtures; no legacy AO/caustics in the cabin. */
export function buildCabinDesk(root: T.Group) {
  const desk = new T.Group(); desk.name = 'cabin-desk'; root.add(desk);
  table(desk, { value: 0 }, true);
  const fixtures = props(desk,true);
  for (const mesh of desk.children) if (mesh instanceof T.Mesh && mesh.material instanceof T.MeshStandardMaterial) {
    mesh.receiveShadow = true;
    if (mesh.name === 'walnut-pedestal') mesh.castShadow = true;
  }
  return { ...fixtures, marshmallow: marshmallows(desk, fixtures.cocoa), globeCenter: new T.Vector3(0, TABLE + BASE + RADIUS, 0) };
}

/** Schreibtisch in echten Metern; globeCenter ist vor der Engine-Translation lokal. */
export function buildDesk(q: Quality): Built {
  const root = new T.Group(); root.name = 'desk';
  const snow = room(root, q);
  // Broad off-camera window. A point light is sufficient for direct falloff; the
  // opaque table shader provides its soft penumbra without a second shadow pass.
  const key = new T.PointLight(0xd8e9ff, 1.45 * DESK_SCALE ** 2, 2.15 * DESK_SCALE, 2);
  key.position.set(-1.06, TABLE + BASE + RADIUS + .74, .40);
  root.add(key);
  const clock = { value: 0 };
  table(root, clock);
  const { cocoa, update } = props(root);
  const tick = (t: number) => { clock.value = t; snow(t); update(t); };
  tick(0);
  return { root, anchors: { globeCenter: new T.Vector3(0, TABLE + BASE + RADIUS, 0), cocoa }, update: (_dt, t) => tick(t) };
}
