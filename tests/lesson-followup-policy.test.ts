import {GRADE7_COMPLETION_LESSONS} from '../src/lessons/additionalLessonPlan';
import {GRADE7_HOMEWORK,GRADE7_REVIEW_SETS,GRADE7_PRACTICE,grade7FollowupId} from '../src/lessons/grade7Foundations';
import {GRADE6_HOMEWORK,GRADE6_REVIEW_SETS,GRADE6_PRACTICE,grade6FollowupId} from '../src/lessons/grade6Foundations';
import {GRADE5_HOMEWORK,GRADE5_REVIEW_SETS,GRADE5_PRACTICE,grade5FollowupId} from '../src/lessons/grade5Foundations';
import { allLessonEntries } from '../src/lessons/catalog';
import { lessonHomework, PRACTICE_REFS, practiceFollowupId } from '../src/lessons/foundationSkills';
import { GRADE4_HOMEWORK, GRADE4_PRACTICE, grade4FollowupId } from '../src/lessons/grade4Foundations';
import { GRADE3_HOMEWORK, GRADE3_PRACTICE, grade3FollowupId } from '../src/lessons/grade3Foundations';
import { GRADE2_HOMEWORK, GRADE2_REVIEW_SETS, GRADE2_PRACTICE, grade2FollowupId } from '../src/lessons/grade2Foundations';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { expect, it } from 'vitest';
import { FOUNDATION_HOMEWORK, GRADE1_PRACTICE, REVIEW_100_SKILLS, REVIEW_COMPARE_SKILLS, REVIEW_ADDITION_SKILLS, foundationFollowupId } from '../src/lessons/grade1Foundations';

