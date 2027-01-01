import { describe, expect, it } from 'vitest';
import { CURRICULUM } from '../src/practice/curriculum';
import { TEMPLATE_REGISTRY } from '../src/practice/templates/catalog';
import { CATALOG_TOPICS } from '../src/lessons/catalog';

const expectedCounts: Record<number, { topics: number; subunits: number; templates: number }> = {
  1: { topics: 16, subunits: 116, templates: 823 },
  2: { topics: 15, subunits: 142, templates: 1068 },
  3: { topics: 15, subunits: 112, templates: 764 },
  4: { topics: 18, subunits: 174, templates: 1241 },
  5: { topics: 19, subunits: 160, templates: 800 },
  6: { topics: 18, subunits: 160, templates: 1097 },
  7: { topics: 17, subunits: 137, templates: 822 },
  8: { topics: 16, subunits: 160, templates: 800 },
  9: { topics: 18, subunits: 180, templates: 900 },
};

const grade9MissingTemplates = [
  'g9-algebraic-identities-and-factorisation/u04-01',
  'g9-algebraic-identities-and-factorisation/u04-02',
  'g9-algebraic-identities-and-factorisation/u04-09',
  'g9-algebraic-identities-and-factorisation/u04-10',
  'g9-linear-equations/u05-02',
  'g9-linear-equations/u05-05',
  'g9-linear-equations/u05-06',
  'g9-linear-inequalities/u06-01',
  'g9-linear-inequalities/u06-05',
  'g9-linear-inequalities/u06-09',
  'g9-systems-of-linear-equations/u07-02',
  'g9-systems-of-linear-equations/u07-05',
  'g9-systems-of-linear-equations/u07-08',
  'g9-functions-and-coordinate-geometry/u08-01',
  'g9-functions-and-coordinate-geometry/u08-03',
  'g9-functions-and-coordinate-geometry/u08-04',
  'g9-functions-and-coordinate-geometry/u08-06',
  'g9-functions-and-coordinate-geometry/u08-07',
  'g9-functions-and-coordinate-geometry/u08-08',
  'g9-linear-functions-and-graphs/u09-03',
  'g9-linear-functions-and-graphs/u09-05',
  'g9-linear-functions-and-graphs/u09-10',
  'g9-polynomials-and-algebraic-fractions/u10-01',
  'g9-quadratic-expressions-and-equations/u11-01',
  'g9-quadratic-expressions-and-equations/u11-02',
  'g9-quadratic-expressions-and-equations/u11-04',
  'g9-sequences-and-patterns/u12-01',
  'g9-sequences-and-patterns/u12-03',
  'g9-sequences-and-patterns/u12-06',
  'g9-sequences-and-patterns/u12-07',
  'g9-sequences-and-patterns/u12-08',
  'g9-sequences-and-patterns/u12-10',
  'g9-ratios-proportions-and-percentages/u13-01',
  'g9-ratios-proportions-and-percentages/u13-03',
  'g9-ratios-proportions-and-percentages/u13-05',
  'g9-ratios-proportions-and-percentages/u13-08',
  'g9-plane-geometry-and-angles/u14-01',
  'g9-plane-geometry-and-angles/u14-02',
  'g9-plane-geometry-and-angles/u14-05',
  'g9-plane-geometry-and-angles/u14-07',
  'g9-plane-geometry-and-angles/u14-10',
  'g9-triangles-similarity-and-pythagoras/u15-03',
  'g9-triangles-similarity-and-pythagoras/u15-04',
  'g9-triangles-similarity-and-pythagoras/u15-08',
  'g9-triangles-similarity-and-pythagoras/u15-09',
  'g9-triangles-similarity-and-pythagoras/u15-10',
  'g9-circles-and-mensuration/u16-09',
  'g9-transformations-and-analytic-geometry/u17-02',
  'g9-transformations-and-analytic-geometry/u17-04',
  'g9-transformations-and-analytic-geometry/u17-07',
  'g9-statistics-probability-and-data-analysis/u18-01',
  'g9-statistics-probability-and-data-analysis/u18-06',
  'g9-statistics-probability-and-data-analysis/u18-10',
].sort();

