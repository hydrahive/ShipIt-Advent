import type { MusicTrack } from '../../core/types';
import type { Score } from '../score';
import { finale, sleigh } from './jingle-bells';
import { bakery } from './kling-gloeckchen';
import { village, workshop } from './o-tannenbaum';
import { chapel, desk, gramophone } from './stille-nacht';

// Je eine kurze Pause zwischen den beiden Celesta-Partituren.
const second = desk.duration + 1.4;
const livingroom: Score = {
  duration: second + workshop.duration + 1.4,
  events: [...desk.events, ...workshop.events.map(event => ({ ...event, at: event.at + second }))],
};

export const scores: Record<MusicTrack, Score> = {
  desk, village, bakery, livingroom, workshop, chapel, sleigh, finale, gramophone,
};
