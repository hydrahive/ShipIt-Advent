import type { GameDef } from '../../core/types';
import { distance, EMPTY, GOAL, isSolved, shuffle, slide, STAGE_STEPS } from './board';
import { celebration } from './celebration';
import { fallbackCount, loadPictures, nextIndex, placeholder, rememberNext } from './pictures';
import './puzzle.css';

const hint = 'Tippe auf ein Teil neben der Lücke oder wische es hinein.';
// Gelöste Puzzles seit dem Laden der Seite: Jede Sitzung beginnt mit Stufe 1 (wenige Mischzüge).
let solvedThisVisit = 0;
const time = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

export const puzzle: GameDef = {
  id: 'puzzle',
  title: 'Nikolaus-Schiebepuzzle',
  hint,
  mount(el, api) {
    const root = document.createElement('section');
    root.className = 'pz';
    root.setAttribute('aria-label', this.title);
    root.innerHTML = `
      <header class="pz-head">
        <p class="pz-title">Nikolaus-Schiebepuzzle</p>
        <p class="pz-hint">${hint}</p>
      </header>
      <dl class="pz-stats">
        <div><dt>Züge</dt><dd class="pz-moves">0</dd></div>
        <div><dt>Zeit</dt><dd class="pz-time">0:00</dd></div>
        <div><dt>Bestzeit</dt><dd><span class="pz-best">–</span><small class="pz-best-moves" hidden></small></dd></div>
      </dl>
      <div class="pz-stage">
        <div class="pz-board" role="group" aria-label="Schiebepuzzle, drei mal drei">
          <div class="pz-full" aria-hidden="true"></div>
          <div class="pz-previous" aria-hidden="true"></div>${celebration}
        </div>
      </div>
      <footer class="pz-footer">
        <div class="pz-picture-info" aria-live="polite">
          <strong class="pz-caption"></strong>
          <span class="pz-count"></span><span class="pz-dots" aria-hidden="true"></span>
        </div>
        <div class="pz-controls">
        <button type="button" class="pz-peek" aria-pressed="false" disabled>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.6"/></svg>
          Vorlage ansehen
        </button>
        <button type="button" class="pz-again" hidden>Nächstes Bild</button>
        </div>
      </footer>
      <p class="pz-sr" role="status"></p>`;
    el.append(root);
    const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
    const boardEl = get('.pz-board'), peek = get<HTMLButtonElement>('.pz-peek'), again = get<HTMLButtonElement>('.pz-again');
    const caption = get('.pz-caption'), count = get('.pz-count'), dots = get('.pz-dots');
    const cheer = get('.pz-cheer'), missing = get('.pz-missing'), status = get('.pz-sr');
    const motionReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const movesEl = get('.pz-moves'), timeEl = get('.pz-time'), bestEl = get('.pz-best');
    const bestMovesEl = get('.pz-best-moves');
    const tiles = GOAL.slice(0, EMPTY).map(tile => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'pz-tile'; button.dataset.tile = String(tile);
      button.style.backgroundPosition = `${(tile % 3) * 50}% ${Math.floor(tile / 3) * 50}%`;
      // Klick mit Tastatur/Assistenztechnik; Pointer-Eingaben laufen gemeinsam über pointerup.
      button.addEventListener('click', event => { if (event.detail === 0) move(tile); });
      boardEl.append(button);
      return button;
    });
    const lifecycle = new AbortController();
    const manifestTimer = window.setTimeout(() => lifecycle.abort(), 4000);
    const manifest = loadPictures(lifecycle.signal).finally(() => clearTimeout(manifestTimer));
    let board: number[], moves = 0, start: number | null = null, elapsed = 0;
    let solved = false, disposed = false, previewing = false;
    let previewTimer = 0, cheerTimer = 0, resultTimer = 0;
    let loading = true, stage = 0;
    let pointer: { id: number; x: number; y: number; tile: number | null } | null = null;

    function updateClock() {
      if (!solved && start !== null) elapsed = performance.now() - start;
      timeEl.textContent = time(elapsed);
    }
    function updateBest() {
      const best = api.best();
      bestEl.textContent = best?.ms == null ? '–' : time(best.ms);
      bestMovesEl.hidden = best?.moves == null;
      bestMovesEl.textContent = best?.moves == null ? '' : `Rekord: ${best.moves} ${best.moves === 1 ? 'Zug' : 'Züge'}`;
    }
    function render() {
      const gap = board.indexOf(EMPTY);
      board.forEach((tile, pos) => {
        if (tile === EMPTY) return;
        const button = tiles[tile];
        button.style.transform = `translate(${(pos % 3) * 100}%, ${Math.floor(pos / 3) * 100}%)`;
        button.setAttribute('aria-label', `Teil ${tile + 1}, Reihe ${Math.floor(pos / 3) + 1}, Spalte ${pos % 3 + 1}`);
        button.setAttribute('aria-disabled', String(loading || solved || distance(pos, gap) !== 1));
      });
      movesEl.textContent = String(moves);
    }
    function showPreview(show: boolean) {
      clearTimeout(previewTimer);
      previewing = show;
      boardEl.classList.toggle('pz-previewing', show);
      peek.setAttribute('aria-pressed', String(show));
      if (show) previewTimer = window.setTimeout(() => showPreview(false), 1600);
    }
    function move(tile: number): boolean {
      if (loading || solved || previewing || tile === EMPTY || !slide(board, tile)) return false;
      start ??= performance.now();
      moves++;
      updateClock();
      if (isSolved(board)) {
        solved = true;
        elapsed = Math.max(1, Math.round(elapsed));
        peek.disabled = true;
        // Nach dem letzten Zug fliegt das fehlende Eckteil ein; dann glänzt das ganze Bild.
        boardEl.classList.add('pz-finishing');
        missing.hidden = motionReduced();
        cheerTimer = window.setTimeout(() => {
          missing.hidden = true;
          boardEl.classList.add('pz-solved');
          cheer.hidden = false;
          api.audio.sfx('bell');
        }, motionReduced() ? 0 : 510);
        resultTimer = window.setTimeout(() => {
          again.hidden = false;
          boardEl.classList.add('pz-result');
        }, motionReduced() ? 0 : 2250);
        solvedThisVisit++;
        api.win({ moves, ms: elapsed });
        updateBest();
        status.textContent = `Wunderbar gelöst! ${moves} ${moves === 1 ? 'Zug' : 'Züge'} in ${time(elapsed)}.`;
      }
      render();
      return true;
    }
    async function showPicture() {
      const pictures = await manifest;
      if (disposed) return;
      let total = pictures.length;
      let index = pictures.length ? nextIndex('bilder', pictures.length) : 0;
      let picture: (typeof pictures)[number] | undefined = pictures[index];
      if (picture) {
        const image = new Image();
        image.src = picture.file;
        let timer = 0;
        const ready = await Promise.race([image.decode().then(() => true, () => false),
          new Promise<boolean>(resolve => { timer = window.setTimeout(() => resolve(false), 6000); })]);
        clearTimeout(timer);
        if (disposed) return;
        rememberNext('bilder', index);
        if (!ready) picture = undefined;
      }
      if (!picture) {
        total = fallbackCount;
        index = nextIndex('canvas', total);
        picture = placeholder(index);
        rememberNext('canvas', index);
      }
      boardEl.style.setProperty('--pz-picture', `url(${JSON.stringify(picture.file)})`);
      boardEl.classList.remove('pz-loading');
      caption.textContent = picture.title;
      count.textContent = `Bild ${index + 1} von ${total}`;
      root.dataset.stage = String(stage + 1);
      dots.replaceChildren(...Array.from({ length: total }, (_, i) => {
        const dot = document.createElement('i');
        dot.classList.toggle('pz-current', i === index);
        return dot;
      }));
      loading = false;
      render();
      peek.disabled = false;
    }
    function begin() {
      showPreview(false);
      if (solved) boardEl.style.setProperty('--pz-previous', boardEl.style.getPropertyValue('--pz-picture'));
      loading = true;
      solved = false; moves = 0; start = null; elapsed = 0;
      cheer.hidden = again.hidden = missing.hidden = peek.disabled = true;
      status.textContent = '';
      boardEl.classList.remove('pz-finishing', 'pz-solved', 'pz-result');
      boardEl.classList.add('pz-loading');
      boardEl.style.removeProperty('--pz-picture');
      stage = Math.min(solvedThisVisit, STAGE_STEPS.length - 1);
      board = shuffle(Math.random, STAGE_STEPS[stage]);
      boardEl.classList.add('pz-resetting');
      render();
      boardEl.getBoundingClientRect();
      boardEl.classList.remove('pz-resetting');
      updateClock(); updateBest();
      void showPicture();
    }
    function action(button: HTMLButtonElement, run: () => void) {
      let tap: { id: number; x: number; y: number } | null = null;
      let lastTouch = -Infinity;
      button.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'touch') lastTouch = -Infinity;
        if (event.pointerType === 'touch' && event.isPrimary && !button.disabled) {
          tap = { id: event.pointerId, x: event.clientX, y: event.clientY };
        }
      });
      button.addEventListener('lostpointercapture', () => { tap = null; });
      button.addEventListener('pointerup', event => {
        if (tap?.id !== event.pointerId) return;
        const valid = Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < 14;
        tap = null;
        lastTouch = performance.now();
        if (valid && !button.disabled) run();
      });
      // Chromium kann direkt nach einem Wisch den synthetischen Touch-Klick unterdrücken.
      // Touch daher per Pointer behandeln, echte Maus- und Tastatur-Klicks normal weiterreichen.
      button.addEventListener('click', event => {
        if (!button.disabled && (event.detail === 0 || performance.now() - lastTouch > 600)) run();
      });
    }
    action(peek, () => showPreview(!previewing));
    action(again, begin);
    boardEl.addEventListener('pointerdown', event => {
      event.stopPropagation();
      if (loading || solved || previewing || !event.isPrimary || event.button !== 0) return;
      const tile = (event.target as Element).closest<HTMLElement>('.pz-tile');
      (tile ?? boardEl).setPointerCapture(event.pointerId);
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, tile: tile ? Number(tile.dataset.tile) : null };
    });
    boardEl.addEventListener('pointermove', event => { if (pointer?.id === event.pointerId) event.stopPropagation(); });
    boardEl.addEventListener('lostpointercapture', event => { if (pointer?.id === event.pointerId) pointer = null; });
    boardEl.addEventListener('pointerup', event => {
      if (pointer?.id !== event.pointerId) return;
      event.stopPropagation();
      const { x, y, tile } = pointer;
      pointer = null;
      const dx = event.clientX - x, dy = event.clientY - y;
      if (Math.hypot(dx, dy) < 14) { if (tile !== null) move(tile); return; }
      const gap = board.indexOf(EMPTY), horizontal = Math.abs(dx) > Math.abs(dy);
      const from = gap - (horizontal ? Math.sign(dx) : Math.sign(dy) * 3);
      if (from >= 0 && from < board.length && distance(from, gap) === 1 && (tile === null || board[from] === tile)) move(board[from]);
    });
    const debug = {
      solve() {
        if (disposed || loading || solved) return false;
        showPreview(false);
        board = [...GOAL]; slide(board, EMPTY - 1);
        boardEl.classList.add('pz-resetting');
        render();
        tiles[EMPTY - 1].getBoundingClientRect(); // Startposition vor der CSS-Transition anwenden.
        boardEl.classList.remove('pz-resetting');
        return move(EMPTY - 1);
      },
    };
    const debugWindow = window as Window & { __R2_DEBUG__?: typeof debug };
    debugWindow.__R2_DEBUG__ = debug;
    const clock = window.setInterval(updateClock, 200);
    begin();
    return { destroy() {
      disposed = true; lifecycle.abort();
      clearInterval(clock); clearTimeout(previewTimer); clearTimeout(cheerTimer); clearTimeout(resultTimer);
      if (debugWindow.__R2_DEBUG__ === debug) delete debugWindow.__R2_DEBUG__;
      root.remove();
    } };
  },
};
