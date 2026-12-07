import type { GameDef } from '../../core/types';
import './simon.css';

// Den ersten (lautesten) Chime-Impuls von 1640 Hz auf C6 stimmen.
const cPitch = 1046.502 / 1640;
const candles = [
  { name: 'Rot', tone: 'C', pitch: cPitch },
  { name: 'Gold', tone: 'E', pitch: cPitch * 2 ** (4 / 12) },
  { name: 'Grün', tone: 'G', pitch: cPitch * 2 ** (7 / 12) },
  { name: 'Weiß', tone: 'C′', pitch: cPitch * 2 },
];

const flame = `<svg class="km-candle" viewBox="0 0 64 84" aria-hidden="true">
  <ellipse cx="32" cy="79" rx="25" ry="4" fill="#160c13" opacity=".55"/>
  <path d="M11 68h42l-4 9H15Z" fill="#8c5734"/>
  <ellipse cx="32" cy="68" rx="21" ry="4" fill="#e6b369"/>
  <path d="M19 36q13-5 26 0v30q-13 6-26 0Z" fill="var(--km-wax)"/>
  <path d="M22 39v25m3-15v11" stroke="#fff4de" stroke-width="2" opacity=".27" stroke-linecap="round"/>
  <path d="M19 36q13-5 26 0v8c-5 2-4-7-8-5s-1 8-5 9-3-7-7-6-3 5-6 4Z" fill="var(--km-tip)"/>
  <path d="M32 37v-8" stroke="#40241e" stroke-width="2" stroke-linecap="round"/>
  <g class="km-flame"><path d="M32 33c-14-2-10-12-5-17 4-4 6-7 6-13 4 6 11 14 9 22-1 5-5 8-10 8Z" fill="#ffc058"/>
  <path d="M32 31c-7-2-4-8-1-12l3-5c0 6 6 7 3 13-1 3-3 4-5 4Z" fill="#fff7c0"/></g></svg>`;

const nikolaus = `<svg class="km-nikolaus" viewBox="0 0 64 68" aria-hidden="true">
  <circle cx="32" cy="37" r="28" fill="#edce8f"/>
  <circle cx="32" cy="37" r="25" fill="#fff3d4"/>
  <path d="M16 33q-3 13 3 17 2 10 13 13 11-3 13-13 6-4 3-17Z" fill="#fffaf0" stroke="#b69166" stroke-width="1.5"/>
  <path d="M19 29h26v12q-13 11-26 0Z" fill="#efb995"/>
  <path d="M14 31 16 15 32 3l16 12 2 16Z" fill="#9c373a" stroke="#602631" stroke-width="1.5"/>
  <path d="M16 27h32M32 11v13m-5-8h10" stroke="#f7cb75" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M25 37h.1m13.9 0h.1" stroke="#5d3024" stroke-width="3" stroke-linecap="round"/>
  <path d="M32 43q-8-4-12 3 7 3 12-1 5 4 12 1-4-7-12-3Z" fill="#fffaf0"/>
  <path d="M29 51q3 3 6 0" fill="none" stroke="#a25243" stroke-width="1.4" stroke-linecap="round"/></svg>`;

type Phase = 'ready' | 'watch' | 'repeat' | 'between' | 'ended' | 'destroyed';

