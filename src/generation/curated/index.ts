import type { CuratedItem } from '../types';
import { ITEMS as EASY } from './easy';
import { ITEMS as MEDIUM } from './medium';
import { ITEMS as HARD } from './hard';
import { ITEMS as EXPERT } from './expert';
import { ITEMS as EXTREME } from './extreme';

export const CURATED: CuratedItem[] = [...EASY, ...MEDIUM, ...HARD, ...EXPERT, ...EXTREME];
