import type { Audio, MusicTrack, SfxName } from '../core/types';
import { createBeds, glide } from './ambience';
import { createMusicFiles, gameTracks } from './files';
import { createGraph, cutoff } from './graph';
import { playNote, scheduleWindow, trackInput, type Score } from './score';
import { scores } from './scores';
import { playEffect, type RoomSfxName } from './sfx';
import { unit } from './synth';

const FADE = 1.2;
const LOOKAHEAD = 0.18;
const TIMER_MS = 40;

type Layer = ReturnType<typeof trackInput> & { score: Score; buffer?: AudioBuffer; start: number; cursor: number; end: number };

type RoomAudio = Audio & { roomSfx(name: RoomSfxName): void };

export function createAudio(): RoomAudio {
  let muted = false;
  let lowpass = 0;
  let wind = 0;
  let scene: Parameters<Audio['ambience']>[0] = 'none';
  let sceneGain = 0;
  let wanted: MusicTrack | undefined;
  let active: MusicTrack | undefined;
  let files: ReturnType<typeof createMusicFiles> | undefined;
  let layer: Layer | undefined;
  let context: AudioContext | undefined;
  let graph: ReturnType<typeof createGraph> | undefined;
  let beds: ReturnType<typeof createBeds> | undefined;
  let timer: number | undefined;
  const retiring: Layer[] = [];
  const synthOnly = new URLSearchParams(window.location.search).get('musik') === 'synth';
  Object.defineProperty(window, '__R2_AUDIO__', {
    configurable: true,
    get: () => ({
      ...(files?.status() ?? { loaded: [], failed: [] }),
      active: active ?? null,
      fallback: Boolean(layer && !layer.buffer),
    }),
  });
  const lastEffect = new Map<SfxName | RoomSfxName, number>();

  function tick() {
    if (!context || context.state !== 'running' || !graph) return;
    const t = context.currentTime;
    const buffer = wanted && wanted !== 'gramophone' ? files?.get(wanted) : undefined;
    if (wanted && (wanted !== active || buffer !== layer?.buffer)) {
      const score = scores[wanted];
      const start = t + 0.025;
      if (layer) {
        layer.end = start + FADE;
        glide(layer.gain.gain, 0, start, FADE);
        retiring.push(layer);
      }
      // Der Bus gehört der einzelnen Schicht und bleibt beim Crossfade unverändert.
      const inRoom = wanted === 'livingroom' || wanted === 'desk';
      const input = trackInput(context, inRoom ? graph.outsideMusic : graph.music, score);
      input.gain.gain.value = 0;
      // MP3s sind auf etwa –18 LUFS normalisiert; die Partituren sind von sich aus leiser.
      const level = buffer ? (inRoom ? .25 : .30) : (inRoom ? .32 : 1);
      glide(input.gain.gain, level * (wanted === gameTracks.simon ? .35 : 1), start, layer ? FADE : 0.24);
      let source: AudioBufferSourceNode | undefined;
      if (buffer) {
        source = context.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(input.gain);
        source.start(start);
      }
      layer = { ...input, score, buffer, start, cursor: start, end: Infinity,
        dispose() { source?.stop(); source?.disconnect(); input.dispose(); } };
      active = wanted;
    }
    for (let i = retiring.length - 1; i >= 0; i--) {
      if (retiring[i].end <= t) retiring.splice(i, 1)[0].dispose();
    }
    for (const voice of layer ? [...retiring, layer] : retiring) {
      const from = Math.max(voice.cursor, t);
      const to = Math.min(t + LOOKAHEAD, voice.end);
      if (to > from) {
        if (!voice.buffer) scheduleWindow(voice.score, graph.synth, voice.gain, voice.start, from, to);
        else if (voice.score.gramophone) {
          // Oberflächenrauschen läuft unabhängig vom Musikpuffer im selben Filterpfad.
          playNote(graph.synth, voice.gain, from, { voice: 'crackle', note: 0, at: 0, length: 0.85, level: 0.12 });
          voice.cursor = from + 0.82;
          continue;
        }
        voice.cursor = to;
      }
    }
  }

  function music(track: MusicTrack) {
    wanted = track;
    tick();
  }

  function sfx(name: SfxName | RoomSfxName, opts?: Parameters<Audio['sfx']>[1]) {
    // Vor dem Nutzerklick keine verspätete Warteschlange für Transienten.
    if (!graph || !context || context.state !== 'running' || muted) return;
    const t = context.currentTime;
    if (t - (lastEffect.get(name) ?? -Infinity) < 0.055) return;
    lastEffect.set(name, t);
    playEffect(graph.synth, graph.sfx, name, t + 0.008, opts);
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
      if (timer === undefined) {
        if (!synthOnly) {
          files = createMusicFiles(context);
          void files.preload();
        }
        timer = window.setInterval(tick, TIMER_MS);
      }
      tick();
    },
    sfx,
    roomSfx: name => sfx(name),
    music,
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
      if (graph && context) glide(graph.outsideLowpass.frequency, cutoff(lowpass), context.currentTime, 0.09);
    },
    setMuted(m) {
      if (m === muted) return;
      muted = m;
      if (graph && context) glide(graph.master.gain, muted ? 0 : 0.78, context.currentTime, 0.14);
    },
    get muted() { return muted; },
  };
}
