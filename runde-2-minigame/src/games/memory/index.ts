import type { GameDef } from '../../core/types';
import { motifs, motifSvg } from './motifs';
import './memory.css';

const hint = 'Decke zwei Karten auf und finde alle acht Paare.';
const movesLabel = (moves: number) => `${moves} ${moves === 1 ? 'Zug' : 'Züge'}`;
const formatTime = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

export const memory: GameDef = {
  id: 'memory',
  title: 'Nikolaus-Memory',
  hint,
  mount(el, api) {
    const root = document.createElement('section');
    root.className = 'mem';
    root.innerHTML = `
      <dl class="mem-stats">
        <div><dt>Züge</dt><dd class="mem-moves">0</dd></div>
        <div><dt>Zeit</dt><dd class="mem-time">0:00</dd></div>
        <div><dt>Bestwert</dt><dd class="mem-best">–</dd></div>
      </dl>
      <div class="mem-board" role="group" aria-label="Vier mal vier Karten"></div>
      <footer class="mem-controls">
        <p class="mem-status" role="status"></p>
        <button type="button" class="mem-again" hidden>Nochmal</button>
      </footer>`;
    el.append(root);
    const board = root.querySelector<HTMLElement>('.mem-board')!;
    const movesEl = root.querySelector<HTMLElement>('.mem-moves')!;
    const timeEl = root.querySelector<HTMLElement>('.mem-time')!;
    const bestEl = root.querySelector<HTMLElement>('.mem-best')!;
    const status = root.querySelector<HTMLElement>('.mem-status')!;
    const again = root.querySelector<HTMLButtonElement>('.mem-again')!;
    type Card = { button: HTMLButtonElement; motif: (typeof motifs)[number]; position: number; state: 'down' | 'up' | 'matched' };
    let cards: Card[] = [];
    let first: Card | undefined;
    let moves = 0, pairs = 0;
    let started: number | undefined, clock: number | undefined, turn: number | undefined;
    let won = false, destroyed = false;

    function setCard(card: Card, state: Card['state']) {
      card.state = state;
      card.button.dataset.state = state;
      card.button.setAttribute('aria-label', `Karte ${card.position}: ${state === 'down' ? 'verdeckt' : card.motif.name}${state === 'matched' ? ', Paar gefunden' : ''}`);
      card.button.setAttribute('aria-disabled', String(state !== 'down'));
    }

    function showBest() {
      const best = api.best()?.moves;
      bestEl.textContent = best === undefined ? '–' : movesLabel(best);
    }

    function complete() {
      if (won || destroyed) return false;
      won = true;
      clearTimeout(turn);
      turn = undefined;
      clearInterval(clock);
      const ms = started === undefined ? 0 : Math.round(performance.now() - started);
      timeEl.textContent = formatTime(ms);
      api.audio.sfx('bell');
      api.win({ moves, ms });
      showBest();
      status.textContent = `Geschafft: ${movesLabel(moves)}!`;
      again.hidden = false;
      return true;
    }

    function flip(card: Card) {
      if (destroyed || won || turn !== undefined || card.state !== 'down') return;
      if (started === undefined) {
        started = performance.now();
        const start = started;
        clock = window.setInterval(() => { timeEl.textContent = formatTime(performance.now() - start); }, 200);
      }
      api.audio.sfx('click');
      setCard(card, 'up');
      if (!first) { first = card; return; }
      const other = first;
      first = undefined;
      movesEl.textContent = String(++moves);
      if (other.motif === card.motif) {
        setCard(other, 'matched');
        setCard(card, 'matched');
        api.audio.sfx('chime');
        if (++pairs === motifs.length) complete();
        else status.textContent = `${pairs} von ${motifs.length} Paaren`;
      } else {
        api.audio.sfx('pop', { volume: 0.3 });
        turn = window.setTimeout(() => {
          setCard(other, 'down');
          setCard(card, 'down');
          // Erst nach dem Zurückdrehen können wieder Karten gewählt werden.
          turn = window.setTimeout(() => { turn = undefined; }, 250);
        }, 700);
      }
    }

    function newRound() {
      clearTimeout(turn);
      clearInterval(clock);
      turn = clock = started = undefined;
      first = undefined;
      won = false;
      moves = pairs = 0;
      movesEl.textContent = '0';
      timeEl.textContent = '0:00';
      showBest();
      status.textContent = `0 von ${motifs.length} Paaren`;
      again.hidden = true;
      const deck = [...motifs, ...motifs];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      cards = deck.map((motif, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'mem-card';
        button.dataset.motif = motif.name;
        button.innerHTML = `<span class="mem-flip" aria-hidden="true">
          <span class="mem-back"><b>N</b></span><span class="mem-front">${motifSvg(motif.art)}</span>
        </span>`;
        const card: Card = { button, motif, position: index + 1, state: 'down' };
        setCard(card, 'down');
        button.addEventListener('click', () => flip(card));
        return card;
      });
      board.replaceChildren(...cards.map(card => card.button));
    }

    again.addEventListener('click', () => { newRound(); cards[0].button.focus({ preventScroll: true }); });
    const debug = {
      solve() {
        if (won || destroyed) return false;
        moves += motifs.length - pairs;
        movesEl.textContent = String(moves);
        for (const card of cards) setCard(card, 'matched');
        return complete();
      },
    };
    const debugWindow = window as Window & { __R2_DEBUG__?: typeof debug };
    debugWindow.__R2_DEBUG__ = debug;
    newRound();

    return { destroy() {
      destroyed = true;
      clearInterval(clock);
      clearTimeout(turn);
      if (debugWindow.__R2_DEBUG__ === debug) delete debugWindow.__R2_DEBUG__;
      root.remove();
    } };
  },
};
