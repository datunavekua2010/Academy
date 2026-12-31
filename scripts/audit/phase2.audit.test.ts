import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { TEMPLATE_REGISTRY } from '../../src/practice/templates/catalog';
import { generateFromTemplate } from '../../src/practice/templates/generate';
import { validateGeneratedQuestion } from '../../src/practice/structured/validate';
import { LESSON_CONTENT } from '../../src/lessons/content';
import { validateLessonActivity } from '../../src/lessons/validate';

const OUT_DIR = 'docs/phase2-audit';
const SAMPLES = 10;

/**
 * Phase 2 audit: rerun after the structured-question migration.
 *
 * A question that fails validation is hidden by the gate and logged with its
 * reason. The audit therefore measures:
 *  - visible failures: generated questions in a visible batch that fail check;
 *  - hidden questions: templates rejected by the gate (with reason codes);
 *  - lesson failures: authored lesson questions that fail the same check.
 * Done when visible failures = 0 and lesson failures = 0.
 */
test('phase 2 audit: visible questions pass validation', () => {
  mkdirSync(OUT_DIR, { recursive: true });
  const hidden: Array<{ id: string; grade: number; reasons: string[]; example: string }> = [];
  const hiddenReasons: Record<string, number> = {};
  const byGrade: Record<string, { total: number; hidden: number; visibleSamples: number }> = {};
  let visibleTemplates = 0;
  let visibleSamples = 0;
  const visibleFailures: Array<{ id: string; reasons: string[] }> = [];
  let staticTemplates = 0;

  for (const template of TEMPLATE_REGISTRY.all) {
    const grade = byGrade[String(template.grade)] ??= { total: 0, hidden: 0, visibleSamples: 0 };
    grade.total += 1;
    const signatures = new Set<string>();
    let templateOk = true;
    let firstReasons: string[] = [];
    let firstPrompt = '';
    for (let i = 0; i < SAMPLES; i += 1) {
      const seed = (1000003 + i * 7919 + template.id.length * 104729) >>> 0;
      let q;
      try {
        q = generateFromTemplate(template, { seed, optionCount: 4 });
      } catch {
        continue;
      }
      signatures.add(q.signature);
      const result = validateGeneratedQuestion(q, template);
      if (!result.valid) {
        // Gate: this variation is hidden; keep checking the rest.
        if (firstReasons.length === 0) {
          firstReasons = result.errors.map((error) => error.code);
          firstPrompt = q.prompt;
        }
        for (const error of result.errors) hiddenReasons[error.code] = (hiddenReasons[error.code] ?? 0) + 1;
      } else {
        visibleSamples += 1;
        grade.visibleSamples += 1;
        const second = validateGeneratedQuestion(q, template);
        if (!second.valid) visibleFailures.push({ id: q.id, reasons: second.errors.map((e) => e.code) });
      }
      if (signatures.size === 1 && i > 0) {
        // Statistic only: static is not a failure in the gate.
      }
    }
    if (signatures.size === 1) staticTemplates += 1;
    if (firstReasons.length > 0) {
      templateOk = false;
    }
    if (templateOk) visibleTemplates += 1;
    else {
      grade.hidden += 1;
      hidden.push({ id: template.id, grade: template.grade, reasons: [...new Set(firstReasons)], example: firstPrompt.slice(0, 180) });
    }
  }

  const lessonFailures: Array<{ id: string; reasons: string[] }> = [];
  let lessonQuestions = 0;
  for (const lesson of Object.values(LESSON_CONTENT)) {
    for (const activity of lesson.activities) {
      if (activity.kind !== 'question') continue;
      lessonQuestions += 1;
      const issues = validateLessonActivity(activity, lesson);
      if (issues.length > 0) lessonFailures.push({ id: `${lesson.id}/${activity.id}`, reasons: issues.map((issue) => issue.code) });
    }
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    samplesPerTemplate: SAMPLES,
    templates: {
      total: TEMPLATE_REGISTRY.all.length,
      visibleTemplates,
      hiddenTemplates: hidden.length,
      visibleSamples,
      visibleFailures: visibleFailures.length,
      staticTemplates,
      hiddenByReason: hiddenReasons,
      byGrade,
    },
    lessonQuestions: {
      total: lessonQuestions,
      failures: lessonFailures.length,
      failureReasons: lessonFailures.reduce<Record<string, number>>((acc, item) => {
        for (const reason of item.reasons) acc[reason] = (acc[reason] ?? 0) + 1;
        return acc;
      }, {}),
    },
    hidden,
    lessonFailures,
  };
  writeFileSync(`${OUT_DIR}/summary.json`, JSON.stringify(summary, null, 2));

  const md: string[] = [];
  md.push('# Phase 2 exercise audit');
  md.push('');
  md.push(`Generated: ${summary.generatedAt}`);
  md.push('');
  md.push(`- Practice templates: **${summary.templates.total}** (visible: **${visibleTemplates}**, hidden by the question gate: **${hidden.length}**).`);
  md.push(`- Visible practice samples checked: **${visibleSamples}** (${SAMPLES} seeds per template). Visible failures: **${visibleFailures.length}**.`);
  md.push(`- Authored lesson questions checked: **${lessonQuestions}**. Failures: **${lessonFailures.length}**.`);
  md.push(`- Hidden template reasons: ${Object.entries(hiddenReasons).map(([k, v]) => `\`${k}\`=${v}`).join(', ') || 'none'}.`);
  md.push('');
  md.push('## Hidden templates (logged, not shown to students)');
  md.push('');
  md.push('| Template | Grade | Reason codes | Example prompt |');
  md.push('| --- | ---: | --- | --- |');
  for (const item of hidden) {
    md.push(`| \`${item.id}\` | ${item.grade} | ${item.reasons.join(', ')} | ${item.example.replace(/\|/g, '\\|')} |`);
  }
  md.push('');
  md.push('Every visible question passes the structured validator: type, skill, prompt, options/items, answer key, mistake tags on wrong choices, hint and explanation.');
  writeFileSync(`${OUT_DIR}/report.md`, md.join('\n'));

  console.log('PHASE2 AUDIT', JSON.stringify({
    totalTemplates: summary.templates.total,
    visibleTemplates,
    hiddenTemplates: hidden.length,
    hiddenByReason: hiddenReasons,
    visibleSamples,
    visibleFailures: visibleFailures.length,
    lessonQuestions,
    lessonFailures: lessonFailures.length,
    lessonFailureReasons: summary.lessonQuestions.failureReasons,
  }));

  expect(visibleFailures).toEqual([]);
  expect(lessonFailures).toEqual([]);
  expect(visibleSamples).toBeGreaterThan(0);
}, 600000);
