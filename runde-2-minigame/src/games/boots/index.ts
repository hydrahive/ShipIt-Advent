import type { GameDef } from '../../core/types';
import { scene, treats, CENTER, PIVOT, LENGTH, RIM, OPENING } from './art';
import './style.css';

const TOTAL = 10;
const STAR = 5;
const FULL = 7;
const MAX_ANGLE = 1.10;
const SLOT = [[-18, -8], [0, -9], [18, -9], [-23, -22], [15, -23], [-5, -24],
  [-17, -34], [9, -35], [25, -33], [-1, -46]];
type Phase = 'swing' | 'fall' | 'end';
const hits = (x: number) => Math.abs(x - CENTER) <= OPENING;

export const boots: GameDef = {
  id: 'boots',
  title: 'Stiefel füllen',
  hint: 'Tippe, wenn die Leckerei über dem Stiefel pendelt, um sie loszulassen.',
  mount(el, api) {
    const panel = el.closest<HTMLElement>('.r2-panel');
    const previousExtra = panel?.style.getPropertyValue('--game-extra');
    panel?.style.setProperty('--game-extra', '52px');
    const root = document.createElement('div');
    root.className = 'stiefel-game';
    root.innerHTML = `
      <div class="stiefel-hud"><span>Treffer <b class="stiefel-score">0/10</b></span>
        <span>Übrig <b class="stiefel-left">10</b></span><span>Bestwert <b class="stiefel-best">–</b></span></div>
      <div class="stiefel-field">${scene}
        <button type="button" class="stiefel-drop"><span>Loslassen</span></button>
        <div class="stiefel-end" hidden>
          <div class="stiefel-card"><p class="stiefel-result" role="status"></p>
            <p class="stiefel-record"></p><button type="button" class="stiefel-again">Nochmal</button></div>
        </div>
        <span class="stiefel-feedback" role="status"></span>
      </div>`;
    el.append(root);
    const arm = root.querySelector('.stiefel-arm')!;
    const item = root.querySelector('.stiefel-treat')!;
    const pile = root.querySelector('.stiefel-pile')!;
    const drop = root.querySelector<HTMLButtonElement>('.stiefel-drop')!;
    const again = root.querySelector<HTMLButtonElement>('.stiefel-again')!;
    const end = root.querySelector<HTMLElement>('.stiefel-end')!;
    const result = root.querySelector<HTMLElement>('.stiefel-result')!;
    const record = root.querySelector<HTMLElement>('.stiefel-record')!;
    const feedback = root.querySelector<HTMLElement>('.stiefel-feedback')!;
    const scoreEl = root.querySelector('.stiefel-score')!;
    const leftEl = root.querySelector('.stiefel-left')!;
    const bestEl = root.querySelector('.stiefel-best')!;
    let phase: Phase = 'swing', score = 0, used = 0, frame = 0, previousTime = 0;
    let clock = 0, x = CENTER, y = 0, disposed = false, initialFocus = true;
    let fall = { x: CENTER, y: 0, sec: 0, impact: 0, hit: false, sounded: false };
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const itemIndex = () => used % treats.length;

    function updateHud() {
      scoreEl.textContent = `${score}/${TOTAL}`;
      leftEl.textContent = String(TOTAL - used - (phase === 'fall' ? 1 : 0));
      bestEl.textContent = String(api.best()?.score ?? '–');
    }
    function drawSwing() {
      const angle = Math.sin(clock) * MAX_ANGLE;
      x = CENTER + Math.sin(angle) * LENGTH;
      y = PIVOT + Math.cos(angle) * LENGTH;
      arm.setAttribute('transform', `translate(${CENTER} ${PIVOT}) rotate(${-angle * 180 / Math.PI})`);
      item.setAttribute('transform', `translate(${x} ${y}) rotate(${-angle * 16})`);
      root.classList.toggle('stiefel-lined-up', hits(x));
    }
    function newTreat() {
      item.innerHTML = treats[itemIndex()].art;
      item.removeAttribute('visibility');
      arm.removeAttribute('visibility');
      drop.setAttribute('aria-label', `${treats[itemIndex()].name} loslassen`);
      drop.removeAttribute('aria-disabled');
      drawSwing();
    }
    function stack(index: number) {
      const [dx, dy] = SLOT[score - 1];
      pile.insertAdjacentHTML('beforeend', `<g transform="translate(${CENTER + dx} ${RIM + dy}) rotate(${dx * 1.5}) scale(.83)">${treats[index].art}</g>`);
    }
    function finish() {
      if (phase === 'end' || disposed) return;
      phase = 'end';
      cancelAnimationFrame(frame);
      const hadFocus = document.activeElement === drop;
      drop.hidden = true;
      item.setAttribute('visibility', 'hidden');
      arm.setAttribute('visibility', 'hidden');
      if (score >= STAR) api.win({ score });
      updateHud();
      if (score >= FULL) { root.classList.add('stiefel-full'); api.audio.sfx('bell'); }
      result.textContent = `${score >= FULL ? 'Stiefel voll! ' : ''}${score} von ${TOTAL} getroffen`;
      const best = api.best()?.score;
      record.textContent = best == null ? 'Stern und Bestwert ab 5 Treffern.' : `Bestwert: ${best}`;
      end.hidden = false;
      if (hadFocus) again.focus({ preventScroll: true });
    }
    function launch() {
      if (phase !== 'swing' || panel?.inert || disposed) return;
      phase = 'fall';
      const impact = Math.sqrt((RIM - y) / 420);
      fall = { x, y, sec: 0, impact, hit: hits(x), sounded: false };
      drop.setAttribute('aria-disabled', 'true');
      root.classList.remove('stiefel-lined-up');
      updateHud();
    }
    function tick(now: number) {
      if (initialFocus && !panel?.inert) {
        initialFocus = false;
        if (document.activeElement?.matches('.r2-panel-close')) drop.focus({ preventScroll: true });
      }
      const dt = previousTime && !panel?.inert ? Math.min(.05, (now - previousTime) / 1000) : 0;
      previousTime = now;
      const speed = 1.45 + score * .12;
      if (phase === 'swing') { clock += dt * speed; drawSwing(); }
      if (phase === 'fall') {
        fall.sec += dt;
        const rollTime = Math.max(0, fall.sec - fall.impact);
        const side = fall.x < CENTER ? -1 : 1;
        const drawX = fall.x + (fall.hit ? 0 : side * 245 * rollTime);
        const drawY = Math.min(304, fall.y + 420 * fall.sec ** 2);
        item.setAttribute('transform', `translate(${drawX} ${drawY}) rotate(${side * rollTime * 540 + fall.sec * 48})`);
        if (fall.sec >= fall.impact && !fall.sounded) {
          fall.sounded = true;
          if (fall.hit) {
            score++;
            stack(itemIndex());
            item.setAttribute('visibility', 'hidden');
            feedback.textContent = 'Getroffen!';
            api.audio.sfx('chime', { pitch: .92 + score * .075 });
          } else {
            feedback.textContent = 'Daneben!';
            api.audio.sfx('pop', { pitch: .85 });
          }
          updateHud();
        }
        if (rollTime >= (fall.hit ? .15 : reducedMotion ? .15 : .43)) {
          used++;
          if (used === TOTAL) finish();
          else {
            phase = 'swing';
            clock = hits(fall.x) ? clock + .35 : clock + .55;
            newTreat(); updateHud();
          }
        }
      }
      if (phase !== 'end') frame = requestAnimationFrame(tick);
    }
    function begin() {
      cancelAnimationFrame(frame);
      phase = 'swing'; score = 0; used = 0; previousTime = 0; clock = -Math.PI / 2;
      end.hidden = true; drop.hidden = false; pile.replaceChildren(); feedback.textContent = '';
      root.classList.remove('stiefel-full');
      newTreat(); updateHud();
      frame = requestAnimationFrame(tick);
    }
    drop.addEventListener('click', launch);
    // Native Tastaturaktivierung des echten Buttons: Leertaste bzw. Eingabetaste.
    again.addEventListener('click', () => {
      if (phase !== 'end') return;
      begin(); drop.focus({ preventScroll: true });
    });
    const debug = {
      solve() {
        if (phase === 'end' || disposed) return false;
        score = 0; pile.replaceChildren();
        for (let i = 0; i < FULL; i++) { score++; stack(i % treats.length); }
        used = TOTAL; finish();
        return true;
      },
      state() {
        return { score, used, total: TOTAL, phase, x, center: CENTER, inRange: hits(x), item: treats[itemIndex()].name };
      },
    };
    const debugWindow = window as Window & { __R2_DEBUG__?: typeof debug };
    debugWindow.__R2_DEBUG__ = debug;
    begin();
    return { destroy() {
      disposed = true; cancelAnimationFrame(frame);
      if (debugWindow.__R2_DEBUG__ === debug) delete debugWindow.__R2_DEBUG__;
      if (previousExtra) panel?.style.setProperty('--game-extra', previousExtra);
      else panel?.style.removeProperty('--game-extra');
      root.remove();
    } };
  },
};
