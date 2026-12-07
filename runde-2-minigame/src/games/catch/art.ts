// Prozedurale Canvas-Illustration in logischen Spielkoordinaten, ohne externe Assets.
export const FIELD = 440;
export const MOUTH_Y = 374;
export interface Drop {
  x: number; y: number; vx: number; vy: number; spin: number; angle: number; coal: boolean; color: number;
}
export interface Spark { x: number; y: number; vx: number; vy: number; life: number; color: string }
type Pen = CanvasRenderingContext2D;

function shape(g: Pen, color: string, points: number[]) {
  g.beginPath(); g.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  g.closePath(); g.fillStyle = color; g.fill();
}
function oval(g: Pen, color: string, x: number, y: number, rx: number, ry: number) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = color; g.fill();
}
function box(g: Pen, color: string, x: number, y: number, w: number, h: number, radius = 0) {
  g.beginPath(); g.roundRect(x, y, w, h, radius); g.fillStyle = color; g.fill();
}
function line(g: Pen, color: string, width: number, ...points: number[]) {
  g.beginPath(); g.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.stroke();
}
const noise = (i: number) => ((Math.imul(i + 1, 2654435761) >>> 0) / 2 ** 32);

function landscape(g: Pen) {
  const sky = g.createLinearGradient(0, 0, 0, FIELD);
  sky.addColorStop(0, '#14243e'); sky.addColorStop(.58, '#314c6b'); sky.addColorStop(1, '#738a9c');
  g.fillStyle = sky; g.fillRect(0, 0, FIELD, FIELD);
  const halo = g.createRadialGradient(65, 53, 8, 65, 53, 58);
  halo.addColorStop(0, '#fff0bd72'); halo.addColorStop(1, '#fff0bd00');
  oval(g, '#fff0cc', 65, 53, 26, 26);
  g.fillStyle = halo; g.fillRect(2, 0, 125, 117);
  for (let i = 0; i < 38; i++) {
    const x = noise(i * 3) * FIELD, y = 8 + noise(i * 7) * 215;
    if (Math.hypot(x - 65, y - 53) > 31) oval(g, i % 4 ? '#bfd5e1a0' : '#ffe3ad', x, y, i % 4 ? .8 : 1.5, 1);
  }
  shape(g, '#465f78', [0, 305, 58, 254, 113, 280, 186, 212, 247, 264, 303, 237, 357, 270, 440, 207, 440, 440, 0, 440]);
  shape(g, '#8498ab', [138, 255, 186, 212, 226, 246, 198, 236, 187, 241, 175, 233]);
  shape(g, '#8498ab', [403, 236, 440, 207, 440, 233, 425, 226]);
  for (let i = 0; i < 24; i++) {
    const x = 20 * i - 12, y = 329 + noise(i * 4) * 37, h = 20 + noise(i * 5) * 50;
    shape(g, i % 2 ? '#314f64' : '#3a5870', [x - h * .37, y, x - h * .22, y - h * .38, x - h * .27, y - h * .38, x, y - h, x + h * .27, y - h * .38, x + h * .22, y - h * .38, x + h * .37, y]);
  }
  shape(g, '#a3b8c5', [0, 349, 97, 335, 176, 342, 264, 331, 365, 345, 440, 325, 440, 440, 0, 440]);
  for (const [x, y, w, color] of [[15, 343, 39, '#524951'], [66, 351, 28, '#5e5057'], [353, 354, 36, '#544652'], [401, 348, 29, '#64515a']] as const) {
    box(g, color, x, y, w, 23);
    shape(g, '#e1edf0', [x - 5, y + 2, x + w * .51, y - 20, x + w + 5, y + 2]);
    box(g, '#ffd38a', x + 7, y + 7, 6, 8, 1);
    box(g, '#ffd38a', x + w - 13, y + 7, 6, 8, 1);
  }
  shape(g, '#d7e5eb', [0, 371, 69, 366, 170, 390, 283, 389, 373, 366, 440, 375, 440, 440, 0, 440]);
  shape(g, '#e8f1f3', [0, 403, 89, 408, 186, 421, 304, 412, 379, 399, 440, 393, 440, 440, 0, 440]);

  // Dachfirst mit Traufe, Schindelspuren und verschneitem Schornstein.
  box(g, '#734f58', 376, 88, 23, 42, 2);
  box(g, '#604454', 371, 84, 34, 8, 2);
  box(g, '#eef4f1', 372, 81, 32, 6, 3);
  line(g, '#95646a', 2, 380, 103, 395, 103);
  line(g, '#95646a', 2, 380, 115, 395, 115);
  shape(g, '#493e52', [63, 135, 403, 135, 436, 163, 8, 163]);
  shape(g, '#674e5d', [8, 160, 436, 160, 432, 170, 11, 170]);
  for (let i = 0; i < 13; i++) { const x = 45 + i * 27; line(g, '#725e71', 1.5, x + 9, 146, x, 156); }
  shape(g, '#e1edf3', [62, 130, 105, 127, 165, 130, 212, 128, 267, 130, 316, 126, 366, 129, 403, 129, 411, 138, 383, 141, 325, 137, 287, 142, 223, 138, 183, 142, 128, 138, 78, 141, 47, 139]);
  for (let i = 0; i < 8; i++) {
    const x = 42 + i * 47;
    line(g, '#8e6e75', 1, x - 4, 171, x, 174, x + 4, 171);
    oval(g, '#f2bb76', x, 175, 1.6, 2.4);
  }
}
const backdrops = new WeakMap<Pen, HTMLCanvasElement>();
function backdrop(g: Pen) {
  let layer = backdrops.get(g);
  if (!layer || layer.width !== g.canvas.width) {
    layer = document.createElement('canvas');
    layer.width = layer.height = g.canvas.width;
    const bg = layer.getContext('2d')!;
    bg.scale(layer.width / FIELD, layer.width / FIELD);
    landscape(bg);
    backdrops.set(g, layer);
  }
  g.drawImage(layer, 0, 0, FIELD, FIELD);
}

