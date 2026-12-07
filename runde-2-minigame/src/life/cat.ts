import { MathUtils } from 'three';
import { WINDOW } from '../config/layout';
import type { Ctx, World } from '../core/types';
import { catModel } from './cat-model';

const WAKE = 2.45;
const LOOK = 3;
const SLEEP_YAW = -.18;
const ease = MathUtils.smoothstep;

export function createCat(ctx: Ctx, _world: World): void {
  const { root, body, head, ear, paws, eyesShut, eyesOpen, material, curlTail } = catModel();
  // Rechts vor den Päckchen, noch auf dem Teppich; Gesicht zur Stube.
  root.position.set(-.21, .006, -.56);
  ctx.scene.add(root);
  const [windowX, , windowZ] = WINDOW.center;
  const windowYaw = Math.atan2(windowX - (root.position.x - .112), windowZ - (root.position.z + .083));

  let now = 0, reaction = -Infinity, look = false, taps = 0;
  let hovered = false, glow = 0, lastInput = 0;
  let touch = matchMedia('(pointer: coarse)').matches;
  const inRoom = () => ctx.state.current === 'room';
  ctx.canvas.addEventListener('pointerdown', e => {
    lastInput = now;
    touch = e.pointerType === 'touch';
  });
  ctx.events.on('state:change', ({ to }) => {
    hovered = false;
    if (to === 'room') lastInput = now;
  });
  ctx.picker.register({
    id: 'cat', object: root, priority: 0, enabled: inRoom,
    hover: on => { hovered = on; },
    tap: () => {
      taps++;
      if (taps % 3 === 0) {
        look = true;
        reaction = now;
      } else if (!look || now - reaction > LOOK) {
        look = false;
        reaction = now;
      }
      ctx.events.emit('room:tap', { id: taps % 3 === 0 ? 'cat:look' : 'cat' });
    },
  });

  function pose(t: number) {
    const age = t - reaction, duration = look ? LOOK : WAKE;
    const awake = ease(age, 0, .35) * (1 - ease(age, duration - .55, duration));
    const turn = look ? ease(age, 0, .42) * (1 - ease(age, LOOK - .48, LOOK)) : 0;
    const stretch = awake * (look ? .12 : 1 - ease(age, .9, 1.8));
    const breath = Math.sin(t * (2 * Math.PI / 3.15));
    body.scale.set(1 + .044 * stretch, 1 + .050 * breath, 1 + .034 * breath - .04 * stretch);
    body.position.z = -.025 * stretch;
    paws.position.z = .102 * stretch;
    paws.rotation.y = -.16 * stretch;
    head.position.set(-.112 - .037 * stretch, .103 + .106 * awake + .035 * turn, .083 + .04 * stretch);
    head.rotation.set(.22 - .22 * awake - .20 * turn, MathUtils.lerp(SLEEP_YAW, windowYaw, turn), .15 * (1 - awake));
    eyesOpen.visible = awake > .58;
    eyesShut.visible = !eyesOpen.visible;
    const earBeat = (t + .8) % 6.4;
    ear.rotation.z = Math.sin(29 * earBeat) * Math.max(0, 1 - earBeat / .42) * .32;
    const tailBeat = (t + 1.2) % 4.7;
    const twitch = Math.sin(tailBeat * 12) * Math.max(0, 1 - tailBeat / .75);
    curlTail(twitch, awake);
  }
  pose(0);
  ctx.onFrame((dt, t) => {
    now = t;
    pose(t);
    const sinceHint = t - lastInput - 8;
    const pulse = touch && sinceHint > 0 && sinceHint < 1.25 ? Math.sin(Math.PI * sinceHint / 1.25) ** 2 : 0;
    glow = MathUtils.damp(glow, inRoom() ? (hovered ? .19 : .115 * pulse) : 0, 13, dt);
    material.emissiveIntensity = glow;
  });
}
