import type { Question } from '../types';
import type { QuestionTemplate } from '../templates/types';
import { validateGeneratedQuestion } from './validate';
import type { ValidationIssue } from './types';

/**
 * Question gate: every practice question passes this check before a student
 * sees it. A rejected question is hidden and the reason is logged with the
 * template id, skill and issue codes (no student identity).
 */

export interface RejectedQuestion {
  at: string;
  templateId: string;
  grade: number;
  topicId: string;
  subtopicId: string;
  issues: ValidationIssue[];
  prompt: string;
}

const MAX_LOG = 500;
const log: RejectedQuestion[] = [];
const warned = new Set<string>();
/** Validation result cache for identical generated content (static/small templates). */
const checked = new Map<string, ValidationIssue[]>();
const MAX_CACHE = 10_000;

function sink(): RejectedQuestion[] {
  const holder = globalThis as typeof globalThis & { __axiomQuestionRejections?: RejectedQuestion[] };
  return (holder.__axiomQuestionRejections ??= []);
}

export function recordRejection(question: Question, issues: ValidationIssue[], templateId = question.id): void {
  if (issues.length === 0) return;
  const entry: RejectedQuestion = {
    at: new Date().toISOString(),
    templateId: templateId.split('~')[0] ?? templateId,
    grade: question.grade,
    topicId: question.topicId,
    subtopicId: question.subtopicId,
    issues,
    prompt: question.prompt.slice(0, 160),
  };
  const list = sink();
  if (log.length >= MAX_LOG) log.shift();
  log.push(entry);
  if (list.length >= MAX_LOG) list.shift();
  list.push(entry);
  // One concise line per template; full details stay in the log for tests/diagnostics.
  if (!warned.has(entry.templateId)) {
    warned.add(entry.templateId);
    console.warn(`[question-gate] hidden ${entry.templateId} (${entry.issues.map((issue) => issue.code).join(', ')})`);
  }
}

export function getRejectionLog(): RejectedQuestion[] {
  return [...log];
}

export function resetRejectionLog(): void {
  log.length = 0;
  warned.clear();
  checked.clear();
  sink().length = 0;
}

export function acceptPracticeQuestion(question: Question, template?: Pick<QuestionTemplate, 'subtopic' | 'structuredType'>): boolean {
  const templateId = (question as { templateId?: string }).templateId ?? question.id;
  const key = `${templateId}|${question.answerMode ?? ''}|${question.prompt}|${String(question.answer)}|${(question.options ?? []).join('\u0001')}|${(question.matchItems ?? []).join('\u0001')}|${template?.subtopic ?? ''}`;
  const cached = checked.get(key);
  if (cached) {
    if (cached.length === 0) return true;
    if (!warned.has(templateId)) recordRejection(question, cached, templateId);
    return false;
  }
  const result = validateGeneratedQuestion(question, template);
  if (checked.size >= MAX_CACHE) checked.clear();
  checked.set(key, result.valid ? [] : result.errors);
  if (result.valid) return true;
  if (!warned.has(templateId)) recordRejection(question, result.errors, templateId);
  return false;
}
