import {defineTemplate, type QuestionTemplate, type VariableSpec, type Vars} from './types';

/** Grade 8 U02: exactly five independently parameterized question types per subtopic. */
const topic='g8-exponents';
const I=(min:number,max:number):VariableSpec=>({kind:'int',min,max});
const C=(...values:string[]):VariableSpec=>({kind:'choice',values});
const N=(v:Vars,key:string)=>Number(v[key]);
const S=(v:Vars,key:string)=>String(v[key]);
const sup=(n:number)=>String(n).replace(/[-0-9]/g,c=>({'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'}[c]!));
const pow=(base:string|number,n:number)=>`${base}${sup(n)}`;
const repeated=(b:number,n:number)=>Array(n).fill(b).join(' × ');
type Spec={vars:Record<string,VariableSpec>; prompt:(v:Vars)=>string; answer:(v:Vars)=>string|number; why:(v:Vars,a:string)=>string; kind:'number'|'symbolic'|'choice'; options?:(v:Vars)=>Array<string|number>; count?:number; nonzero?:string[]; positiveOnly?:boolean};
const make=(unit:number,type:number,s:Spec):QuestionTemplate=>defineTemplate({
 id:`g8-u02-${String(unit).padStart(2,'0')}-q${type}`,grade:8,topicId:topic,unitId:topic,subtopicId:`u02-${String(unit).padStart(2,'0')}`,
 variables:{...s.vars,p:{kind:'choice',values:(v)=>[s.prompt(v)]}},prompt:'{p}',
 answer:(v)=>s.answer(v),explanation:({vars,answer})=>s.why(vars,answer),
 ...(s.kind==='number'?{format:{entry:true}}:s.kind==='symbolic'?{format:{kind:'text' as const,symbolic:true},symbolicNonzero:s.nonzero,symbolicPositiveOnly:s.positiveOnly}:{}),
 ...(s.options?{options:s.options,optionCount:s.count??4}:{}),
});
const pairs={b:I(2,9),m:I(2,5),n:I(2,5)};
const symbols={v:C('a','b','x','y'),m:I(2,5),n:I(2,5)};
const num=(u:number,t:number,vars:Spec['vars'],prompt:Spec['prompt'],answer:Spec['answer'],why:Spec['why'])=>make(u,t,{vars,prompt,answer,why,kind:'number'});
const sym=(u:number,t:number,vars:Spec['vars'],prompt:Spec['prompt'],answer:Spec['answer'],why:Spec['why'],nonzero?:string[])=>make(u,t,{vars,prompt,answer,why,kind:'symbolic',nonzero, positiveOnly: u===8 && (t===1||t===2)});
const mc=(u:number,t:number,vars:Spec['vars'],prompt:Spec['prompt'],answer:Spec['answer'],options:NonNullable<Spec['options']>,why:Spec['why'],count=4)=>make(u,t,{vars,prompt,answer,options,why,kind:'choice',count});

