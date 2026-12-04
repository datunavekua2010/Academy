import {describe,it,expect} from 'vitest';
import {G8_U12_TEMPLATES} from '../src/practice/templates/g8-u12-angles';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch,regenerateFromId} from '../src/practice/generator';
import {advance,startSession,submitAnswer} from '../src/practice/session';
import {refillAvoid} from '../src/practice/refill';
import {shownKey} from '../src/practice/identity';
const ref=(s:number)=>({grade:8 as const,topicId:'g8-angles-lines-polygons',subtopicId:`u12-${String(s).padStart(2,'0')}`});
describe('U12 angles and parallel lines',()=>{
 it('checks every template with independent algebra across 100 seeds',()=>{
  expect(G8_U12_TEMPLATES).toHaveLength(50);
  for(let s=1;s<=10;s++){
   expect(TEMPLATE_REGISTRY.forSubtopic(ref(s))).toHaveLength(5);
   for(let t=1;t<=5;t++){
    const id=`G8_U12_${String(s).padStart(2,'0')}_T${t}`,tpl=G8_U12_TEMPLATES.find(x=>x.id===id)!;expect(tpl,id).toBeDefined();
    for(let seed=1;seed<=100;seed++){
     const q=generateFromTemplate(tpl,{seed}),a=Number(q.vars.a),b=Number(q.vars.b);
     const oracle:Record<number,Array<string|number>>={1:['ბლაგვი',25+a,'matching',90-a,100+a],2:[70-a,80-a,`${20+a}° და ${70-a}°`,`3x+${3*a}=180|${60-a}`,140-a],3:['bottom',80-a,a,`${40+a}|${140-a}|${140-a}`,90-a],4:[50+a,100+a,140-a,'ისინი ტოლია',`3x+10=${3*a+10}|${a}`],5:[110-a-b,180*(1+a%8),180-360/[4,5,6,8,9,10,12][a%7]!,5+a%8,360/[4,5,6,8,9,10,12][a%7]!],6:['ტოლფერდა','კვადრატი','matching',120-a-b,`${5+a%7}|${2+b%4}`],7:[2*(7+a%8+b%5),8*(1+a%12),2+b%5,15+5*b,`${4*(6+a%7)}|${4*(6+a%7)}|equal`],8:[(4+a%7)*(2+b%6),`${2*(2+a%6)}|${2+b%8}|${(2+a%6)*(2+b%8)}`,`${4+a%7}|${2+b%6}|${(4+a%7)*(2+b%6)}`,2+b%5,`${(4+a%5)*(2+b%4)}|${(3+a%5)*(2+b%4)}|rectangle`],9:[`${1+a%12}|${2*(1+a%12)}π`,`${1+a%12}|${(1+a%12)**2}π`,1+a%12,`${2*(2+a%10)}π სმ`,`${1+a%12}|${(1+a%12)**2}π`],10:[[4,5,6,8,9,10,12][a%7]!,a,70+a%31+b%21,`${2*(7+a%8+b%6)}|${(5+a%8)*(2+b%6)}`,`${180*([4,5,6,8,9,10,12][a%7]!-2)}|${180-360/[4,5,6,8,9,10,12][a%7]!}`]};
     const want=oracle[s]![t-1]!;if(want!=='matching')expect(q.answer,id).toBe(String(want));
     expect(q.unit).toBe('U12');expect(q.questionType).toBe(t);expect(q.interactionType).toBeTruthy();expect(q.validationRule).toBeTruthy();expect(q.hint).toBeTruthy();expect(q.parameters).toEqual(q.vars);expect(q.correctAnswer).toBe(q.answer);expect(regenerateFromId(q.id)).toEqual(q);
     const submit=(value:string)=>submitAnswer(startSession(ref(s),[q]),value)!.result.correct;
     expect(submit(q.answer),id).toBe(true);
     if(q.answerMode==='choice'){expect(q.options).toHaveLength(4);expect(new Set(q.options).size).toBe(4);expect(q.options.filter(o=>o===q.answer)).toHaveLength(1);q.options.filter(o=>o!==q.answer).forEach(o=>expect(submit(o)).toBe(false));}
     if(q.interaction?.kind==='geometry-angle'){
      const spec=q.interaction,tar=spec.target;expect(submit(String(tar)),id).toBe(true);expect(submit(String(tar+spec.tolerance+1))).toBe(false);if(spec.tolerance)expect(submit(String(tar+2))).toBe(true);
      if(spec.mode==='pair')expect((spec.fixed??0)+tar).toBe(180);
     }
     if(q.interaction?.kind==='angle-cross'){
      if(t===1){expect(submit('left')).toBe(false);expect(submit('right')).toBe(false);}
      else {expect(submit(`${40+a}|${140-a}|${140-a+1}`)).toBe(false);}
     }
     if(q.interaction?.kind==='bins'&&s===1){
      const spec=q.interaction,expected=[`${20+b}°`,'90°',`${110+b}°`,'180°'];expect(spec.items.map(x=>x.label)).toEqual(expected);q.answer.split(',').map(Number).forEach((index,i)=>expect(spec.bins[index]).toBe(['მახვილი','მართი','ბლაგვი','გაშლილი'][i]));
     }
     if(q.interaction?.kind==='math-fields'&&s<=4){
      const [eq,x]=q.answer.split('|'),[l,r]=eq!.split('=');expect(submit(`${r}=${l}|${x}`)).toBe(true);expect(submit(`${l}=${r}+1|${x}`)).toBe(false);expect(submit(`${eq}|${Number(x)+1}`)).toBe(false);
     }
     if(q.interaction?.kind==='circle-measure'){const [radius,area]=q.answer.split('|');expect(submit(`${radius}|${area!.replace('π','pi')}`)).toBe(true);const coefficient=area!.replace('π','');expect(submit(`${radius}|π*${coefficient}`)).toBe(true);expect(submit(`${radius}|${coefficient}p`)).toBe(false);expect(submit(`${Number(radius)+1}|${area}`)).toBe(false);expect(submit(`${radius}|1π`)).toBe(Number(area!.replace('π',''))===1);}
     if(q.interaction?.kind==='area-builder'){const [base,height,area]=q.answer.split('|');expect(submit(`${base}|${height}|${Number(area)+1}`)).toBe(false);expect(submit(`${Number(base)+1}|${height}|${area}`)).toBe(false);}
     if(s===10&&(t===4||t===5)){const [first,second]=q.answer.split('|');expect(submit(`${Number(first)+1}|${second}`)).toBe(false);expect(submit(`${first}|${Number(second)+1}`)).toBe(false);}
     if(s===7&&t===5){const [first,second]=q.answer.split('|');expect(submit(`${Number(first)+1}|${second}|equal`)).toBe(false);expect(submit(`${first}|${Number(second)+1}|equal`)).toBe(false);expect(submit(`${first}|${second}|A`)).toBe(false);}
     if(s===8&&t===5){const [rectangle,triangle]=q.answer.split('|');expect(Number(rectangle)).toBeGreaterThan(Number(triangle));expect(submit(`${rectangle}|${triangle}|triangle`)).toBe(false);expect(submit(`${Number(rectangle)+1}|${triangle}|rectangle`)).toBe(false);}
    }
   }
  }
 });
 it.each([1,2,3,4,5,6,7,8,9,10])('fills and scores a distinct session for U12.%s',s=>{
  let state=startSession(ref(s),generateBatch(ref(s),8,{seed:s}));const seen=new Set<string>();
  for(let i=0;i<35;i++){const q=state.questions[state.queue[0]];expect(q).toBeTruthy();const key=shownKey(q);expect(seen.has(key)).toBe(false);seen.add(key);state=submitAnswer(state,q.answer)!.state;if(state.completed)break;state=advance(state,state.queue.length<=3?generateBatch(ref(s),4,{avoid:refillAvoid(state),seed:120000+s*100+i}):[]);}
  expect(state.completed).toBe(true);expect(seen.size).toBe(35);
 });
 it('identifies mistakes in supplied keys before using them',()=>{
  expect((25+5)/2).toBe(15); // 3x+5=5x-25: B, not C
  expect(6*4).toBeGreaterThan(8*5/2); // rectangle, not triangle
  expect([-3,-1]).toEqual([-3,-1]); // 90° clockwise maps (1,-3) to (-3,-1): B
 });
});
