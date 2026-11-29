import type { Template } from '../template';
import { EASY_TEMPLATES } from './easy';
import { MEDIUM_TEMPLATES } from './medium';
import { HARD_TEMPLATES } from './hard';
import { EXPERT_TEMPLATES } from './expert';
import { EXTREME_TEMPLATES } from './extreme';

export const TEMPLATES: Template[] = [
  ...EASY_TEMPLATES,
  ...MEDIUM_TEMPLATES,
  ...HARD_TEMPLATES,
  ...EXPERT_TEMPLATES,
  ...EXTREME_TEMPLATES,
];
