import type { Audio, MusicTrack, SfxName } from '../core/types';
import { createBeds, glide } from './ambience';
import { createGraph, cutoff } from './graph';
import { scheduleWindow, trackInput, type Score } from './score';
import { scores } from './scores';
import { playEffect } from './sfx';
import { unit } from './synth';

const FADE = 1.5;
const LOOKAHEAD = 0.18;
const TIMER_MS = 40;

type Layer = ReturnType<typeof trackInput> & { score: Score; start: number; cursor: number; end: number };

export function createAudio(): Audio {
  let muted = false;
  let lowpass = 0;
  let wind = 0;
  let scene: Parameters<Audio['ambience']>[0] = 'none';
  let sceneGain = 0;
  let wanted: MusicTrack | undefined;
  let active: MusicTrack | undefined;
  let layer: Layer | undefined;
  let context: AudioContext | undefined;
  let graph: ReturnType<typeof createGraph> | undefined;
  let beds: ReturnType<typeof createBeds> | undefined;
  let timer: number | undefined;
  const retiring: Layer[] = [];
  const lastEffect = new Map<SfxName, number>();

  function tick() {
    if (!context || context.state !== 'running' || !graph) return;
    const t = context.currentTime;
    if (wanted && wanted !== active) {
      const score = scores[wanted];
      if (score) {
        if (layer) {
          layer.end = t + FADE;
          glide(layer.gain.gain, 0, t, FADE);
          retiring.push(layer);
        }
        const start = t + 0.025;
        const input = trackInput(context, graph.music, score);
        input.gain.gain.value = 0;
        glide(input.gain.gain, 1, start, layer ? FADE : 0.24);
        layer = { ...input, score, start, cursor: start, end: Infinity };
        active = wanted;
      }
    }
    for (let i = retiring.length - 1; i >= 0; i--) {
      if (retiring[i].end <= t) retiring.splice(i, 1)[0].dispose();
    }
    for (const voice of layer ? [...retiring, layer] : retiring) {
      const from = Math.max(voice.cursor, t);
      const to = Math.min(t + LOOKAHEAD, voice.end);
      if (to > from) {
        scheduleWindow(voice.score, graph.synth, voice.gain, voice.start, from, to);
        voice.cursor = to;
      }
    }
  }

  return {
    async unlock() {
      if (!context) {
        // Ausschließlich hier, synchron im Klick-Handler vor dem ersten await.
        if (typeof AudioContext === 'undefined') return;
        context = new AudioContext();
        graph = createGraph(context, muted, lowpass);
        beds = createBeds(graph.synth, graph.ambience);
        beds.scene(scene, sceneGain);
        beds.wind(wind);
      }
      if (context.state !== 'running') await context.resume();
      if (timer === undefined) timer = window.setInterval(tick, TIMER_MS);
      tick();
    },
    sfx(name, opts) {
      // Vor dem Nutzerklick keine verspätete Warteschlange für Transienten.
      if (!graph || !context || context.state !== 'running' || muted) return;
      const t = context.currentTime;
      if (t - (lastEffect.get(name) ?? -Infinity) < 0.055) return;
      lastEffect.set(name, t);
      playEffect(graph.synth, graph.sfx, name, t + 0.008, opts);
    },
    music(track) { wanted = track; tick(); },
    ambience(name, gain = 1) {
      const next = unit(gain);
      if (scene === name && sceneGain === next) return;
      scene = name;
      sceneGain = next;
      beds?.scene(scene, sceneGain);
    },
    setWind(intensity) {
      const next = unit(intensity);
      if (wind === next) return;
      wind = next;
      beds?.wind(wind);
    },
    setLowpass(amount) {
      const next = unit(amount);
      if (next === lowpass) return;
      lowpass = next;
      if (graph && context) glide(graph.low.frequency, cutoff(lowpass), context.currentTime, 0.09);
    },
    setMuted(m) {
      if (m === muted) return;
      muted = m;
      if (graph && context) glide(graph.master.gain, muted ? 0 : 0.78, context.currentTime, 0.14);
    },
    get muted() { return muted; },
  };
}
