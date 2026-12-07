import * as T from 'three';
import { Batch, cushion, pose } from './batches';

export function chair(wood: Batch, cloth: Batch) {
  const at = pose(-2.51, 0, -1.12, .43);
  const fabric = 0x795044;
  // Die gepolsterte Schale, die vorstehenden Ohren und zwei gerundete Armlehnen.
  cloth.add(cushion(.64, .75, .20, .105, .055), pose(0, .73, -.25, 0, 0, -.13), fabric, at);
  cloth.add(cushion(.69, .65, .25, .075, .052), pose(0, .295, .02, 0, 0, -Math.PI / 2), 0x704639, at);
  cloth.add(cushion(.55, .51, .16, .055, .048), pose(0, .435, .065, 0, 0, -Math.PI / 2 + .08), 0x8c5c49, at);
  for (const sign of [-1, 1]) {
    cloth.add(cushion(.20, .29, .60, .035, .047), pose(sign * .31, .495, .035, 0, sign * .07, -.11), fabric, at);
    cloth.add(cushion(.16, .32, .22, .038, .035), pose(sign * .289, .887, -.185, sign * .27, -sign * .12, -.18), 0x825342, at);
    for (const z of [-.22, .22]) {
      wood.add(new T.CylinderGeometry(.036, .020, .20, 10), pose(sign * .228, .103, z, 0, sign * .12), 0x845d41, at);
    }
  }
  // Bahn über die Polsteraußenkante führen. Die Mindestabstände sind größer
  // als die Faltenamplitude, damit die Bahn an Lehne und Sitz nicht eintaucht.
  const drape = new T.PlaneGeometry(1, 1, 36, 56);
  const path = new T.CatmullRomCurve3([
    new T.Vector3(0, .94, -.422), new T.Vector3(0, 1.10, -.409),
    new T.Vector3(0, 1.134, -.329), new T.Vector3(0, 1.123, -.253),
    new T.Vector3(0, 1.012, -.18), new T.Vector3(0, .870, -.126),
    new T.Vector3(0, .701, -.104), new T.Vector3(0, .580, -.069),
    new T.Vector3(0, .535, .032), new T.Vector3(0, .519, .186),
    new T.Vector3(0, .509, .293), new T.Vector3(0, .460, .352),
    new T.Vector3(0, .344, .363),
  ], false, 'centripetal');
  const p = drape.getAttribute('position'), uv = drape.getAttribute('uv');
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i), v = uv.getY(i), curve = path.getPoint(v);
    const fold = .007 * Math.sin(u * 30 + v * 3) + .004 * Math.sin(u * 51 - v * 8);
    p.setXYZ(i, -.065 + (u - .5) * (.294 + .016 * Math.sin(v * Math.PI)) + .026 * Math.sin(v * 6),
      curve.y + fold * Math.sin(v * Math.PI) + .016 * Math.sin(u * 13) * v ** 8, curve.z + fold);
  }
  drape.computeVertexNormals();
  cloth.add(drape, pose(0, 0, 0), 0x76835f, at);
  // Ordnungsdetails: zwei sichtbare Schrägnähte entlang der Sesselkante.
  const seam = new T.CatmullRomCurve3([[-.235,.447,.321],[-.16,.437,.327],[.04,.43,.328],[.235,.434,.319]]
    .map(([x,y,z]) => new T.Vector3(x,y,z)));
  cloth.add(new T.TubeGeometry(seam, 16, .004, 5), pose(0, 0, 0), 0xa57960, at);
}

export function shelf(root: T.Group, wood: Batch) {
  // Front zur Kamera gedreht, in der freien Ecke neben (nicht hinter) dem Baum.
  const at = pose(-2.59, 0, -2.16, .27);
  const board = (w: number, h: number, d: number, x: number, y: number, z: number, col = 0x94684c) =>
    wood.add(new T.BoxGeometry(w,h,d), pose(x,y,z), col, at);
  for (const x of [-.266, .266]) board(.043, 1.48, .29, x, .78, 0);
  board(.52, 1.43, .033, 0, .78, -.126, 0x553826);
  for (const y of [.105, .44, .776, 1.113, 1.505]) board(y === 1.505 ? .621 : .556, .044, .314, 0, y, .006);
  board(.57, .086, .275, 0, .051, -.01, 0x71503a);
  // Gemeinsame Buch-Geometrie: schmaler Rücken, Buchblock und Deckel, UV-Atlas mit Prägung.
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
  const c = canvas.getContext('2d')!;
  const grad = c.createLinearGradient(0, 0, 128, 0);
  for (const [stop, shade] of [[0,'#705a4c'],[.11,'#b49a7b'],[.26,'#dcd0b8'],[.8,'#c6af8e'],[1,'#755b47']] as const) grad.addColorStop(stop, shade);
  c.fillStyle = grad; c.fillRect(0, 0, 128, 128);
  for (const y of [15, 20, 34, 91, 109, 113]) { c.fillStyle = '#e2c99e'; c.fillRect(4, y, 120, 2); }
  c.fillStyle = '#eed8ac'; c.font = '12px serif'; c.textAlign = 'center'; c.fillText('WINTER', 64, 56); c.fillText('•', 64, 75);
  const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace;
  const geometry = new T.BoxGeometry(1, 1, 1);
  const books = new T.InstancedMesh(geometry, new T.MeshStandardMaterial({ map, roughness: .82, bumpMap: map, bumpScale: .0018 }), 30);
  const hues = [0x917d55, 0x8e5147, 0x506365, 0x58694b, 0xa79277, 0x59516c, 0x8a6c45];
  at.updateMatrix();
  for (let row = 0, i = 0; row < 4; row++) {
    let x = -.223;
    for (let j = 0; j < [8, 7, 8, 7][row]; j++, i++) {
      const w = .032 + ((i * 43) % 17) / 1000, h = .149 + ((i * 71) % 119) / 1000;
      const lean = j === 6 && row % 2 === 1 ? -.23 : j === 0 && row === 0 ? .12 : .018 * Math.sin(i);
      const p = pose(x + w * .5 + (lean < -.1 ? .022 : 0), .13 + row * .336 + h / 2,
        .046 + .014 * Math.sin(i * 3.1), .038 * Math.sin(i * 4), lean);
      p.scale.set(w, h, .149 + .012 * Math.sin(i)); p.updateMatrix();
      books.setMatrixAt(i, p.matrix.premultiply(at.matrix));
      books.setColorAt(i, new T.Color(hues[(i * 3 + row) % hues.length]));
      x += w + .017 + (j === 3 && row === 1 ? .026 : 0);
    }
  }
  books.receiveShadow = true;
  root.add(books);
}

