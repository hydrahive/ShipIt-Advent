import type { MusicTrack } from '../../core/types';
import type { Score } from '../score';
import { finale, sleigh } from './jingle-bells';
import { bakery, livingroom } from './kling-gloeckchen';
import { village, workshop } from './o-tannenbaum';
import { chapel, desk, gramophone } from './stille-nacht';

export const scores: Record<MusicTrack, Score> = {
  desk, village, bakery, livingroom, workshop, chapel, sleigh, finale, gramophone,
};
