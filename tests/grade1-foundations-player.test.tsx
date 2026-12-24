import {G7_SHORT_REVIEWS} from '../src/lessons/content/g7-first-redesign';
import {G6_SHORT_REVIEWS} from '../src/lessons/content/g6-redesign-next';
import { g1TensOperationsLessons } from '../src/lessons/content/g1-tens-operations';
import { g1MixedModelsPatterns } from '../src/lessons/content/g1-mixed-models-patterns';
import {grade7CatchupActivities} from '../src/lessons/grade7Catchup';
import {bank7} from '../src/lessons/content/g7-bank';
import {grade5WeakestReflection} from '../src/lessons/content/g5-first-lessons';
import {lessonHomework,practiceFollowupId} from '../src/lessons/foundationSkills';
import { missingForSymmetry } from '../src/lessons/exercises/SymmetryGeometry';
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, renderHook, screen, within, waitFor } from '@testing-library/react';
import { LessonPlayer } from '../src/lessons/LessonPlayer';
import { LESSON_CONTENT } from '../src/lessons/content';
import { getLessonEntry } from '../src/lessons/catalog';
import { LEARN_STORAGE_KEY, resetProgressCache, setLessonProgressOwner, lessonProgressKey, useLessonProgress, getLessonProgress } from '../src/lessons/progress';
import type { ResponseSpec } from '../src/lessons/types';
import {GRADE3_HOMEWORK,grade3FollowupId} from '../src/lessons/grade3Foundations';
vi.mock('../src/student/session', () => ({ useStudentSession: () => ({ mode: 'test' }) }));
vi.mock('../src/practice/PracticeProvider', () => ({ usePractice: () => ({ startPractice: vi.fn(), session: null, attempts: [], progressFor: () => ({attempts:0,bestScore:0}) }) }));
beforeEach(() => { localStorage.clear(); setLessonProgressOwner(null); resetProgressCache(); });
afterEach(() => { cleanup(); localStorage.clear(); resetProgressCache(); });
function answer(r: ResponseSpec, wrong = false) {
 if (r.type === 'table-pick') {
   const option = r.options.find(x=>x.id===r.answer)!;
   fireEvent.click(within(screen.getByRole('group',{name:'რიცხვის ბარათები'})).getByRole('button',{name:option.text}));
   fireEvent.click(screen.getByRole('button',{name:'ცარიელი უჯრა'}));
 } else if (r.type === 'choice') {
   const radios = screen.getAllByRole('radio');
   const correct = r.options.findIndex(x => x.id === r.answer);
   fireEvent.click(radios[wrong ? (correct + 1) % radios.length : correct]);
 } else if (r.type === 'numeric') fireEvent.change(screen.getByRole('textbox'), {target:{value:wrong ? '999' : String(r.answer)}});
 else if (r.type === 'place-build') {
   for (let i=0;i<Math.floor(r.target/10);i++) fireEvent.click(screen.getByRole('button',{name:'დაამატე 1 ჩხირი (10)'}));
   for (let i=0;i<r.target%10;i++) fireEvent.click(screen.getByRole('button',{name:'დაამატე 1 კუბიკი (1)'}));
 }
 else if (r.type === 'digit-tap') { const names={hundreds:'ასეული',tens:'ათეული',ones:'ერთეული'}; fireEvent.click(screen.getByRole('button',{name:new RegExp(`^${names[r.target]}: ციფრი`)})); }
 else if (r.type === 'expanded-build') { for(const [card,name] of [[Math.floor(r.value/100)*100,'ასეულიის'],[Math.floor(r.value/10)%10*10,'ათეულიის'],[r.value%10,'ერთეულიის']] as const){fireEvent.click(screen.getByRole('button',{name:`ბარათი ${card}`}));fireEvent.click(screen.getByRole('button',{name:new RegExp(`^${name} ადგილი`)}));} }
 else if (r.type === 'array-read') { fireEvent.change(screen.getByLabelText('რიგების რაოდენობა'),{target:{value:String(r.rows)}});fireEvent.change(screen.getByLabelText('თითო რიგში საგნების რაოდენობა'),{target:{value:String(r.cols)}}); }
 else if (r.type === 'array-build') { fireEvent.change(screen.getByLabelText('რიგების რაოდენობა'),{target:{value:'1'}});fireEvent.change(screen.getByLabelText('სვეტების რაოდენობა'),{target:{value:String(r.total)}}); }
 else if (r.type === 'line') fireEvent.click(screen.getByRole('button', { name: `რიცხვი ${wrong ? 0 : r.answer}` }));
 else if (r.type === 'takeaway') { for(let i=0;i<r.remove;i++) fireEvent.click(screen.getByRole('button',{name:new RegExp(`^ვაშლი ${i+1}: ჯგუფშია`)})); }
 else if (r.type === 'order') {
   const target = [...r.items].sort((a,b)=>r.direction==='asc'?a-b:b-a);
   const current = [...r.items];
   for (let i=0;i<target.length;i++) {
     const from=current.indexOf(target[i]); if (from===i) continue;
     fireEvent.click(screen.getByRole('button',{name:new RegExp(`^რიცხვი ${target[i]}, ადგილი`)}));
     fireEvent.click(screen.getByRole('button',{name:new RegExp(`^რიცხვი ${current[i]}, ადგილი`)}));
     const [item]=current.splice(from,1); current.splice(i,0,item);
   }
 }
 else if (r.type === 'symmetry-fill') {
   for(const cell of missingForSymmetry(r.picture.cells,r.line)) fireEvent.click(screen.getByRole('button',{name:new RegExp(`^უჯრა ${cell.x+1},${cell.y+1}`)}));
 }
 else if (r.type === 'money-build') {
   if(r.target===100) { for(let i=0;i<2;i++) fireEvent.click(screen.getByRole('button',{name:'აიღე 50 თეთრი'})); }
   else { fireEvent.click(screen.getByRole('button',{name:'აიღე 20 თეთრი'})); fireEvent.click(screen.getByRole('button',{name:'აიღე 10 თეთრი'})); }
 }
 else if (r.type === 'read-clock') { fireEvent.click(screen.getByRole('radio',{name:new RegExp(`${r.time.h}:${String(r.time.m).padStart(2,'0')}`)})); }
 else if (r.type === 'set-clock') { for(let i=0;i<r.ask.h;i++) fireEvent.click(screen.getByRole('button',{name:'საათი +1'})); for(let i=0;i<r.ask.m/5;i++) fireEvent.click(screen.getByRole('button',{name:'5 წუთი წინ'})); }
 else if (r.type === 'fraction-pick') { fireEvent.click(screen.getByRole('button',{name:'ნაწილი 1'})); }
 else if (r.type === 'ruler-read') { fireEvent.click(screen.getByRole('button',{name:'ნული დასაწყისთან'})); fireEvent.click(screen.getByRole('radio',{name:`${r.answerCm} სმ`})); }
 else if (r.type === 'tap-parts') { const count=r.shape.kind==='triangle'?3:4; for(let i=1;i<=count;i++) fireEvent.click(screen.getByRole('button',{name:new RegExp(`^${r.tap==='sides'?'გვერდი':'კუთხე'} ${i}$`)})); }
 else if (r.type === 'grid-route') { let row=r.start.row,col=r.start.col; fireEvent.click(screen.getByRole('button',{name:`მწკრივი ${row}, სვეტი ${col}`})); for (const move of r.moves) for(let step=0;step<(move.n??1);step++){row+=(move.dir==='down'?1:move.dir==='up'?-1:0);col+=(move.dir==='right'?1:move.dir==='left'?-1:0);fireEvent.click(screen.getByRole('button',{name:`მწკრივი ${row}, სვეტი ${col}`}));} }
 else if (r.type === 'coordinate-point') { fireEvent.click(screen.getByRole('button',{name:`წერტილი (${r.x}; ${r.y})`})); }
 else if (r.type === 'number-bins') {
   for (let i=0;i<r.items.length;i++) {
     fireEvent.click(within(screen.getByRole('group',{name:'დასალაგებელი ბარათები'})).getByRole('button',{name:r.items[i]}));
     fireEvent.click(screen.getByRole('button',{name:r.bins[r.answers[i]]}));
   }
 }
 else if (r.type === 'venn-sort') {
   for (let i=0;i<r.objects.length;i++) {
     const item=r.objects[i], region=(item[r.leftAttr]===r.leftValue ? 1 : 0)+(item[r.rightAttr]===r.rightValue ? 2 : 0);
     if(i===0) fireEvent.click(screen.getByRole('button',{name:new RegExp(`^${item.label}.*ასარჩევად`)}));
     const labels=['არც ერთში','მხოლოდ მარცხენაში','მხოლოდ მარჯვენაში','ორივეში'];
     fireEvent.click(screen.getByRole('button',{name:new RegExp(`^${labels[region]}: `)}));
   }
 }
 else if (r.type === 'collect') {
   const group = screen.getByRole('group', {name: /აირჩიე/});
   const buttons = within(group).getAllByRole('button');
   for (let i=0; i<r.answer; i++) fireEvent.click(buttons[i]);
 } else throw new Error(`Unexpected response ${r.type}`);
 fireEvent.click(screen.getByRole('button', {name:'პასუხის შემოწმება'}));
}
describe('Grade 1 lesson player', () => {
 it.each(['g1-u17-l4','g1-u17-l5'])('fades check hints after two first-try successes and restores them after a mistake: %s', id => {
  const base=[...g1TensOperationsLessons,...g1MixedModelsPatterns].find(l=>l.id===id)!; const checks=base.activities.filter(a=>a.kind==='question'&&a.stage==='check').slice(0,3);
  const lesson={...base,activities:checks,shufflePractice:false};
  render(<LessonPlayer entry={getLessonEntry(id)!} lesson={lesson} backTo="/student/lessons" />);
  for(let i=0;i<2;i++){const item=checks[i];if(item.kind!=='question')throw Error('question expected');expect(screen.getByRole('button',{name:'მინიშნება'})).toBeTruthy();answer(item.response);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));}
  const item=checks[2];if(item.kind!=='question')throw Error('question expected');
  expect(screen.queryByRole('button',{name:'მინიშნება'})).toBeNull();answer(item.response,true);
  expect(screen.getByRole('button',{name:'მინიშნება'})).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));expect(screen.getByRole('button',{name:'მინიშნება'})).toBeTruthy();
 });

 it('uses reciprocal-specific adaptive practice after a first-try mistake, even after a successful retry',()=>{
  const base=LESSON_CONTENT['g7-u20-l1'];const first=base.activities.find(a=>a.id==='connect-reciprocal');const next=base.activities.find(a=>a.id==='adaptive-practice');if(!first||first.kind!=='question'||!next)throw Error('missing activities');
  render(<LessonPlayer entry={getLessonEntry(base.id)!} lesson={{...base,activities:[first,next],shufflePractice:false}} backTo="/student/lessons"/>);
  answer(first.response,true);fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));answer(first.response);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  const adaptive=bank7('g7D_reciprocal',17031,'practice','adaptive-practice');expect(screen.getByText(adaptive.prompt)).toBeTruthy();answer(adaptive.response);expect(screen.getByRole('button',{name:'გაკვეთილის დასრულება'})).toBeTruthy();
 });

 it('adapts term review to current practice mistakes and records the actual selected skill on the first attempt',async()=>{
  const id='g7-u20-l25',base=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={base} backTo="/student/lessons"/>);
  for(const [i,activity] of base.activities.entries()){
    if(activity.kind==='question'){
      if(activity.id==='station-form'){answer(activity.response,true);fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));answer(activity.response);}
      else if(activity.id==='personal-a'){const adapted=bank7('g7U01_3',25040,'check','personal-a');expect(screen.getByText(adapted.prompt)).toBeTruthy();answer(adapted.response);}
      else if(activity.id==='personal-b')answer(bank7('g7U01_3',25041,'check','personal-b').response);
      else answer(activity.response);
    }
    fireEvent.click(screen.getByRole('button',{name:i===0?'დაწყება':i===base.activities.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));
  }
  const stored=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(id)];expect(stored.skills.g7U01_3).toEqual({firstCorrect:2,total:2});expect(stored.skills.g7U05_4).toBeUndefined();
  await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').some((r:{lessonId:string})=>r.lessonId===practiceFollowupId(id,'g7U01_3'))).toBe(true));
 });

 it('lesson 16 revisits a missed substitution prerequisite after warm-up',()=>{
  const base=LESSON_CONTENT['g7-u20-l16'],ids=['warm','warm-substitution','prerequisite-review'];const activities=ids.map(id=>base.activities.find(a=>a.id===id)!);render(<LessonPlayer entry={getLessonEntry(base.id)!} lesson={{...base,activities}} backTo="/student/lessons"/>);
  for(const id of ['warm','warm-substitution']){const item=activities.find(a=>a.id===id);if(!item||item.kind!=='question')throw Error('missing warm-up');if(id==='warm-substitution'){answer(item.response,true);fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));}answer(item.response);fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));}
  const adapted=bank7('g7U06_1',16099,'practice','prerequisite-review');expect(screen.getByText(adapted.prompt)).toBeTruthy();answer(adapted.response);
 });
 it('catch-up preview does not expose prior student results or write follow-ups',()=>{
  const prior={[lessonProgressKey('g7-u20-l22')]:{status:'completed',skills:{g7U07_8:{firstCorrect:0,total:1}}}};const saved=JSON.stringify(prior);localStorage.setItem(LEARN_STORAGE_KEY,saved);resetProgressCache();const base=LESSON_CONTENT['g7-u20-l26'];render(<LessonPlayer entry={getLessonEntry(base.id)!} lesson={base} backTo="/student/lessons" preview/>);
  fireEvent.click(screen.getByRole('button',{name:'შემდეგი ნაბიჯი'}));expect(screen.getByText('პირადი შედეგების სანახავად შედი ანგარიშით.')).toBeTruthy();expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBe(saved);expect(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')).toBeNull();
 });

 it('catch-up uses previous observed misses and preserves readiness evidence separately',async()=>{
  const id='g7-u20-l26',prior={[lessonProgressKey('g7-u20-l22')]:{status:'completed' as const,skills:{g7U07_8:{firstCorrect:0,total:1}}}};localStorage.setItem(LEARN_STORAGE_KEY,JSON.stringify(prior));resetProgressCache();const base=LESSON_CONTENT[id],tasks=grade7CatchupActivities(26,{scores:{},progress:prior,assigned:[]});
  render(<LessonPlayer entry={getLessonEntry(id)!} lesson={base} backTo="/student/lessons"/>);
  for(const [i,activity] of tasks.entries()){
   if(activity.id==='diagnostic-a'){expect(screen.getByText((activity as {prompt:string}).prompt)).toBeTruthy();}
   if(activity.kind==='question'){
    if(activity.id==='target-a'){expect(screen.queryByRole('button',{name:'მინიშნება'})).toBeNull();answer(activity.response,true);expect(screen.getByRole('button',{name:'მინიშნება'})).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));}
    answer(activity.response);
   }
   fireEvent.click(screen.getByRole('button',{name:i===0?'დაწყება':i===tasks.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));
  }
  const stored=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!);expect(stored[lessonProgressKey(id)].skills.g7U07_8).toEqual({firstCorrect:2,total:2});expect(stored[lessonProgressKey('g7-u20-l22')].skills.g7U07_8.firstCorrect).toBe(0);
  await waitFor(()=>expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]').some((r:{lessonId:string})=>r.lessonId===practiceFollowupId(id,'g7U07_8'))).toBe(true));
 });

 it('Term 2 buffer lets the learner choose an observed priority before questions are generated',()=>{
  const id='g7-u20-l45';const prior={[lessonProgressKey('g7-u20-l29')]:{status:'started'}};localStorage.setItem(LEARN_STORAGE_KEY,JSON.stringify(prior));resetProgressCache();const base=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={base} backTo="/student/lessons"/>);
  fireEvent.click(screen.getByRole('button',{name:'დაწყება'}));fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
  const selectList=screen.getByText('პრიორიტეტები').parentElement!;const buttons=within(selectList).getAllByRole('button',{name:'ამ თემის არჩევა'});fireEvent.click(buttons[1]);expect(buttons[1].getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));const expected=bank7('g7U08_8',45090,'practice','worked');expect(screen.getByText(new RegExp(expected.prompt.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')))).toBeTruthy();
 });

 it('Term 2 game records an independently chosen challenge and assigns a missed topic',async()=>{
  const id='g7-u20-l44',base=LESSON_CONTENT[id];render(<LessonPlayer entry={getLessonEntry(id)!} lesson={base} backTo="/student/lessons"/>);
  for(const [i,a] of base.activities.entries()){
   if(a.id==='choose-challenges'){
    fireEvent.click(within(screen.getByRole('group',{name:'გამოწვევები'})).getByRole('button',{name:/ალბათობა/}));const b=bank7('g7U12_2',44002,'check','game-choice');if(b.response.type!=='choice')throw Error('choice');const radios=screen.getAllByRole('radio');const right=Number(b.response.answer);fireEvent.click(radios[(right+1)%radios.length]);fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));fireEvent.click(radios[right]);fireEvent.click(screen.getByRole('button',{name:'შემოწმება'}));
   }
   if(a.kind==='question')answer(a.response);
   fireEvent.click(screen.getByRole('button',{name:i===0?'დაწყება':i===base.activities.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));
  }
  const stored=JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!);expect(stored[lessonProgressKey(id)].skills.g7U12_2).toEqual({firstCorrect:0,total:1});await waitFor(()=>{const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(rows.some((r:{lessonId:string})=>r.lessonId===practiceFollowupId(id,'g7U12_2'))).toBe(true)});
 });

 it.each(Object.keys(LESSON_CONTENT).filter(id => getLessonEntry(id)))('plays and completes %s only after the checks', async id => {
  const base = LESSON_CONTENT[id]; const lesson = {...base, shufflePractice:false};
  const entry = getLessonEntry(id)!;
  localStorage.setItem(LEARN_STORAGE_KEY, JSON.stringify(id === lessonProgressKey(id) ? {} : {[id]: {status:'completed'}})); resetProgressCache();
  render(<LessonPlayer entry={entry} lesson={lesson} backTo="/student/lessons" />);
  let stored = JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!);
  expect(stored[lessonProgressKey(id)].status).toBe('started');
  let madeMistake = false;
  for (let i=0; i<lesson.activities.length; i++) {
   const activity = lesson.activities[i];
   if (['g7-u20-l19','g7-u20-l24','g7-u20-l32','g7-u20-l37','g7-u20-l43','g7-u20-l52','g7-u20-l57'].includes(id) && activity.id === 'review-remediation') {
    const first=lesson.activities.find(a=>a.kind==='question'&&a.stage==='check');if(!first||first.kind!=='question'||first.response.type!=='choice')throw Error('missing quiz');
    const section=screen.getByRole('button',{name:'ხელახლა შემოწმება'}).closest('section')!;
    fireEvent.click(within(section).getAllByRole('radio')[Number(first.response.answer)]);fireEvent.click(within(section).getByRole('button',{name:'ხელახლა შემოწმება'}));expect(within(section).getByRole('status').textContent).toContain('სწორია');
   }
   if (activity.kind === 'question') {
    if (activity.stage === 'check' && id.startsWith('g1-') && !/^g1-u(?:0[3-9]|10|1[6789]|2[0-5])-/.test(id)) expect(screen.queryByRole('button',{name:'მინიშნება'})).toBeNull();
    if ((G6_SHORT_REVIEWS.includes(id) || G7_SHORT_REVIEWS.includes(id) || id==='g6-u20-l72') && activity.stage === 'check') {
      const wrong=!madeMistake; answer(activity.response,wrong); madeMistake=true;
      if(wrong && activity.maxAttempts!==1){fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));answer(activity.response);}
      expect(screen.queryByText('სწორი პასუხი:')).toBeNull();
      fireEvent.click(screen.getByRole('button',{name:i===lesson.activities.length-1?'გაკვეთილის დასრულება':'გაგრძელება'}));
      continue;
    }
    if (['g6-u20-l37','g6-u20-l46','g6-u20-l54','g6-u20-l62','g6-u20-l69','g6-u20-l72'].includes(id) && activity.stage === 'check') {
      answer(activity.response,!madeMistake); madeMistake = true;
      expect(screen.queryByText('სწორი პასუხი:')).toBeNull();
      if(activity.response.type === 'choice') expect(document.querySelector('.lp-choice.is-correct, .lp-choice.is-wrong')).not.toBeNull();
      fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
      continue;
    }
    if (['g6-u20-l10','g6-u20-l17','g6-u20-l22','g6-u20-l31','g7-u20-l8','g7-u20-l13','g7-u20-l19','g7-u20-l24','g7-u20-l32','g7-u20-l37','g7-u20-l43','g7-u20-l52','g7-u20-l57'].includes(id) && activity.stage === 'check') {
      answer(activity.response,!madeMistake); madeMistake = true;
      expect(screen.getByText('პასუხი ჩაიწერა')).toBeTruthy();
      expect(document.querySelector('.lp-choice.is-correct, .lp-choice.is-wrong')).toBeNull();
      fireEvent.click(screen.getByRole('button',{name:'გაგრძელება'}));
      continue;
    }
    if ((id === 'g1-u02-l6' && activity.id === 'count-1') || (((id === 'g3-u15-l2' || id.startsWith('g4-') || id.startsWith('g5-') || id.startsWith('g6-') || id.startsWith('g7-')) || /^g1-u(?:1[123456789]|2[0-5])-/.test(id) || id.startsWith('g2-')) && !madeMistake && activity.stage === 'check' && (activity.response.type === 'choice' || activity.response.type === 'numeric'))) {
      madeMistake = true;
      answer(activity.response, true);
      expect(screen.getByText(id.startsWith('g1-') || id.startsWith('g2-') ? 'თითქმის!' : 'ჯერ არ არის სწორი')).toBeTruthy();
      fireEvent.click(screen.getByRole('button',{name:'ხელახლა ცდა'}));
    }
    answer(id === 'g5-u20-l3' && activity.id === 'final' && madeMistake ? grade5WeakestReflection({g5U01_7:{firstCorrect:1,total:2}}).response : activity.response);
    expect(screen.getAllByText(/სწორია/)[0]).toBeTruthy();
   }
   fireEvent.click(screen.getByRole('button',{name: i === 0 && activity.id === 'welcome' ? 'დაწყება' : i === lesson.activities.length - 1 ? 'გაკვეთილის დასრულება' : 'გაგრძელება'}));
  }
  if (id === 'g1-u12-l5' || id === 'g1-u13-l5' || id === 'g1-u15-l4' || id === 'g2-u07-l3' || id === 'g2-u08-l5' || id === 'g4-u30-l1' || id === 'g4-u31-l1' || G6_SHORT_REVIEWS.includes(id) || G7_SHORT_REVIEWS.includes(id) || ['g5-u20-l7','g5-u20-l13','g5-u20-l19','g5-u20-l24','g5-u20-l25','g5-u20-l30','g5-u20-l36','g5-u20-l42','g5-u20-l45','g5-u20-l52','g5-u20-l57','g5-u20-l64','g5-u20-l69','g5-u20-l70','g5-u20-l71'].includes(id)) {
    expect(screen.getByRole('heading',{name:'შედეგები მიმართულებების მიხედვით'})).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!)[lessonProgressKey(id)].status).toBe('started');
    fireEvent.click(screen.getByRole('button',{name:'შერჩეული სავარჯიშოები'}));
    expect(screen.getByRole('heading',{name:'სავარჯიშოების შერჩევა'})).toBeTruthy();
    if (id === 'g1-u12-l5') await waitFor(() => {
      const rows = JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1') || '[]');
      expect(rows.map((row: { lessonId: string }) => row.lessonId)).toEqual(['g1-u12-l5@grade1-foundations-v1:objectsU03']);
    });
    if (id === 'g4-u30-l1' || id === 'g4-u31-l1') await waitFor(() => {
      const rows = JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1') || '[]');
      expect(rows).toEqual([]);
    });
    fireEvent.click(screen.getByRole('button',{name:'გაკვეთილის დასრულება'}));
  }
  stored = JSON.parse(localStorage.getItem(LEARN_STORAGE_KEY)!);
  expect(stored[lessonProgressKey(id)].status).toBe('completed');
  if (id === 'g1-u12-l5') { expect(stored[lessonProgressKey(id)].skills.hundredChart).toEqual({firstCorrect:0,total:1}); expect(stored[lessonProgressKey(id)].skills.objectsU03).toBeUndefined(); }
  if (!['g5-u20-l26','g5-u20-l46','g7-u20-l44','g7-u20-l45','g7-u20-l46'].includes(id)) expect(screen.getByText('პირველი ცდის შედეგები:')).toBeTruthy();
  if (/^g5-u20-l(?:[1-6]|[89]|1[01245678]|2[0-3]|2[789]|3[1-5]|3[7-9]|4[0134789]|5[01345689]|60)$/.test(id) || /^g4-u(?:01-l[1-6]|02-l[1-3]|03-l[1-6]|04-l[1-4]|05-l1|06-l1|07-l[1-4]|08-l[1-2]|09-l[1-3]|10-l[1-3]|11-l[1-6]|12-l[1-2]|29-l(?:[1-9]|1[0-3]))$/.test(id) || /^g3-u(?:07-l[1-4]|08-l[1-2]|09-l[1-2]|12-l[1-3]|14-l[12]|15-l2|16-l(?:[1-9]|1[0-6]))$/.test(id)) await waitFor(() => {
    const rows = JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1') || '[]');
    expect(rows.map((row: {lessonId:string})=>row.lessonId)).toEqual((id.startsWith('g4-') || id.startsWith('g5-') || id.startsWith('g6-')) ? lessonHomework(id).map(skill=>practiceFollowupId(id,skill)) : GRADE3_HOMEWORK[id].map(skill=>grade3FollowupId(id,skill)));
    expect(screen.getAllByRole('button',{name:'ვარჯიშის დაწყება'})).toHaveLength(lessonHomework(id).length);
  });
  if (['g5-u20-l57','g5-u20-l64','g5-u20-l69'].includes(id)) await waitFor(() => {const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(rows).toEqual([]);});
  if (/^g6-u20-l(?:[1-9]|1[1-5])$/.test(id)) await waitFor(() => { const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(lessonHomework(id).map(skill=>practiceFollowupId(id,skill))); });
  if (id === 'g6-u20-l37' || id === 'g6-u20-l46') await waitFor(() => {const skill=id==='g6-u20-l37'?'g6U08_1':'g6U10_1'; const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(stored[lessonProgressKey(id)].skills[skill].firstCorrect).toBe(0);expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(lessonHomework(id).map(s=>practiceFollowupId(id,s)));});
  if (id === 'g6-u20-l54' || id === 'g6-u20-l62') await waitFor(() => {const skill=id==='g6-u20-l54'?'g6U12_1':'g6U16_1';const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(stored[lessonProgressKey(id)].skills[skill].firstCorrect).toBeLessThan(stored[lessonProgressKey(id)].skills[skill].total);expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(lessonHomework(id).map(s=>practiceFollowupId(id,s)));});
  if (id === 'g6-u20-l67' || id === 'g6-u20-l68') await waitFor(() => {const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(lessonHomework(id).map(skill=>practiceFollowupId(id,skill)));});
  if (id.startsWith('g7-u20-') && !['g7-u20-l8','g7-u20-l13','g7-u20-l19','g7-u20-l24','g7-u20-l25','g7-u20-l26','g7-u20-l32','g7-u20-l37','g7-u20-l43','g7-u20-l44','g7-u20-l45','g7-u20-l46','g7-u20-l52','g7-u20-l57'].includes(id)) await waitFor(() => {const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(lessonHomework(id).map(skill=>practiceFollowupId(id,skill)));});
  if (id === 'g7-u20-l32' || id === 'g7-u20-l37') await waitFor(() => {const skill=id==='g7-u20-l32'?'g7U08_1':'g7U10_3';const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(stored[lessonProgressKey(id)].skills[skill].firstCorrect).toBeLessThan(stored[lessonProgressKey(id)].skills[skill].total);expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual([practiceFollowupId(id,skill as Parameters<typeof practiceFollowupId>[1])]);});
  if (id === 'g7-u20-l19' || id === 'g7-u20-l24') await waitFor(() => {const skill=id==='g7-u20-l19'?'g7U05_1':'g7U07_1';const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(stored[lessonProgressKey(id)].skills[skill].firstCorrect).toBe(0);expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(id==='g7-u20-l19'?lessonHomework(id).map(s=>practiceFollowupId(id,s)):[practiceFollowupId(id,skill as Parameters<typeof practiceFollowupId>[1])]);});
  if (id === 'g7-u20-l8' || id === 'g7-u20-l13') await waitFor(() => {const skill=id==='g7-u20-l8'?'g7U01_1':'g7U03_3';const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(stored[lessonProgressKey(id)].skills[skill].firstCorrect).toBe(0);expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(lessonHomework(id).map(s=>practiceFollowupId(id,s)));});
  if (id === 'g6-u20-l69') await waitFor(() => {const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(stored[lessonProgressKey(id)].skills.g6U18_1.firstCorrect).toBe(0);expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(lessonHomework(id).map(s=>practiceFollowupId(id,s)));});
  if (id === 'g6-u20-l70' || id === 'g6-u20-l71') await waitFor(() => {const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(lessonHomework(id).map(skill=>practiceFollowupId(id,skill)));});
  if (id === 'g6-u20-l72') {expect(stored[lessonProgressKey(id)].skills.g6U04_6.firstCorrect).toBe(0);expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]')).toEqual([]);}
  if (id === 'g6-u20-l10') await waitFor(() => {const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]'); expect(stored[lessonProgressKey(id)].skills.g6U01_1.firstCorrect).toBe(0);expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(lessonHomework(id).map(s=>practiceFollowupId(id,s)));});
  if (id === 'g5-u20-l70' || id === 'g5-u20-l71') await waitFor(() => {const rows=JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1')||'[]');expect(rows.map((row:{lessonId:string})=>row.lessonId)).toEqual(lessonHomework(id).map(skill=>practiceFollowupId(id,skill)));});
  if (id === 'g1-u21-l1') await waitFor(() => expect(screen.getByText('სავარჯიშოები გაკვეთილის შემდეგ')).toBeTruthy());
  if (id === 'g1-u23-l2' || id === 'g1-u25-l1') await waitFor(() => {
    const rows = JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1') || '[]');
    expect(rows.filter((row: {lessonId:string}) => row.lessonId.startsWith(`${id}@`))).toHaveLength(2);
    expect(screen.getAllByRole('button',{name:'ვარჯიშის დაწყება'})).toHaveLength(2);
  });
  if (id === 'g1-u02-l6') {
    expect(stored[lessonProgressKey(id)].skills.counting).toBeUndefined();
    expect(stored[lessonProgressKey(id)].skills.tens).toEqual({firstCorrect:1,total:1});
    await waitFor(() => expect(JSON.parse(localStorage.getItem('axiom-academy.preview.lesson-followups.v1') || '[]').length).toBeGreaterThan(0));
  }
  if (/^g1-u(?:1[6789]|2[0-5])-/.test(id)) {
    cleanup(); resetProgressCache();
    const fresh=renderHook(()=>useLessonProgress());
    expect(getLessonProgress(fresh.result.current,id)).toMatchObject({status:'completed',checkTotal:lesson.activities.filter(a=>a.kind==='question'&&a.stage==='check').length});
    fresh.unmount();
  }
 });
});