export function picture(root: T.Group, wood: Batch) {
  framedPrint(root, wood, pose(-2.59, 1.91, -2.453, .035, -.018), .61, .38, false);
  framedPrint(root, wood, pose(-2.952, 1.99, -1.075, Math.PI / 2, .034), .49, .365, true);
}

function framedPrint(root: T.Group, wood: Batch, at: T.Object3D, w: number, h: number, cottage: boolean) {
  const rail = .025, tint = cottage ? 0xb0865c : 0x9e774f;
  for (const sign of [-1, 1]) {
    wood.add(new T.BoxGeometry(w, rail, .030), pose(0, sign * (h - rail) / 2, 0), tint, at);
    wood.add(new T.BoxGeometry(rail, h - 2 * rail, .030), pose(sign * (w - rail) / 2, 0, 0), tint, at);
  }
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 300;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#c9baa1'; c.fillRect(0, 0, 512, 300);
  c.save(); c.beginPath(); c.rect(23, 21, 466, 258); c.clip();
  const sky = c.createLinearGradient(0, 21, 0, 260); sky.addColorStop(0, cottage ? '#8b6555' : '#506a79'); sky.addColorStop(1, cottage ? '#deb797' : '#c6b0a1');
  c.fillStyle = sky; c.fillRect(0, 0, 512, 300);
  c.fillStyle = '#e1d3b3'; c.beginPath(); c.arc(340, 74, 16, 0, Math.PI * 2); c.fill();
  for (let layer = 0; layer < 4; layer++) {
    c.fillStyle = ['#86929a','#9baab0','#b8bdba','#d0ccc0'][layer];
    c.beginPath(); c.moveTo(0, 300);
    for (let x = 0; x <= 520; x += 8) c.lineTo(x, 131 + layer * 29 + Math.sin(x * .016 + layer) * 23 + Math.cos(x * .047 + layer * 3) * 8);
    c.lineTo(520, 300); c.fill();
  }
  for (let i = 0; i < 30; i++) {
    const x = 24 + i * 16, y = 197 + (i * 73 % 46), h = 11 + i * 29 % 43;
    for (let j = 0; j < 5; j++) {
      c.fillStyle = `rgba(46,66,61,${.35 + (i % 5) * .10})`;
      c.beginPath(); c.moveTo(x + j * .4, y - h + j * h * .13); c.lineTo(x - (j + 1) * h * .057, y - h + (j + 3) * h * .13); c.lineTo(x + (j + 1) * h * .063, y - h + (j + 3) * h * .123); c.fill();
    }
  }
  if (cottage) {
    c.fillStyle = '#d8c2a9'; c.fillRect(220, 199, 101, 57);
    c.fillStyle = '#5c4d4a'; c.beginPath(); c.moveTo(207, 204); c.lineTo(267, 159); c.lineTo(335, 204); c.fill();
    c.fillStyle = '#e9d8bd'; c.beginPath(); c.moveTo(211, 199); c.lineTo(267, 155); c.lineTo(329, 198); c.lineTo(305, 189); c.lineTo(268, 166); c.fill();
    c.fillStyle = '#805343'; c.fillRect(262, 224, 18, 32);
    c.fillStyle = '#9b6b4a'; c.fillRect(233, 217, 14, 14); c.fillRect(295, 217, 14, 14);
  }
  c.restore();
  const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const art = new T.Mesh(new T.PlaneGeometry(w - 2 * rail + .004, h - 2 * rail + .004), new T.MeshStandardMaterial({ map, roughness: .88, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .28 }));
  art.position.z = .013; at.add(art); root.add(at);
}
