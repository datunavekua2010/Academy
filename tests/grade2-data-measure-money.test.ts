import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {LESSON_CONTENT} from '../src/lessons/content';
import {g2DataMeasureMoneyLessons} from '../src/lessons/content/g2-data-measure-money';
import {GRADE2_HOMEWORK,GRADE2_PRACTICE,grade2FollowupId,type Grade2Skill} from '../src/lessons/grade2Foundations';
import {getLessonEntry} from '../src/lessons/catalog';
import {getLessonProgress,lessonProgressKey} from '../src/lessons/progress';
import {hasLessonPracticeMapping} from '../src/lessons/followups';
import {generateQuestion,hasTemplates} from '../src/practice/generator';
import {evaluateAnswer} from '../src/lessons/check';
import {missingForSymmetry} from '../src/lessons/exercises/SymmetryGeometry';
const ids=['g2-u10-l1','g2-u10-l2','g2-u10-l3','g2-u11-l1','g2-u11-l2','g2-u11-l3','g2-u11-l4','g2-u11-l5','g2-u12-l1','g2-u12-l2','g2-u12-l3'];
const subtopics=[['u10-choosing-tables-charts','u10-tally-marks','u10-collecting-data'],['u10-pictograms','u10-bar-charts','u10-dot-plots'],['u10-more-less-equally-likely','u10-possible-impossible','u10-changing-chances'],['u11-meters-and-centimeters','u11-units-of-length','u11-units-of-weight'],['u11-thermometer','u11-flat-and-solid-shapes'],['u11-perimeter','u11-counting-sides','u11-counting-angles'],['u11-grouping-by-sides','u11-inside-and-outside'],['u11-equal-shapes','u11-symmetry'],['u12-counting-tetri','u12-counting-money','u12-minimum-coins'],['u12-equivalent-amounts','u12-money-addition-subtraction'],['u12-money-addition-subtraction','u12-comparing-money','u12-sufficient-funds']];
describe('Grade 2 lessons 41–51',()=>{
 it('registers seven screens, playable sequence, original progress isolation, and aligned homework',()=>{
  expect(g2DataMeasureMoneyLessons.map(l=>l.id)).toEqual(ids);
  for(const [i,id] of ids.entries()){const l=LESSON_CONTENT[id];expect(getLessonEntry(id)).toBeTruthy();expect(l.screenCount).toBe(10);expect([...new Set(l.activities.map(a=>a.screen))]).toEqual([1,2,3,4,5,6,7,8,9]);expect(new Set(l.activities.map(a=>a.id)).size).toBe(l.activities.length);const check=l.activities.filter(a=>a.kind==='question'&&a.stage==='check');expect(check.length).toBe(2);expect(l.nextPreview?.lessonId).toBe(id==='g2-u10-l3'?'g2-u10-l4':ids[i+1] ?? 'g2-u12-l4');expect(lessonProgressKey(id)).toBe(`${id}@grade2-foundations-v1`);expect(getLessonProgress({[id]:{status:'completed'}},id)).toBeUndefined();expect(GRADE2_HOMEWORK[id].map(s=>GRADE2_PRACTICE[s].subtopicId)).toEqual(subtopics[i]);for(const s of GRADE2_HOMEWORK[id]){expect(hasTemplates(GRADE2_PRACTICE[s])).toBe(true);expect(hasLessonPracticeMapping(grade2FollowupId(id,s))).toBe(true);}}
 });
 it('keeps bank text and answer keys intact and scores correct and wrong answers',()=>{
  for(const l of g2DataMeasureMoneyLessons)for(const a of l.activities){if(a.kind!=='question'||!a.sourceTemplateId)continue;const q=generateQuestion(GRADE2_PRACTICE[a.skill as Grade2Skill],a.sourceSeed!,{templateId:a.sourceTemplateId})!;expect(a.prompt).toBe(q.prompt);expect(a.explanation).toBe(q.explanation);expect(q.interaction).toBeUndefined();expect(q.pictures?.length??0).toBe(0);if(a.response.type==='choice'){expect(a.response.options.map(x=>x.text)).toEqual(q.options);expect(evaluateAnswer(a,a.response.options.find(o=>o.text===q.answer)!.id).verdict).toBe('correct');expect(evaluateAnswer(a,a.response.options.find(o=>o.text!==q.answer)!.id).verdict).toBe('incorrect');}else if(a.response.type==='numeric')expect(evaluateAnswer(a,q.answer).verdict).toBe('correct');else throw Error(`unexpected bank response ${a.response.type}`);}
 });
 it('matches the 29 unapplied follow-up mappings',()=>{const sql=readFileSync('supabase/migrations/202612270001_grade2_data_measure_money_followups.sql','utf8');expect((sql.match(/grade2-foundations-v1:/g)??[])).toHaveLength(29);for(const id of ids)for(const s of GRADE2_HOMEWORK[id]){const r=GRADE2_PRACTICE[s];expect(sql).toContain(`('${grade2FollowupId(id,s)}', 2, '${r.topicId}', '${r.subtopicId}')`);}});
 it('marks equivalent money flexibly, fewest money strictly, and reflects in-bounds cells',()=>{
  const find=(id:string,name:string)=>{const a=LESSON_CONTENT[id].activities.find(a=>a.id===name);if(!a||a.kind!=='question')throw Error(name);return a;};
  const equal=find('g2-u12-l2','equal-build'),fewest=find('g2-u12-l1','fewest-build');expect(evaluateAnswer(equal,'20,10').verdict).toBe('correct');expect(evaluateAnswer(equal,'10,10,10').verdict).toBe('correct');expect(evaluateAnswer(fewest,'20,10').verdict).toBe('correct');expect(evaluateAnswer(fewest,'10,10,10').verdict).toBe('incorrect');
  const mirror=find('g2-u11-l5','mirror-check');if(mirror.response.type!=='symmetry-fill')throw Error('mirror');const cells=missingForSymmetry(mirror.response.picture.cells,mirror.response.line);expect(cells).toHaveLength(3);expect(cells.every(c=>c.x>=0&&c.x<4&&c.y>=0&&c.y<3)).toBe(true);expect(evaluateAnswer(mirror,cells.map(c=>`${c.x},${c.y}`).join(';')).verdict).toBe('correct');
 });
 it('computes tally, collected data, scaled pictograms, perimeters and temperature correctly across 200 seeds',()=>{
  const specs=[['g2Tallies','g2-u10-07',(v:any)=>5+Number(v.singles)],['g2Tallies','g2-u10-08',(v:any)=>5*Number(v.bundles)+Number(v.singles)],['g2CollectData','g2-u10-13',(v:any)=>Number(v.a)+Number(v.b)+Number(v.c)],['g2CollectData','g2-u10-14',(v:any)=>Number(v.total)-Number(v.a)-Number(v.b)],['g2Pictogram','g2-u10-19',(v:any)=>Number(v.scale)*Number(v.count)],['g2Pictogram','g2-u10-20',(v:any)=>Number(v.scale)*Number(v.count)],['g2Temperature','g2-u11-19',(v:any)=>Number(v.t2)-Number(v.t1)],['g2Temperature','g2-u11-21',(v:any)=>Number(v.t1)-Number(v.t2)],['g2Perimeter','g2-u11-31',(v:any)=>4*Number(v.a)],['g2Perimeter','g2-u11-32',(v:any)=>2*(Number(v.a)+Number(v.b))],['g2Tetri','g2-u12-01',(v:any)=>Number(v.a)+Number(v.b)],['g2Tetri','g2-u12-04',(v:any)=>Number(v.a)+Number(v.b)]] as const;
  for(const [skill,id,formula] of specs)for(let seed=0;seed<200;seed++){const q=generateQuestion(GRADE2_PRACTICE[skill],seed,{templateId:id})!;expect(Number(q.answer),`${id}:${seed}`).toBe(formula(q.vars));}
 });
});