export const simon: GameDef = {
  id: 'simon',
  title: 'Kerzen-Melodie',
  hint: 'Schau zu, welche Kerzen aufleuchten, und tippe sie in derselben Reihenfolge an.',
  mount(el, api) {
    const root = document.createElement('section');
    root.className = 'km';
    root.innerHTML = `
      <header class="km-tray">
        <div class="km-stat">Geschafft <strong class="km-score">0</strong></div>
        <div class="km-portrait">${nikolaus}</div>
        <div class="km-stat">Bestwert <strong class="km-best">–</strong></div>
      </header>
      <div class="km-board" role="group" aria-label="Vier Melodiekerzen">
        ${candles.map(({ name, tone }, i) => `<button type="button" class="km-pad" data-candle="${i}" aria-label="${name}, Ton ${tone}" aria-disabled="true">${flame}<span class="km-label"><strong>${name}</strong><span>${tone}</span></span></button>`).join('')}
      </div>
      <footer class="km-controls">
        <p class="km-status" role="status" aria-atomic="true">Bereit für die erste Folge?</p>
        <button type="button" class="km-action">Start</button>
      </footer>`;
    el.append(root);
    const panel = el.closest<HTMLElement>('.r2-panel');
    const pads = [...root.querySelectorAll<HTMLButtonElement>('.km-pad')];
    const scoreEl = root.querySelector('.km-score')!;
    const bestEl = root.querySelector('.km-best')!;
    const status = root.querySelector('.km-status')!;
    const action = root.querySelector<HTMLButtonElement>('.km-action')!;

    let phase: Phase = 'ready';
    let score = 0;
    let best = api.best()?.score;
    let sequence: number[] = [];
    let openingNotes: number[] = [];
    let cursor = 0;
    let timer: number | undefined;
    let glowTimer: number | undefined;
    let lit: HTMLButtonElement | undefined;

    function update(next: Phase, message: string) {
      phase = next;
      root.dataset.phase = next;
      scoreEl.textContent = String(score);
      bestEl.textContent = best === undefined ? '–' : String(best);
      status.textContent = message;
      for (const pad of pads) pad.setAttribute('aria-disabled', String(next !== 'repeat'));
      action.hidden = next !== 'ready' && next !== 'ended';
      action.textContent = next === 'ended' ? 'Nochmal' : 'Start';
    }

    function later(ms: number, fn: () => void) {
      timer = window.setTimeout(() => {
        if (phase !== 'destroyed' && !panel?.inert) fn();
      }, ms);
    }

    function dim() {
      clearTimeout(glowTimer);
      lit?.classList.remove('km-lit');
      lit = undefined;
    }

    function flash(index: number, ms: number) {
      dim();
      lit = pads[index];
      lit.classList.add('km-lit');
      glowTimer = window.setTimeout(dim, ms);
      api.audio.sfx('chime', { pitch: candles[index].pitch });
    }

    function nextRound() {
      // Die erste Phrase enthält jede Klangfarbe einmal; danach dürfen Töne sich wiederholen.
      const index = openingNotes.length
        ? openingNotes.splice(Math.floor(Math.random() * openingNotes.length), 1)[0]
        : Math.floor(Math.random() * pads.length);
      sequence.push(index);
      cursor = 0;
      update('watch', `Schau zu · ${sequence.length} ${sequence.length === 1 ? 'Ton' : 'Töne'}`);
      const beat = Math.max(510, 750 - Math.max(0, sequence.length - 5) * 55);
      let step = 0;
      function playNote() {
        if (step === sequence.length) {
          update('repeat', 'Jetzt du!');
          return;
        }
        const note = sequence[step++];
        flash(note, 450);
        api.candle?.(note, 450);
        later(beat, playNote);
      }
      later(320, playNote);
    }

    function finish(wrongNote: boolean) {
      clearTimeout(timer);
      dim();
      // Phase vor dem Callback abschließen: auch der Debug-Hook kann nur einmal werten.
      update('ended', `${wrongNote ? 'Daneben! ' : ''}Ergebnis: ${score}`);
      if (score >= 3) {
        api.win({ score });
        best = api.best()?.score ?? Math.max(best ?? 0, score);
        bestEl.textContent = String(best);
      }
    }

    function tap(index: number) {
      if (phase !== 'repeat') return;
      if (sequence[cursor] !== index) {
        api.audio.sfx('pop', { pitch: .62 });
        finish(true);
        return;
      }
      flash(index, 210);
      if (++cursor < sequence.length) return;
      score = sequence.length;
      api.audio.sfx('bell', { volume: .45 });
      update('between', 'Richtig! Gleich kommt der nächste Ton.');
      later(650, nextRound);
    }

    function start() {
      if (phase !== 'ready' && phase !== 'ended') return;
      score = 0;
      sequence = [];
      openingNotes = [0, 1, 2, 3];
      nextRound();
    }

    const listeners = new AbortController();
    pads.forEach((pad, i) => pad.addEventListener('click', () => tap(i), { signal: listeners.signal }));
    action.addEventListener('click', start, { signal: listeners.signal });
    const debugWindow = window as Window & { __R2_DEBUG__?: object };
    const debug = {
      sequence: () => [...sequence],
      solve() {
        if (phase === 'ended' || phase === 'destroyed') return false;
        score = 5;
        finish(false);
        return true;
      },
    };
    debugWindow.__R2_DEBUG__ = debug;
    update('ready', 'Bereit für die erste Folge?');
    return {
      destroy() {
        phase = 'destroyed';
        clearTimeout(timer);
        dim();
        listeners.abort();
        if (debugWindow.__R2_DEBUG__ === debug) delete debugWindow.__R2_DEBUG__;
        root.remove();
      },
    };
  },
};
