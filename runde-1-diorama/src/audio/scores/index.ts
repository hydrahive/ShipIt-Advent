import type { MusicTrack } from '../../core/types';
import type { Score } from '../score';

import { chapel, desk, gramophone } from './stille-nacht';

import { village, workshop } from './o-tannenbaum';
import { finale, sleigh } from './jingle-bells';
export const scores: Partial<Record<MusicTrack, Score>> = { desk, chapel, gramophone, village, workshop, sleigh, finale };