describe('curriculum source registries', () => {
  it('contains nine grades, 8315 unique templates and no duplicate or orphan references', () => {
    expect(CURRICULUM.map((grade) => grade.grade)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const topicKeys = new Set<string>();
    const unitKeys = new Set<string>();
    const subunitUnits = new Map<string, string>();
    const topicCounts: Record<number, number> = {};
    const subunitCounts: Record<number, number> = {};

    for (const grade of CURRICULUM) {
      topicCounts[grade.grade] = grade.topics.length;
      subunitCounts[grade.grade] = 0;
      for (const topic of grade.topics) {
        const topicKey = `${grade.grade}/${topic.id}`;
        expect(topicKeys.has(topicKey)).toBe(false);
        topicKeys.add(topicKey);
        for (const unit of topic.units) {
          const unitKey = `${topicKey}/${unit.id}`;
          expect(unitKeys.has(unitKey)).toBe(false);
          unitKeys.add(unitKey);
          for (const subunit of unit.subtopics) {
            const subunitKey = `${topicKey}/${subunit.id}`;
            expect(subunitUnits.has(subunitKey)).toBe(false);
            subunitUnits.set(subunitKey, unit.id);
            subunitCounts[grade.grade] += 1;
          }
        }
      }
    }

    const templateIds = new Set<string>();
    const templateCounts: Record<number, number> = {};
    for (const template of TEMPLATE_REGISTRY.all) {
      expect(templateIds.has(template.id)).toBe(false);
      templateIds.add(template.id);
      templateCounts[template.grade] = (templateCounts[template.grade] ?? 0) + 1;
      const key = `${template.grade}/${template.topicId}/${template.subtopicId}`;
      expect(subunitUnits.has(key)).toBe(true);
      expect(template.unitId === undefined || template.unitId === subunitUnits.get(key)).toBe(true);
    }

    expect(TEMPLATE_REGISTRY.all).toHaveLength(8315);
    expect(templateIds.size).toBe(8315);
    expect(TEMPLATE_REGISTRY.all.filter((template) => template.grade !== 8)).toHaveLength(7515);
    for (const grade of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      expect({
        topics: topicCounts[grade],
        subunits: subunitCounts[grade],
        templates: templateCounts[grade],
      }).toEqual(expectedCounts[grade]);
    }
  });

  it('reports exact Grade 9 missing-template subtopics without inventing content', () => {
    const grade9 = CURRICULUM.find((grade) => grade.grade === 9)!;
    const grade9Templates = TEMPLATE_REGISTRY.all.filter((template) => template.grade === 9);
    const covered = new Set(grade9Templates.map((template) => `${template.topicId}/${template.subtopicId}`));
    const missing = grade9.topics
      .flatMap((topic) => topic.units.flatMap((unit) => unit.subtopics.map((subunit) => `${topic.id}/${subunit.id}`)))
      .filter((key) => !covered.has(key))
      .sort();
    expect(missing).toEqual(grade9MissingTemplates);
    expect(missing).toHaveLength(53);
    expect(covered.size).toBe(127);
  });

  it('keeps scheduled lesson counts separate from playable lesson counts', () => {
    const expected = {
      1: { total: 80, playable: 80, planned: 0 },
      2: { total: 80, playable: 80, planned: 0 },
      3: { total: 80, playable: 80, planned: 0 },
      4: { total: 80, playable: 80, planned: 0 },
      5: { total: 80, playable: 80, planned: 0 },
      6: { total: 80, playable: 80, planned: 0 },
      7: { total: 80, playable: 80, planned: 0 },
      8: { total: 80, playable: 80, planned: 0 },
      9: { total: 90, playable: 90, planned: 0 },
    };
    for (const grade of [1, 2, 3, 4, 5, 6, 7, 8, 9] as const) {
      const lessons = CATALOG_TOPICS[grade].flatMap((topic) => topic.units.flatMap((unit) => unit.lessons));
      const playable = lessons.filter((lesson) => !lesson.planned);
      expect({ total: lessons.length, playable: playable.length, planned: lessons.length - playable.length }).toEqual(expected[grade]);
    }
    const grade9Playable = CATALOG_TOPICS[9]
      .flatMap((topic) => topic.units.flatMap((unit) => unit.lessons))
      .filter((lesson) => !lesson.planned)
      .map((lesson) => lesson.id);
    const expectedPlayable = Array.from({ length: 18 }, (_, topicIndex) =>
      Array.from({ length: 5 }, (_, lessonIndex) => `g9-u${String(topicIndex + 1).padStart(2, '0')}-l${lessonIndex + 1}`),
    ).flat();
    expect(grade9Playable).toEqual(expectedPlayable);
    // Every Grade 9 topic has 5 lessons, each with 2 subtopics.
    for (const topic of CATALOG_TOPICS[9]) {
      const lessons = topic.units.flatMap((unit) => unit.lessons);
      expect(lessons).toHaveLength(5);
      expect(lessons.every((lesson) => lesson.planned === false)).toBe(true);
      expect(lessons.every((lesson) => lesson.homeworkRefs?.length === 2)).toBe(true);
    }
  });
});
