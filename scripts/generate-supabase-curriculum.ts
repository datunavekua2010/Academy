// Generate reviewable seed SQL from the existing practice curriculum and template registry.
// This script never connects to a database.
// Default: full seed for an empty schema (docs/supabase.md).
// --registration: additive, idempotent registration migration that fails on
// any existing row whose metadata differs from the source registry.
import { CURRICULUM } from '../src/practice/curriculum';
import { TEMPLATE_REGISTRY } from '../src/practice/templates/catalog';

const quote = (value: string) => `'${value.replace(/'/g, "''")}'`;
const registration = process.argv.includes('--registration');

const errors: string[] = [];
const fail = (message: string) => errors.push(message);

const topicKeys = new Set<string>();
const unitKeys = new Set<string>();
const subunitKeys = new Set<string>();
const subunitUnits = new Map<string, string>();
const templateIds = new Set<string>();

const topicRows: string[] = [];
const unitRows: string[] = [];
const subunitRows: string[] = [];
const templateRows: string[] = [];

const gradeNumbers = new Set<number>();
for (const grade of CURRICULUM) {
  if (!Number.isInteger(grade.grade) || grade.grade < 1 || grade.grade > 9) fail(`Invalid grade ${String(grade.grade)}`);
  if (gradeNumbers.has(grade.grade)) fail(`Duplicate grade ${grade.grade}`);
  gradeNumbers.add(grade.grade);
  grade.topics.forEach((topic, topicPosition) => {
    if (!topic.id || !topic.title) fail(`Empty topic metadata at grade ${grade.grade} position ${topicPosition}`);
    const topicKey = `${grade.grade}/${topic.id}`;
    if (topicKeys.has(topicKey)) fail(`Duplicate topic ${topicKey}`);
    topicKeys.add(topicKey);
    topicRows.push(`(${grade.grade}, ${quote(topic.id)}, ${quote(topic.title)}, ${topicPosition})`);
    topic.units.forEach((unit, unitPosition) => {
      if (!unit.id || !unit.title) fail(`Empty unit metadata at topic ${topicKey} position ${unitPosition}`);
      const unitKey = `${topicKey}/${unit.id}`;
      if (unitKeys.has(unitKey)) fail(`Duplicate unit ${unitKey}`);
      if (!topicKeys.has(topicKey)) fail(`Missing parent topic for unit ${unitKey}`);
      unitKeys.add(unitKey);
      unitRows.push(`(${grade.grade}, ${quote(topic.id)}, ${quote(unit.id)}, ${quote(unit.title)}, ${unitPosition})`);
      unit.subtopics.forEach((subunit, subunitPosition) => {
        if (!subunit.id || !subunit.title) fail(`Empty subunit metadata at unit ${unitKey} position ${subunitPosition}`);
        const key = `${topicKey}/${subunit.id}`;
        if (subunitKeys.has(key)) fail(`Duplicate subunit ${key}`);
        if (!unitKeys.has(unitKey)) fail(`Missing parent unit for subunit ${key}`);
        subunitKeys.add(key);
        subunitUnits.set(key, unit.id);
        subunitRows.push(`(${grade.grade}, ${quote(topic.id)}, ${quote(unit.id)}, ${quote(subunit.id)}, ${quote(subunit.title)}, ${subunitPosition})`);
      });
    });
  });
}

for (const template of TEMPLATE_REGISTRY.all) {
  if (!template.id) fail(`Empty template id at grade ${template.grade}`);
  if (templateIds.has(template.id)) fail(`Duplicate template ${template.id}`);
  templateIds.add(template.id);
  const key = `${template.grade}/${template.topicId}/${template.subtopicId}`;
  if (!Number.isInteger(template.grade) || template.grade < 1 || template.grade > 9) fail(`Invalid template grade for ${template.id}`);
  if (!subunitKeys.has(key)) fail(`Orphan template ${template.id}: missing subunit ${key}`);
  const ownerUnit = subunitUnits.get(key);
  if (template.unitId && ownerUnit && template.unitId !== ownerUnit) {
    fail(`Template ${template.id} unit ${template.unitId} does not match subunit unit ${ownerUnit}`);
  }
  templateRows.push(`(${quote(template.id)}, ${template.grade}, ${quote(template.topicId)}, ${quote(template.subtopicId)})`);
}

if (errors.length > 0) {
  throw new Error(`Curriculum validation failed:\n- ${errors.slice(0, 40).join('\n- ')}`);
}

const upsert = (table: string, columns: string[], rows: string[], key: string[], metadata: string[], label: string, keepColumn: string) => {
  if (rows.length === 0) return '';
  const equal = metadata.map((col) => `${table}.${col} is not distinct from excluded.${col}`).join('\n    and ');
  const keyPath = key.map((col) => `excluded.${col}`).join(" || '/' || ");
  return [
    `insert into ${table} (${columns.join(', ')}) values`,
    rows.join(',\n'),
    `on conflict (${key.join(', ')}) do update set`,
    `  ${keepColumn} = case`,
    `    when ${equal}`,
    `    then ${table}.${keepColumn}`,
    `    else academy_private.curriculum_registration_conflict(${quote(`conflicting existing ${label} `)} || ${keyPath})`,
    `  end;`,
    '',
  ].join('\n');
};

if (registration) {
  const lines = [
    '-- Generated from the existing practice curriculum and template registry.',
    '-- Additive registration for all grades 1-9. Do not edit by hand.',
    '-- Regenerate: npm run curriculum:registration',
    '-- Existing identical rows are a no-op; conflicting existing rows raise an error.',
    'begin;',
    '',
    "create or replace function academy_private.curriculum_registration_conflict(p_detail text) returns text language plpgsql set search_path = '' as $$",
    'begin',
    "  raise exception 'Curriculum registration conflict: %', p_detail;",
    'end; $$;',
    'revoke all on function academy_private.curriculum_registration_conflict(text) from public, anon, authenticated, service_role;',
    '',
    upsert('public.curriculum_topics', ['grade', 'topic_id', 'title', 'position'], topicRows, ['grade', 'topic_id'], ['title', 'position'], 'topic', 'title'),
    upsert('public.curriculum_units', ['grade', 'topic_id', 'unit_id', 'title', 'position'], unitRows, ['grade', 'topic_id', 'unit_id'], ['title', 'position'], 'unit', 'title'),
    upsert('public.curriculum_subunits', ['grade', 'topic_id', 'unit_id', 'subunit_id', 'title', 'position'], subunitRows, ['grade', 'topic_id', 'subunit_id'], ['unit_id', 'title', 'position'], 'subunit', 'title'),
    upsert('public.exercise_templates', ['template_id', 'grade', 'topic_id', 'subunit_id'], templateRows, ['template_id'], ['grade', 'topic_id', 'subunit_id'], 'template', 'template_id'),
    'commit;',
    '',
  ];
  process.stdout.write(lines.join('\n'));
} else {
  const lines = ['-- Generated from the existing practice curriculum. Review before running.', 'begin;'];
  for (const topic of topicRows) lines.push(`insert into public.curriculum_topics (grade, topic_id, title, position) values ${topic};`);
  for (const unit of unitRows) lines.push(`insert into public.curriculum_units (grade, topic_id, unit_id, title, position) values ${unit};`);
  for (const subunit of subunitRows) lines.push(`insert into public.curriculum_subunits (grade, topic_id, unit_id, subunit_id, title, position) values ${subunit};`);
  for (const template of templateRows) lines.push(`insert into public.exercise_templates (template_id, grade, topic_id, subunit_id) values ${template};`);
  lines.push('commit;', '');
  process.stdout.write(lines.join('\n'));
}
