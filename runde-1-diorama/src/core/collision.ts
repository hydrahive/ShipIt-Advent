import type { ColliderSpecAny, Collision } from './types';

export function createCollision(): Collision {
  const groups = new Map<string, ColliderSpecAny[]>();
  let ground = (_x: number, _z: number) => 0;
  return {
    add(spec, group = 'default') {
      let colliders = groups.get(group);
      if (!colliders) groups.set(group, colliders = []);
      colliders.push(spec);
    },
    clear: (group) => { groups.delete(group); },
    groundHeight: (x, z) => ground(x, z),
    setGroundFn: (fn) => { ground = fn; },
    resolve(pos, radius, height) {
      for (let pass = 0; pass < 3; pass++) {
        for (const list of groups.values()) for (const c of list) {
          if (c.type === 'cylinder') {
            if (pos.y >= c.yMax || pos.y + height <= c.yMin) continue;
            const dx = pos.x - c.x, dz = pos.z - c.z, d = Math.hypot(dx, dz), limit = c.r + radius;
            if (d >= limit) continue;
            pos.x = c.x + (d ? dx / d : 1) * limit;
            pos.z = c.z + (d ? dz / d : 0) * limit;
          } else {
            if (pos.y >= c.max[1] || pos.y + height <= c.min[1]) continue;
            const x0 = c.min[0] - radius, x1 = c.max[0] + radius;
            const z0 = c.min[2] - radius, z1 = c.max[2] + radius;
            if (pos.x <= x0 || pos.x >= x1 || pos.z <= z0 || pos.z >= z1) continue;
            const dx = pos.x - x0 < x1 - pos.x ? x0 - pos.x : x1 - pos.x;
            const dz = pos.z - z0 < z1 - pos.z ? z0 - pos.z : z1 - pos.z;
            if (Math.abs(dx) < Math.abs(dz)) pos.x += dx;
            else pos.z += dz;
          }
        }
      }
      return pos;
    },
  };
}
