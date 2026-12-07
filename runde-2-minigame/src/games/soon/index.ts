// Lead-Platzhalter für Spiele, die in M2 kommen (Memory, Simon, Fangen, Stiefel).
// Hält S4 (alle 5 Päckchen glühen und öffnen sich) bis das echte Spiel im Register steht.
import type { GameDef, GameId } from '../../core/types';

export function comingSoon(id: GameId, title: string, teaser: string): GameDef {
  return {
    id, title, hint: 'Dieses Päckchen packt der Nikolaus gerade noch ein.',
    mount(el) {
      const box = document.createElement('div');
      Object.assign(box.style, { height: '100%', display: 'grid', placeItems: 'center', textAlign: 'center', font: '600 18px/1.4 system-ui, sans-serif', color: '#5a3a22' });
      box.innerHTML = `<div><div style="font-size:64px" aria-hidden="true">🎅</div><p style="margin:.4em 0">${teaser}</p><p style="font-weight:400;font-size:14px">Bald geht es hier los.</p></div>`;
      el.append(box);
      return { destroy() { box.remove(); } };
    },
  };
}
