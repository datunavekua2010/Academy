import { LESSON_CATALOG } from '../catalogData';
import { GRADE8_LESSON_TOPICS } from '../grade8Schedule';
import { GRADE9_LESSON_TOPICS } from '../grade9Schedule';
import type { ExploreTool, Lesson } from '../types';

/**
 * ZIP exploration widgets for Grades 3–9, extending the Grade 1 (hand-
 * authored) and Grade 2 (mapped in g2-redesign.ts) placements to the
 * remaining grades wherever the topic fits: place-value/rounding units
 * get the base-ten lab, negative-number/coordinate-axis units get the
 * number line, pattern/sequence units get the pattern lab, and early
 * Grade 3 counting-to-20 lessons get the ten-frame. The widget is
 * attached beside the first explanation page (interactive /
 * additionalInteractives) — lesson questions and scoring are untouched.
 * Grades 1–2 keep their existing placements and are skipped here.
 */

export type ZipWidgetId = 'zip-ten-frame' | 'zip-base-ten' | 'zip-number-line' | 'zip-pattern';

export const ZIP_ALL_GRADES_WIDGETS: Record<ZipWidgetId, { title: string; prompt: string }> = {
  'zip-ten-frame': { title: 'ათიანი ჩარჩო', prompt: 'შეეხე წერტილებს, დაითვალე ისინი და ნახე, რამდენი აკლია ათიანამდე.' },
  'zip-base-ten': {
    title: 'ათეულები და ერთეულები',
    prompt: 'ააგე რიცხვი ასეულებით, ათეულებით და ერთეულებით. ნახე, როგორ იწერება და კითხულდება რიცხვი.',
  },
  'zip-number-line': { title: 'რიცხვითი ღერძი', prompt: 'გადაადგილდი ნახტომებით წინ და უკან და დააკვირდი, როგორ იცვლება რიცხვი.' },
  'zip-pattern': { title: 'ნიმუში და წესი', prompt: 'გააგრძელე ნიმუში და გამოიცანი, რა წესით იცვლება ყოველი მომდევნო ელემენტი.' },
};

const zipTool = (id: ZipWidgetId): ExploreTool =>
  id === 'zip-ten-frame'
    ? { tool: 'zip-ten-frame' }
    : id === 'zip-base-ten'
      ? { tool: 'zip-base-ten' }
      : id === 'zip-number-line'
        ? { tool: 'zip-number-line' }
        : { tool: 'zip-pattern' };

export interface ZipEntryInfo {
  grade: number;
  topic: string;
  unit: string;
  title: string;
}

/** Pick the ZIP widget for a catalog entry, or null when none fits. */
export function pickZipWidget(e: ZipEntryInfo): ZipWidgetId | null {
  const all = `${e.topic} ${e.unit} ${e.title}`.toLowerCase();
  const ul = `${e.unit} ${e.title}`.toLowerCase();
  if (
    e.grade <= 6 &&
    (/ნიმუშ|კანონზომიერ|pattern/.test(ul) || (/მიმდევრობ/.test(ul) && /ფორმ|ფიგურ|ფერ|shape|figure/.test(ul)))
  ) {
    return 'zip-pattern';
  }
  if (
    e.grade <= 8 &&
    (/უარყოფით|negative|integer/.test(all) ||
      /კოორდინატ|coordinate|ღერძ|number.?line/.test(ul) ||
      /რიცხვ.*წრფ|წრფ.*რიცხვ/.test(ul) ||
      (e.grade <= 5 && /მიმდევრობ/.test(ul) && /ლუწი|გაყოფ|წყვილ|სხივ|position|positioning/.test(ul)))
  ) {
    return 'zip-number-line';
  }
  if (
    e.grade >= 3 &&
    e.grade <= 6 &&
    /თანრიგ|ათეული|ასეული|ათასი|მილიონ|დამრგვალ|ადგილ.*მნიშვნელობ|მნიშვნელობ.*ადგილ|place.?value|rounding/.test(ul)
  ) {
    return 'zip-base-ten';
  }
  if (e.grade === 3 && /ოცამდე|ათამდე|რიცხვის შედგენ/.test(ul)) {
    return 'zip-ten-frame';
  }
  return null;
}

const pad = (n: number): string => String(n).padStart(2, '0');

const ENTRY_BY_ID: Record<string, ZipEntryInfo> = {};
for (const g of LESSON_CATALOG) {
  if (g.grade === 8 || g.grade === 9) continue;
  for (const topic of g.topics) {
    for (const unit of topic.units) {
      unit.lessons.forEach((title, i) => {
        ENTRY_BY_ID[`g${g.grade}-u${pad(unit.number)}-l${i + 1}`] = {
          grade: g.grade,
          topic: topic.title,
          unit: unit.title,
          title,
        };
      });
    }
  }
}
for (const topic of [...GRADE8_LESSON_TOPICS, ...GRADE9_LESSON_TOPICS]) {
  for (const unit of topic.units) {
    for (const lesson of unit.lessons) {
      ENTRY_BY_ID[lesson.id] = { grade: lesson.grade, topic: topic.title, unit: unit.title, title: lesson.title };
    }
  }
}

/** Attach the fitting ZIP widget beside the first explanation page. */
export function withZipWidgets(lesson: Lesson): Lesson {
  const entry = ENTRY_BY_ID[lesson.id];
  if (!entry || entry.grade < 3) return lesson;
  const widget = pickZipWidget(entry);
  if (!widget) return lesson;

  const explainIndex = lesson.activities.findIndex((a) => a.kind === 'explain');
  if (explainIndex < 0) return lesson;

  const explain = lesson.activities[explainIndex];
  if (explain.kind !== 'explain') return lesson;
  const existing = [explain.interactive, ...(explain.additionalInteractives ?? [])].filter(Boolean);
  if (existing.some((t) => t?.tool?.tool.startsWith('zip-'))) return lesson;

  const tool = { ...ZIP_ALL_GRADES_WIDGETS[widget], tool: zipTool(widget) };
  const activities = lesson.activities.slice();
  activities[explainIndex] = explain.interactive
    ? { ...explain, additionalInteractives: [tool, ...(explain.additionalInteractives ?? [])] }
    : { ...explain, interactive: tool };
  return { ...lesson, activities };
}
