import { generateQuestion } from '../../practice/generator';
import type { Activity, QuestionActivity } from '../types';
import { GRADE1_PRACTICE, type FoundationSkill } from '../grade1Foundations';
import { choice, numeric } from './g1-foundation-helpers';

/** A conceptual screen may have multiple short, individually answered tasks. */
export function screen(number: number, ...activities: Activity[]): Activity[] {
  return activities.map((activity) => ({ ...activity, screen: number }));
}

/** Reuse an explicitly selected, text-only bank template without discarding pictures or changing its key. */
export function bank(id: string, skill: FoundationSkill, templateId: string, seed: number, stage: 'practice' | 'check' = 'check'): QuestionActivity {
  const ref = GRADE1_PRACTICE[skill];
  const item = generateQuestion(ref, seed, { templateId });
  if (!item || item.grade !== ref.grade || item.topicId !== ref.topicId || item.subtopicId !== ref.subtopicId || item.pictures?.length || item.interaction) throw new Error(`Unsupported bank question ${templateId}`);
  const hints = stage === 'check' ? [] : ['დააკვირდი და სცადე კიდევ ერთხელ.'];
  const visual = item.visual ? { type: 'bank-text' as const, text: item.visual, ...(item.clocks?.length ? { clocks: item.clocks } : {}) } : undefined;
  if (item.answerMode === 'number' && Number.isFinite(Number(item.answer))) return { ...numeric(id, stage, item.prompt, Number(item.answer), item.explanation, hints, skill, visual), sourceTemplateId: templateId, sourceSeed: seed };
  if ((item.answerMode === 'choice' || !item.answerMode) && item.options.includes(item.answer)) return { ...choice(id, stage, item.prompt, item.options, item.options.indexOf(item.answer), item.explanation, hints, skill, visual), sourceTemplateId: templateId, sourceSeed: seed };
  throw new Error(`Unsupported bank answer ${templateId}`);
}
