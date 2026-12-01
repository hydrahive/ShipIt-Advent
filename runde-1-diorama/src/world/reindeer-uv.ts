import * as T from 'three';

// Referenzkamera bei GLB +z, nach dem Yaw in Modellkoordinaten also −x.
// Die zweite Fell-UV wird von der sichtbaren Profilfläche auf die Gegenseite
// projiziert. Anders als beim Spiegeln des Meshes bleiben alle vier Hufe intakt.
export function addReflectedFurUV(g: T.BufferGeometry) {
  const p = g.getAttribute('position'), uv = g.getAttribute('uv'), index = g.getIndex();
  if (!uv || !index) return;
  const bins: number[][] = Array.from({ length: 32 * 32 }, () => []);
  const cell = (v: number) => T.MathUtils.clamp(Math.floor((v + 1.4) * 32 / 2.8), 0, 31);
  // Projektionsraum: Horizontalachse ist Modell-z, Vertikalachse Modell-y.
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
    const [xa, xb, xc] = [p.getZ(a), p.getZ(b), p.getZ(c)];
    const [ya, yb, yc] = [p.getY(a) - 1.23, p.getY(b) - 1.23, p.getY(c) - 1.23];
    for (let y = cell(Math.min(ya,yb,yc)); y <= cell(Math.max(ya,yb,yc)); y++) {
      for (let x = cell(Math.min(xa,xb,xc)); x <= cell(Math.max(xa,xb,xc)); x++) bins[y * 32 + x].push(i);
    }
  }
  const dest = new Float32Array(p.count * 2), strength = new Float32Array(p.count);
  for (let v = 0; v < p.count; v++) {
    const x = p.getZ(v), y = p.getY(v), side = p.getX(v);
    let u = uv.getX(v), w = uv.getY(v), nearest = Infinity;
    if (side > -.145) for (const i of bins[cell(y - 1.23) * 32 + cell(x)]) {
      const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
      const ax = p.getZ(a), ay = p.getY(a);
      const bx = p.getZ(b) - ax, by = p.getY(b) - ay, cx = p.getZ(c) - ax, cy = p.getY(c) - ay;
      const det = bx * cy - by * cx;
      if (Math.abs(det) < 1e-8) continue;
      const q = ((x - ax) * cy - (y - ay) * cx) / det, r = (bx * (y - ay) - by * (x - ax)) / det;
      if (q < -1e-5 || r < -1e-5 || q + r > 1 + 1e-5) continue;
      const l = 1 - q - r, depth = l * p.getX(a) + q * p.getX(b) + r * p.getX(c);
      if (depth >= nearest) continue;
      nearest = depth;
      u = l * uv.getX(a) + q * uv.getX(b) + r * uv.getX(c);
      w = l * uv.getY(a) + q * uv.getY(b) + r * uv.getY(c);
    }
    dest.set([u,w], v * 2);
    // Torso-Mitte liegt bei x≈+.14 im zentrierten Mesh; Übergang um diese Ebene.
    strength[v] = nearest < Infinity ? T.MathUtils.smoothstep(side, -.09, .245) : 0;
  }
  g.setAttribute('reflectedFurUV', new T.BufferAttribute(dest, 2));
  g.setAttribute('reflectedFurMix', new T.BufferAttribute(strength, 1));
}
