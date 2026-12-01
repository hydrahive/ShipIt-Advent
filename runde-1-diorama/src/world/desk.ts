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
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    b.add(box(.029, h + .115, .022 + (i % 3) * .014), i % 2 ? 0x744456 : 0x8c4f60,
      windowX + s * (w * .47 + i * .027), windowY, wallZ + .081);
  }
  b.finish(root);
  const outside = ink(512, 384, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 384);
    sky.addColorStop(0, '#101e3b'); sky.addColorStop(1, '#587b9b');
    c.fillStyle = sky; c.fillRect(0, 0, 512, 384);
    // Himmelskarte wie gestanztes Papier: warme Sichel und helle Sternkreuze.
    const mx = 373, my = 97, halo = c.createRadialGradient(mx, my, 17, mx, my, 66);
    halo.addColorStop(0, '#f0d7b163'); halo.addColorStop(1, '#f0d7b100');
    c.fillStyle = halo; c.fillRect(mx - 66, my - 66, 132, 132);
    c.fillStyle = '#ffe4b9'; c.beginPath();
    c.arc(mx, my, 32, -.98, 1.24, true);
    c.quadraticCurveTo(mx - 23, my + 6, mx + 32 * Math.cos(-.98), my + 32 * Math.sin(-.98));
    c.fill();
    const rng = seed(458);
    for (let i = 0; i < 53; i++) {
      const x = rng() * 512, y = 12 + rng() * 210, s = 1.4 + rng() * 3.8;
      if (Math.hypot(x - mx, y - my) < 41) continue;
      c.globalAlpha = .38 + rng() * .54;
      if (i % 7 === 0) {
        c.beginPath(); c.moveTo(x, y - s * 1.8); c.lineTo(x + s * .23, y - s * .22);
        c.lineTo(x + s, y); c.lineTo(x + s * .23, y + s * .22); c.lineTo(x, y + s * 1.8);
        c.lineTo(x - s * .23, y + s * .22); c.lineTo(x - s, y); c.lineTo(x - s * .23, y - s * .22);
        c.closePath(); c.fill();
      } else c.fillRect(x, y, s * .65, s * .65);
    }
    c.globalAlpha = 1;
    for (let layer = 0; layer < 2; layer++) {
      c.fillStyle = layer ? '#28455e' : '#466584';
      c.beginPath(); c.moveTo(0, 384);
      for (let i = 0; i <= 16; i++) c.lineTo(i * 32, 275 + layer * 50 + 21 * Math.sin(i * .49 + layer));
      c.lineTo(512, 384); c.closePath(); c.fill();
      for (let i = 0; i < 28; i++) {
        const x = rng() * 512, y = 283 + layer * 49 + 21 * Math.sin(x / 32 * .49 + layer);
        const s = 10 + rng() * 38;
        c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * .34, y + 4); c.lineTo(x - s * .34, y + 4); c.fill();
      }
    }
  });
  part(root, new T.PlaneGeometry(w + .015, h + .015), new T.MeshBasicMaterial({ map: outside, toneMapped: false }),
    windowX, windowY, wallZ - .075);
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

