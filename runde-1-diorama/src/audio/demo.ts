import { createAudio } from './index';
import { scores } from './scores';
import { effects } from './sfx';
import type { MusicTrack, SfxName } from '../core/types';

const audio = createAudio();
const status = document.querySelector('#status')!;
const mute = document.querySelector<HTMLButtonElement>('#mute')!;
const wind = document.querySelector<HTMLInputElement>('#wind')!;
const lowpass = document.querySelector<HTMLInputElement>('#lowpass')!;
let transition = 0;

async function run(action?: () => void) {
  try {
    await audio.unlock();
    action?.();
    status.textContent = 'Audio freigegeben.';
  } catch (error) {
    status.textContent = `Audio konnte nicht gestartet werden: ${String(error)}`;
  }
}
function toggle() {
  audio.setMuted(!audio.muted);
  mute.setAttribute('aria-pressed', String(audio.muted));
}
function button(parent: string, name: string, action: () => void) {
  const element = document.createElement('button');
  element.textContent = name;
  element.addEventListener('click', () => void run(action));
  document.querySelector(parent)!.append(element);
}

// Track ist gewählt, aber vor der ersten Bedienung wird kein Context angelegt.
audio.music('desk');
document.querySelector('#start')!.addEventListener('click', () => void run());
mute.addEventListener('click', () => { toggle(); void run(); });
window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyM' && !event.repeat && !event.ctrlKey && !event.altKey && !event.metaKey) toggle();
});
for (const name of Object.keys(scores) as MusicTrack[]) button('#music', name, () => audio.music(name));
for (const name of Object.keys(effects) as SfxName[]) button('#sfx', name, () => audio.sfx(name));
for (const scene of ['none', 'village', 'fire', 'wind'] as const) button('#ambience', scene, () => audio.ambience(scene));
wind.addEventListener('input', () => audio.setWind(wind.valueAsNumber));
lowpass.addEventListener('input', () => {
  cancelAnimationFrame(transition);
  audio.setLowpass(lowpass.valueAsNumber);
});
document.querySelector('#flyin')!.addEventListener('click', () => void run(() => {
  cancelAnimationFrame(transition);
  audio.ambience('village');
  const start = performance.now();
  function fly(t: number) {
    const p = Math.min(1, (t - start) / 3500);
    const amount = 0.8 * p;
    lowpass.value = amount.toFixed(2);
    audio.setLowpass(amount);
    if (p < 1) transition = requestAnimationFrame(fly);
    else audio.music('village');
  }
  transition = requestAnimationFrame(fly);
}));
