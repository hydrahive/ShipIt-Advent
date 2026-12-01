import type { MusicTrack } from '../../core/types';
import type { Score } from '../score';

import { chapel, desk, gramophone } from './stille-nacht';

export const scores: Partial<Record<MusicTrack, Score>> = { desk, chapel, gramophone };
