import { BufferAttribute, DynamicDrawUsage, InstancedMesh, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import type { Built, Ctx } from '../core/types';

// The current World bell is merged with its frame. Only its metal and clapper
// vertices move; switch to a named pivot when World exposes one.
function bellSwing(root: Built['root'], anchor: Vector3) {
  const mesh = root.getObjectsByProperty('isMesh', true).find((child): child is Mesh => {
    if (!(child instanceof Mesh) || child instanceof InstancedMesh || !child.geometry.hasAttribute('color')) return false;
    child.geometry.computeBoundingBox();
    const b = child.geometry.boundingBox;
    return b && b.min.y >= -.01 && b.max.y > 2.5 && b.max.y < 2.6 &&
      Math.abs((b.min.x + b.max.x) / 2 - anchor.x) < .02 &&
      Math.abs((b.min.z + b.max.z) / 2 - anchor.z) < .02 && b.max.x - b.min.x < 2.2;
  });
  if (!mesh) return (_angle: number) => {};
  mesh.name = 'village-bell';
  const p = mesh.geometry.attributes.position, n = mesh.geometry.attributes.normal;
  const pivotY = 2.27, vertices: { i: number; x: number; y: number; nx: number; ny: number }[] = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) - anchor.x, y = p.getY(i);
    if (Math.abs(x) < .65 && y <= pivotY + .001) vertices.push({ i, x, y: y - pivotY, nx: n.getX(i), ny: n.getY(i) });
  }
  if (p instanceof BufferAttribute && n instanceof BufferAttribute) { p.setUsage(DynamicDrawUsage); n.setUsage(DynamicDrawUsage); }
  return (angle: number) => {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (const { i, x, y, nx, ny } of vertices) {
      p.setXY(i, anchor.x + x * c - y * s, pivotY + x * s + y * c);
      n.setXY(i, nx * c - ny * s, nx * s + ny * c);
    }
    p.needsUpdate = n.needsUpdate = true;
  };
}

export function createVillageActions(ctx: Ctx, village: Built, anchors: Record<string, Vector3>) {
  const { state, audio, input, events, camera, interact, hud } = ctx;
  const data = state.data;
  const outdoors = () => state.current === 'village';
  const bell = anchors.bell;
  let ringing = 0, quake = 0;
  const swing = bell ? bellSwing(village.root, bell) : (_angle: number) => {};
  if (bell) interact.register({ id: 'bell', position: bell, radius: 2, enabled: outdoors,
    label: 'Glocke läuten', onInteract() {
      ringing = 1.8; audio.sfx('bell', { at: bell }); hud.toast('Die Dorfglocke läutet.'); data.flags.bell = true;
    } });

  // World has two shared instanced meshes for the posts and the amber inserts.
  const bulbs = village.root.children.find((child): child is InstancedMesh => child instanceof InstancedMesh &&
    child.material instanceof MeshStandardMaterial && child.material.emissive.getHex() === 0xff992f);
  if (bulbs && bulbs.material instanceof MeshStandardMaterial) {
    bulbs.name = 'plaza-lanterns';
    const material = bulbs.material;
    const onColor = material.color.clone(), onGlow = material.emissiveIntensity;
    const setLights = (on: boolean) => { material.color.copy(onColor).multiplyScalar(on ? 1 : .22); material.emissiveIntensity = on ? onGlow : 0; };
    const matrix = bulbs.instanceMatrix;
    for (let i = 0; i < bulbs.count; i++) {
      const id = `lantern:${i}`;
      const position = new Vector3().fromArray(matrix.array, i * 16 + 12);
      anchors[id] = position;
      interact.register({ id, position, radius: 1.7, enabled: outdoors,
        label: () => data.flags.lanterns === false ? 'Platzlaternen einschalten' : 'Platzlaternen ausschalten', onInteract() {
          const on = data.flags.lanterns === false;
          setLights(on); data.flags.lanterns = on;
          audio.sfx('click', { at: position }); hud.toast(on ? 'Die Platzlaternen leuchten.' : 'Die Platzlaternen sind aus.');
        } });
    }
    events.on('state:change', ({ to }) => { if (to === 'desk') setLights(true); });
  }
  events.on('state:change', ({ to }) => {
    if (to === 'desk') { ringing = quake = 0; swing(0); }
  });
  return { update(dt: number) {
    if (state.current === 'pause') return;
    if (ringing > 0) {
      ringing = Math.max(0, ringing - dt);
      swing(Math.sin((1.8 - ringing) * 13) * .55 * (ringing / 1.8) ** 2);
    }
    if (!['village', 'interior', 'sleigh'].includes(state.current)) return;
    quake = Math.max(0, quake - dt);
    if (ctx.features.quakeQ && quake === 0 && input.pressed('quake')) {
      quake = 3; events.emit('shake', { strength: 1, source: 'quake' });
      audio.sfx('glass'); audio.sfx('chime');
    }
    const age = 3 - quake;
    if (age < .48) {
      const strength = (1 - age / .48) ** 2;
      camera.rotateZ(Math.cos(age * 41) * .046 * strength);
      camera.position.y += Math.sin(age * 49) * .13 * strength;
    }
  } };
}
