// Schiebepuzzle 3×3 (Besitz: r2/gameplay). Lead-Platzhalter: nur Vertrag, Spiel kommt in M1.
import type { GameDef } from '../../core/types';

export const puzzle: GameDef = {
  id: 'puzzle',
  title: 'Nikolaus-Schiebepuzzle',
  hint: 'Tippe ein Teil neben der Lücke an, bis das Bild wieder stimmt.',
  mount(el, api) {
    el.innerHTML = `<p style="font:20px system-ui;text-align:center">${this.hint}</p>`;
    const b = document.createElement('button'); b.textContent = 'Gelöst (Platzhalter)';
    b.onclick = () => api.win({ moves: 0, ms: 0 }); el.append(b);
    return { destroy() { el.replaceChildren(); } };
  },
};
