import { filter, hz, type Synth } from './synth';
import { playEffect } from './sfx';

export type Instrument = 'celesta' | 'pad' | 'glock' | 'pizz' | 'box' | 'choir' | 'reed';
export type Phrase = readonly (readonly [midi: number, beats: number])[]; // MIDI 0 = Pause
export interface Arrangement {
  bpm: number;
  meter: number;
  bars: readonly Phrase[];
  chords: readonly (readonly number[])[];
  lead: Instrument;
  backing: Instrument;
  pattern: 'sustain' | 'waltz' | 'pluck' | 'tutti';
  transpose?: number;
  bells?: boolean;
  gramophone?: boolean;
}

export interface Event {
  at: number;
  note: number;
  length: number;
  level: number;
  voice: Instrument | 'bells' | 'crackle';
}
export interface Score { duration: number; events: Event[]; gramophone?: boolean }

export function arrange(a: Arrangement): Score {
  const beat = 60 / a.bpm;
  const transpose = a.transpose ?? 0;
  const events: Event[] = [];
  const add = (at: number, note: number, length: number, level: number, voice: Event['voice']) => {
    events.push({ at: at * beat, note: note + transpose, length: length * beat, level, voice });
  };
  if (a.bars.length !== a.chords.length) throw new Error('Partitur: Takt- und Akkordzahl weichen ab');
  a.bars.forEach((bar, i) => {
    const start = i * a.meter;
    let t = 0;
    for (const [midi, length] of bar) {
      if (midi) {
        add(start + t, midi, length * (a.lead === 'choir' ? 0.995 : 0.96), 1, a.lead);
        if (a.pattern === 'tutti') add(start + t, midi + 12, 0.92 * length, 0.31, 'glock');
      }
      t += length;
    }
    if (t !== a.meter) throw new Error(`Partitur: Takt ${i + 1} hat ${t} statt ${a.meter} Schläge`);
    const [bass, ...upper] = a.chords[i];
    add(start, bass, a.pattern === 'sustain' ? a.meter : 0.90, 0.55, a.backing);
    if (a.pattern === 'sustain') {
      for (const n of upper) add(start, n, a.meter, 0.42, a.backing);
    } else {
      for (let k = 1; k < a.meter; k++) {
        if (a.pattern === 'waltz' || a.pattern === 'tutti') {
          for (const n of upper) add(start + k, n, 0.76, 0.38, a.backing);
        } else {
          add(start + k, upper[(k - 1) % upper.length], 0.76, 0.49, a.backing);
        }
      }
    }
    if (a.bells) add(start + 0.5, 0, 0, 0.21, 'bells');
    if (a.gramophone) {
      add(start, 0, a.meter, 0.12, 'crackle');
      add(start + 0.75 + i % 3 * 0.25, 0, 0.082, 0.19, 'crackle');
    }
  });
  return { duration: a.bars.length * a.meter * beat, events: events.sort((x, y) => x.at - y.at), gramophone: a.gramophone };
}

export function trackInput(ctx: BaseAudioContext, out: AudioNode, score: Score) {
  const gain = ctx.createGain();
  if (score.gramophone) {
    const high = filter(ctx, 'highpass', 280, 0.7);
    const low = filter(ctx, 'lowpass', 2750, 0.9);
    gain.connect(high).connect(low).connect(out);
    return { gain, dispose() { gain.disconnect(); high.disconnect(); low.disconnect(); } };
  }
  gain.connect(out);
  return { gain, dispose() { gain.disconnect(); } };
}

function sing(s: Synth, out: AudioNode, t: number, len: number, f: number, v: number) {
  // „Ooh“: parallele Formanten über einer weichen Stimme mit kleiner Schwebung.
  const bands = [[310, 3.2, 0.83], [840, 4.5, 0.36], [2310, 5.2, 0.17]] as const;
  for (const [frequency, q, weight] of bands) {
    const formant = filter(s.ctx, 'bandpass', frequency, q);
    formant.connect(out);
    s.tone(formant, t, len, v * weight, f, { wave: 'sawtooth', attack: 0.11, sustain: 0.82 });
    s.tone(formant, t, len, v * weight * 0.65, f * 1.003, { wave: 'triangle', attack: 0.14, sustain: 0.77 });
    const cleanup = s.ctx.createConstantSource();
    cleanup.onended = () => formant.disconnect();
    cleanup.start(t);
    cleanup.stop(t + len + 0.04);
  }
  s.tone(out, t, len, v * 0.38, f, { attack: 0.095, sustain: 0.73 });
}

export function playNote(s: Synth, out: AudioNode, t: number, e: Event) {
  const f = hz(e.note), d = e.length, v = e.level;
  switch (e.voice) {
    case 'celesta':
      s.tone(out, t, Math.min(1.05, d + 0.14), v * 0.22, f, { fm: 0.21, ratio: 2.01 });
      s.tone(out, t, Math.min(0.32, d), v * 0.031, f * 3.01);
      break;
    case 'pad':
      s.tone(out, t, d + 0.15, v * 0.073, f, { wave: 'triangle', attack: 0.19, sustain: 0.79 });
      s.tone(out, t, d + 0.13, v * 0.032, f * 2.004, { attack: 0.22, sustain: 0.74 });
      break;
    case 'pizz':
      s.tone(out, t, Math.min(d, 0.34), v * 0.16, f, { wave: 'triangle', fm: 0.08, sustain: 0.12 });
      break;
    case 'glock':
      s.tone(out, t, Math.min(0.8, d + 0.17), v * 0.20, f, { fm: 0.35, ratio: 2.76 });
      s.tone(out, t, Math.min(0.2, d), v * 0.033, f * 4.05);
      break;
    case 'box':
      s.tone(out, t, Math.min(0.64, d + 0.11), v * 0.21, f, { fm: 0.19, ratio: 3.55 });
      s.burst(out, t, 0.045, v * 0.10, 4400);
      break;
    case 'choir': sing(s, out, t, d + 0.11, f, v * 0.24); break;
    case 'reed':
      s.tone(out, t, d + 0.07, v * 0.155, f, { wave: 'triangle', fm: 0.19, attack: 0.035, sustain: 0.68 });
      s.tone(out, t, d, v * 0.030, f * 2.005, { attack: 0.039, sustain: 0.55 });
      break;
    case 'bells': playEffect(s, out, 'sleighbells', t, { volume: v }); break;
    case 'crackle': s.burst(out, t, d, v, 2700, 1700, 0.75, 0.008, 'highpass'); break;
  }
}

// Dieselbe Loop-Zeitachse für Echtzeit und Offline. Halboffenes Intervall verhindert Doppelnoten;
// nach Hintergrund-Tab/Suspend wird nicht nachgeholt, sondern exakt in der Taktphase fortgesetzt.
export function scheduleWindow(score: Score, synth: Synth, out: AudioNode, start: number, from: number, to: number) {
  const firstLoop = Math.max(0, Math.floor((from - start) / score.duration));
  for (let loop = firstLoop; start + loop * score.duration < to; loop++) {
    const origin = start + loop * score.duration;
    for (const e of score.events) {
      const when = origin + e.at;
      if (when >= to) break;
      if (when >= from) playNote(synth, out, when, e);
    }
  }
}
