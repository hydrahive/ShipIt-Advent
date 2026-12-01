import { BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, InstancedMesh,
  MeshStandardMaterial, Object3D } from 'three';
import type { Ctx } from '../core/types';
import { seed } from '../world/craft';

const counts = { low: 900, medium: 1600, high: 2100 };
const liftSeconds = .52;
const drag = Math.LN2 / 1.65; // exponential current, half-life in seconds
function rise(seconds: number) {
  const q = Math.min(1, seconds / liftSeconds);
  return q * q * (3 - 2 * q);
}

export function createSnow(ctx: Ctx) {
  const { events, state, features, villageRoot, collision, layout } = ctx;
  const enhanced = features.kugelSchnee;
  const originY = layout.GLOBE_CENTER.y;
  const radius = layout.GLOBE_RADIUS - 1;
  const scaleDesk = layout.DESK_UNITS_SCALE;
  const radialLimit = Math.min(radius, layout.GROUND_RADIUS) - 2.25; // enough headroom above the terrain drift at the shell
  const ceilingAt = (x: number, z: number) => originY + Math.sqrt(Math.max(0, radius ** 2 - x ** 2 - z ** 2));
  // One irregular creased flake, shared by every particle. Opaque so the glass
  // transmission buffer sees the snow, with no transparent sort or depth issue.
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute([
    -.93, 0, -.26, -.28, .04, -.69, .66, 0, -.51, .87, -.08, .27, .13, 0, .63, -.57, .04, .40, 0, .13, 0,
  ], 3));
  geometry.setIndex([0,6,1, 1,6,2, 2,6,3, 3,6,4, 4,6,5, 5,6,0]);
  geometry.computeVertexNormals();
  const matte = new MeshStandardMaterial({ color: 0xf0f6ff, side: DoubleSide, roughness: .69 });
  const foil = new MeshStandardMaterial({ color: 0xf4fbff, side: DoubleSide, roughness: .22, metalness: .38 });
  const flakes = new InstancedMesh(geometry, matte, counts.high * .9);
  const glints = new InstancedMesh(geometry, foil, counts.high * .1);
  flakes.name = 'liquid-flakes'; glints.name = 'liquid-flakes-foil';
  for (const mesh of [flakes, glints]) {
    mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.frustumCulled = false; villageRoot.add(mesh);
  }
  // The legacy World builder owns this object. Remove it from rendering here,
  // without changing village.ts (parallel World branch); restore on disposal.
  const oldFall = villageRoot.getObjectByName('snowfall-instances');
  const legacyVisibility = oldFall?.visible;
  if (oldFall) oldFall.visible = false;

  const random = seed(2908), tau = Math.PI * 2;
  const particles = Array.from({ length: counts.high }, (_, i) => {
    const r = Math.sqrt(random()) * radialLimit, angle = random() * tau;
    const x = r * Math.cos(angle), z = r * Math.sin(angle);
    const size = .19 + .52 * random() ** 2;
    const floor = collision.groundHeight(x, z);
    const top = originY + Math.sqrt(radius ** 2 - r ** 2);
    const spawnHeight = floor + Math.max(0, top - floor) * (.25 + random() * .70);
    // Stokes-inspired v ∝ r², compressed to account for plate-shaped drag.
    const sink = (3.1 + 4.6 * ((size - .19) / .52) ** 2) * scaleDesk;
    return { x, y: i % 5 === 0 ? Math.min(floor + sink * 6, spawnHeight) : floor + .035, z,
      size, sink, vx: 0, vy: 0, vz: 0, phase: random() * tau, rate: (.55 + random() * .9) * tau,
      yaw: random() * tau, lift: 0, ambient: false, exteriorFall: i % 16 === 0, settled: i % 5 !== 0, circulating: i % 7 === 0 };
  });
  const dummy = new Object3D(), tint = new Color();
  for (let i = 0; i < particles.length; i++) {
    const glitter = i % 10 === 0;
    (glitter ? glints : flakes).setColorAt(glitter ? i / 10 : i - 1 - Math.floor(i / 10),
      tint.setScalar(.68 + random() * .32));
  }
  let lastTime: number | undefined;
  let age = Infinity;
  let awake = 0, total = 0, airborne = 0, ambientAirborne = 0, highest = 0, shakePeak = 0, outside = 0;
  const off = events.on('shake', ({ strength, source }) => {
    if (!features.shake) return;
    if (source !== 'quake' && state.current !== 'desk') return;
    if (source === 'quake' && state.current !== 'village' && state.current !== 'finale') return;
    const impulse = Math.max(.25, Math.min(1.5, strength));
    const handedness = random() < .5 ? -1 : 1;
    age = 0; shakePeak = 0;
    for (let i = 0; i < particles.length; i++) {
      const f = particles[i];
      const a = Math.atan2(f.z, f.x), flow = (13 + random() * 9) * handedness * impulse * scaleDesk;
      const radial = (random() - .56) * 9 * impulse * scaleDesk;
      const lift = (5 + random() * (16 + 1.5 * f.sink / scaleDesk)) * impulse;
      f.vx = Math.cos(a) * radial - Math.sin(a) * flow;
      f.vz = Math.sin(a) * radial + Math.cos(a) * flow;
      f.vy = Math.min(36, f.vy * .20 + lift);
      f.lift = 0; f.ambient = false;
      if (enhanced && impulse >= .8 && i % 5 === 0) {
        // A fast upward current lifts a fraction of the cloud, then releases it
        // to gravity. The local ceiling prevents a flat sheet at the apex.
        const top = ceilingAt(f.x, f.z);
        const fraction = .58 + .41 * random();
        const nearAxis = f.x ** 2 + f.z ** 2 < (.23 * radius) ** 2;
        f.lift = Math.max(0, top - f.y) * (nearAxis ? .99 : fraction) * Math.min(1, impulse);
        f.vy = 0;
      }
      f.settled = false;
    }
  });

  return {
    update(t: number) {
      // Do not advance on pause or catch up several seconds after tab suspension.
      const dt = lastTime === undefined ? 0 : Math.min(.25, Math.max(0, t - lastTime));
      lastTime = t;
      if (!villageRoot.visible || state.current === 'pause') return;
      const loftStep = enhanced ? rise(age + dt) - rise(age) : 0;
      age += dt;
      const inside = state.current === 'village' || state.current === 'sleigh' || state.current === 'finale';
      const fade = Math.exp(-dt * drag);
      const travel = (1 - fade) / drag;
      const n = counts[ctx.quality.level];
      awake = total = airborne = ambientAirborne = highest = outside = 0;
      let m = 0, g = 0;
      for (let i = 0; i < particles.length; i++) {
        const f = particles[i];
        if (f.settled && age > 6 && (inside ? f.circulating : enhanced && f.exteriorFall)) {
          const ceiling = ceilingAt(f.x, f.z);
          const floor = collision.groundHeight(f.x, f.z);
          if (ceiling - floor > 4) {
            // Start the idle field staggered; each later lap begins just under the glass.
            f.y = ceiling - (1 + (!enhanced || (age === Infinity && !f.ambient) ? random() * (ceiling - floor - 3) : 0));
            f.settled = false; f.ambient = true;
          }
        }
        if (!f.settled) {
          f.phase = (f.phase + f.rate * dt) % tau;
          f.x += f.vx * travel + .62 * Math.sin(f.phase) * dt;
          f.z += f.vz * travel + .54 * Math.cos(f.phase) * dt;
          f.y += f.lift * loftStep + f.vy * travel - f.sink * (enhanced ? (f.lift > 0 && age >= liftSeconds ? 1.35 : f.ambient ? .53 : 1) : (inside && age >= 6 && f.circulating ? .53 : 1)) * (1 + .14 * Math.sin(f.phase)) * dt;
          f.vx *= fade; f.vy *= fade; f.vz *= fade;
          // Restrict motion to the connected volume above the terrain and inside
          // the inner glass. Cancel the outward flow component at the wall.
          const r = Math.hypot(f.x, f.z);
          if (r > radialLimit) {
            const nx = f.x / r, nz = f.z / r;
            f.x = nx * radialLimit; f.z = nz * radialLimit;
            const outward = Math.max(0, f.vx * nx + f.vz * nz);
            f.vx -= nx * outward; f.vz -= nz * outward;
          }
          const ceiling = originY + Math.sqrt(radius ** 2 - f.x ** 2 - f.z ** 2);
          const floor = collision.groundHeight(f.x, f.z) + .035;
          if (f.y >= ceiling) { f.y = ceiling; f.vy = Math.min(0, f.vy); }
          if (f.y <= floor) {
            f.y = floor; f.settled = age >= liftSeconds || f.lift === 0 ? f.vy <= f.sink * 1.12 : false;
            if (f.settled) f.vx = f.vy = f.vz = f.lift = 0;
          }
        }
        if (i >= n) continue;
        total++;
        if (!f.settled) {
          airborne++;
          if (f.ambient) ambientAirborne++;
          if (age < Infinity && (enhanced ? !f.ambient : !(age >= 6 && f.circulating && inside))) {
            awake++; shakePeak = Math.max(shakePeak, f.y);
          }
        }
        highest = Math.max(highest, f.y);
        if (Math.hypot(f.x, f.y - originY, f.z) > layout.GLOBE_RADIUS) outside++;
        // Playable camera sees finer flakes than the miniature/product shot.
        const scale = f.size * (inside ? .29 : scaleDesk);
        dummy.position.set(f.x, f.y, f.z);
        dummy.scale.set(scale, scale, scale);
        dummy.rotation.set(f.settled ? 0 : .42 * Math.sin(f.phase), f.yaw + .48 * Math.sin(f.phase + 1.5),
          f.settled ? 0 : .32 * Math.cos(f.phase));
        dummy.updateMatrix();
        if (i % 10 === 0) glints.setMatrixAt(g++, dummy.matrix);
        else flakes.setMatrixAt(m++, dummy.matrix);
      }
      flakes.count = m; glints.count = g;
      flakes.instanceMatrix.needsUpdate = glints.instanceMatrix.needsUpdate = true;
    },
    info: () => ({ total, airborne, ambientAirborne, awake, highest, shakePeak, ceiling: originY + layout.GLOBE_RADIUS, outside, age: Number.isFinite(age) ? age : null }),
    dispose() {
      off(); flakes.removeFromParent(); glints.removeFromParent(); flakes.dispose(); glints.dispose();
      geometry.dispose(); matte.dispose(); foil.dispose();
      if (oldFall) oldFall.visible = legacyVisibility ?? true;
    },
  };
}