it('creates only mapped own-student follow-ups and remains idempotent', async () => {
 const db = new PGlite();
 try {
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users(id uuid primary key);
   create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
   grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon;`);
  await db.exec(readFileSync('supabase/migrations/20261120154717_initial_academy.sql','utf8'));
  await db.exec(`create function academy_private.lock_role_lifecycle(p_id uuid,p_role text) returns void language plpgsql as $$ begin perform pg_advisory_xact_lock(hashtextextended(p_id::text||p_role,0)); end $$;`);
  await db.exec(readFileSync('supabase/migrations/202612140001_lesson_practice_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612150001_grade1_foundation_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612160001_grade1_counting_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612170001_grade1_number100_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612180001_grade1_compare_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612190001_grade1_addition_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612200001_grade1_subtraction_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612210001_grade1_mixed_models_patterns_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612220001_grade1_geometry_time_logic_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612230001_grade1_money_sharing_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612240001_grade2_foundation_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612250001_grade2_add_sub_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612260001_grade2_compare_models_rounding_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612270001_grade2_data_measure_money_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612280001_grade2_time_logic_fractions_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612290001_grade3_foundation_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612300001_grade3_word_equation_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202612310001_grade1_sorting_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701010001_grade1_number_bond_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701020001_grade3_multiplication_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701030001_grade3_division_quantity_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701040001_grade1_consolidation_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701050001_grade2_consolidation_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701060001_grade3_operations_data_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701070001_grade3_world_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701080001_grade3_logic_fractions_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701090001_grade3_72_lessons_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701100001_grade4_first_lessons_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701110001_grade4_lessons_13_27_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701120001_grade4_lessons_28_41_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701130001_grade4_geometry_continuation_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701140001_grade4_motion_probability_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701150001_grade4_time_motion_review_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701160001_grade4_fraction_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701170001_grade4_decimal_review_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701180001_grade4_logic_patterns_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701190001_grade4_logic_continuation_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701200001_grade4_instructional_60_72_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701210001_grade5_first_lessons_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701220001_grade5_lessons_7_15_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701230001_grade5_lessons_16_19_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701240001_grade5_lessons_20_24_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701250001_grade5_lessons_27_36_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701260001_grade5_term_review_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701270001_grade5_lessons_37_42_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701280001_grade5_lessons_43_44_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701290001_grade5_lessons_45_60_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701300001_grade5_lessons_61_71_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202701310001_grade6_lessons_1_15_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702010001_grade6_lessons_16_32_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702010001_grade6_lessons_16_32_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702020001_grade6_lessons_33_46_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702030001_grade6_lessons_47_62_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702040001_grade6_lessons_63_71_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702050001_grade6_lessons_67_68_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702060001_grade7_lessons_1_15_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702070001_grade7_lessons_16_26_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702080001_grade7_lessons_27_42_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702090001_grade7_lessons_43_57_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702020001_grade6_lessons_33_46_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702030001_grade6_lessons_47_62_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702040001_grade6_lessons_63_71_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702050001_grade6_lessons_67_68_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702060001_grade7_lessons_1_15_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702070001_grade7_lessons_16_26_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702080001_grade7_lessons_27_42_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702090001_grade7_lessons_43_57_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702100001_grade1_3_supplementary_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702110001_grade4_7_supplementary_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202702120001_grade7_completion_followups.sql','utf8'));
  await db.exec(readFileSync('supabase/migrations/202703030001_grade9_topic1_2_followups.sql','utf8'));
  for (const [id, ref] of Object.entries({'g9-u01-l1':{topicId:'g9-real-numbers-and-number-systems',subtopicId:'u01-01'},'g9-u02-l10':{topicId:'g9-powers-roots-and-scientific-notation',subtopicId:'u02-10'}})) {
   const rows=await db.query('select grade,topic_id,subtopic_id from academy_private.lesson_practice_mappings where lesson_id=$1',[id]);
   expect(rows.rows).toEqual([{grade:9,topic_id:ref.topicId,subtopic_id:ref.subtopicId}]);
  }
  for (const [id,skills] of Object.entries({...GRADE7_HOMEWORK,...GRADE7_REVIEW_SETS})) for(const skill of skills) { const ref=GRADE7_PRACTICE[skill];const rows=await db.query('select grade,topic_id,subtopic_id from academy_private.lesson_practice_mappings where lesson_id=$1',[grade7FollowupId(id,skill)]);expect(rows.rows,`${id}:${skill}`).toEqual([{grade:7,topic_id:ref.topicId,subtopic_id:ref.subtopicId}]); }
  for (const [id,skills] of Object.entries({...GRADE6_HOMEWORK,...GRADE6_REVIEW_SETS})) for(const skill of skills) { const ref=GRADE6_PRACTICE[skill];const rows=await db.query('select grade,topic_id,subtopic_id from academy_private.lesson_practice_mappings where lesson_id=$1',[grade6FollowupId(id,skill)]);expect(rows.rows,`${id}:${skill}`).toEqual([{grade:6,topic_id:ref.topicId,subtopic_id:ref.subtopicId}]); }
  for (const [id,skills] of Object.entries({...GRADE5_HOMEWORK,...GRADE5_REVIEW_SETS})) for(const skill of skills) { const ref=GRADE5_PRACTICE[skill];const rows=await db.query('select grade,topic_id,subtopic_id from academy_private.lesson_practice_mappings where lesson_id=$1',[grade5FollowupId(id,skill)]);expect(rows.rows,`${id}:${skill}`).toEqual([{grade:5,topic_id:ref.topicId,subtopic_id:ref.subtopicId}]); }
  for (const [id,skills] of Object.entries(GRADE4_HOMEWORK)) for(const skill of skills) { const ref=GRADE4_PRACTICE[skill]; const rows=await db.query('select grade,topic_id,subtopic_id from academy_private.lesson_practice_mappings where lesson_id=$1',[grade4FollowupId(id,skill)]); expect(rows.rows).toEqual([{grade:4,topic_id:ref.topicId,subtopic_id:ref.subtopicId}]); }
  for (const [id,skills] of Object.entries(GRADE3_HOMEWORK)) for(const skill of skills){const ref=GRADE3_PRACTICE[skill];const rows=await db.query('select grade,topic_id,subtopic_id from academy_private.lesson_practice_mappings where lesson_id=$1',[grade3FollowupId(id,skill)]);expect(rows.rows).toEqual([{grade:3,topic_id:ref.topicId,subtopic_id:ref.subtopicId}]);}
  for (const [id, skills] of Object.entries(GRADE2_HOMEWORK).filter(([id])=>/^g2-u(?:10|11|12|13|14|15|16)-/.test(id))) for(const skill of skills) { const ref=GRADE2_PRACTICE[skill]; const rows=await db.query('select grade,topic_id,subtopic_id from academy_private.lesson_practice_mappings where lesson_id=$1',[grade2FollowupId(id,skill)]); expect(rows.rows).toEqual([{grade:2,topic_id:ref.topicId,subtopic_id:ref.subtopicId}]); }
  for (const [id, skills] of Object.entries({...GRADE2_HOMEWORK,...GRADE2_REVIEW_SETS}).filter(([id])=>/^g2-u0[6-9]-/.test(id))) for(const skill of skills) { const ref=GRADE2_PRACTICE[skill]; const rows=await db.query('select grade,topic_id,subtopic_id from academy_private.lesson_practice_mappings where lesson_id=$1',[grade2FollowupId(id,skill)]); expect(rows.rows).toEqual([{grade:2,topic_id:ref.topicId,subtopic_id:ref.subtopicId}]); }
  for (const [id, skills] of Object.entries({...FOUNDATION_HOMEWORK, 'g1-u12-l5': REVIEW_100_SKILLS, 'g1-u13-l5': REVIEW_COMPARE_SKILLS, 'g1-u15-l4': REVIEW_ADDITION_SKILLS})) {
   for (const skill of skills) {
    const mapped = await db.query<{grade:number;topic_id:string;subtopic_id:string}>('select grade,topic_id,subtopic_id from academy_private.lesson_practice_mappings where lesson_id=$1', [foundationFollowupId(id,skill)]);
    const ref = GRADE1_PRACTICE[skill];
    expect(mapped.rows).toEqual([{grade:ref.grade,topic_id:ref.topicId,subtopic_id:ref.subtopicId}]);
   }
  }
  for (const entry of allLessonEntries().filter(e=>e.grade===1||e.grade===2)) for (const skill of lessonHomework(entry.id)) {
   const ref=PRACTICE_REFS[skill]; const mapped=await db.query('select grade,topic_id,subtopic_id from academy_private.lesson_practice_mappings where lesson_id=$1',[practiceFollowupId(entry.id,skill)]);
   expect(mapped.rows, `${entry.id}:${skill}`).toEqual([{grade:ref.grade,topic_id:ref.topicId,subtopic_id:ref.subtopicId}]);
  }
  const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
  for (const id of [a,b]) { await db.query('insert into auth.users values($1)',[id]); await db.query("insert into public.profiles(id,display_name,first_name) values($1,'Student','Student')",[id]); await db.query("insert into public.user_roles values($1,'student')",[id]); }
  const as=async(id:string)=>{await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);};
  const call=async(id:string|null)=>(await db.query<{result:any}>('select public.student_lesson_followups($1) result',[id])).rows[0].result;
  await as(a); expect(await call(null)).toEqual([]);
  const first=await call('g1-u01-l1'); expect(first).toHaveLength(1); expect(first[0]).toMatchObject({grade:1,topicId:'datvla',subtopicId:'win-ukan'});
  expect(await call('g1-u01-l1')).toEqual(first);
  const all=await call('g1-u01-l5'); expect(all).toHaveLength(2);
  expect(all.find((item: { lessonId: string }) => item.lessonId==='g1-u01-l5')).toMatchObject({grade:1,topicId:'datvla',subtopicId:'atobit-nabijebit'});
  const replacement=await call('g1-u01-l2@grade1-foundations-v1:pictureCounting');
  expect(replacement.find((item: { lessonId: string }) => item.lessonId === 'g1-u01-l2@grade1-foundations-v1:pictureCounting')).toMatchObject({grade:1, topicId:'mdebareoba', subtopicId:'datvla-suratebidan'});
  const repeat=await call('g1-u01-l2@grade1-foundations-v1:pictureCounting'); expect(repeat).toEqual(replacement);
  const counting=await call('g1-u11-l1@grade1-foundations-v1:objectsU03');
  expect(counting.find((item: { lessonId: string }) => item.lessonId === 'g1-u11-l1@grade1-foundations-v1:objectsU03')).toMatchObject({grade:1, topicId:'datvla', subtopicId:'sruli-datvla'});
  for (const id of ['g1-u03-l1','g2-u01-l5','g2-u15-l2','g3-u07-l1','g3-u07-l2','g3-u07-l3','g3-u07-l4','g3-u08-l1','g3-u08-l2','g3-u09-l1','g3-u09-l2','g3-u12-l1','g3-u12-l2','g3-u12-l3','g3-u10-l1','g3-u10-l2','g3-u10-l3','g3-u10-l4','g3-u10-l5','g3-u11-l1','g3-u11-l2','g3-u11-l3','g3-u13-l1','g3-u13-l2','g3-u12-l4','g3-u12-l5','g3-u14-l3','g3-u14-l4','g3-u15-l1','g3-u14-l1','g3-u14-l2','g3-u15-l2','g3-u16-l1','g3-u16-l16','g4-u01-l1','g4-u01-l6','g4-u02-l3','g4-u03-l3',...Object.keys(GRADE4_HOMEWORK).filter(id=>!['g4-u01-l1','g4-u01-l6','g4-u02-l3','g4-u03-l3'].includes(id))]) for(const skill of lessonHomework(id)) { const followup=practiceFollowupId(id,skill); const ref=PRACTICE_REFS[skill]; const rows=await call(followup); expect(rows.find((r:{lessonId:string})=>r.lessonId===followup)).toMatchObject({grade:ref.grade,topicId:ref.topicId,subtopicId:ref.subtopicId}); expect(await call(followup)).toEqual(rows); }
  // The new grade 5–7 mappings must work through the authenticated RPC, not just exist in the table.
  for(const entry of allLessonEntries().filter(e=>e.grade>=5 && e.grade<=7 && /^(?:g5-u0[45]|g6-u0[12]|g7-u(?:05|07|10|11|12|13|18))-/.test(e.id))) {
   for(const skill of lessonHomework(entry.id)) {
    const key=practiceFollowupId(entry.id,skill),ref=PRACTICE_REFS[skill],rows=await call(key);
    expect(rows.find((r:{lessonId:string})=>r.lessonId===key)).toMatchObject({grade:ref.grade,topicId:ref.topicId,subtopicId:ref.subtopicId});
    expect(await call(key)).toEqual(rows);
   }
  }
  for(const spec of GRADE7_COMPLETION_LESSONS){
   const key=practiceFollowupId(spec.id,spec.skill),ref=PRACTICE_REFS[spec.skill],rows=await call(key);
   expect(rows.find((row:{lessonId:string})=>row.lessonId===key)).toMatchObject({grade:ref.grade,topicId:ref.topicId,subtopicId:ref.subtopicId});
   expect(await call(key)).toEqual(rows);
  }
  for (const [key, expected] of [['g9-u01-l1',{grade:9,topicId:'g9-real-numbers-and-number-systems',subtopicId:'u01-01'}],['g9-u02-l10',{grade:9,topicId:'g9-powers-roots-and-scientific-notation',subtopicId:'u02-10'}]] as const) {
   const rows=await call(key);
   expect(rows.find((row:{lessonId:string})=>row.lessonId===key)).toMatchObject(expected);
   expect(await call(key)).toEqual(rows);
  }
  await expect(call('g1-u02-l6@grade1-foundations-v1:madeup')).rejects.toThrow();
  await expect(call('unmapped')).rejects.toThrow();
  await expect(db.query('select * from academy_private.lesson_practice_followups')).rejects.toThrow();
  await as(b); expect(await call(null)).toEqual([]);
  await db.exec('reset role;set role anon'); await expect(db.query('select public.student_lesson_followups(null)')).rejects.toThrow();
 } finally { await db.close(); }
}, 30000);
