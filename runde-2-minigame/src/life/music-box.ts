import { MathUtils } from 'three';
import type { Ctx, World } from '../core/types';
import { musicBoxModel } from './music-box-model';

// Stille Nacht (Franz Xaver Gruber, 1818), Anfang in G. Eigener leiser
// gebrochener Glockenbass zwischen den Melodietönen, kein fremdes Audio-Asset.
const NOTES = [
  [0, 79], [1, 67, .42], [1.5, 81], [2, 79], [3, 76], [4, 71, .4], [5, 74, .4],
  [6, 79], [7, 67, .42], [7.5, 81], [8, 79], [9, 76], [10, 71, .4], [11, 74, .4],
  [12, 86], [14, 86], [15, 83], [16, 79, .42],
];
const BEAT = .465, DURATION = 8.05;

export function createMusicBox(ctx: Ctx, _world: World): void {
  const { root, hit, lid, crank, figure, brass } = musicBoxModel();
  ctx.scene.add(root);
  const inRoom = () => ctx.state.current === 'room';
  let playing = false, hover = false, startedAt = 0, note = 0, openness = 0;
  let lastInput = 0, now = 0, touch = matchMedia('(pointer: coarse)').matches;
  ctx.canvas.addEventListener('pointerdown', e => { lastInput = now; touch = e.pointerType === 'touch'; });
  ctx.events.on('state:change', ({ to }) => {
    playing = false; hover = false;
    if (to === 'room') lastInput = now;
  });
  ctx.picker.register({
    id: 'musicbox', object: hit, priority: 0, enabled: inRoom,
    hover: on => { hover = on; },
    tap: () => {
      playing = !playing;
      if (playing) { startedAt = now; note = 0; }
      ctx.events.emit('room:tap', { id: 'musicbox' });
    },
  });
  ctx.onFrame((dt, t) => {
    now = t;
    if (playing) {
      // Verwende Echtzeit statt des begrenzten Animations-dt, auch auf langsamen Geräten.
      const age = t - startedAt;
      if (age >= DURATION) playing = false;
      else {
        let due = note;
        while (due < NOTES.length && age >= .055 + NOTES[due][0] * BEAT) due++;
        if (due > note) {
          // Bei einem Frame-Aussetzer alte Glockenschläge nicht gleichzeitig nachholen.
          const [, midi, accent = 1] = NOTES[due - 1];
          ctx.audio.sfx('bell', { pitch: 440 * 2 ** ((midi - 69) / 12) / 665, volume: .52 * accent });
          note = due;
        }
      }
    }
    openness = MathUtils.clamp(openness + dt * (playing ? 2.8 : -2.4), 0, 1);
    lid.rotation.x = -1.93 * MathUtils.smoothstep(openness, 0, 1);
    const lift = MathUtils.smoothstep(openness, .2, .95);
    figure.visible = lift > .015;
    figure.scale.setScalar(.36 + .64 * lift);
    figure.position.y = .083 + .067 * lift;
    if (playing) { crank.rotation.x -= dt * 7.1; figure.rotation.y += dt * 2.7; }
    const hint = t - lastInput - 8;
    const pulse = touch && hint > 0 && hint < 1.1 ? Math.sin(Math.PI * hint / 1.1) ** 2 : 0;
    brass.emissiveIntensity = .11 + .35 * lift + (inRoom() ? hover ? .58 : .43 * pulse : 0);
  });
}