function santa(g: Pen, x: number, face: number, t: number, age: number) {
  oval(g, '#20375255', x, 129, 39, 5);
  g.save(); g.translate(x, 126); g.scale(face, 1);
  const gait = Math.sin(t * 11) * Math.min(7, Math.abs(Math.cos(t * .93 - .7)) * 8);
  box(g, '#2b2132', -14 + gait, -12, 16, 13, 4);
  box(g, '#2b2132', 4 - gait, -12, 16, 13, 4);
  g.translate(0, -.9 + Math.cos(t * 22) * 1.1);
  oval(g, '#573747', -23, -32, 19, 20);
  oval(g, '#a67855', -25, -36, 16, 20);
  line(g, '#e6b983', 2, -37, -40, -26, -48, -19, -46);
  box(g, '#a5263f', -18, -52, 36, 37, 13);
  oval(g, '#d4474e', 4, -38, 13, 14);
  box(g, '#fff3de', -17, -19, 34, 6, 3);
  box(g, '#412936', -17, -27, 35, 7, 2);
  box(g, '#f8cc79', 4, -28, 8, 9, 2);
  box(g, '#573143', 6, -26, 4, 5, 1);
  oval(g, '#fff3de', 2, -59, 18, 19);
  oval(g, '#ffcfad', 5, -63, 13, 12);
  oval(g, '#fff8e9', 7, -54, 15, 10);
  oval(g, '#ffe4cd', 18, -61, 4, 3.2);
  oval(g, '#332736', 11, -66, 1.6, 1.8);
  oval(g, '#ed9587', 13, -60, 2.8, 1.4);
  shape(g, '#b92d43', [-15, -68, -14, -82, -4, -93, 5, -92, 24, -77, 12, -79, 16, -69]);
  shape(g, '#dc4850', [-13, -76, -4, -91, 5, -90, 14, -82, -1, -82]);
  box(g, '#fff1db', -17, -74, 34, 7, 3);
  oval(g, '#fff7e2', 24, -76, 5, 5);
  const reach = age < .32 ? Math.sin((1 - age / .32) * Math.PI / 2) : 0;
  const handX = 25 + reach * 10, handY = -25 - reach * 8 + (1 - reach) * gait * .4;
  line(g, '#74233b', 12, 12, -41, handX - 4, handY + 1);
  line(g, '#d6454f', 9, 12, -41, handX - 4, handY + 1);
  oval(g, '#fff1db', handX - 2, handY, 5, 5);
  oval(g, '#762f40', handX + 2, handY, 4, 4);
  g.restore();
}

