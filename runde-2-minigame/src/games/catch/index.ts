import type { GameDef } from '../../core/types';
import { drawField, FIELD, MOUTH_Y, type Drop, type Spark } from './art';
import './style.css';

const EDGE = 39;
const GRAVITY = 116;
const FIRST_THROW = 1.65;
const RECORD_MIN = 5;
const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
const nikolausX = (t: number) => FIELD / 2 + 117 * Math.sin(t * .93 - .7);
const direction = (t: number) => Math.cos(t * .93 - .7) >= 0 ? 1 : -1;

export const catchGame: GameDef = {
  id: 'catch',
  title: 'Geschenke fangen',
  hint: 'Bewege den Sack mit Maus oder Finger, fang Nikolaus’ Geschenke und weiche der Kohle aus.',
  mount(el, api) {
    const panel = el.closest<HTMLElement>('.r2-panel');
    const previousExtra = panel?.style.getPropertyValue('--game-extra');
    panel?.style.setProperty('--game-extra', '52px');
    const root = document.createElement('div');
    root.className = 'catch-game';
    root.innerHTML = `
      <div class="catch-hud">
        <span class="catch-hearts"></span>
        <span>Punkte <b class="catch-score">0</b></span>
        <span>Bestwert <b class="catch-best">–</b></span>
      </div>
      <div class="catch-field">
        <canvas tabindex="0" aria-label="Fangfeld; mit Maus, Finger oder Pfeiltasten steuerbar"></canvas>
        <div class="catch-end" hidden>
          <div class="catch-card">
            <p class="catch-result" role="status"></p>
            <p class="catch-record"></p>
            <button type="button">Nochmal</button>
          </div>
        </div>
      </div>`;
    el.append(root);
    const canvas = root.querySelector('canvas')!;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    const hearts = root.querySelector<HTMLElement>('.catch-hearts')!;
    const scoreEl = root.querySelector<HTMLElement>('.catch-score')!;
    const bestEl = root.querySelector<HTMLElement>('.catch-best')!;
    const end = root.querySelector<HTMLElement>('.catch-end')!;
    const result = root.querySelector<HTMLElement>('.catch-result')!;
    const record = root.querySelector<HTMLElement>('.catch-record')!;
    const again = root.querySelector('button')!;
    let score = 0, lives = 3, sackX = FIELD / 2;
    let elapsed = 0, nextThrow = FIRST_THROW, lastThrow = -10, thrown = 0;
    let items: Drop[] = [], sparks: Spark[] = [];
    let pointer: number | null = null, frame = 0, previousTime = 0;
    let ended = false, disposed = false;

    function updateHud() {
      scoreEl.textContent = String(score);
      hearts.textContent = '♥'.repeat(lives) + '♡'.repeat(3 - lives);
      hearts.setAttribute('aria-label', `${lives} von 3 Leben`);
      bestEl.textContent = String(api.best()?.score ?? '–');
    }
    function finish() {
      if (ended || disposed) return;
      ended = true;
      cancelAnimationFrame(frame);
      if (score >= RECORD_MIN) api.win({ score });
      updateHud();
      result.textContent = `Gefangen: ${score} ${score === 1 ? 'Geschenk' : 'Geschenke'}`;
      const best = api.best()?.score;
      record.textContent = best == null ? 'Ab 5 Geschenken gibt es einen Stern und einen Bestwert.' : `Bestwert: ${best}`;
      end.hidden = false;
      if (document.activeElement === canvas) again.focus({ preventScroll: true });
    }
    function toss() {
      const face = direction(elapsed);
      const x = nikolausX(elapsed) + 35 * face;
      const flight = Math.max(1.48, 2.67 - elapsed * .014);
      // Gleiche Schwerkraft für alle Würfe; Flugzeit und Landepunkt bestimmen den Abwurf.
      const y = 93;
      const target = 32 + Math.random() * (FIELD - 64);
      const coal = thrown >= 3 && thrown % 5 === 3;
      items.push({ x, y, vx: (target - x) / flight, vy: (MOUTH_Y - y) / flight - GRAVITY * flight / 2,
        spin: -.23 * face, angle: .16, coal, color: thrown++ % 4 });
      lastThrow = elapsed;
      nextThrow = elapsed + Math.max(.96, 3.24 - elapsed * .041);
    }
    function burst(x: number, color: string) {
      for (let i = 0; i < 13; i++) {
        const a = i * Math.PI * 2 / 13;
        sparks.push({ x, y: MOUTH_Y, vx: Math.cos(a) * 57, vy: Math.sin(a) * 54 - 22, life: .42, color });
      }
    }
    function step(dt: number) {
      elapsed += dt;
      if (elapsed >= nextThrow) toss();
      sparks = sparks.filter(p => p.life > 0);
      for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; p.life -= dt; }
      for (let i = 0; i < items.length;) {
        const p = items[i];
        const beforeY = p.y, beforeX = p.x;
        p.x += p.vx * dt;
        p.y += p.vy * dt + .5 * GRAVITY * dt * dt;
        p.vy += GRAVITY * dt;
        p.angle += p.spin * dt;
        if (beforeY < MOUTH_Y && p.y >= MOUTH_Y) {
          const crossX = beforeX + (p.x - beforeX) * (MOUTH_Y - beforeY) / (p.y - beforeY);
          const caught = Math.abs(crossX - sackX) <= 35;
          items.splice(i, 1);
          if (caught && !p.coal) {
            score++;
            burst(crossX, '#ffe7a2');
            api.audio.sfx('present');
          } else if (caught || !p.coal) {
            lives--;
            burst(crossX, caught ? '#b1acc4' : '#f4958d');
            api.audio.sfx('pop', { pitch: caught ? .56 : .83 });
          }
          if (lives === 0) { finish(); break; }
          updateHud();
        } else i++;
      }
    }
    function render() {
      const pixels = Math.max(1, Math.round(canvas.clientWidth * (window.devicePixelRatio || 1)));
      if (canvas.width !== pixels || canvas.height !== pixels) canvas.width = canvas.height = pixels;
      ctx.setTransform(pixels / FIELD, 0, 0, pixels / FIELD, 0, 0);
      drawField(ctx, elapsed, nikolausX(elapsed), direction(elapsed), lastThrow, sackX, items, sparks);
    }
    function tick(now: number) {
      // Zeit im Hintergrund nicht nachholen; große Einzel-Frames begrenzen.
      if (panel?.inert) previousTime = now;
      const dt = previousTime ? clamp((now - previousTime) / 1000, 0, .05) : 0;
      previousTime = now;
      step(dt);
      render();
      if (!ended) frame = requestAnimationFrame(tick);
    }
    function begin() {
      cancelAnimationFrame(frame);
      score = 0; lives = 3; sackX = FIELD / 2;
      elapsed = 0; nextThrow = FIRST_THROW; lastThrow = -10; thrown = 0; previousTime = 0;
      items = []; sparks = []; ended = false; end.hidden = true;
      updateHud(); render();
      frame = requestAnimationFrame(tick);
    }
    function moveTo(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      sackX = clamp((event.clientX - rect.left) / rect.width * FIELD, EDGE, FIELD - EDGE);
    }
    canvas.addEventListener('pointerdown', event => {
      if (ended || !event.isPrimary || event.button !== 0 || pointer !== null) return;
      pointer = event.pointerId;
      canvas.setPointerCapture(pointer);
      moveTo(event);
    });
    canvas.addEventListener('pointermove', event => {
      if (!ended && (event.pointerId === pointer || (event.isPrimary && event.pointerType === 'mouse'))) moveTo(event);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      canvas.addEventListener(type, event => { if (pointer === event.pointerId) pointer = null; });
    }
    canvas.addEventListener('keydown', keyboard => {
      const { key } = keyboard;
      if (ended || !['ArrowLeft', 'ArrowRight'].includes(key)) return;
      keyboard.preventDefault();
      sackX = clamp(sackX + (key === 'ArrowLeft' ? -18 : 18), EDGE, FIELD - EDGE);
    });
    again.addEventListener('click', () => {
      if (!ended) return;
      begin();
      canvas.focus({ preventScroll: true });
    });

    const debug = {
      solve() {
        if (ended || disposed) return false;
        score = 6; lives = 0; finish();
        return true;
      },
      state() {
        return { score, lives, items: items.map(p => ({ ...p })), sackX, mouthY: MOUTH_Y, field: FIELD, ended };
      },
    };
    const debugWindow = window as Window & { __R2_DEBUG__?: typeof debug };
    debugWindow.__R2_DEBUG__ = debug;
    begin();
    return {
      resize: render,
      destroy() {
        disposed = true;
        cancelAnimationFrame(frame);
        if (debugWindow.__R2_DEBUG__ === debug) delete debugWindow.__R2_DEBUG__;
        if (previousExtra) panel?.style.setProperty('--game-extra', previousExtra);
        else panel?.style.removeProperty('--game-extra');
        root.remove();
      },
    };
  },
};
