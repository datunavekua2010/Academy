import type { Lesson, QuestionActivity } from '../types';
import { grade3Pages, REDESIGNED_G3_IDS } from './g3-redesign-pages';
import { grade3FinalPages, FINAL_G3_IDS } from './g3-final-redesign-pages';
import { grade3FinalQuestions } from './g3-final-redesign-selections';
export const ALL_REDESIGNED_G3_IDS = [...REDESIGNED_G3_IDS, ...FINAL_G3_IDS];
import { grade3Questions } from './g3-redesign-selections';
export { REDESIGNED_G3_IDS } from './g3-redesign-pages';

/** Existing hands-on activities remain available inside the relevant explanations. */
const tools: Record<string,Record<number,string>> = {
 'g3-u14-l1':{0:'steps'}, 'g3-u14-l2':{0:'equation',2:'age',4:'code'}, 'g3-u14-l3':{0:'gaps',1:'interval',2:'clues',3:'eliminate',4:'balance'}, 'g3-u14-l4':{1:'matching',3:'advanced'},
 'g3-u15-l1':{1:'equal',2:'halves'}, 'g3-u15-l2':{0:'warm-thirds',1:'thirds',3:'quarters'},
 'g3-u16-l1':{1:'lab'}, 'g3-u16-l2':{1:'lab'}, 'g3-u16-l3':{1:'lab'}, 'g3-u16-l4':{1:'lab'}, 'g3-u16-l5':{1:'lab'}, 'g3-u16-l6':{1:'lab'}, 'g3-u16-l7':{1:'lab'}, 'g3-u16-l8':{1:'lab'}, 'g3-u16-l9':{1:'lab'}, 'g3-u16-l10':{1:'lab'}, 'g3-u16-l11':{1:'lab'}, 'g3-u16-l12':{1:'lab'}, 'g3-u16-l13':{1:'lab'}, 'g3-u16-l14':{1:'lab'}, 'g3-u16-l15':{1:'lab'}, 'g3-u16-l16':{1:'lab'},
 'g3-u01-l1':{0:'lab-0',2:'lab-1',4:'lab-3'}, 'g3-u01-l2':{0:'lab-0',1:'lab-1',4:'lab-3'}, 'g3-u01-l3':{0:'lab-0'}, 'g3-u01-l4':{0:'lab-0',2:'lab-1',3:'lab-2'},
 'g3-u02-l1':{2:'lab-1',1:'lab-2'}, 'g3-u02-l2':{0:'lab-0',1:'lab-1',3:'lab-2'}, 'g3-u02-l3':{0:'lab-0',2:'lab-1',4:'lab-3'},
 'g3-u03-l1':{0:'lab-0'}, 'g3-u03-l2':{1:'lab-0',2:'lab-1',3:'lab-2',4:'lab-3'}, 'g3-u03-l3':{1:'lab-0',2:'lab-1',3:'lab-2',4:'lab-3'}, 'g3-u03-l4':{1:'lab-1'},
 'g3-u03-l5':{1:'lab-2',2:'lab-3'}, 'g3-u03-l6':{0:'lab-0',4:'lab-3'}, 'g3-u03-l7':{0:'information',1:'model'}, 'g3-u03-l8':{0:'part-whole',4:'substitute'},
 'g3-u04-l1':{0:'tap-groups',1:'equal-groups',2:'zero-one',4:'table'}, 'g3-u04-l2':{0:'groups',3:'table'}, 'g3-u04-l3':{0:'factor-groups',2:'tens',3:'hundreds'}, 'g3-u04-l4':{0:'read-array',2:'show-array',4:'build-array'}, 'g3-u04-l5':{0:'repeat',2:'compare',3:'square'}, 'g3-u04-l6':{0:'tens',1:'hundreds',3:'table',4:'detect'},
 'g3-u05-l1':{0:'sharing',3:'family'}, 'g3-u05-l2':{0:'round',5:'verify'}, 'g3-u05-l3':{0:'table',2:'model'}, 'g3-u06-l1':{0:'place'}, 'g3-u06-l3':{0:'compare',2:'equalize'}, 'g3-u07-l1':{3:'first'}, 'g3-u08-l1':{0:'part-whole'}, 'g3-u08-l2':{0:'groups'}, 'g3-u09-l1':{0:'tens'},
 'g3-u12-l5':{0:'pairs'}, 'g3-u10-l1':{0:'thermo',2:'ruler',3:'balance'}, 'g3-u10-l2':{0:'ruler',2:'flat',3:'solid'}, 'g3-u10-l3':{4:'cube'}, 'g3-u10-l4':{1:'perimeter',3:'angles'}, 'g3-u10-l5':{0:'lines',3:'flat',4:'fill'},
 'g3-u11-l1':{1:'coins'}, 'g3-u11-l2':{1:'coins'}, 'g3-u13-l1':{2:'clock',3:'timeline',4:'calendar'}, 'g3-u13-l2':{1:'timeline',2:'clocks'},
};

export function redesignGrade3Lesson(lesson:Lesson):Lesson {
 const pages=grade3Pages(lesson.id) ?? grade3FinalPages(lesson.id); if(!pages) return lesson;
 const selection=grade3Questions[lesson.id] ?? grade3FinalQuestions[lesson.id];
 if(!selection || pages.length!==6) throw new Error(`Invalid Grade 3 redesign: ${lesson.id}`);
 const question=(id:string):QuestionActivity=>{
  const a=lesson.activities.find(item=>item.id===id);
  if(!a || a.kind!=='question') throw new Error(`Missing Grade 3 question ${lesson.id}/${id}`);
  return a;
 };
 const interactive=(index:number)=>{
  const id=tools[lesson.id]?.[index]; if(!id) return undefined;
  const a=lesson.activities.find(item=>item.id===id);
  if(!a || a.kind!=='explore') throw new Error(`Missing Grade 3 exploration ${lesson.id}/${id}`);
  return {title:a.title,prompt:a.prompt,tool:a.tool};
 };
 const [opening,first,second]=selection.map(question);
 return {...lesson,screenCount:10,shufflePractice:false,
  completion:{...lesson.completion,minCheckCorrect:Math.min(2,lesson.completion.minCheckCorrect)},
  activities:[
   {...opening,stage:'challenge',screen:1,mascot:{intro:'გამარჯობა! ჯერ ერთად ვცადოთ კითხვა. შეცდომაც სწავლის ნაწილია!'}},
   ...pages.map(([title,explanation,axi],i)=>{
    const split=explanation.indexOf('.')+1;
    return {id:`axi-explain-${i+1}`,kind:'explain' as const,stage:'understand' as const,screen:i+2,title,prompt:explanation.slice(0,split),blocks:[{type:'text' as const,text:explanation.slice(split).trim()}],mascot:{intro:axi},interactive:interactive(i)};
   }),
   {...first,stage:'check',screen:8,mascot:{intro:'ახლა დამოუკიდებლად სცადე — ყურადღებით წაიკითხე.'}},
   {...second,stage:'check',screen:9,mascot:{intro:'კიდევ ერთი კითხვა და ჩვენს მოგზაურობას დავასრულებთ!'}},
  ],
 };
}