export const G8_U02_TEMPLATES:QuestionTemplate[]=[
 // U02.1 integer exponents
 num(1,1,{b:I(2,12),n:I(2,6)},v=>`გამოთვალე: ${pow(N(v,'b'),N(v,'n'))}.`,v=>N(v,'b')**N(v,'n'),(v,a)=>`${pow(N(v,'b'),N(v,'n'))} ნიშნავს ${repeated(N(v,'b'),N(v,'n'))}-ს; პასუხია ${a}.`),
 mc(1,2,{b:I(2,10),n:I(2,10)},v=>`ხარისხში ${pow(N(v,'b'),N(v,'n'))} მიუთითე ფუძე და მაჩვენებელი.`,v=>`ფუძე ${v.b}; მაჩვენებელი ${v.n}`,v=>[`ფუძე ${v.b}; მაჩვენებელი ${v.n}`,N(v,'b')===N(v,'n')?`ფუძე ${N(v,'b')+2}; მაჩვენებელი ${N(v,'n')+2}`:`ფუძე ${v.n}; მაჩვენებელი ${v.b}`,`ფუძე ${N(v,'b')+1}; მაჩვენებელი ${v.n}`,`ფუძე ${v.b}; მაჩვენებელი ${N(v,'n')+1}`],(v)=>`${pow(N(v,'b'),N(v,'n'))}-ში ფუძეა ${v.b}, მაჩვენებელი კი ${v.n}.`),
 sym(1,3,{b:I(2,12),n:I(2,6)},v=>`ჩაწერე ხარისხის სახით: ${repeated(N(v,'b'),N(v,'n'))}.`,v=>pow(N(v,'b'),N(v,'n')),(v,a)=>`${v.b} მეორდება ${v.n}-ჯერ: ${a}.`),
 mc(1,4,{b:I(2,12),n:I(2,5)},v=>`რომელია ${pow(N(v,'b'),N(v,'n'))}-ის მნიშვნელობა?`,v=>N(v,'b')**N(v,'n'),v=>{const x=N(v,'b')**N(v,'n');return [x,x+1,x-1,x+N(v,'b')];},(v,a)=>`${pow(N(v,'b'),N(v,'n'))} = ${a}.`),
 num(1,5,{b:I(2,12),n:I(2,6)},v=>`შეავსე: ${repeated(N(v,'b'),N(v,'n'))} = ${v.b}^□.`,v=>N(v,'n'),(v,a)=>`${v.b} მამრავლად ${a}-ჯერ მეორდება.`),
 // U02.2 products of powers
 sym(2,1,pairs,v=>`გაამარტივე: ${pow(N(v,'b'),N(v,'m'))} × ${pow(N(v,'b'),N(v,'n'))}.`,v=>pow(N(v,'b'),N(v,'m')+N(v,'n')),(v,a)=>`ერთნაირი ფუძის ნამრავლში მაჩვენებლები იკრიბება: ${v.m} + ${v.n}; ${a}.`),
 num(2,2,pairs,v=>`შეავსე: ${pow(N(v,'b'),N(v,'m'))} × ${v.b}^□ = ${pow(N(v,'b'),N(v,'m')+N(v,'n'))}.`,v=>N(v,'n'),(v,a)=>`${v.m} + □ = ${N(v,'m')+N(v,'n')}, ამიტომ □ = ${a}.`),
 num(2,3,{b:I(2,6),m:I(2,4),n:I(2,4)},v=>`გამოთვალე: ${pow(N(v,'b'),N(v,'m'))} × ${pow(N(v,'b'),N(v,'n'))}.`,v=>N(v,'b')**(N(v,'m')+N(v,'n')),(v,a)=>`${pow(N(v,'b'),N(v,'m')+N(v,'n'))} = ${a}.`),
 mc(2,4,pairs,v=>`რომელია ${pow(N(v,'b'),N(v,'m'))} × ${pow(N(v,'b'),N(v,'n'))}-ის გამარტივებული ჩანაწერი?`,v=>pow(N(v,'b'),N(v,'m')+N(v,'n')),v=>{const k=N(v,'m')+N(v,'n'),b=N(v,'b');return [pow(b,k),pow(b,k-1),pow(b,k+1),pow(b,k+2)];},(v,a)=>`${v.m} + ${v.n} = ${N(v,'m')+N(v,'n')}, ამიტომ ${a}.`),
 mc(2,5,pairs,v=>`ჭეშმარიტია თუ მცდარი: a^m × a^n = a^(m+n), სადაც a ≠ 0? მაგალითად, a = ${v.b}, m = ${v.m}, n = ${v.n}.`,()=> 'ჭეშმარიტია',()=>['ჭეშმარიტია','მცდარია'],v=>`ერთი და იმავე ფუძის ნამრავლში ${v.m} + ${v.n} = ${N(v,'m')+N(v,'n')}.`,2),
 // U02.3 quotients; bases are explicitly nonzero
 sym(3,1,{b:I(2,9),n:I(2,5),d:I(1,5)},v=>`გაამარტივე: ${pow(N(v,'b'),N(v,'n')+N(v,'d'))} ÷ ${pow(N(v,'b'),N(v,'n'))}.`,v=>pow(N(v,'b'),N(v,'d')),(v,a)=>`არანულოვანი ფუძის გაყოფისას მაჩვენებლებს ვაკლებთ: ${N(v,'n')+N(v,'d')} − ${v.n}; ${a}.`),
 num(3,2,{b:I(2,9),r:I(1,5),k:I(1,5)},v=>`შეავსე: ${pow(N(v,'b'),N(v,'r')+N(v,'k'))} ÷ ${v.b}^□ = ${pow(N(v,'b'),N(v,'r'))}.`,v=>N(v,'k'),(v,a)=>`${N(v,'r')+N(v,'k')} − □ = ${v.r}, ამიტომ □ = ${a}.`),
 num(3,3,{b:I(2,9),n:I(1,3),d:I(1,3)},v=>`გამოთვალე: ${pow(N(v,'b'),N(v,'n')+N(v,'d'))} ÷ ${pow(N(v,'b'),N(v,'n'))}.`,v=>N(v,'b')**N(v,'d'),(v,a)=>`მაჩვენებლების სხვაობაა ${v.d}; ${pow(N(v,'b'),N(v,'d'))} = ${a}.`),
 mc(3,4,{m:I(2,8),d:I(1,8)},v=>`რომელია ${pow('x',N(v,'m')+N(v,'d'))} ÷ ${pow('x',N(v,'m'))}-ის გამარტივებული ჩანაწერი, თუ x ≠ 0?`,v=>pow('x',N(v,'d')),v=>{const d=N(v,'d');return [pow('x',d),pow('x',d+1),pow('x',d+2),pow('x',d+3)];},(v,a)=>`x ≠ 0 და ${(N(v,'m')+N(v,'d'))} − ${v.m} = ${v.d}; ${a}.`),
 mc(3,5,{b:I(2,12),n:I(1,5),d:I(1,5)},v=>`ჭეშმარიტია თუ მცდარი: ერთი და იმავე არანულოვანი ფუძის ხარისხების გაყოფისას მაჩვენებლები ერთმანეთს აკლდება? მაგალითად, ${pow(N(v,'b'),N(v,'n')+N(v,'d'))} ÷ ${pow(N(v,'b'),N(v,'n'))}.`,()=> 'ჭეშმარიტია',()=>['ჭეშმარიტია','მცდარია'],v=>`ფუძე ${v.b} არანულოვანია და გაყოფისას მაჩვენებლები ერთმანეთს აკლდება.`,2),
 // U02.4 power of a power
 sym(4,1,pairs,v=>`გაამარტივე: (${pow(N(v,'b'),N(v,'m'))})${sup(N(v,'n'))}.`,v=>pow(N(v,'b'),N(v,'m')*N(v,'n')),(v,a)=>`ხარისხის ხარისხში მაჩვენებლები მრავლდება: ${v.m} × ${v.n}; ${a}.`),
 num(4,2,pairs,v=>`შეავსე: (${pow(N(v,'b'),N(v,'m'))})${sup(N(v,'n'))} = ${v.b}^□.`,v=>N(v,'m')*N(v,'n'),(v,a)=>`${v.m} × ${v.n} = ${a}.`),
 num(4,3,{b:I(2,5),m:I(2,3),n:I(2,3)},v=>`გამოთვალე: (${pow(N(v,'b'),N(v,'m'))})${sup(N(v,'n'))}.`,v=>N(v,'b')**(N(v,'m')*N(v,'n')),(v,a)=>`${pow(N(v,'b'),N(v,'m')*N(v,'n'))} = ${a}.`),
 mc(4,4,{m:I(2,5),n:I(3,5)},v=>`რომელია (${pow('x',N(v,'m'))})${sup(N(v,'n'))}-ის გამარტივებული ჩანაწერი?`,v=>pow('x',N(v,'m')*N(v,'n')),v=>{const m=N(v,'m'),n=N(v,'n');return [pow('x',m*n),pow('x',m+n),pow('x',m**n),`${n}${pow('x',m)}`];},(v,a)=>`${v.m} × ${v.n} = ${N(v,'m')*N(v,'n')}; ${a}.`),
 mc(4,5,{b:I(2,9),m:I(2,5),n:I(2,5)},v=>`შეადარე: (${pow(N(v,'b'),N(v,'m'))})${sup(N(v,'n'))} □ ${pow(N(v,'b'),N(v,'m')*N(v,'n')-1)}.`,()=>'>',()=>['<','=','>'],v=>`ფუძე ${v.b} > 1; მარცხნივ მაჩვენებელია ${N(v,'m')*N(v,'n')}, მარჯვნივ ერთით ნაკლებია.`,3),
 // U02.5 power of a product
 sym(5,1,{a:I(2,9),b:I(2,9),n:I(2,5)},v=>`გაამარტივე: (${v.a} × ${v.b})${sup(N(v,'n'))}.`,v=>`${pow(N(v,'a'),N(v,'n'))} × ${pow(N(v,'b'),N(v,'n'))}`,(_v,a)=>`ნამრავლის ხარისხი თითოეული მამრავლის ხარისხების ნამრავლია: ${a}.`),
 num(5,2,{a:I(2,9),b:I(2,9),n:I(2,4)},v=>`გამოთვალე: (${v.a} × ${v.b})${sup(N(v,'n'))}.`,v=>(N(v,'a')*N(v,'b'))**N(v,'n'),(v,a)=>`ჯერ ${v.a} × ${v.b} = ${N(v,'a')*N(v,'b')}, შემდეგ ავიყვანოთ ${v.n} ხარისხში: ${a}.`),
 sym(5,3,{n:I(2,12),a:C('a','x'),b:C('b','y')},v=>`გაშალე: (${v.a}${v.b})${sup(N(v,'n'))}.`,v=>`${pow(S(v,'a'),N(v,'n'))}${pow(S(v,'b'),N(v,'n'))}`,(_v,a)=>`ორივე მამრავლს იგივე ხარისხში ავიყვანთ: ${a}.`),
 mc(5,4,{b:I(2,12),n:I(2,4)},v=>`რომელია (${v.b}x)${sup(N(v,'n'))}-ის ტოლი?`,v=>`${N(v,'b')**N(v,'n')}${pow('x',N(v,'n'))}`,v=>{const b=N(v,'b'),n=N(v,'n'),c=b**n;return [`${c}${pow('x',n)}`,`${b}${pow('x',n)}`,`${c+1}${pow('x',n)}`,`${c}${pow('x',n+1)}`];},(v,a)=>`(${v.b}x)${sup(N(v,'n'))} = ${pow(N(v,'b'),N(v,'n'))} · ${pow('x',N(v,'n'))} = ${a}.`),
 num(5,5,{b:I(2,12),n:I(2,6)},v=>`შეავსე: (${v.b}a)${sup(N(v,'n'))} = ${N(v,'b')**N(v,'n')} × a^□.`,v=>N(v,'n'),(_v,a)=>`მაჩვენებელი ორივე მამრავლზე ვრცელდება, ამიტომ □ = ${a}.`),
 // U02.6 power of a quotient; all denominators nonzero
 sym(6,1,{b:I(2,9),k:I(2,7),n:I(2,5)},v=>`გაამარტივე ხარისხების განაყოფის სახით: (${N(v,'b')*N(v,'k')}/${v.b})${sup(N(v,'n'))}.`,v=>`${pow(N(v,'b')*N(v,'k'),N(v,'n'))}/${pow(N(v,'b'),N(v,'n'))}`,(_v,a)=>`არანულოვანი მნიშვნელისას (a/b)ⁿ = aⁿ/bⁿ: ${a}.`),
 num(6,2,{b:I(2,9),k:I(2,9),n:I(2,4)},v=>`გამოთვალე: (${N(v,'b')*N(v,'k')}/${v.b})${sup(N(v,'n'))}.`,v=>N(v,'k')**N(v,'n'),(v,a)=>`განაყოფია ${v.k}; ${pow(N(v,'k'),N(v,'n'))} = ${a}.`),
 sym(6,3,{n:I(2,12)},v=>`გაამარტივე: (a/b)${sup(N(v,'n'))}, სადაც b ≠ 0.`,v=>`${pow('a',N(v,'n'))}/${pow('b',N(v,'n'))}`,(_v,a)=>`b ≠ 0 და მაჩვენებელი მრიცხველსა და მნიშვნელს ეხება: ${a}.`,['b']),
 mc(6,4,{a:I(2,9),b:I(2,9),n:I(2,4)},v=>`რომელია (${v.a}x/${v.b})${sup(N(v,'n'))}-ის ტოლი?`,v=>`${N(v,'a')**N(v,'n')}${pow('x',N(v,'n'))}/${N(v,'b')**N(v,'n')}`,v=>{const a=N(v,'a'),b=N(v,'b'),n=N(v,'n'),c=a**n,d=b**n;return [`${c}${pow('x',n)}/${d}`,`${c+1}${pow('x',n)}/${d}`,`${c}${pow('x',n+1)}/${d}`,`${c}${pow('x',n)}/${d+1}`];},(_v,a)=>`მრიცხველი და არანულოვანი მნიშვნელი ცალ-ცალკე ავიყვანოთ ხარისხში: ${a}.`),
 num(6,5,{b:I(2,12),n:I(2,5)},v=>`შეავსე: (x/${v.b})${sup(N(v,'n'))} = x^□/${N(v,'b')**N(v,'n')}.`,v=>N(v,'n'),(_v,a)=>`მრიცხველშიც ხარისხის მაჩვენებელი ${a}-ია.`),
 // U02.7 zero exponents: every base is explicitly nonzero
 num(7,1,{b:I(1,100)},v=>`გამოთვალე: ${pow(N(v,'b'),0)}.`,()=>1,(v)=>`${v.b} ≠ 0, ამიტომ ${pow(N(v,'b'),0)} = 1.`),
 num(7,2,{b:I(2,12),n:I(1,5)},v=>`გაამარტივე: ${pow(N(v,'b'),N(v,'n'))} × ${pow(N(v,'b'),0)}.`,v=>N(v,'b')**N(v,'n'),(v,a)=>`${pow(N(v,'b'),0)} = 1, ამიტომ პასუხია ${a}.`),
 num(7,3,{v:C('a','b','x','y','p','q')},v=>`თუ ${v.v} ≠ 0 და ${pow(S(v,'v'),0)} = □, იპოვე □.`,()=>1,(v)=>`ნებისმიერი არანულოვანი ${v.v}-სთვის ${pow(S(v,'v'),0)} = 1.`),
 mc(7,4,{b:I(2,100)},v=>`რომელია (−${v.b})⁰-ის მნიშვნელობა?`,()=>1,v=>[1,0,-1,N(v,'b')],v=>`−${v.b} არანულოვანია, ამიტომ მისი ნულოვანი ხარისხია 1.`),
 mc(7,5,{b:I(1,100)},v=>`ჭეშმარიტია თუ მცდარი: ნებისმიერი არანულოვანი რიცხვის ნულოვანი ხარისხი 1-ის ტოლია? მაგალითად, ${pow(N(v,'b'),0)}.`,()=> 'ჭეშმარიტია',()=>['ჭეშმარიტია','მცდარია'],v=>`${v.b} ≠ 0 და ყველა არანულოვანი რიცხვის ნულოვანი ხარისხი 1-ია.`,2),
 // U02.8 negative exponents: bases are nonzero
 sym(8,1,{b:I(2,12),n:I(1,6)},v=>`ჩაწერე დადებითი მაჩვენებლით: ${pow(N(v,'b'),-N(v,'n'))}.`,v=>`1/${N(v,'b')**N(v,'n')}`,(_v,a)=>`არანულოვანი b-სთვის b⁻ⁿ = 1/bⁿ; აქ პასუხია ${a}.`),
 sym(8,2,{b:I(2,12),n:I(1,6)},v=>`გამოთვალე: ${pow(N(v,'b'),-N(v,'n'))}.`,v=>`1/${N(v,'b')**N(v,'n')}`,(v,a)=>`${pow(N(v,'b'),-N(v,'n'))} = 1/${pow(N(v,'b'),N(v,'n'))} = ${a}.`),
 sym(8,3,{b:I(2,9),m:I(1,4),d:I(1,5)},v=>`გაამარტივე: ${pow(N(v,'b'),N(v,'m'))}/${pow(N(v,'b'),N(v,'m')+N(v,'d'))}.`,v=>`1/${N(v,'b')**N(v,'d')}`,(v,a)=>`მაჩვენებლების სხვაობაა −${v.d}; შებრუნებული ხარისხია ${a}.`),
 mc(8,4,{n:I(2,12)},v=>`რომელია ${pow('x',-N(v,'n'))}-ის ეკვივალენტური ჩანაწერი, თუ x ≠ 0?`,v=>`1/${pow('x',N(v,'n'))}`,v=>[`1/${pow('x',N(v,'n'))}`,`−${pow('x',N(v,'n'))}`,pow('x',N(v,'n')),`−1/${pow('x',N(v,'n'))}`],v=>`x ≠ 0 და უარყოფითი ხარისხი შებრუნებულს ნიშნავს: 1/${pow('x',N(v,'n'))}.`),
 mc(8,5,{b:I(2,12),n:I(1,5),d:I(1,5)},v=>`შეადარე: ${pow(N(v,'b'),-N(v,'n')-N(v,'d'))} □ ${pow(N(v,'b'),-N(v,'n'))}.`,()=>'<',()=>['<','=','>'],v=>`ფუძე ${v.b} > 1; მარცხენა წილადის მნიშვნელი მეტია, ამიტომ ის ნაკლებია.`,3),
 // U02.9 simplification
 sym(9,1,symbols,v=>`გაამარტივე: ${pow(S(v,'v'),N(v,'m'))} × ${pow(S(v,'v'),N(v,'n'))}.`,v=>pow(S(v,'v'),N(v,'m')+N(v,'n')),(_v,a)=>`ერთნაირი ფუძის მაჩვენებლები იკრიბება: ${a}.`),
 sym(9,2,{m:I(1,5),d:I(1,7)},v=>`გაამარტივე: ${pow('a',N(v,'m')+N(v,'d'))} ÷ ${pow('a',N(v,'m'))}, სადაც a ≠ 0.`,v=>pow('a',N(v,'d')),(v,a)=>`a ≠ 0 და მაჩვენებლების სხვაობაა ${v.d}: ${a}.`,['a']),
 sym(9,3,{m:I(2,5),n:I(2,5)},v=>`გაამარტივე: (${pow('x',N(v,'m'))})${sup(N(v,'n'))} × x.`,v=>pow('x',N(v,'m')*N(v,'n')+1),(v,a)=>`ჯერ ${v.m} × ${v.n}, შემდეგ ერთს ვუმატებთ: ${a}.`),
 mc(9,4,{m:I(2,5),n:I(2,5),k:I(2,5)},v=>`გაამარტივე: (${pow('a',N(v,'m'))}${pow('b',N(v,'n'))})${sup(N(v,'k'))}.`,v=>`${pow('a',N(v,'m')*N(v,'k'))}${pow('b',N(v,'n')*N(v,'k'))}`,v=>{const m=N(v,'m'),n=N(v,'n'),k=N(v,'k');return [`${pow('a',m*k)}${pow('b',n*k)}`,`${pow('a',m*k+1)}${pow('b',n*k)}`,`${pow('a',m*k)}${pow('b',n*k+1)}`,`${pow('a',m*k+2)}${pow('b',n*k)}`];},(v,a)=>`ორივე მაჩვენებელი მრავლდება ${v.k}-ზე: ${a}.`),
 num(9,5,{m:I(2,6),n:I(2,6),k:I(1,3)},v=>`შეავსე: (${pow('x',N(v,'m'))} × ${pow('x',N(v,'n'))}) ÷ ${pow('x',N(v,'k'))} = x^□, სადაც x ≠ 0.`,v=>N(v,'m')+N(v,'n')-N(v,'k'),(v,a)=>`x ≠ 0; ${v.m} + ${v.n} − ${v.k} = ${a}.`),
 // U02.10 mixed problems
 num(10,1,{b:I(2,9),m:I(2,5),n:I(2,5),k:I(1,4)},v=>`გამოთვალე: ${pow(N(v,'b'),N(v,'m'))} × ${pow(N(v,'b'),N(v,'n'))} ÷ ${pow(N(v,'b'),N(v,'k'))}.`,v=>N(v,'b')**(N(v,'m')+N(v,'n')-N(v,'k')),(v,a)=>`მაჩვენებელია ${v.m} + ${v.n} − ${v.k} = ${N(v,'m')+N(v,'n')-N(v,'k')}; შედეგია ${a}.`),
 sym(10,2,{m:I(2,5),n:I(2,4),d:I(1,4)},v=>`გაამარტივე: (${pow('a',N(v,'m'))})${sup(N(v,'n'))} ÷ ${pow('a',N(v,'d'))}, სადაც a ≠ 0.`,v=>pow('a',N(v,'m')*N(v,'n')-N(v,'d')),(v,a)=>`a ≠ 0; ${v.m} × ${v.n} − ${v.d} = ${N(v,'m')*N(v,'n')-N(v,'d')}: ${a}.`,['a']),
 mc(10,3,{b:I(2,8),m:I(2,5),n:I(2,4)},v=>`გაამარტივე: (${v.b}${pow('x',N(v,'m'))})${sup(N(v,'n'))}.`,v=>`${N(v,'b')**N(v,'n')}${pow('x',N(v,'m')*N(v,'n'))}`,v=>{const b=N(v,'b'),m=N(v,'m'),n=N(v,'n'),c=b**n,k=m*n;return [`${c}${pow('x',k)}`,`${c+1}${pow('x',k)}`,`${c}${pow('x',k+1)}`,`${c+2}${pow('x',k)}`];},(v,a)=>`(${v.b})${sup(N(v,'n'))} = ${N(v,'b')**N(v,'n')} და x-ის მაჩვენებელია ${v.m} × ${v.n}; ${a}.`),
 mc(10,4,{m:I(2,9),n:I(3,9)},v=>`მოსწავლემ ჩაწერა: ${pow('x',N(v,'m'))} × ${pow('x',N(v,'n'))} = ${pow('x',N(v,'m')*N(v,'n'))}. სწორია თუ არა მისი პასუხი?`,()=> 'არასწორია',()=>['სწორია','არასწორია'],v=>`არასწორია: გამრავლებისას მაჩვენებლები იკრიბება; სწორი პასუხია ${pow('x',N(v,'m')+N(v,'n'))}.`,2),
 num(10,5,{initial:I(2,20),h:I(1,7)},v=>`ბაქტერიების რაოდენობა ყოველ საათში ორმაგდება. თავდაპირველად იყო ${v.initial} ბაქტერია. რამდენი იქნება ${v.h} საათის შემდეგ?`,v=>N(v,'initial')*2**N(v,'h'),(v,a)=>`${v.initial} × ${pow(2,N(v,'h'))} = ${a} ბაქტერია.`),
];
