import { test } from 'vitest';
import { G9_U01_U03_TEMPLATES } from '../../src/practice/templates/g9-u01-u03';
import { G9_U04_U08_TEMPLATES } from '../../src/practice/templates/g9-u04-u08';
import { G9_U09_U13_TEMPLATES } from '../../src/practice/templates/g9-u09-u13';
import { G9_U14_U18_TEMPLATES } from '../../src/practice/templates/g9-u14-u18';
import type { QuestionTemplate } from '../../src/practice/templates/types';

test('analyze g9 structure', () => {
  const all: QuestionTemplate[] = [...G9_U01_U03_TEMPLATES, ...G9_U04_U08_TEMPLATES, ...G9_U09_U13_TEMPLATES, ...G9_U14_U18_TEMPLATES];
  let other = 0, match = 0, order = 0, multi = 0, entry = 0, fourOpt = 0, twoOpt = 0, otherCount = 0, noOpt = 0, code = 0;
  const cats: Record<string, number> = {};
  for (const t of all) {
    const p = t.prompt;
    const entryFlag = Boolean(t.format?.entry || t.format?.time || t.format?.symbolic || t.format?.polynomial || t.format?.factored || t.format?.inequality || t.format?.ratio || t.format?.scientific);
    if (t.shuffle) order++;
    if (t.multi) multi++;
    if (/შეუსაბამე/.test(p)) match++;
    if (/დაალაგე/.test(p)) order++;
    if (/მონიშნე ყველა|აირჩიე ყველა/.test(p)) multi++;
    if (entryFlag) entry++;
    const opts = t.options ? t.options({} as never) : null;
    if (opts) {
      if (opts.some((o) => String(o) === 'სხვა')) other++;
      if (opts.length === 2) twoOpt++;
      if (opts.length >= 4) fourOpt++;
    } else if (!t.format?.entry) noOpt++;
    const cat = Object.keys(t.format ?? {}).join(',') + '|' + (t.options ? 'opts' : 'noopts') + '|' + (t.questionType ?? '');
    cats[cat] = (cats[cat] ?? 0) + 1;
  }
  console.log({ total: all.length, other, match, order, multi, entry, fourOpt, twoOpt, noOpt });
  console.log(cats);
  console.log('sample matching templates:');
  for (const t of all.filter((x) => /შეუსაბამე/.test(x.prompt)).slice(0, 3)) {
    console.log(t.id, '|', t.prompt.slice(0, 200), '|', String(t.answer({} as never)).slice(0, 120), '|', t.options ? t.options({} as never) : null);
  }
});
