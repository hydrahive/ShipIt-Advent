import type { Ctx } from '../core/types';
import { mountSoundToggle } from '../ui/sound-toggle';
import { gameTracks } from './files';
import type { RoomSfxName } from './sfx';
import { unit } from './synth';

// Eigene Raumklänge, ohne den gemeinsamen SfxName-Vertrag der Spiele zu erweitern.
function playRoomDetail(audio: Ctx['audio'], name: RoomSfxName) {
  if ('roomSfx' in audio && typeof audio.roomSfx === 'function') audio.roomSfx(name);
  else audio.sfx('click');
}

export function bindAudio(ctx: Ctx): void {
  const { audio, events } = ctx;
  events.on('music:toggle', ({ muted }) => audio.setMuted(muted));
  mountSoundToggle(ctx);
  audio.music('livingroom');
  audio.ambience('fire', .52);

  events.on('present:open', ({ id }) => {
    audio.music(gameTracks[id]);
    audio.sfx('whoosh', { volume: .42 });
    // Schleife öffnet sich ab 265 ms (Transition). Dieselbe Frame-Zeit wie die Animation.
    let elapsed = 0;
    const stop = ctx.onFrame(dt => {
      if (ctx.state.current !== 'opening') { stop(); return; }
      elapsed += dt;
      if (elapsed < .265) return;
      stop();
      audio.sfx('chime', { volume: .42 });
    });
  });
  events.on('present:opened', () => audio.setLowpass(1));
  events.on('present:close', () => audio.music('livingroom'));
  events.on('present:closed', () => audio.setLowpass(0));
  events.on('finale:start', () => audio.music('finale'));
  events.on('game:win', () => audio.sfx('star', { volume: .78 }));

  events.on('room:tap', ({ id }) => {
    const [target, detail] = id.split(':', 2);
    switch (target) {
      case 'window': audio.sfx('sleighbells', { volume: .55 }); break;
      case 'candle':
        if (detail === 'out' || detail === 'on') {
          playRoomDetail(audio, detail === 'out' ? 'candleOut' : 'candleOn');
        } else audio.sfx('click');
        break;
      case 'ornament': {
        const value = Number(detail);
        const pitch = .78 * 1.65 ** (Number.isFinite(value) ? unit(value) : .5);
        audio.sfx('glass', { pitch, volume: .57 });
        break;
      }
      case 'fireplace': audio.sfx('fire', { volume: .73 }); break;
      case 'boot': audio.sfx('pop', { pitch: .52, volume: .6 }); break;
      case 'musicbox': break;                                             // Melodie spielt life/music-box.ts selbst (022)
      case 'lights': audio.sfx('click', { volume: .35, pitch: 1.4 }); break;  // Lichterkette schaltet (022)
      case 'breath': audio.sfx('step_snow', { volume: .18, pitch: 1.7 }); break;   // Fingerstrich auf der Scheibe (Polishing 023)
      case 'cat': playRoomDetail(audio, detail === 'look' ? 'catLook' : 'catPurr'); break;
      default: audio.sfx('click');
    }
  });
}
