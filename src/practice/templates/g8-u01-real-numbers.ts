import { defineTemplate, type QuestionTemplate, type Vars } from './types';

/** Fifty supplied U01 question types, five per subtopic. The first type in
 * each subtopic also produces additional numerical variations for practice. */
const topicId = 'g8-real-numbers';
const num = (v: Vars, key: string) => Number(v[key]);
const string = (v: Vars, key: string) => String(v[key]);
const variable = (min: number, max: number) => ({kind:'int' as const,min,max});
const derived = (fn:(v:Vars)=>string|number) => ({kind:'choice' as const,values:(v:Vars)=>[fn(v)]});
const seq = (u:number,t:number) => `g8-u01-${String(u).padStart(2,'0')}-q${t}`;
const sub = (u:number) => `u01-${String(u).padStart(2,'0')}`;
const base = (u:number,t:number,prompt:string,variables:QuestionTemplate['variables']) => ({id:seq(u,t),grade:8 as const,topicId,unitId:topicId,subtopicId:sub(u),prompt,variables});
const exact = (u:number,t:number,prompt:string) => base(u,t,'{p}',{p:derived(()=>prompt)});
const choice = (u:number,t:number,prompt:string,options:string[],answer:string,explanation:string):QuestionTemplate => defineTemplate({...exact(u,t,prompt),answer:()=>answer,options:()=>options,optionCount:options.length,explanation:()=>explanation});
const input = (u:number,t:number,prompt:string,answer:number,explanation:string,acceptedAnswers?:string[]):QuestionTemplate => defineTemplate({...exact(u,t,prompt),answer:()=>answer,format:{kind:Number.isInteger(answer)?'integer':'decimal',decimals:3,entry:true},acceptedAnswers:acceptedAnswers?()=>acceptedAnswers:undefined,answerDisplay:acceptedAnswers?()=>acceptedAnswers.join(', '):undefined,explanation:()=>explanation});
const multi = (u:number,t:number,prompt:string,options:string[],answers:string[],explanation:string):QuestionTemplate => defineTemplate({...exact(u,t,prompt),answer:()=>answers.join(', '),multi:{},options:()=>options,optionCount:options.length,explanation:()=>explanation});
const numericValue = (s:string):number => {
  if(s.startsWith('√'))return Math.sqrt(Number(s.slice(1)));
  if(s.includes('/')){const [a,b]=s.split('/').map(Number);return a/b;}
  return Number(s);
};
const order = (u:number,t:number,prompt:string,items:string[],direction:'asc'|'desc',explanation:string):QuestionTemplate => defineTemplate({
 ...base(u,t,prompt,{items:{kind:'list',pick:{values:items,length:items.length,unique:true}}}),
 shuffle:{source:'items',direction,value:numericValue},
 answer:(_v,ctx)=>ctx.order!.map((item,i)=>({i:i+1,value:numericValue(item)})).sort((a,b)=>direction==='asc'?a.value-b.value:b.value-a.value).map(x=>x.i).join(','),
 explanation:()=>explanation,
});
const truth = (u:number,t:number,prompt:string,answer:boolean,explanation:string) => choice(u,t,prompt,['ჭეშმარიტია','მცდარია'],answer?'ჭეშმარიტია':'მცდარია',explanation);

