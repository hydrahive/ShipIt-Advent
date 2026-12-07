import * as T from 'three';
import { Batch, cushion, pose } from './batches';

export function chair(wood: Batch, cloth: Batch) {
  const at = pose(-2.55, 0, -.99, .53);
  const fabric = 0x795044;
  // Die gepolsterte Schale, die vorstehenden Ohren und zwei gerundete Armlehnen.
  cloth.add(cushion(.64, .75, .20, .105, .055), pose(0, .73, -.25, 0, 0, -.13), fabric, at);
  cloth.add(cushion(.69, .65, .25, .075, .052), pose(0, .295, .02, 0, 0, -Math.PI / 2), 0x704639, at);
  cloth.add(cushion(.55, .51, .16, .055, .048), pose(0, .435, .065, 0, 0, -Math.PI / 2 + .08), 0x8c5c49, at);
  for (const sign of [-1, 1]) {
    cloth.add(cushion(.20, .29, .60, .035, .047), pose(sign * .31, .495, .035, 0, sign * .07, -.11), fabric, at);
    cloth.add(cushion(.173, .38, .25, .038, .053), pose(sign * .258, .853, -.183, sign * .22, -sign * .24, -.25), 0x825342, at);
    for (const z of [-.22, .22]) {
      wood.add(new T.CylinderGeometry(.036, .020, .20, 10), pose(sign * .228, .103, z, 0, sign * .12), 0x845d41, at);
    }
  }
  // Eine durchgehende Bahn läuft über die Lehnenkante auf Sitz und Vorderseite.
  const drape = new T.PlaneGeometry(1, 1, 44, 60);
  const path = new T.CatmullRomCurve3([
    new T.Vector3(0, .91, -.411), new T.Vector3(0, 1.141, -.356),
    new T.Vector3(0, 1.153, -.235), new T.Vector3(0, .965, -.107),
    new T.Vector3(0, .670, -.075), new T.Vector3(0, .553, .014),
    new T.Vector3(0, .549, .189), new T.Vector3(0, .489, .352),
    new T.Vector3(0, .322, .379),
  ], false, 'centripetal');
  const p = drape.getAttribute('position'), uv = drape.getAttribute('uv');
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i), v = uv.getY(i), curve = path.getPoint(v);
    const fold = .012 * Math.sin(u * 30 + v * 3) + .006 * Math.sin(u * 51 - v * 8);
    p.setXYZ(i, -.127 + (u - .5) * (.305 + .04 * Math.sin(v * Math.PI)) + .039 * Math.sin(v * 6),
      curve.y + fold * Math.sin(v * Math.PI) + .016 * Math.sin(u * 13) * v ** 8, curve.z + fold);
  }
  drape.computeVertexNormals();
  const stripe = (u: number, v: number) => {
    const band = (x: number) => .5 + .5 * Math.tanh(12 * Math.cos(x * Math.PI * 2));
    return .57 + .30 * band(u * 4 + .07 * Math.sin(v * 8)) + .22 * band(v * 6 + .17);
  };
  cloth.add(drape, pose(0, 0, 0), 0x9ca57e, at, stripe);
  // Fransen bilden eine weiche, leicht unregelmäßige Webkante.
  for (let j = 0; j < 20; j++) {
    const u = (j + .5) / 20;
    const x = -.127 + (u - .5) * .305 + .039 * Math.sin(6);
    const y = .322 + .016 * Math.sin(u * 13);
    const z = .379 + .012 * Math.sin(u * 30 + 3) + .006 * Math.sin(u * 51 - 8);
    const length = .036 + .009 * Math.sin(j * 9.1);
    cloth.add(new T.CylinderGeometry(.0018, .0011, length, 4), pose(x,y-length/2,z,0,.2*Math.sin(j),.13*Math.cos(j)), 0x92966e, at);
  }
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
  const books = new T.InstancedMesh(geometry, new T.MeshStandardMaterial({ map, roughness: .82, bumpMap: map, bumpScale: .0018, emissive: 0x463522, emissiveMap: map, emissiveIntensity: .16 }), 30);
  const hues = [0xb29b71, 0xaa5e4d, 0x607a82, 0x768760, 0xb9a68c, 0x74667c, 0xbc8f52];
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
  const at = pose(-2.57, 1.97, -2.444, .045, -.016);
  for (const sign of [-1, 1]) {
    wood.add(new T.BoxGeometry(.61, .032, .034), pose(0, sign * .176, 0), 0x9e774f, at);
    wood.add(new T.BoxGeometry(.032, .322, .034), pose(sign * .289, 0, 0), 0x9e774f, at);
  }
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 300;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#c9baa1'; c.fillRect(0, 0, 512, 300);
  c.save(); c.beginPath(); c.rect(23, 21, 466, 258); c.clip();
  const sky = c.createLinearGradient(0, 21, 0, 260); sky.addColorStop(0, '#506a79'); sky.addColorStop(1, '#c6b0a1');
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
  c.restore();
  const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const art = new T.Mesh(new T.PlaneGeometry(.565, .326), new T.MeshStandardMaterial({ map, roughness: .9, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .24 }));
  art.position.z = .019; at.add(art); root.add(at);
}
