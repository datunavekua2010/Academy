import { getSubtopic, getTopic } from '../practice/curriculum';
import { TEMPLATE_REGISTRY } from '../practice/templates/catalog';
import { subtopicKey, type GradeId, type SubtopicRef } from '../practice/types';
import type { Attempt } from '../practice/store';

/** Subtopic IDs are a coarse skill proxy, not a claim of official curriculum alignment. */
export type SkillStatus = 'insufficient' | 'developing' | 'demonstrated' | 'revision';
export type SkillEvidence = {
  ref: SubtopicRef; key: string; title: string; total: number; correct: number;
  recentTotal: number; recentCorrect: number; previousTotal: number; previousCorrect: number; sessions: number; templateCount: number;
  hintCount: number; hintsKnown: number; questionTypes: {type:string; total:number; correct:number}[]; difficulties: number[]; lastAt: string; status: SkillStatus;
  repeatedErrors: { templateId: string; count: number }[];
};
type Observation = { session: string; question: string; template: string; correct: boolean; at: string; hintUsed?: boolean; type?: string; difficulty?: number };
const validDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(value) && Number.isFinite(Date.parse(value));

/** Only compatible, unambiguous saved answers count. Client-scored, not verified mastery. */
export function buildSkillEvidence(attempts: readonly Attempt[], now = Date.now()): SkillEvidence[] {
  const groups = new Map<string, {ref: SubtopicRef; observations: Observation[]}>();
  const seenSessions = new Set<string>();
  for (const attempt of attempts) {
    if (!attempt || typeof attempt.id !== 'string' || !attempt.id || seenSessions.has(attempt.id) || !attempt.ref || !Number.isInteger(attempt.ref.grade) || attempt.ref.grade < 1 || attempt.ref.grade > 8 || typeof attempt.ref.topicId !== 'string' || typeof attempt.ref.subtopicId !== 'string' || !Array.isArray(attempt.answers)) continue;
    const ref = attempt.ref;
    if (!getTopic(ref.grade, ref.topicId) || !getSubtopic(ref.grade, ref.topicId, ref.subtopicId)) continue;
    seenSessions.add(attempt.id);
    const key = subtopicKey(ref);
    const group = groups.get(key) ?? {ref, observations: []};
    const entries = new Map<string, typeof attempt.answers>();
    for (const answer of attempt.answers) {
      if (!answer || typeof answer.questionId !== 'string') continue;
      entries.set(answer.questionId, [...(entries.get(answer.questionId) ?? []), answer]);
    }
    for (const [id, answers] of entries) {
      const first = answers[0];
      if (!first || typeof first.correct !== 'boolean' || typeof first.choice !== 'string' || !validDate(first.at) || answers.some(a => a.correct !== first.correct || a.choice !== first.choice || a.at !== first.at || a.hintUsed !== first.hintUsed)) continue;
      const match = /^([^~]+)~(\d+)$/.exec(id);
      const template = match && TEMPLATE_REGISTRY.byId(match[1]);
      if (!template || template.grade !== ref.grade || template.topicId !== ref.topicId || template.subtopicId !== ref.subtopicId) continue;
      group.observations.push({session: attempt.id, question: id, template: template.id, correct: first.correct, at: first.at, ...(template.questionType !== undefined ? {type:`type-${template.questionType}`} : template.interactionType ? {type:template.interactionType} : {}), ...(template.difficulty ? {difficulty:template.difficulty} : {}), ...(typeof first.hintUsed === 'boolean' ? {hintUsed: first.hintUsed} : {})});
    }
    groups.set(key, group);
  }
  return [...groups.entries()].flatMap(([key, group]) => {
    const ref = group.ref;
    const observations = group.observations.sort((a,b) => Date.parse(a.at) - Date.parse(b.at) || a.session.localeCompare(b.session) || a.question.localeCompare(b.question));
    if (!observations.length) return [];
    const recent = observations.slice(-10), total = observations.length, correct = observations.filter(o=>o.correct).length;
    const recentCorrect = recent.filter(o=>o.correct).length;
    const previous = observations.slice(-20,-10), previousCorrect = previous.filter(o=>o.correct).length;
    const sessions = new Set(observations.map(o=>o.session)).size, templateCount = new Set(observations.map(o=>o.template)).size;
    const enough = total >= 8 && sessions >= 2 && templateCount >= 2;
    // When recent hints are recorded, assisted success alone is not independent evidence.
    const assisted = recent.filter(o=>o.hintUsed===true).length;
    const independent = recent.filter(o=>o.correct && o.hintUsed===false).length;
    const assistanceUnclear = assisted >= 3 && independent < 3;
    const strong = enough && !assistanceUnclear && correct / total >= .7 && recent.length >= 5 && recentCorrect / recent.length >= .8;
    const old = now - Date.parse(observations[observations.length-1].at) > 60 * 86400000;
    const status: SkillStatus = !enough || assistanceUnclear ? 'insufficient' : strong ? (old ? 'revision' : 'demonstrated') : 'developing';
    const errors = new Map<string,number>();
    for (const o of observations.filter(o=>!o.correct)) errors.set(o.template, (errors.get(o.template) ?? 0)+1);
    return [{ref, key, title:getSubtopic(ref.grade,ref.topicId,ref.subtopicId)!.title, total, correct, recentTotal:recent.length, recentCorrect, previousTotal:previous.length, previousCorrect, sessions, templateCount, questionTypes:[...new Set(observations.flatMap(o=>o.type?[o.type]:[]))].map(type=>({type,total:observations.filter(o=>o.type===type).length,correct:observations.filter(o=>o.type===type&&o.correct).length})), difficulties:[...new Set(observations.flatMap(o=>o.difficulty?[o.difficulty]:[]))].sort(), hintsKnown:observations.filter(o=>o.hintUsed !== undefined).length, hintCount:observations.filter(o=>o.hintUsed === true).length, lastAt:observations[observations.length-1].at, status, repeatedErrors:[...errors].filter(([,count])=>count>=2).map(([templateId,count])=>({templateId,count}))}];
  });
}

export function skillRef(grade: number, topicId: string, subtopicId: string): SubtopicRef | null {
  if (!Number.isInteger(grade) || grade<1 || grade>8 || !getSubtopic(grade as GradeId,topicId,subtopicId)) return null;
  return {grade:grade as GradeId,topicId,subtopicId};
}
