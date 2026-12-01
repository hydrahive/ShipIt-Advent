import { DynamicDrawUsage, IcosahedronGeometry, InstancedMesh, MeshBasicMaterial, Object3D, Vector3 } from 'three';
import type { Ctx } from '../core/types';

type Target = { id: string; getPos: () => Vector3 | null; radius: number };
const targets = new WeakMap<Ctx, Map<string, Target>>();
const targetMap = (ctx: Ctx) => {
  let map = targets.get(ctx);
  if (!map) targets.set(ctx, map = new Map());
  return map;
};

/** Dynamic world-space center (null when inactive), radius in meters. Returns unregister. */
export function registerSnowballTarget(ctx: Ctx, id: string, getPos: Target['getPos'], radius: number) {
  const map = targetMap(ctx), target = { id, getPos, radius };
  map.set(id, target);
  return () => { if (map.get(id) === target) map.delete(id); };
}

const RADIUS = .13, GRAVITY = 15, MAX_BALLS = 12;
const particles = (count: number) => Array.from({ length: count }, () => ({ p: new Vector3(), v: new Vector3(), life: 0 }));

export function createSnowballs(ctx: Ctx, anchors: Record<string, Vector3>) {
  if (!ctx.features.snowballs) return { update(_dt: number) {} };
  const { player, camera, collision, state, events, audio, input, villageRoot } = ctx;
  const registered = targetMap(ctx);
  const balls = particles(MAX_BALLS), flakes = particles(96);
  const geo = new IcosahedronGeometry(1, 0), mat = new MeshBasicMaterial({ color: 0xe9f7ff });
  const ballMesh = new InstancedMesh(geo, mat, balls.length), sprayMesh = new InstancedMesh(geo, mat, flakes.length);
  for (const [mesh, name] of [[ballMesh, 'snowball-pool'], [sprayMesh, 'snowball-spray']] as const) {
    mesh.name = name; mesh.count = 0; mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(DynamicDrawUsage); villageRoot.add(mesh);
  }
  const dummy = new Object3D(), probe = new Vector3(), center = new Vector3();
  const dome = new Vector3().copy(ctx.layout.GLOBE_CENTER);
  let cooldown = 0, flakeIndex = 0;
  events.on('state:change', ({ to }) => {
    if (to === 'pause' || to === 'village') return;
    for (const p of [...balls, ...flakes]) p.life = 0;
    ballMesh.count = sprayMesh.count = 0; cooldown = 0;
  });
  function impact(position: Vector3, targetId: string | null) {
    for (let k = 0; k < 8; k++) {
      const p = flakes[flakeIndex++ % flakes.length], angle = k * Math.PI / 4;
      p.p.copy(position); p.v.set(Math.cos(angle) * 2.4, 1.5 + (k % 3) * .75, Math.sin(angle) * 2.4);
      p.life = .4;
    }
    audio.sfx('snowball_hit', { at: position });
    events.emit('snowball:hit', { targetId, position: position.clone() });
  }
  function hitTarget(position: Vector3) {
    if (!ctx.features.npcs) return null;
    for (const { id, getPos, radius } of registered.values()) {
      const p = getPos();
      if (p && p.distanceToSquared(position) <= (radius + RADIUS) ** 2) return id;
    }
    // The base interaction registry has no enumeration API. Houses shares the same
    // NPC anchor map with the caller that registers the E interactions.
    for (const [id, feet] of Object.entries(anchors)) {
      if (!id.startsWith('npc:') || registered.has(id) || feet.y < ctx.layout.INTERIOR_Y / 2) continue;
      center.copy(feet); center.y += .9;
      const dx = position.x - center.x, dz = position.z - center.z;
      if (Math.abs(position.y - center.y) <= .9 + RADIUS && dx * dx + dz * dz <= (.58 + RADIUS) ** 2) return id;
    }
    return null;
  }
  function draw(pool: typeof balls, mesh: InstancedMesh, size: number, shrink = false) {
    let i = 0;
    for (const p of pool) if (p.life > 0) {
      dummy.position.copy(p.p); dummy.scale.setScalar(size * (shrink ? p.life / .4 : 1));
      dummy.updateMatrix(); mesh.setMatrixAt(i++, dummy.matrix);
    }
    mesh.count = i; mesh.instanceMatrix.needsUpdate = true;
  }
  return { update(dt: number) {
    if (state.current !== 'village') return;
    cooldown -= dt;
    if (!state.dialog && cooldown <= 0 && input.pressed('snowball')) {
      const b = balls.find((p) => p.life <= 0);
      if (b) {
        camera.getWorldDirection(b.v);
        b.p.copy(player.position); b.p.y += 1.48;
        b.p.addScaledVector(b.v, .42); b.v.multiplyScalar(15); b.v.y += 3;
        b.life = 3; cooldown = .4; audio.sfx('snowball_throw', { at: b.p });
      }
    }
    for (const b of balls) if (b.life > 0) {
      b.life -= dt;
      // Small substeps prevent tunnelling past thin collision volumes or moving NPCs.
      const steps = Math.max(1, Math.ceil(dt * b.v.length() / .16)), h = dt / steps;
      for (let k = 0; k < steps; k++) {
        b.p.addScaledVector(b.v, h); b.p.y -= .5 * GRAVITY * h * h; b.v.y -= GRAVITY * h;
        const floor = collision.groundHeight(b.p.x, b.p.z) + RADIUS;
        const id = hitTarget(b.p);
        probe.copy(b.p); probe.y -= RADIUS; collision.resolve(probe, RADIUS, 2 * RADIUS);
        if (id || b.p.y <= floor || probe.x !== b.p.x || probe.z !== b.p.z || b.p.distanceToSquared(dome) >= ctx.layout.GLOBE_RADIUS ** 2) {
          b.p.y = Math.max(b.p.y, floor);
          b.life = 0; impact(b.p, id); break;
        }
      }
    }
    for (const p of flakes) if (p.life > 0) {
      p.life -= dt; p.p.addScaledVector(p.v, dt); p.v.y -= GRAVITY * dt;
      p.p.y = Math.max(p.p.y, collision.groundHeight(p.p.x, p.p.z) + .04);
    }
    draw(balls, ballMesh, RADIUS); draw(flakes, sprayMesh, .105, true);
  } };
}
