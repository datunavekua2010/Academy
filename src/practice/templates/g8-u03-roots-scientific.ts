import {defineTemplate,type QuestionTemplate,type VariableSpec,type Vars} from './types';
const I=(min:number,max:number):VariableSpec=>({kind:'int',min,max});
const N=(v:Vars,k:string)=>Number(v[k]);
const sup=(n:number)=>String(n).replace(/[-0-9]/g,c=>({'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'}[c]!));
const sci=(c:number,e:number)=>`${c} × 10${sup(e)}`;
const round=(n:number,places:number)=>Number(n.toFixed(places));
type Spec={vars:Record<string,VariableSpec>;prompt:(v:Vars)=>string;answer:(v:Vars)=>number|string;why:(v:Vars,a:string)=>string;kind:'num'|'decimal'|'science'|'choice'|'multi'|'match'|'order';options?:(v:Vars)=>Array<string|number>;count?:number;accepted?:(v:Vars)=>string[];interaction?:QuestionTemplate['interaction'];};
const make=(u:number,t:number,s:Spec):QuestionTemplate=>defineTemplate({id:`g8-u03-${String(u).padStart(2,'0')}-q${t}`,grade:8,topicId:'g8-roots-scientific-notation',unitId:'g8-roots-scientific-notation',subtopicId:`u03-${String(u).padStart(2,'0')}`,
 variables:{...s.vars,p:{kind:'choice',values:v=>[s.prompt(v)]}},prompt:'{p}',answer:v=>s.answer(v),explanation:({vars,answer})=>s.why(vars,answer),
 ...(s.kind==='num'?{format:{entry:true}}:s.kind==='decimal'?{format:{kind:'text' as const,symbolic:true}}:s.kind==='science'?{format:{kind:'text' as const,scientific:true}}:{}),
 ...(s.options?{options:s.options,optionCount:s.count??4}:{}),...(s.kind==='multi'?{multi:{}}:{}),...(s.interaction?{interaction:s.interaction}:{}),
 ...(s.accepted?{acceptedAnswers:s.accepted,answerDisplay:(v:Vars)=>s.accepted!(v).join(', ')}:{}),
});
const num=(u:number,t:number,vars:Spec['vars'],prompt:Spec['prompt'],answer:Spec['answer'],why:Spec['why'],accepted?:Spec['accepted'])=>make(u,t,{vars,prompt,answer,why,kind:'num',accepted});
const dec=(u:number,t:number,vars:Spec['vars'],prompt:Spec['prompt'],answer:Spec['answer'],why:Spec['why'])=>make(u,t,{vars,prompt,answer,why,kind:'decimal'});
const scientific=(u:number,t:number,vars:Spec['vars'],prompt:Spec['prompt'],answer:Spec['answer'],why:Spec['why'])=>make(u,t,{vars,prompt,answer,why,kind:'science'});
const mc=(u:number,t:number,vars:Spec['vars'],prompt:Spec['prompt'],answer:Spec['answer'],options:NonNullable<Spec['options']>,why:Spec['why'],count=4)=>make(u,t,{vars,prompt,answer,options,why,kind:'choice',count});
const compare=(u:number,t:number,vars:Spec['vars'],prompt:Spec['prompt'],answer:Spec['answer'],why:Spec['why'])=>mc(u,t,vars,prompt,answer,()=>['<','=','>'],why,3);
const match=(u:number,t:number,power:number,reverse:boolean)=>make(u,t,{vars:{a:I(2,7),b:I(8,14),c:I(15,20)},kind:'match',prompt:v=>`შეუსაბამე ${reverse?'ფესვებს მათი მნიშვნელობები':'რიცხვებს მათი '+(power===2?'კვადრატები':'კუბები')}: ${['a','b','c'].map(k=>reverse?`${power===2?'√':'∛'}${N(v,k)**power}`:v[k]).join(', ')}.`,answer:()=>'0,1,2',interaction:v=>({kind:'bins',items:['a','b','c'].map(k=>({label:String(reverse?`${power===2?'√':'∛'}${N(v,k)**power}`:v[k])})),bins:['a','b','c'].map(k=>String(reverse?v[k]:N(v,k)**power))}),why:(v)=>['a','b','c'].map(k=>`${v[k]}${sup(power)} = ${N(v,k)**power}`).join('; ') + '.'});
const rootOrder=()=>defineTemplate({id:'g8-u03-06-q2',grade:8 as const,topicId:'g8-roots-scientific-notation',unitId:'g8-roots-scientific-notation',subtopicId:'u03-06',prompt:'დაალაგე ზრდადობით:',variables:{items:{kind:'list' as const,pick:{values:Array.from({length:30},(_,i)=>`√${i+2}`),length:4,unique:true}}},shuffle:{source:'items',direction:'asc' as const,value:(s:string)=>Math.sqrt(Number(s.slice(1)))},answer:(_v,ctx)=>ctx.order!.map((s,i)=>({i:i+1,n:Number(s.slice(1))})).sort((a,b)=>a.n-b.n).map(x=>x.i).join(','),explanation:()=> 'დადებითი კვადრატული ფესვი იზრდება, როცა ფესვქვეშა რიცხვი იზრდება.'});