const ribbons = [['#db515a', '#a42e4c', '#ffe29b'], ['#4ab591', '#24766e', '#eaf3bb'], ['#ba83d3', '#734a9e', '#fff0be'], ['#efa75c', '#b86d42', '#fff4cc']];
function drop(g: Pen, p: Drop) {
  g.save(); g.translate(p.x, p.y); g.rotate(p.angle);
  if (p.coal) {
    shape(g, '#151c29', [-15, -3, -9, -12, 4, -15, 14, -8, 17, 5, 8, 13, -6, 13, -15, 6]);
    shape(g, '#626c7c', [-12, -4, -7, -10, 4, -13, 11, -8, 3, -3, -5, -4]);
    shape(g, '#343d51', [3, -3, 11, -8, 15, 4, 7, 10, -3, 7]);
    line(g, '#9ca7b1', 1.2, -7, -9, 1, -11);
  } else {
    const [main, shadow, ribbon] = ribbons[p.color];
    box(g, '#172943ad', -14, -10, 30, 25, 4);
    box(g, shadow, -13, -10, 27, 23, 3);
    box(g, main, -13, -10, 23, 20, 3);
    box(g, main, -15, -12, 30, 7, 2);
    box(g, ribbon, -3, -12, 5, 25);
    box(g, ribbon, -14, -6, 28, 3);
    g.beginPath(); g.moveTo(0, -11); g.bezierCurveTo(-22, -13, -6, -27, 0, -11);
    g.bezierCurveTo(6, -27, 21, -13, 0, -11); g.lineWidth = 2.6; g.strokeStyle = ribbon; g.stroke();
  }
  g.restore();
}

function sack(g: Pen, x: number) {
  g.save(); g.translate(x, MOUTH_Y);
  oval(g, '#67849c53', 1, 45, 37, 6);
  const fabric = g.createLinearGradient(-34, 0, 32, 40);
  fabric.addColorStop(0, '#78433c'); fabric.addColorStop(.53, '#b47c53'); fabric.addColorStop(1, '#85513f');
  g.beginPath(); g.moveTo(-35, 0); g.bezierCurveTo(-30, 12, -45, 26, -26, 41);
  g.bezierCurveTo(-15, 48, 21, 49, 31, 39); g.bezierCurveTo(45, 27, 33, 13, 35, 0);
  g.closePath(); g.fillStyle = fabric; g.fill();
  line(g, '#ce9866', 2, -26, 9, -22, 16, -24, 27, -20, 35);
  line(g, '#6d403c', 1.5, 28, 10, 26, 17, 29, 27, 23, 37);
  oval(g, '#e1af74', 0, 0, 36, 9);
  oval(g, '#583638', 0, -.5, 31, 5.6);
  line(g, '#ffe1a0', 2, -30, 5, -14, 8, 7, 9, 24, 7, 34, 3);
  line(g, '#e6bd85', 1.4, -1, 17, -1, 32);
  line(g, '#e6bd85', 1.4, -7, 21, 5, 28);
  line(g, '#e6bd85', 1.4, -7, 28, 5, 21);
  g.restore();
}

export function drawField(g: Pen, t: number, x: number, face: number, lastThrow: number, sackX: number, items: Drop[], sparks: Spark[]) {
  backdrop(g);
  for (let i = 0; i < 41; i++) {
    const y = (noise(i * 5 + 81) * FIELD + t * (10 + i % 12)) % FIELD;
    const x = noise(i * 7 + 34) * FIELD + Math.sin(t + i) * 9;
    const r = i % 8 ? 1 : 1.7;
    oval(g, i % 8 ? '#ecf7fb74' : '#fff5e0bb', x, y, r, r);
  }
  santa(g, x, face, t, t - lastThrow);
  for (const item of items) drop(g, item);
  sack(g, sackX);
  for (const p of sparks) {
    g.globalAlpha = Math.min(1, p.life / .26);
    shape(g, p.color, [p.x, p.y - 5, p.x + 2, p.y - 1, p.x + 4, p.y, p.x + 1, p.y + 2, p.x, p.y + 5, p.x - 2, p.y + 1, p.x - 4, p.y, p.x - 1, p.y - 2]);
  }
  g.globalAlpha = 1;
}