export const G8_U01_TEMPLATES:QuestionTemplate[] = [
 // U01.1 rational numbers and integers
 defineTemplate({...base(1,1,'რომელი რიცხვია მთელი რიცხვი? {n}; −3/4; 2.5; √2',{n:variable(-50,50)}),answer:v=>String(v.n),options:v=>[String(v.n),'−3/4','2.5','√2'],explanation:({vars})=>`${vars.n} მთელი რიცხვია; დანარჩენები მთელი არ არის.`}),
 multi(1,2,'რომელ სიმრავლეებს ეკუთვნის რიცხვი −7?',['ნატურალური','მთელი','რაციონალური','ირაციონალური'],['მთელი','რაციონალური'],'−7 მთელი რიცხვია და მისი ჩაწერა შესაძლებელია როგორც −7/1.'),
 input(1,3,'შეავსე: 3/5 = □/20.',12,'5 · 4 = 20, ამიტომ 3 · 4 = 12.'),
 truth(1,4,'ყოველი მთელი რიცხვი რაციონალური რიცხვია.',true,'ყოველი მთელი n ჩაიწერება n/1 სახით.'),
 input(1,5,'იპოვე მთელი რიცხვი, რომელიც აკმაყოფილებს პირობას: −4 < □ < −2.',-3,'−4-სა და −2-ს შორის ერთადერთი მთელი რიცხვია −3.'),
 // U01.2 ordering rational numbers
 defineTemplate({...base(2,1,'დაალაგე ზრდადობით:',{items:{kind:'list',pick:{values:['−3/4','-0.75','-1/2','0.25','1/4','-1','0','1/2','3/4','-1/4','1','2/3','-2/3'],length:4,unique:true}}}),shuffle:{source:'items',direction:'asc',value:(s)=>numericValue(s.replace('−','-'))},answer:(_v,ctx)=>ctx.order!.map((x,i)=>({i:i+1,n:numericValue(x.replace('−','-'))})).sort((a,b)=>a.n-b.n).map(x=>x.i).join(','),explanation:()=> 'შეადარე რიცხვები მათი მნიშვნელობებით. ტოლი რიცხვები ნებისმიერი რიგით შეიძლება განლაგდეს.'}),
 choice(2,2,'შეავსე შესაბამისი ნიშნით: −3/4 □ −2/3.',['<','>','='],'<','−3/4 = −9/12 და −2/3 = −8/12, ამიტომ −3/4 < −2/3.'),
 choice(2,3,'რომელია უდიდესი?',['-1.2','-1.02','-1.15','-1.25'],'-1.02','უარყოფით რიცხვებში ნულთან უფრო ახლოს მდებარე რიცხვი მეტია.'),
 choice(2,4,'შეარჩიე რიცხვი, რომელიც 1/3-სა და 1/2-ს შორის მდებარეობს.',['1/4','5/12','2/3','3/4'],'5/12','1/3 = 4/12 და 1/2 = 6/12; მათ შორისაა 5/12.'),
 order(2,5,'დაალაგე კლებადობით:',['2/3','3/4','5/8'],'desc','საერთო მნიშვნელი 24 გვაძლევს 18/24 > 16/24 > 15/24.'),
 // U01.3 terminating decimals
 defineTemplate({...base(3,1,'ჩაწერე ათწილადის სახით: {n}/8.',{n:variable(1,79)}),answer:v=>num(v,'n')/8,format:{kind:'decimal',decimals:3,entry:true},explanation:({vars,answer})=>`${vars.n} ÷ 8 = ${answer}.`}),
 choice(3,2,'წარმოადგინე 0.36 უმარტივესი წილადის სახით.',['9/25','36/10','3/5','4/9'],'9/25','0.36 = 36/100 = 9/25.'),
 choice(3,3,'რომელი წილადი იძლევა სასრულ ათწილადს?',['1/3','2/7','7/20','5/9'],'7/20','20 = 2² · 5, ამიტომ 7/20 სასრული ათწილადია.'),
 input(3,4,'შეავსე: □/40 = 0.65.',26,'0.65 · 40 = 26.'),
 choice(3,5,'13/50-ის ათწილადი ჩანაწერი სასრულია თუ უსასრულო პერიოდული?',['სასრული','უსასრულო პერიოდული'],'სასრული','13/50 = 26/100 = 0.26.'),
 // U01.4 repeating decimals
 defineTemplate({...base(4,1,'რომელი რიცხვია უსასრულო პერიოდული ათწილადი?',{n:variable(10,99),rep:derived(v=>{const p=String(v.n);return p[0]===p[1]?`0.${p[0].repeat(3)}...`:`0.${p.repeat(3)}...`;})}),answer:v=>string(v,'rep'),options:v=>['0.25','0.375',string(v,'rep'),'0.125'],explanation:({vars})=>`${vars.rep} პერიოდულად იმეორებს ციფრთა ჯგუფს ${vars.n}.`}),
 choice(4,2,'წარმოადგინე 0.333... წილადის სახით.',['1/3','3/10','3/100','1/9'],'1/3','0.333... = 1/3.'),
 input(4,3,'მიუთითე პერიოდი რიცხვში 0.272727...',27,'მეორდება ციფრთა ჯგუფი 27.'),
 choice(4,4,'ჩაწერე 2/11 ათწილადის სახით.',['0.181818...','0.222...','0.18','0.121212...'],'0.181818...','2 ÷ 11 = 0.181818...; პერიოდი 18-ია.'),
 truth(4,5,'ყოველი უსასრულო ათწილადი ირაციონალური რიცხვია.',false,'უსასრულო პერიოდული ათწილადი რაციონალურია; მაგალითად 0.333... = 1/3.'),
 // U01.5 rational and irrational numbers
 defineTemplate({...base(5,1,'რომელი რიცხვია ირაციონალური?',{n:variable(2,150),root:derived(v=>`√${v.n}`)}),constraints:[{test:v=>!Number.isInteger(Math.sqrt(num(v,'n'))),note:'non-square'}],answer:v=>string(v,'root'),options:v=>['0.75','-4',string(v,'root'),'9/2'],explanation:({vars})=>`${vars.n} სრული კვადრატი არ არის, ამიტომ ${vars.root} ირაციონალურია.`}),
 choice(5,2,'რაციონალურია თუ ირაციონალური რიცხვი √49?',['რაციონალური','ირაციონალური'],'რაციონალური','√49 = 7, რომელიც რაციონალურია.'),
 multi(5,3,'მონიშნე ყველა ირაციონალური რიცხვი.',['√2','√16','π','0.125','√11'],['√2','π','√11'],'√16 = 4 და 0.125 = 1/8 რაციონალურია; დანარჩენი სამი ირაციონალურია.'),
 truth(5,4,'ორი რაციონალური რიცხვის ჯამი ყოველთვის რაციონალურია.',true,'წილადების საერთო მნიშვნელზე დაყვანით მათი ჯამიც წილადია.'),
 choice(5,5,'რომელი ირაციონალური რიცხვი მდებარეობს 2-სა და 3-ს შორის?',['√3','√5','√9','√16'],'√5','4 < 5 < 9, ამიტომ 2 < √5 < 3.'),
 // U01.6 roots and irrationality
 defineTemplate({...base(6,1,'გამოთვალე √{sq}.',{n:variable(2,45),sq:derived(v=>num(v,'n')**2)}),answer:v=>num(v,'n'),format:{entry:true},explanation:({vars})=>`${vars.n} × ${vars.n} = ${vars.sq}; მთავარი კვადრატული ფესვია ${vars.n}.`}),
 input(6,2,'შეავსე: √□ = 13.',169,'13² = 169.'),
 choice(6,3,'რომელი კვადრატული ფესვია ირაციონალური?',['√36','√64','√18','√121'],'√18','18 სრული კვადრატი არ არის; დანარჩენი ფესვები მთელი რიცხვებია.'),
 defineTemplate({...base(6,4,'შეუსაბამე თითოეულ რიცხვს მისი კვადრატული ფესვი: {a2}, {b2}, {c2}.',{a:variable(2,10),b:variable(11,14),c:variable(15,18),a2:derived(v=>num(v,'a')**2),b2:derived(v=>num(v,'b')**2),c2:derived(v=>num(v,'c')**2)}),interaction:v=>({kind:'bins',items:[{label:string(v,'a2')},{label:string(v,'b2')},{label:string(v,'c2')}],bins:[string(v,'a'),string(v,'b'),string(v,'c')]}),answer:()=> '0,1,2',explanation:({vars})=> `${vars.a}² = ${vars.a2}, ${vars.b}² = ${vars.b2} და ${vars.c}² = ${vars.c2}.`}),
 choice(6,5,'გაამარტივე √72.',['6√2','8√3','4√2','6√3'],'6√2','√72 = √(36 · 2) = 6√2.'),
 // U01.7 comparing real numbers
 defineTemplate({...base(7,1,'შეავსე: √{n} □ {k}.',{n:variable(2,180),k:derived(v=>Math.floor(Math.sqrt(num(v,'n'))))}),constraints:[{test:v=>!Number.isInteger(Math.sqrt(num(v,'n'))),note:'non-square'}],answer:()=>'>',options:()=>['<','>','='],optionCount:3,explanation:({vars})=>`${vars.k}² < ${vars.n}, ამიტომ √${vars.n} > ${vars.k}.`}),
 order(7,2,'დაალაგე ზრდადობით:',['√2','1.3','1.5','√3'],'asc','√2 ≈ 1.414 და √3 ≈ 1.732.'),
 choice(7,3,'რომელია √50-თან ყველაზე ახლოს?',['6.5','7.1','7.8','8.2'],'7.1','√50 ≈ 7.071; მოცემულთაგან უახლოესია 7.1.'),
 multi(7,4,'მონიშნე ყველა სწორი უტოლობა.',['√5 > 2','√8 < 2','√16 = 4','√3 > 2'],['√5 > 2','√16 = 4'],'5 > 4 და √16 = 4; √8 > 2 და √3 < 2.'),
 choice(7,5,'რომელ ორ მომდევნო მთელ რიცხვს შორის მდებარეობს √30?',['5 და 6','4 და 5','6 და 7','3 და 4'],'5 და 6','25 < 30 < 36, ამიტომ 5 < √30 < 6.'),
 // U01.8 approximations
 defineTemplate({...base(8,1,'დაამრგვალე √{n} უახლოეს მთელ რიცხვამდე.',{n:variable(2,500)}),answer:v=>Math.round(Math.sqrt(num(v,'n'))),format:{entry:true},explanation:({vars,answer})=>`√${vars.n} ≈ ${Math.sqrt(num(vars,'n')).toFixed(3)}, უახლოესი მთელი რიცხვია ${answer}.`}),
 input(8,2,'დაამრგვალე √10 მეასედამდე.',3.16,'√10 ≈ 3.1623, ამიტომ მეასედამდე არის 3.16.'),
 choice(8,3,'რომელია √65-ის საუკეთესო მიახლოებითი მნიშვნელობა?',['7.1','7.5','8.1','8.5'],'8.1','√65 ≈ 8.062; მოცემულთაგან უახლოესია 8.1.'),
 input(8,4,'შეავსე მთელი რიცხვით: 4 < √□ < 5.',17,'16 < □ < 25, ამიტომ ნებისმიერი მთელი 17-დან 24-მდე სწორია.',['17','18','19','20','21','22','23','24']),
 choice(8,5,'რომელ მთელ რიცხვთან არის √80 უფრო ახლოს?',['8','9','10','11'],'9','√80 ≈ 8.944, ამიტომ ის 9-თან უფრო ახლოსაა.'),
 // U01.9 number line
 defineTemplate({...base(9,1,'რომელ რიცხვს შეესაბამება წერტილი, რომელიც 0-დან მარჯვნივ {n}/4 ერთეულითაა დაშორებული?',{n:variable(1,99)}),answer:v=>`${v.n}/4`,options:v=>[`${v.n}/4`, `-${v.n}/4`, `${num(v,'n')+1}/4`,`${v.n}/5`],explanation:({vars})=>`მარჯვნივ გადაადგილება დადებითია: ${vars.n}/4.`}),
 choice(9,2,'რომელ ორ მთელ რიცხვს შორის მდებარეობს −1.5?',['−2 და −1','−1 და 0','0 და 1'],'−2 და −1','−2 < −1.5 < −1.'),
 input(9,3,'რა მანძილია რიცხვით ღერძზე −3-სა და 4-ს შორის?',7,'მანძილია |4 − (−3)| = 7.'),
 order(9,4,'დაალაგე მარცხნიდან მარჯვნივ:',['1/2','-1','0','-1/2'],'asc','მარცხნიდან მარჯვნივ: −1, −1/2, 0, 1/2.'),
 input(9,5,'A წერტილის კოორდინატია −2. B წერტილი მისგან მარჯვნივ 5 ერთეულით მდებარეობს. იპოვე B წერტილის კოორდინატი.',3,'−2 + 5 = 3.'),
 // U01.10 mixed problems
 defineTemplate({...base(10,1,'გამოთვალე: −{a} + 2 × {b}.',{a:variable(1,40),b:variable(1,40)}),answer:v=>-num(v,'a')+2*num(v,'b'),format:{entry:true},explanation:({vars,answer})=>`ჯერ გამრავლება: 2 × ${vars.b}; შემდეგ −${vars.a}-ს ვუმატებთ და ვიღებთ ${answer}-ს.`}),
 input(10,2,'გამოთვალე: 3/4 + 0.5.',1.25,'3/4 = 0.75 და 0.75 + 0.5 = 1.25.'),
 input(10,3,'გამოთვალე: √81 − 2³.',1,'√81 = 9 და 2³ = 8; 9 − 8 = 1.'),
 multi(10,4,'რომელი გამოსახულებების მნიშვნელობაა რაციონალური?',['A. √2 + 1','B. √9 + 2','C. √5 × √5','D. π − π'],['B. √9 + 2','C. √5 × √5','D. π − π'],'B = 5, C = 5 და D = 0; A ირაციონალურია.'),
 input(10,5,'ტემპერატურა დილით −3°C იყო. შემდეგ 8°C-ით მოიმატა, საღამოს კი 4°C-ით დაიკლო. რა ტემპერატურა იყო საღამოს? (ჩაწერე მხოლოდ რიცხვი)',1,'−3 + 8 − 4 = 1°C.'),
];