export const G8_U03_TEMPLATES:QuestionTemplate[]=[
 num(1,1,{n:I(2,25)},v=>`გამოთვალე: ${N(v,'n')}².`,v=>N(v,'n')**2,(v,a)=>`${v.n} × ${v.n} = ${a}.`),
 mc(1,2,{n:I(3,20)},v=>`რომელი რიცხვია სრული კვადრატი ${N(v,'n')**2}-დან ${N(v,'n')**2+3}-მდე?`,v=>N(v,'n')**2,v=>{const s=N(v,'n')**2;return [s,s+1,s+2,s+3];},(v)=>`${N(v,'n')}² = ${N(v,'n')**2}; დანარჩენები მომდევნო კვადრატამდეა.`),
 num(1,3,{n:I(2,25)},v=>`შეავსე არაუარყოფითი რიცხვით: □² = ${N(v,'n')**2}.`,v=>N(v,'n'),(v,a)=>`${a}² = ${N(v,'n')**2}; პირობაში არაუარყოფითი რიცხვი მოვითხოვეთ.`),
 match(1,4,2,false),
 num(1,5,{n:I(2,30)},v=>`რამდენი სრული კვადრატია 1-დან ${N(v,'n')**2}-ის ჩათვლით?`,v=>N(v,'n'),(v,a)=>`სრული კვადრატებია 1², 2², …, ${v.n}²: სულ ${a}.`),
 num(2,1,{n:I(2,25)},v=>`გამოთვალე: √${N(v,'n')**2}.`,v=>N(v,'n'),(v,a)=>`${a}² = ${N(v,'n')**2}; მთავარი ფესვი არაუარყოფითია.`),
 num(2,2,{n:I(2,25)},v=>`შეავსე: √□ = ${v.n}.`,v=>N(v,'n')**2,(v,a)=>`${v.n}² = ${a}.`),
 mc(2,3,{n:I(3,25)},v=>`რომელია √${N(v,'n')**2}-ის მნიშვნელობა?`,v=>N(v,'n'),v=>{const n=N(v,'n');return [n,n-1,n+1,n+2];},(v)=>`√${N(v,'n')**2} = ${v.n}.`),
 match(2,4,2,true),
 compare(2,5,{n:I(2,25)},v=>`შეავსე შესაბამისი ნიშნით: √${N(v,'n')**2} □ ${N(v,'n')+1}.`,()=>'<',(v)=>`√${N(v,'n')**2} = ${v.n}, რაც ${N(v,'n')+1}-ზე ნაკლებია.`),
 num(3,1,{n:I(2,15)},v=>`გამოთვალე: ${v.n}³.`,v=>N(v,'n')**3,(v,a)=>`${v.n} × ${v.n} × ${v.n} = ${a}.`),
 mc(3,2,{n:I(2,15)},v=>`რომელი რიცხვია სრული კუბი ${N(v,'n')**3}-დან ${N(v,'n')**3+3}-მდე?`,v=>N(v,'n')**3,v=>{const s=N(v,'n')**3;return [s,s+1,s+2,s+3];},v=>`${v.n}³ = ${N(v,'n')**3}; დანარჩენები მომდევნო კუბამდეა.`),
 num(3,3,{n:I(2,15)},v=>`შეავსე: □³ = ${N(v,'n')**3}.`,v=>N(v,'n'),(v,a)=>`${a}³ = ${N(v,'n')**3}.`),
 match(3,4,3,false),
 compare(3,5,{n:I(3,15),d:I(1,6)},v=>`შეავსე შესაბამისი ნიშნით: ${v.n}³ □ ${N(v,'n')**3-N(v,'d')}.`,()=>'>',v=>`${v.n}³ = ${N(v,'n')**3}, რაც ${N(v,'n')**3-N(v,'d')}-ზე მეტია.`),
 num(4,1,{n:I(2,15)},v=>`გამოთვალე: ∛${N(v,'n')**3}.`,v=>N(v,'n'),(v,a)=>`${a}³ = ${N(v,'n')**3}.`),
 num(4,2,{n:I(2,15)},v=>`შეავსე: ∛□ = ${v.n}.`,v=>N(v,'n')**3,(v,a)=>`${v.n}³ = ${a}.`),
 mc(4,3,{n:I(2,15)},v=>`რომელია ∛(−${N(v,'n')**3})-ის მნიშვნელობა?`,v=>-N(v,'n'),v=>{const n=N(v,'n');return [-n,n,-n-1,n+1];},v=>`(−${v.n})³ = −${N(v,'n')**3}; უარყოფითი რიცხვის კუბური ფესვი უარყოფითია.`),
 make(4,4,{vars:{a:I(2,6),b:I(2,7),c:I(8,14)},kind:'match',prompt:v=>`შეუსაბამე: ∛${N(v,'a')**3}, ∛(−${N(v,'b')**3}), ∛${N(v,'c')**3}.`,answer:()=>'0,1,2',interaction:v=>({kind:'bins',items:[{label:`∛${N(v,'a')**3}`},{label:`∛(−${N(v,'b')**3})`},{label:`∛${N(v,'c')**3}`}],bins:[String(v.a),String(-N(v,'b')),String(v.c)]}),why:v=>`${v.a}³ = ${N(v,'a')**3}, (−${v.b})³ = −${N(v,'b')**3} და ${v.c}³ = ${N(v,'c')**3}.`}),
 compare(4,5,{n:I(2,15)},v=>`შეავსე შესაბამისი ნიშნით: ∛${N(v,'n')**3} □ ${N(v,'n')-1}.`,()=>'>',v=>`∛${N(v,'n')**3} = ${v.n}, რაც ${N(v,'n')-1}-ზე მეტია.`),
 mc(5,1,{k:I(2,20),d:I(1,3)},v=>`რომელ ორ მომდევნო მთელ რიცხვს შორის მდებარეობს √${N(v,'k')**2+N(v,'d')}?`,v=>`${v.k} და ${N(v,'k')+1}`,v=>{const k=N(v,'k');return [`${k} და ${k+1}`,`${k-1} და ${k}`,`${k+1} და ${k+2}`,`${k+2} და ${k+3}`];},v=>`${N(v,'k')**2} < ${N(v,'k')**2+N(v,'d')} < ${(N(v,'k')+1)**2}.`),
 mc(5,2,{k:I(3,15),d:I(1,3)},v=>`რომელია √${N(v,'k')**2+N(v,'d')}-ის საუკეთესო მიახლოებითი მნიშვნელობა?`,v=>round(Math.sqrt(N(v,'k')**2+N(v,'d')),1),v=>{const a=round(Math.sqrt(N(v,'k')**2+N(v,'d')),1);return [a,round(a+1,1),round(a+2,1),round(a+3,1)];},(v,a)=>`√${N(v,'k')**2+N(v,'d')} ≈ ${a} მეათედამდე.`),
 num(5,3,{n:I(2,400)},v=>`დაამრგვალე √${v.n} უახლოეს მთელ რიცხვამდე.`,v=>Math.round(Math.sqrt(N(v,'n'))),(v,a)=>`√${v.n} ≈ ${Math.sqrt(N(v,'n')).toFixed(3)}, უახლოესი მთელი რიცხვია ${a}.`),
 num(5,4,{k:I(2,12)},v=>`შეავსე ნებისმიერი ერთი მთელი რიცხვით: ${v.k} < √□ < ${N(v,'k')+1}.`,v=>N(v,'k')**2+1,(v)=>`პასუხი შეიძლება იყოს ნებისმიერი მთელი ${N(v,'k')**2+1}-დან ${(N(v,'k')+1)**2-1}-მდე, ბოლოების ჩათვლით.`,v=>Array.from({length:2*N(v,'k')},(_,i)=>String(N(v,'k')**2+1+i))),
 mc(5,5,{k:I(2,20)},v=>`√${(N(v,'k')+1)**2-1} უფრო ახლოსაა ${v.k}-თან თუ ${N(v,'k')+1}-თან?`,v=>String(N(v,'k')+1),v=>[String(v.k),String(N(v,'k')+1)],v=>`√${(N(v,'k')+1)**2-1} უფრო ახლოსაა ${N(v,'k')+1}-თან.`,2),
 compare(6,1,{n:I(4,100),d:I(1,8)},v=>`შეავსე შესაბამისი ნიშნით: √${N(v,'n')+N(v,'d')} □ √${v.n}.`,()=>'>',v=>`${N(v,'n')+N(v,'d')} > ${v.n}, ამიტომ მისი დადებითი ფესვიც მეტია.`),
 rootOrder(),
 mc(6,3,{n:I(5,100)},v=>`რომელია უდიდესი ფესვებიდან √${v.n}-დან √${N(v,'n')+3}-მდე?`,v=>`√${N(v,'n')+3}`,v=>[0,1,2,3].map(i=>`√${N(v,'n')+i}`),v=>`დადებით ფესვებში უდიდეს ფესვქვეშა რიცხვს უდიდესი ფესვი შეესაბამება: √${N(v,'n')+3}.`),
 compare(6,4,{k:I(3,20)},v=>`შეავსე: √${N(v,'k')**2-1} □ ${v.k}.`,()=>'<',v=>`${N(v,'k')**2-1} < ${v.k}², ამიტომ ფესვი ${v.k}-ზე ნაკლებია.`),
 mc(6,5,{k:I(2,100)},v=>`რომელი უტოლობაა ჭეშმარიტი, როცა შესადარებელი რიცხვია ${v.k}?`,v=>`√${N(v,'k')**2+1} > ${v.k}`,v=>{const k=N(v,'k');return [`√${k*k+1} > ${k}`,`√${k*k-1} > ${k}`,`√${k*k} > ${k}`,`√${k*k+1} < ${k}`];},v=>`${N(v,'k')**2+1} > ${v.k}², ამიტომ √${N(v,'k')**2+1} > ${v.k}.`),
 // U03.7–8 scientific notation and conversion; coefficients are exact tenths.
 scientific(7,1,{c:I(11,99),e:I(3,7)},v=>`ჩაწერე მეცნიერულ ფორმაში: ${(N(v,'c')*10**(N(v,'e')-1)).toFixed(0)}.`,v=>sci(N(v,'c')/10,N(v,'e')),(_v,a)=>`მძიმის გადაადგილებით პირველი მამრავლი 1-სა და 10-ს შორის ხდება: ${a}.`),
 num(7,2,{c:I(10,99),e:I(2,7)},v=>`ჩაწერე ჩვეულებრივი რიცხვის სახით: ${sci(N(v,'c')/10,N(v,'e'))}.`,v=>N(v,'c')*10**(N(v,'e')-1),(v,a)=>`მძიმე ${v.e} პოზიციით მარჯვნივ გადაიტანე: ${a}.`),
 mc(7,3,{c:I(2,9),e:I(2,7)},v=>`რომელი ჩანაწერია ${N(v,'c')} × 10^${v.e}-ის სწორი მეცნიერული ფორმა?`,v=>sci(N(v,'c'),N(v,'e')),v=>[sci(N(v,'c'),N(v,'e')),sci(N(v,'c')/10,N(v,'e')+1),sci(N(v,'c')*10,N(v,'e')-1),sci(N(v,'c')*100,N(v,'e')-2)],()=> 'მეცნიერულ ფორმაში არანულოვანი პირველი მამრავლის მოდულია სულ მცირე 1 და 10-ზე ნაკლები.'),
 num(7,4,{c:I(11,99),e:I(3,7)},v=>`შეავსე: ${N(v,'c')*10**(N(v,'e')-1)} = ${N(v,'c')/10} × 10^□.`,v=>N(v,'e'),(_v,a)=>`მძიმე ${a} ადგილით გადავიტანეთ, ამიტომ მაჩვენებელია ${a}.`),
 scientific(7,5,{c:I(11,99),e:I(2,6)},v=>`ჩაწერე მეცნიერულ ფორმაში: ${(N(v,'c')/10*10**(-N(v,'e'))).toFixed(N(v,'e')+1)}.`,v=>sci(N(v,'c')/10,-N(v,'e')),(_v,a)=>`ერთზე მცირე რიცხვისთვის აქ ათის ხარისხის მაჩვენებელი უარყოფითია: ${a}.`),
 num(8,1,{c:I(101,999),e:I(3,7)},v=>`ჩაწერე ჩვეულებრივი რიცხვის სახით: ${sci(N(v,'c')/100,N(v,'e'))}.`,v=>N(v,'c')*10**(N(v,'e')-2),(v,a)=>`მძიმის ${v.e} ადგილით მარჯვნივ გადაადგილებით მივიღებთ ${a}-ს.`),
 dec(8,2,{c:I(11,99),e:I(2,6)},v=>`ჩაწერე ჩვეულებრივი ათწილადის ან წილადის სახით: ${sci(N(v,'c')/10,-N(v,'e'))}.`,v=>round(N(v,'c')/10*10**(-N(v,'e')),8),(v,a)=>`მძიმე ${v.e} ადგილით მარცხნივ გადაიტანე: ${a}.`),
 scientific(8,3,{c:I(11,99),e:I(3,8)},v=>`ჩაწერე მეცნიერულ ფორმაში: ${N(v,'c')*10**(N(v,'e')-1)}.`,v=>sci(N(v,'c')/10,N(v,'e')),(v,a)=>`მძიმის ${v.e} ადგილით მარცხნივ გადატანის შემდეგ მივიღებთ ${a}-ს.`),
 mc(8,4,{c:I(11,99),e:I(2,6)},v=>`რომელი ჩანაწერია ${(N(v,'c')/10*10**(-N(v,'e'))).toFixed(N(v,'e')+1)}-ის მეცნიერული ფორმა?`,v=>sci(N(v,'c')/10,-N(v,'e')),v=>[sci(N(v,'c')/10,-N(v,'e')),sci(N(v,'c')/10,-N(v,'e')-1),sci(N(v,'c')/10,N(v,'e')),sci(N(v,'c'),-N(v,'e'))],(_v,a)=>`ნორმალიზებული ჩანაწერია ${a}.`),
 num(8,5,{c:I(11,99),e:I(2,6)},v=>`რიცხვის ${(N(v,'c')/10*10**(-N(v,'e'))).toFixed(N(v,'e')+1)} მეცნიერულ ჩანაწერში ${N(v,'c')/10}-ს რა მაჩვენებლიანი 10 უნდა გავამრავლოთ? ჩაწერე მხოლოდ მაჩვენებელი.`,v=>-N(v,'e'),(v,a)=>`მძიმე მარჯვნივ ${v.e} ადგილით გადავიტანეთ, ამიტომ მაჩვენებელია ${a}.`),
 scientific(9,1,{a:I(2,3),b:I(2,3),e:I(1,5),f:I(1,5)},v=>`გამოთვალე და ჩაწერე მეცნიერულ ფორმაში: (${sci(N(v,'a'),N(v,'e'))})(${sci(N(v,'b'),N(v,'f'))}).`,v=>sci(N(v,'a')*N(v,'b'),N(v,'e')+N(v,'f')),(_v,a)=>`პირველი მამრავლები მრავლდება, ათის მაჩვენებლები იკრიბება: ${a}.`),
 scientific(9,2,{a:I(2,4),b:I(2,2),e:I(4,8),f:I(1,3)},v=>`გამოთვალე და ჩაწერე მეცნიერულ ფორმაში: (${sci(N(v,'a')*N(v,'b'),N(v,'e'))}) ÷ (${sci(N(v,'b'),N(v,'f'))}).`,v=>sci(N(v,'a'),N(v,'e')-N(v,'f')),(_v,a)=>`გავყოთ კოეფიციენტები და გამოვაკლოთ მაჩვენებლები: ${a}.`),
 scientific(9,3,{a:I(1,4),b:I(1,5),e:I(1,7)},v=>`გამოთვალე და ჩაწერე მეცნიერულ ფორმაში: ${sci(N(v,'a'),N(v,'e'))} + ${sci(N(v,'b'),N(v,'e'))}.`,v=>sci(N(v,'a')+N(v,'b'),N(v,'e')),(_v,a)=>`ტოლი ხარისხების კოეფიციენტები შევკრიბოთ: ${a}.`),
 scientific(9,4,{a:I(6,9),b:I(1,5),e:I(1,7)},v=>`გამოთვალე და ჩაწერე მეცნიერულ ფორმაში: ${sci(N(v,'a'),N(v,'e'))} − ${sci(N(v,'b'),N(v,'e'))}.`,v=>sci(N(v,'a')-N(v,'b'),N(v,'e')),(_v,a)=>`ტოლი ხარისხების კოეფიციენტები გამოვაკლოთ: ${a}.`),
 scientific(9,5,{a:I(4,8),b:I(3,9),e:I(1,6),f:I(1,6)},v=>`გამოთვალე და ჩაწერე მეცნიერულ ფორმაში: (${sci(N(v,'a'),N(v,'e'))})(${sci(N(v,'b'),N(v,'f'))}).`,v=>{const p=N(v,'a')*N(v,'b');return sci(p/10,N(v,'e')+N(v,'f')+1);},(_v,a)=>`ჯერ გავამრავლოთ კოეფიციენტები და შემდეგ გადავიყვანოთ ნორმალიზებულ ფორმაში: ${a}.`),
 num(10,1,{n:I(2,30)},v=>`კვადრატის ფართობია ${N(v,'n')**2} სმ². იპოვე გვერდის სიგრძე სანტიმეტრებში; ჩაწერე მხოლოდ რიცხვი.`,v=>N(v,'n'),(v,a)=>`გვერდის სიგრძეა √${N(v,'n')**2} = ${a} სმ.`),
 num(10,2,{n:I(2,15)},v=>`კუბის მოცულობაა ${N(v,'n')**3} სმ³. იპოვე წიბოს სიგრძე სანტიმეტრებში; ჩაწერე მხოლოდ რიცხვი.`,v=>N(v,'n'),(v,a)=>`წიბოს სიგრძეა ∛${N(v,'n')**3} = ${a} სმ.`),
 scientific(10,3,{c:I(1,9),e:I(3,8)},v=>`სიჩქარეა ${N(v,'c')*10**N(v,'e')} მ/წმ. ჩაწერე რიცხვითი მნიშვნელობა მეცნიერულ ფორმაში.`,v=>sci(N(v,'c'),N(v,'e')),(_v,a)=>`რიცხვითი მნიშვნელობაა ${a} მ/წმ.`),
 num(10,4,{a:I(2,4),b:I(2,2),e:I(4,8),f:I(1,3)},v=>`რამდენჯერ მეტია ${sci(N(v,'a')*N(v,'b'),N(v,'e'))}, ვიდრე ${sci(N(v,'b'),N(v,'f'))}?`,v=>N(v,'a')*10**(N(v,'e')-N(v,'f')),(_v,a)=>`გაყოფისას კოეფიციენტები იყოფა, ხარისხის მაჩვენებლები აკლდება; პასუხია ${a}.`),
 num(10,5,{n:I(2,30)},v=>`კვადრატული ბაღის ფართობია ${N(v,'n')**2} მ². რამდენი მეტრი ღობეა საჭირო მის გარშემო? ჩაწერე მხოლოდ რიცხვი.`,v=>4*N(v,'n'),(v,a)=>`გვერდია √${N(v,'n')**2} = ${v.n} მ; პერიმეტრია 4 × ${v.n} = ${a} მ.`),
];
