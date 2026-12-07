import * as THREE from 'three';
import type { GameId } from '../../core/types';

function ink(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  // CPU-backup: GPU-Kaltstart kann gleichzeitig WebGL und beschleunigte 2D-Puffer verlieren.
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D für Geschenkpapier nicht verfügbar');
  return [canvas, ctx];
}

function toTexture(canvas: HTMLCanvasElement, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function wrapping(id: GameId, color: number) {
  const [canvas, p] = ink(384, 384);
  p.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
  p.fillRect(0, 0, canvas.width, canvas.height);
  let phase = color >>> 0;
  const rand = () => ((phase = (Math.imul(phase, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 8200; i++) {
    p.fillStyle = i % 2 ? 'rgba(255,244,218,.08)' : 'rgba(17,9,13,.08)';
    p.fillRect(rand() * 384, rand() * 384, rand() * 4 + .4, rand() * 2 + .4);
  }
  const step = { puzzle: 64, memory: 76, simon: 81, catch: 68, boots: 54 }[id];
  p.strokeStyle = id === 'boots' ? '#9a403b' : '#f8daad';
  p.fillStyle = p.strokeStyle;
  p.lineWidth = 2.3;
  if (id === 'catch') {
    p.lineWidth = 6;
    p.globalAlpha = .34;
    for (let i = -384; i < 760; i += 32) {
      p.beginPath(); p.moveTo(i, 0); p.lineTo(i - 384, 384); p.stroke();
    }
  }
  for (let y = 0; y <= 384 / step + 1; y++) for (let x = -1; x <= 384 / step + 1; x++) {
    p.save();
    p.translate(x * step + (y % 2) * step / 2, y * step);
    p.rotate((x + y) % 3 * .11);
    p.globalAlpha = id === 'boots' ? .64 : .74;
    if (id === 'simon' || id === 'puzzle') {
      const axes = id === 'simon' ? 6 : 4;
      for (let i = 0; i < axes; i++) {
        p.beginPath(); p.moveTo(0, 0); p.lineTo(0, -13);
        p.moveTo(-4, -8); p.lineTo(0, -5); p.lineTo(4, -8); p.stroke();
        p.rotate(2 * Math.PI / axes);
      }
    } else if (id === 'memory') {
      p.beginPath(); p.moveTo(0, -12); p.lineTo(9, -2); p.lineTo(5, -2); p.lineTo(12, 8);
      p.lineTo(2, 8); p.lineTo(2, 13); p.lineTo(-2, 13); p.lineTo(-2, 8); p.lineTo(-12, 8);
      p.lineTo(-5, -2); p.lineTo(-9, -2); p.closePath(); p.fill();
    } else {
      p.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 4 : id === 'boots' ? 11 : 8;
        p.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      p.closePath(); p.fill();
    }
    p.beginPath(); p.arc(23, 18, 2, 0, Math.PI * 2); p.fill();
    p.restore();
  }
  // R = Knitterhöhe, G = Rauheit. Jede Rolle hat andere Falten und Beschichtung.
  const size = 192;
  const [detail, ctx] = ink(size, size);
  const pixels = ctx.createImageData(size, size);
  const varnish = { puzzle: 176, memory: 211, simon: 164, catch: 194, boots: 221 }[id];
  const creases = Array.from({ length: 11 }, () => ({
    x: rand(), y: rand(), angle: rand() * Math.PI, length: .05 + rand() * .23,
  })).map(c => ({ ...c, dx: Math.cos(c.angle), dy: Math.sin(c.angle) }));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let fold = 0;
    for (const c of creases) {
      const ux = x / size - c.x, uy = y / size - c.y;
      const across = (ux * c.dy - uy * c.dx) * 150;
      const along = (ux * c.dx + uy * c.dy) / c.length;
      if (Math.abs(along) < 1 && Math.abs(across) < 3) {
        fold += across * Math.exp(-across * across) * (1 - along * along);
      }
    }
    const grain = rand() - .5;
    const j = (y * size + x) * 4;
    pixels.data[j] = 128 + 105 * fold + 10 * grain;
    pixels.data[j + 1] = varnish + 31 * Math.abs(fold) + 22 * grain;
    pixels.data[j + 2] = 255; pixels.data[j + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  return { map: toTexture(canvas), relief: toTexture(detail, false) };
}

export const recipients = {
  puzzle: 'Für Till', memory: 'Für Bibi', simon: 'Für Hydra', catch: 'Für alle', boots: 'Von: Nikolaus',
} satisfies Record<GameId, string>;

export function senderTag(text = 'Von: Nikolaus') {
  const [canvas, p] = ink(512, 288);
  const warm = p.createLinearGradient(0, 0, 510, 288);
  warm.addColorStop(0, '#f7e6bf'); warm.addColorStop(1, '#dfc79c');
  p.fillStyle = warm; p.fillRect(0, 0, 512, 288);
  for (let y = 0; y < 288; y += 3) {
    p.fillStyle = y % 9 === 0 ? 'rgba(125,69,34,.10)' : 'rgba(255,251,232,.16)';
    for (let x = (y * 17) % 31; x < 512; x += 31) p.fillRect(x, y, 4 + (x * y) % 12, 1);
  }
  p.lineWidth = 3; p.strokeStyle = '#a47a51'; p.strokeRect(15, 15, 482, 258);
  p.fillStyle = '#36251b';
  p.textBaseline = 'middle';
  p.font = 'italic bold 76px Georgia, serif'; p.fillText(text, 46, 112, 420);
  p.font = 'bold 52px Georgia, serif'; p.fillText('Von: Nikolaus', 48, 194);
  p.strokeStyle = '#883d32'; p.lineWidth = 4;
  p.beginPath(); p.moveTo(292, 232); p.bezierCurveTo(340, 250, 416, 234, 464, 217); p.stroke();
  p.fillStyle = '#8c6b47'; p.beginPath(); p.arc(35, 38, 10, 0, Math.PI * 2); p.fill();
  return toTexture(canvas);
}
