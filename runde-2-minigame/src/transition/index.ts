// Päckchen-Übergang (Besitz: r2/uifx). Lead-Platzhalter: Kamerafahrt + Panel ohne Effekte.
// Vertrag: open(present, def, api) läuft room → opening → game; close() läuft game → closing → room.
import * as THREE from 'three';
import type { Ctx, GameApi, GameDef, GameInstance, PresentHandle, World } from '../core/types';

export function createTransition(ctx: Ctx, _world: World) {
  let panel: HTMLElement | null = null, game: GameInstance | null = null, current: PresentHandle | null = null;
  return {
    async open(present: PresentHandle, def: GameDef, api: GameApi) {
      current = present; ctx.state.go('opening');
      const top = present.topCenter();
      await ctx.rig.focus({ position: top.clone().add(new THREE.Vector3(0, 0.55, 0.75)), target: top }, 900);
      present.lid.rotation.x = -1.2;
      panel = document.createElement('div');
      panel.className = 'r2-panel';
      Object.assign(panel.style, { position: 'fixed', inset: '8vmin', background: '#f7efe2', borderRadius: '16px', zIndex: '10' });
      const back = document.createElement('button'); back.textContent = '✕'; back.ariaLabel = 'Schließen';
      Object.assign(back.style, { position: 'absolute', top: '8px', right: '8px', fontSize: '24px', zIndex: '2' });
      back.onclick = () => api.close();
      const host = document.createElement('div'); Object.assign(host.style, { position: 'absolute', inset: '48px 12px 12px' });
      panel.append(back, host); document.body.append(panel);
      game = def.mount(host, api);
      ctx.state.go('game');
    },
    async close() {
      if (ctx.state.current !== 'game' || !current) return;
      ctx.state.go('closing');
      game?.destroy(); game = null; panel?.remove(); panel = null;
      current.lid.rotation.x = 0;
      await ctx.rig.release(900);
      ctx.state.go('room');
    },
  };
}
