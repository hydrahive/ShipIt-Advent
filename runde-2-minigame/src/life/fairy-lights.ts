import * as T from 'three';
import { WINDOW } from '../config/layout';
import type { Ctx, World } from '../core/types';

const MODES = ['warm', 'funkeln', 'lauf', 'aus'] as const;
const COUNT = 36;

function drapedCable() {
  const x = WINDOW.width / 2, y = WINDOW.height / 2, z = .076;
  const p = (a: number, b: number) => new T.Vector3(a, b, z);
  return new T.CatmullRomCurve3([
    p(-x + .006, -y + .035), p(-x - .018, -.43), p(-x + .009, .18),
    p(-x - .013, y - .055), p(-x + .034, y + .021),
    p(-x * .51, y - .013), p(0, y - .035), p(x * .51, y - .013),
    p(x - .034, y + .021), p(x + .013, y - .055), p(x - .009, .18),
    p(x + .018, -.43), p(x - .006, -y + .035),
  ]);
}

export function createFairyLights(ctx: Ctx, _world: World): void {
  const root = new T.Group(); root.name = 'fenster-lichterkette';
  root.position.set(...WINDOW.center);
  const path = drapedCable();
  const cable = new T.Mesh(new T.TubeGeometry(path, 112, .004, 5, false),
    new T.MeshStandardMaterial({ color: 0x38412a, roughness: .88 }));
  // Hohle Trefferfläche entlang des Kabels, bewusst kein Rechteck vor der Scheibe.
  const hit = new T.Mesh(new T.TubeGeometry(path, 112, .023, 7, false),
    new T.MeshBasicMaterial({ visible: false, side: T.DoubleSide }));
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(1, 10, 7),
    // HDR-Instanzfarben leuchten ohne Punktlichter und speisen direkt den Bloom-Pass.
    new T.MeshBasicMaterial({ color: 0xffffff }), COUNT);
  const transform = new T.Object3D();
  const palette = [0xffce6d, 0xffb345, 0xffdba0, 0xffbf55].map(c => new T.Color(c));
  const dark = new T.Color(0x513a23), color = new T.Color();
  for (let i = 0; i < COUNT; i++) {
    transform.position.copy(path.getPointAt((i + .4) / COUNT));
    transform.position.z += .007;
    transform.scale.set(.0125, .017, .013);
    transform.rotation.z = .24 * Math.sin(i * 3.17);
    transform.updateMatrix();
    bulbs.setMatrixAt(i, transform.matrix);
    bulbs.setColorAt(i, palette[i % palette.length]);
  }
  bulbs.instanceColor!.setUsage(T.DynamicDrawUsage);
  root.add(cable, bulbs, hit); ctx.scene.add(root);
  const inRoom = () => ctx.state.current === 'room';
  let mode = 0, modeStart = 0, hover = false, now = 0, lastInput = 0;
  let touch = matchMedia('(pointer: coarse)').matches;
  ctx.canvas.addEventListener('pointerdown', e => { lastInput = now; touch = e.pointerType === 'touch'; });
  ctx.events.on('state:change', ({ to }) => { hover = false; if (to === 'room') lastInput = now; });
  ctx.picker.register({
    id: 'lights', object: hit, priority: 0, enabled: inRoom,
    hover: on => { hover = on; },
    tap: () => {
      mode = (mode + 1) % MODES.length;
      modeStart = now;
      ctx.events.emit('room:tap', { id: `lights:${MODES[mode]}` });
    },
  });
  ctx.onFrame((_dt, t) => {
    now = t;
    const hint = t - lastInput - 8;
    const pulse = touch && hint > 0 && hint < 1.1 ? Math.sin(Math.PI * hint / 1.1) ** 2 : 0;
    const glow = inRoom() ? hover ? .7 : .57 * pulse : 0;
    const chase = ((t - modeStart) * 11) % COUNT;
    for (let i = 0; i < COUNT; i++) {
      const phase = i * 2.399;
      const distance = Math.min(Math.abs(i - chase), COUNT - Math.abs(i - chase));
      const power = mode === 0 ? 2.35 + .16 * Math.sin(t * 1.7 + phase)
        : mode === 1 ? .75 + 3.8 * (Math.sin(t * (2.5 + .12 * (i % 5)) + phase) * .5 + .5) ** 4
        : mode === 2 ? .32 + 4.2 * Math.exp(-.32 * distance * distance) : 0;
      if (mode === 3 && glow === 0) color.copy(dark);
      else color.copy(palette[i % palette.length]).multiplyScalar(power + glow);
      bulbs.setColorAt(i, color);
    }
    bulbs.instanceColor!.needsUpdate = true;
  });
}