function table(root: T.Group) {
  const wood = new Cutouts();
  const rng = seed(35);
  for (let i = 0; i < 7; i++) {
    const z = (i - 3) * .114;
    wood.add(box(1.6, .05, .113), [0x81573f, 0x77523e, 0x8d6147][i % 3], 0, TABLE - .025, z);
    for (let k = 0; k < 13; k++) {
      wood.add(box(.048 + rng() * .3, .0005, .0008 + rng() * .002), k % 2 ? 0x976c50 : 0x74513d,
        (rng() - .5) * 1.23, TABLE + .0004, z + (rng() - .5) * .095);
    }
  }
  wood.add(box(1.57, .07, .037), 0x724b38, 0, .701, .365);
  for (const x of [-.70, .70]) for (const z of [-.325, .325]) wood.add(box(.064, .72, .065), 0x78513e, x, .36, z);
  wood.finish(root).receiveShadow = true;
  const linen = new Cutouts();
  linen.add(box(.43, .003, .63), 0x694052, -.012, TABLE + .0015, .058);
  for (const x of [-.207, .183]) {
    linen.add(box(.006, .001, .626), 0xac777d, x, TABLE + .0034, .058);
    for (let i = 0; i < 42; i++) linen.add(box(.012, .0015, .006), 0x946471, x, TABLE + .0038, (i - 16) * .0145);
  }
  linen.finish(root);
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

function props(root: T.Group) {
  const b = new Cutouts(), rng = seed(119);
  // Kerze, kleiner Wachsteller und Pappschirm der Lampe.
  const candle = { x: .211, z: .051 };
  b.add(cylinder(.036, .029, .008), 0x5a766f, candle.x, TABLE + .005, candle.z);
  b.add(cylinder(.0175, .019, .089), 0xf0cdab, candle.x, TABLE + .049, candle.z);
  b.add(ball(.009).scale(.35, 1.25, .48), 0xffe6c6, candle.x + .017, TABLE + .073, candle.z + .003);
  b.add(cylinder(.0016, .002, .008, 6), 0x332333, candle.x, TABLE + .096, candle.z);
  const lampX = -.267, lampZ = -.133;
  b.add(cylinder(.062, .069, .015, 20), 0x26716d, lampX, TABLE + .008, lampZ);
  b.add(cylinder(.008, .012, .244), 0xa87a4a, lampX, TABLE + .129, lampZ);
  b.add(cylinder(.018, .013, .020), 0xc29658, lampX, TABLE + .251, lampZ);
  const shade = .24;
  const open = new T.CylinderGeometry(.040, .080, .083, 18, 1, true);
  part(root, open, new T.MeshStandardMaterial({ color: 0x367d76, side: T.DoubleSide, roughness: .8 }), lampX, TABLE + shade, lampZ);
  b.add(new T.TorusGeometry(.079, .0034, 6, 24).rotateX(-Math.PI / 2), 0xc29760, lampX, TABLE + shade - .041, lampZ);
  part(root, ball(.022), new T.MeshBasicMaterial({ color: 0xffd692 }), lampX, TABLE + shade - .038, lampZ);

  const plate = { x: -.238, z: .092 };
  b.add(cylinder(.079, .063, .009, 28), 0xbecec5, plate.x, TABLE + .0045, plate.z);
  b.add(new T.TorusGeometry(.075, .003, 6, 28).rotateX(-Math.PI / 2), 0x4c8f89, plate.x, TABLE + .011, plate.z);
  for (let i = 0; i < 5; i++) {
    const a = i * 2.40, x = plate.x + Math.cos(a) * .041, z = plate.z + Math.sin(a) * .042;
    b.add(cylinder(.020, .022, .009, 10).rotateY(a), i % 2 ? 0xc58546 : 0xd6985a, x, TABLE + .014, z);
    for (let j = 0; j < 5; j++) b.add(ball(.003).scale(1, .53, 1), j % 3 ? 0x693c32 : 0xf5dfb9,
      x + (rng() - .5) * .027, TABLE + .019, z + (rng() - .5) * .026);
  }
  const cocoa = new T.Vector3(.283, TABLE + .100, .154);
  const mugProfile = [[.001, 0], [.027, 0], [.042, .008], [.044, .017], [.047, .092], [.045, .096], [.041, .095], [.039, .017], [.001, .015]];
  b.add(new T.LatheGeometry(mugProfile.map(([x, y]) => new T.Vector2(x, y)), 26), 0xa94e50, cocoa.x, TABLE, cocoa.z);
  b.add(new T.TorusGeometry(.027, .007, 8, 24), 0xa94e50, cocoa.x + .053, TABLE + .054, cocoa.z);
  b.add(cylinder(.0405, .04, .002, 26), 0x613a31, cocoa.x, TABLE + .083, cocoa.z);
  b.add(new T.TorusGeometry(.045, .0022, 6, 26).rotateX(-Math.PI / 2), 0xf3ddc2, cocoa.x, TABLE + .094, cocoa.z);
  for (let i = 0; i < 3; i++) b.add(box(.009, .004, .008).rotateY(i), 0xefdbcd,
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
  part(letter, new T.PlaneGeometry(.128, .163).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: paper }));

  const flame = part(root, ball(.010), new T.MeshBasicMaterial({ color: 0xffab45 }), candle.x, TABLE + .105, candle.z);
  const core = part(root, ball(.005), new T.MeshBasicMaterial({ color: 0xffeeba }), candle.x, TABLE + .103, candle.z + .002);
  core.scale.set(.73, 1.8, .70);
  const spark = new T.PointLight(0xffa45d, .84, .40 * DESK_SCALE, 0);
  spark.position.set(candle.x, TABLE + .119, candle.z); root.add(spark);
  const warm = new T.PointLight(0xffcc92, 1.9, .92 * DESK_SCALE, 0);
  warm.position.set(lampX, TABLE + .193, lampZ); root.add(warm);

  const steam = Array.from({ length: 5 }, () => part(root, ball(.01),
    new T.MeshBasicMaterial({ color: 0xdedff0, opacity: .12, transparent: true, depthWrite: false })));
  return { cocoa, update: (t: number) => {
    const flutter = Math.sin(t * 11.4) * .54 + Math.sin(t * 17.3) * .25;
    spark.intensity = .84 + flutter * .27;
    flame.scale.set(.63 - flutter * .16, 1.49 + flutter * .23, .63);
    flame.rotation.z = .24 * flutter;
    steam.forEach((v, i) => {
      const p = (t * .39 + i / steam.length) % 1;
      v.position.set(cocoa.x + Math.sin(p * 4.8 + i) * .017 * p, cocoa.y + .012 + .102 * p,
        cocoa.z + .017 * p);
      v.scale.set(.76 + p, .64 + p * 1.45, .70 + p);
      v.material.opacity = Math.sin(p * Math.PI) * .21;
    });
  } };
}

/** Schreibtisch in echten Metern; globeCenter ist vor der Engine-Translation lokal. */
export function buildDesk(q: Quality): Built {
  const root = new T.Group(); root.name = 'desk';
  const snow = room(root, q);
  table(root);
  const { cocoa, update } = props(root);
  const tick = (t: number) => { snow(t); update(t); };
  tick(0);
  return { root, anchors: { globeCenter: new T.Vector3(0, TABLE + BASE + RADIUS, 0), cocoa }, update: (_dt, t) => tick(t) };
}
