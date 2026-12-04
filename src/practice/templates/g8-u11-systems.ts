import type {Vars} from './types';
import type {InteractionSpec} from '../interactions/types';
import {make,n,xy,coord,plane,picture,matching,describeAnswer,fullLine,validationFor} from './g8-u10-11-helpers';
type Fn=(v:Vars)=>string|number;
const TYPES=[
 ['multiple_choice','system_solution_checker','coordinate_plane_intersection','drag_drop_match','system_classifier'],
 ['coordinate_plane_graph_system','multiple_choice','system_graph_slider','coordinate_plane_graph_system','graph_classifier'],
 ['system_solver_substitution','equation_balance','drag_drop_order','multiple_choice','error_detection'],
 ['system_solver_elimination','equation_balance','drag_drop_order','multiple_choice','operation_selector'],
 ['system_solver_elimination','equation_balance','system_solver_elimination','error_detection','system_elimination_builder'],
 ['coordinate_plane_system_classifier','multiple_choice','equation_classifier','linear_graph_slider','linear_graph_slider'],
 ['system_word_problem','system_word_problem','system_word_problem','system_equation_builder','system_solver'],
 ['coordinate_plane_intersection','multiple_choice','drag_drop_match','system_solver','function_intersection'],
 ['system_solver','system_solver','multiple_choice','equation_balance','error_detection'],
 ['system_solver','coordinate_plane_intersection','system_elimination_builder','system_word_problem','system_solution_checker'],
];

type Pics=Parameters<typeof make>[3]['pictures'];
const hint='შეამოწმე, რომ პასუხი ორივე განტოლებას აკმაყოფილებს.';
const basic=(s:number,t:number,type:string,p:(v:Vars)=>string,a:Fn,i?: (v:Vars)=>InteractionSpec,o?: (v:Vars)=>Array<string|number>,h=hint,pics?:Pics)=>make(11,s,t,{type:TYPES[s-1]?.[t-1]??type,rule:i?validationFor(i({a:1,b:1,m:2,x:1})):o?'exactly one correct option':'numeric equality',prompt:p,answer:a,interaction:i,options:o,format:!i&&!o?{kind:'decimal',decimals:6,entry:true}:undefined,hint:h,pictures:pics,explain:v=>`${h} სწორი პასუხი: ${describeAnswer(a(v),i?.(v))}.`});
const N=(s:number,t:number,p:(v:Vars)=>string,a:Fn,h=hint)=>basic(s,t,'numeric_input',p,a,undefined,undefined,h);
const C=(s:number,t:number,p:(v:Vars)=>string,a:Fn,o:(v:Vars)=>Array<string|number>,h=hint,pics?:Pics)=>basic(s,t,'multiple_choice',p,a,undefined,o,h,pics);
const P=(s:number,t:number,type:string,p:(v:Vars)=>string,a:(v:Vars)=>string,i:(v:Vars)=>InteractionSpec,h=hint)=>basic(s,t,type,p,a,i,undefined,h);
const M=(s:number,t:number,p:(v:Vars)=>string,pairs:(v:Vars)=>[string[],string[]],h=hint)=>P(s,t,'drag_drop_match',p,v=>matching(v,...pairs(v)).answer,v=>matching(v,...pairs(v)).spec,h);
const k=(v:Vars)=>n(v,'a')%4+1,b=(v:Vars)=>n(v,'b')%5+1,m=(v:Vars)=>n(v,'m')%3+2;
const pair=(x:number,y:number)=>`${x}|${y}`;
const solver=(eq:Array<[number,number,number]>,labels:[string,string]=['x','y']):InteractionSpec=>({kind:'system-solver',equations:eq,labels});
const S=(s:number,t:number,p:(v:Vars)=>string,answer:(v:Vars)=>[number,number],eq:(v:Vars)=>Array<[number,number,number]>,labels:[string,string]=['x','y'],h=hint)=>P(s,t,'system_solver',p,v=>pair(...answer(v)),v=>solver(eq(v),labels),h);
const choices=[{value:'add',label:'განტოლებების შეკრება'},{value:'subtract',label:'მეორე განტოლების პირველიდან გამოკლება'},{value:'substitute',label:'გამოსახულების ჩასმა'}];
const B=(s:number,t:number,p:(v:Vars)=>string,op:string,eqs:(v:Vars)=>[string,string],middle:(v:Vars)=>string,ans:(v:Vars)=>[number,number],h=hint)=>P(s,t,'equation_balance',p,v=>[op,middle(v),...ans(v)].join('|'),v=>({kind:'balance-system',equations:eqs(v),operations:choices,correctOperation:op}),h);
function permutation(v:Vars,length:number){const remaining=Array.from({length},(_,i)=>i),out:number[]=[];let x=n(v,'a')+8*n(v,'b');for(let size=length;size>0;size--){const j=x%size;x=Math.floor(x/size);out.push(remaining.splice(j,1)[0]!);}return out;}
function ordered(v:Vars,steps:string[]){const p=permutation(v,steps.length);return {items:p.map(i=>steps[i]!),answer:steps.map((_,i)=>p.indexOf(i)).join(',')};}
const O=(s:number,t:number,p:(v:Vars)=>string,steps:(v:Vars)=>string[],ans:(v:Vars)=>[number,number])=>P(s,t,'drag_drop_order',p,v=>`${ordered(v,steps(v)).answer}|${pair(...ans(v))}`,v=>({kind:'order-cards',items:ordered(v,steps(v)).items,finalPair:true}),'ჯერ დაალაგე გარდაქმნები, შემდეგ ჩასვი მიღებული მნიშვნელობა და იპოვე მეორე ცვლადი.');
const graphSys=(l1:{m:number;b:number},l2:{m:number;b:number},point:[number,number]):InteractionSpec=>({kind:'graph-system',lines:[l1,l2],intersection:point,xmin:-5,xmax:6,ymin:-7,ymax:12});
const graphKey=(l1:{m:number;b:number},l2:{m:number;b:number},point:[number,number])=>`0,${l1.b};1,${l1.b+l1.m}|0,${l2.b};1,${l2.b+l2.m}|${coord(...point)}`;
const eqChoices=(x:number,y:number)=>[xy(x,y),xy(x+1,y),xy(x,y+1),xy(x+1,y+1)];
const yesno=()=>['კი','არა','მხოლოდ პირველია სწორი','მხოლოდ მეორეა სწორი'];
export const G8_U11_TEMPLATES=[
 // Understanding systems.
 C(1,1,v=>`რა არის ორი წრფივი განტოლების სისტემის ამონახსნი? მაგალითად, x + y = ${k(v)+b(v)}.`,()=> 'წყვილი, რომელიც ორივე განტოლებას აკმაყოფილებს',()=>['წყვილი, რომელიც ორივე განტოლებას აკმაყოფილებს','მხოლოდ პირველი განტოლების ამონახსნი','ნებისმიერი ერთი წრფის წერტილი','პირველი წრფის y-გადაკვეთა'],'სისტემის ამონახსნმა ორივე ტოლობა უნდა დააკმაყოფილოს.'),
 C(1,2,v=>`არის ${xy(k(v),b(v))} სისტემის x + y = ${k(v)+b(v)}, x − y = ${k(v)-b(v)} ამონახსნი?`,()=> 'კი',yesno,'ჩასვი ორივე კოორდინატი ორივე განტოლებაში.'),
 P(1,3,'coordinate_plane_graph_system',v=>`დახაზე y = x + (${b(v)-k(v)}) და y = −x + ${b(v)+k(v)}; მონიშნე გადაკვეთა.`,v=>{const x=k(v),y=b(v);return graphKey({m:1,b:y-x},{m:-1,b:y+x},[x,y]);},v=>{const x=k(v),y=b(v);return graphSys({m:1,b:y-x},{m:-1,b:y+x},[x,y]);}),
 M(1,4,v=>`შეუსაბამე სისტემები ამონახსნების რაოდენობას. პარამეტრი b = ${b(v)}.`,v=>{const z=b(v);return [[`y = 2x + ${z}; y = 2x − ${z}`,`y = x + ${z}; y = −x + ${z}`,`y = 3x + ${z}; y = 3x + ${z}`],['ამონახსნი არ აქვს','ერთი ამონახსნი','უსასრულოდ ბევრი']];},'პარალელური წრფეები არ იკვეთება; თანმხვედრ წრფეებს უსასრულოდ ბევრი საერთო წერტილი აქვთ.'),
 P(1,5,'system_classifier',v=>`ამოხსენი x + y = ${k(v)+b(v)} და x − y = ${k(v)-b(v)}; მიუთითე ამონახსნების რაოდენობა და კოორდინატები.`,v=>`one|${k(v)}|${b(v)}`,()=>({kind:'math-fields',fields:[{label:'ამონახსნების რაოდენობა',type:'choice',options:[{value:'none',label:'არცერთი'},{value:'one',label:'ერთი'},{value:'infinite',label:'უსასრულოდ ბევრი'}]},{label:'x',type:'number'},{label:'y',type:'number'}]})),
 // Solving by graphing.
 P(2,1,'coordinate_plane_graph_system',v=>`დახაზე y = 2x და y = x + ${k(v)}, შემდეგ მონიშნე გადაკვეთა.`,v=>graphKey({m:2,b:0},{m:1,b:k(v)},[k(v),2*k(v)]),v=>graphSys({m:2,b:0},{m:1,b:k(v)},[k(v),2*k(v)])),
 C(2,2,v=>`სად იკვეთება y = x + (${b(v)-k(v)}) და y = −x + ${b(v)+k(v)}?`,v=>xy(k(v),b(v)),v=>eqChoices(k(v),b(v))),
 P(2,3,'coordinate_plane_intersection',v=>`მონიშნე y = x + (${b(v)-k(v)}) და y = 3x + (${b(v)-3*k(v)}) წრფეების გადაკვეთა.`,v=>coord(k(v),b(v)),v=>plane([],[fullLine(1,b(v)-k(v)),fullLine(3,b(v)-3*k(v))])),
 P(2,4,'coordinate_plane_graph_system',v=>`დახაზე x + y = ${k(v)+b(v)} და y = 2x + (${b(v)-2*k(v)}); მონიშნე გადაკვეთა.`,v=>graphKey({m:-1,b:k(v)+b(v)},{m:2,b:b(v)-2*k(v)},[k(v),b(v)]),v=>graphSys({m:-1,b:k(v)+b(v)},{m:2,b:b(v)-2*k(v)},[k(v),b(v)])),
 C(2,5,v=>`რამდენი ამონახსნი აქვს სისტემას y = 2x + ${b(v)} და y = 2x − ${b(v)}?`,()=> 'არცერთი',()=>['არცერთი','ერთი','ორი','უსასრულოდ ბევრი'],'წრფეები პარალელურია და განსხვავებული გადაკვეთები აქვს.',v=>picture([],[[[0,b(v)],[2,b(v)+4]],[[0,-b(v)],[2,-b(v)+4]]])),
 // Substitution.
 S(3,1,v=>`ჩასმით ამოხსენი y = x + (${b(v)-k(v)}) და 2x + y = ${2*k(v)+b(v)}.`,v=>[k(v),b(v)],v=>[[-1,1,b(v)-k(v)],[2,1,2*k(v)+b(v)]]),
 B(3,2,v=>`ჩასმით ამოხსენი y = ${m(v)}x და x + y = ${(m(v)+1)*k(v)}. მიუთითე შუალედური განტოლებაც.`, 'substitute',v=>[`y=${m(v)}x`,`x+y=${(m(v)+1)*k(v)}`],v=>`${m(v)+1}x=${(m(v)+1)*k(v)}`,v=>[k(v),m(v)*k(v)],'ჩასვი y-ის გამოსახულება მეორე განტოლებაში.'),
 O(3,3,v=>`დაალაგე ნაბიჯები და ამოხსენი y = x + (${b(v)-k(v)}), x + y = ${k(v)+b(v)}.`,v=>[`ჩასვი y = x + (${b(v)-k(v)})`,`მიიღე x + x + (${b(v)-k(v)}) = ${k(v)+b(v)}`,`გაამარტივე 2x + (${b(v)-k(v)}) = ${k(v)+b(v)}`,`იპოვე x = ${k(v)}`,`ჩასვი და იპოვე y = ${b(v)}`],v=>[k(v),b(v)]),
 C(3,4,v=>`ამოხსენი y = ${m(v)}x და x + y = ${(m(v)+1)*k(v)}.`,v=>xy(k(v),m(v)*k(v)),v=>eqChoices(k(v),m(v)*k(v))),
 P(3,5,'error_detection',v=>`მოსწავლე სისტემიდან y = x + (${b(v)-k(v)}), x + y = ${k(v)+b(v)} იღებს 2x + (${b(v)-k(v)}) = ${k(v)+b(v)}. სწორია ნაბიჯი? იპოვე ამონახსნიც.`,v=>`yes|${k(v)}|${b(v)}`,()=>({kind:'math-fields',fields:[{label:'სწორია?',type:'choice',options:[{value:'yes',label:'კი'},{value:'no',label:'არა'}]},{label:'x',type:'number'},{label:'y',type:'number'}]})),
 // Elimination.
 S(4,1,v=>`შეკრებით ამოხსენი 3x + 2y = ${3*k(v)+2*b(v)} და 3x − 2y = ${3*k(v)-2*b(v)}.`,v=>[k(v),b(v)],v=>[[3,2,3*k(v)+2*b(v)],[3,-2,3*k(v)-2*b(v)]]),
 B(4,2,v=>`შეკრებით ამოხსენი x + y = ${k(v)+b(v)}, x − y = ${k(v)-b(v)}. მიუთითე შუალედური განტოლებაც.`, 'add',v=>[`x+y=${k(v)+b(v)}`,`x-y=${k(v)-b(v)}`],v=>`2x=${2*k(v)}`,v=>[k(v),b(v)],'შეკრებისას y-ის წევრები უქმდება.'),
 O(4,3,v=>`დაალაგე ამოხსნის ნაბიჯები: 2x + y = ${2*k(v)+b(v)}, x − y = ${k(v)-b(v)}.`,v=>['შეკრიბე განტოლებები',`მიიღე 3x = ${3*k(v)}`,`იპოვე x = ${k(v)}`,`ჩასვით მიიღე y = ${b(v)}`],v=>[k(v),b(v)]),
 C(4,4,v=>`ამოხსენი 2x + 3y = ${2*k(v)+3*b(v)} და 2x − 3y = ${2*k(v)-3*b(v)}.`,v=>xy(k(v),b(v)),v=>eqChoices(k(v),b(v))),
 C(4,5,v=>`x + 2y = ${k(v)+2*b(v)} და x − 2y = ${k(v)-2*b(v)}. რომელი მოქმედება გააქრობს y-ს?`,()=> 'განტოლებების შეკრება',()=>['განტოლებების შეკრება','მეორის პირველიდან გამოკლება','ორივეს 2-ზე გამრავლება','პირველის 2-ზე გაყოფა'],'შეკრებისას +2y და −2y ნულდება.'),
 // Multiples of equations.
 C(5,1,v=>`ამოხსენი 2x + 2y = ${2*(k(v)+b(v))} და x − y = ${k(v)-b(v)}.`,v=>xy(k(v),b(v)),v=>eqChoices(k(v),b(v))),
 C(5,2,v=>`რომელი მოქმედება გააქრობს y-ს სისტემაში 2x + 3y = ${2*k(v)+3*b(v)}, 4x − 3y = ${4*k(v)-3*b(v)}?`,()=> 'განტოლებების შეკრება',()=>['განტოლებების შეკრება','მეორის პირველიდან გამოკლება','ორივეს 2-ზე გამრავლება','პირველის 3-ზე გაყოფა'],'+3y და −3y შეკრებისას უქმდება.'),
 S(5,3,v=>`ამოხსენი 2x + y = ${2*k(v)+b(v)} და 4x − y = ${4*k(v)-b(v)}.`,v=>[k(v),b(v)],v=>[[2,1,2*k(v)+b(v)],[4,-1,4*k(v)-b(v)]]),
 C(5,4,v=>`მოსწავლემ x + y = ${k(v)+b(v)} გაამრავლა 3-ზე და მიიღო 3x + 3y = ${3*(k(v)+b(v))}. სწორია?`,()=> 'კი',yesno,'ორივე მხარე და თითოეული წევრი გამრავლებულია 3-ზე.'),
 B(5,5,v=>`ამოხსენი 3x + 2y = ${3*k(v)+2*b(v)}, x + 2y = ${k(v)+2*b(v)}. აირჩიე მოქმედება.`, 'subtract',v=>[`3x+2y=${3*k(v)+2*b(v)}`,`x+2y=${k(v)+2*b(v)}`],v=>`2x=${2*k(v)}`,v=>[k(v),b(v)],'მეორე განტოლების გამოკლებით y უქმდება.'),
 // No or infinitely many solutions.
 C(6,1,v=>`როგორია სისტემა y = ${m(v)}x + ${b(v)}, y = ${m(v)}x − ${b(v)}?`,()=> 'ამონახსნი არ აქვს',()=>['ამონახსნი არ აქვს','ერთი ამონახსნი','უსასრულოდ ბევრი ამონახსნი','ორი ამონახსნი'],'ტოლი დახრილობები და განსხვავებული გადაკვეთები ნიშნავს პარალელურ წრფეებს.',v=>picture([],[fullLine(m(v),b(v)),fullLine(m(v),-b(v))])),
 C(6,2,v=>`რამდენი ამონახსნი აქვს 2x + 2y = ${2*(n(v,'a')+n(v,'b'))}, x + y = ${n(v,'a')+n(v,'b')} სისტემას?`,()=> 'უსასრულოდ ბევრი',()=>['არცერთი','ერთი','უსასრულოდ ბევრი','ორი'],'პირველი განტოლება მეორის ორმაგია.'),
 C(6,3,v=>`კლასიფიცირე y = −3x + ${v.b} და 3x + y = ${v.b} სისტემა.`,()=> 'უსასრულოდ ბევრი',()=>['არცერთი','ერთი','უსასრულოდ ბევრი','ორი'],'ეს ორი განტოლება ერთსა და იმავე წრფეს აღწერს.'),
 P(6,4,'linear_graph_slider',v=>`მოცემულია y = 2x + ${v.b} და y = 2x + c. შეცვალე c, რომ სისტემას უსასრულოდ ბევრი ამონახსნი ჰქონდეს.`,v=>`2,${v.b}`,v=>({kind:'linear-slider',min:-9,max:9,targetSlope:2,targetIntercept:n(v,'b'),fixedSlope:true,referenceLine:{slope:2,intercept:n(v,'b')}}),'უსასრულოდ ბევრი ამონახსნისთვის წრფეები უნდა დაემთხვეს.'),
 P(6,5,'linear_graph_slider',v=>`მოცემულია y = −x + ${v.b} და y = −x + c. აირჩიე c ისე, რომ სისტემას ამონახსნი არ ჰქონდეს.`,v=>`-1,${n(v,'b')-1}`,v=>({kind:'linear-slider',min:-9,max:9,targetSlope:-1,targetIntercept:n(v,'b'),fixedSlope:true,interceptNotEqual:n(v,'b'),referenceLine:{slope:-1,intercept:n(v,'b')}}),'ერთი დახრილობის მქონე წრფეებისთვის აირჩიე განსხვავებული გადაკვეთა.'),
 // Word problems.
 N(7,1,v=>`ორი ზრდასრულისა და ერთი ბავშვის ბილეთი ერთად ღირს ${2*(10+m(v))+k(v)} ლარი. ზრდასრულის ბილეთი ღირს ${10+m(v)} ლარი. რა ღირს ბავშვის ბილეთი?`,v=>k(v),'საერთო ღირებულებას გამოაკელი ორი ზრდასრულის ბილეთის ფასი.'),
 S(7,2,v=>`ორი რიცხვის ჯამია ${k(v)+2*b(v)}, ხოლო პირველი მეორეზე ${k(v)}-ით მეტია. იპოვე ორივე რიცხვი.`,v=>[k(v)+b(v),b(v)],v=>[[1,1,k(v)+2*b(v)],[1,-1,k(v)]],['პირველი','მეორე']),
 S(7,3,v=>`ფერმაში სულ ${k(v)+b(v)} კურდღელი და ქათამია, ფეხების ჯამი ${4*k(v)+2*b(v)}-ია. რამდენი კურდღელი და ქათამია?`,v=>[k(v),b(v)],v=>[[1,1,k(v)+b(v)],[4,2,4*k(v)+2*b(v)]],['კურდღელი','ქათამი']),
 P(7,4,'system_equation_builder',v=>`ზრდასრულის ბილეთი ღირს 12 ლარი, ბავშვის — 7. შეიძინეს ${k(v)+b(v)} ბილეთი ${12*k(v)+7*b(v)} ლარად. a იყოს ზრდასრულის და c ბავშვის ბილეთების რაოდენობა. შეადგინე სისტემა.`,v=>`a+c=${k(v)+b(v)}|12a+7c=${12*k(v)+7*b(v)}`,()=>({kind:'equation-system',labels:['პირველი განტოლება','მეორე განტოლება']}),'რაოდენობების ჯამი ბილეთების რაოდენობაა, ფასების ნამრავლების ჯამი — ღირებულება.'),
 S(7,5,v=>`ამოხსენი ბილეთების სისტემა a + c = ${k(v)+b(v)}, 12a + 7c = ${12*k(v)+7*b(v)}.`,v=>[k(v),b(v)],v=>[[1,1,k(v)+b(v)],[12,7,12*k(v)+7*b(v)]],['a','c']),
 // Systems and linear functions.
 P(8,1,'coordinate_plane_intersection',v=>`მონიშნე y = 3x + (${b(v)-3*k(v)}) და y = x + (${b(v)-k(v)}) წრფეების გადაკვეთა.`,v=>coord(k(v),b(v)),v=>plane([],[fullLine(3,b(v)-3*k(v)),fullLine(1,b(v)-k(v))])),
 C(8,2,v=>`სად იკვეთება y = 2x + ${b(v)} და y = x + ${b(v)+k(v)}?`,v=>xy(k(v),2*k(v)+b(v)),v=>eqChoices(k(v),2*k(v)+b(v))),
 M(8,3,v=>`შეუსაბამე სისტემები გადაკვეთის წერტილებს, როცა b = ${b(v)}.`,v=>{const z=b(v);return [[`y = x + ${z}; y = −x + ${z}`,`y = x + ${z}; y = 2x + (${z-2})`,`y = 2x + ${z}; y = x + ${z+1}`],[xy(0,z),xy(2,z+2),xy(1,z+2)]];}),
 S(8,4,v=>`ამოხსენი y = 2x + (${b(v)-2*k(v)}) და y = 5x + (${b(v)-5*k(v)}).`,v=>[k(v),b(v)],v=>[[-2,1,b(v)-2*k(v)],[-5,1,b(v)-5*k(v)]]),
 N(8,5,v=>`ორი ტარიფია C₁ = 5x + ${3*k(v)+b(v)} და C₂ = 8x + ${b(v)}. რა x-ზეა ღირებულებები ტოლი?`,v=>k(v),'გაატოლე ორი წრფივი გამოსახულება და ამოხსენი x-ის მიმართ.'),
 // Fractions and decimals.
 S(9,1,v=>`ამოხსენი x/2 + y = ${k(v)+b(v)} და x − y = ${2*k(v)-b(v)}.`,v=>[2*k(v),b(v)],v=>[[0.5,1,k(v)+b(v)],[1,-1,2*k(v)-b(v)]]),
 S(9,2,v=>`ამოხსენი 0.5x + y = ${k(v)+b(v)} და x − y = ${2*k(v)-b(v)}.`,v=>[2*k(v),b(v)],v=>[[0.5,1,k(v)+b(v)],[1,-1,2*k(v)-b(v)]]),
 C(9,3,v=>`ამოხსენი x/2 + y = ${k(v)+b(v)} და x − y = ${2*k(v)-b(v)}.`,v=>xy(2*k(v),b(v)),v=>eqChoices(2*k(v),b(v))),
 B(9,4,v=>`ამოხსენი 0.2x + y = ${k(v)+b(v)} და x − y = ${5*k(v)-b(v)}. მიუთითე შეკრების შუალედური განტოლება.`, 'add',v=>[`0.2x+y=${k(v)+b(v)}`,`x-y=${5*k(v)-b(v)}`],v=>`1.2x=${6*k(v)}`,v=>[5*k(v),b(v)],'შეკრებისას y უქმდება; ათწილადი შეგიძლია წილადად გარდაქმნა.'),
 C(9,5,v=>`მოსწავლემ x/2 + y = ${k(v)+b(v)} გაამრავლა 2-ზე და მიიღო x + 2y = ${2*(k(v)+b(v))}. სწორია?`,()=> 'კი',yesno,'ორივე მხარის 2-ზე გამრავლებით მნიშვნელი ქრება.'),
 // Mixed systems.
 S(10,1,v=>`ამოხსენი 3x + y = ${3*k(v)+b(v)} და x + y = ${k(v)+b(v)}.`,v=>[k(v),b(v)],v=>[[3,1,3*k(v)+b(v)],[1,1,k(v)+b(v)]]),
 P(10,2,'coordinate_plane_graph_system',v=>`დახაზე y = x + (${b(v)-k(v)}) და y = −x + ${b(v)+k(v)}; მონიშნე გადაკვეთა.`,v=>graphKey({m:1,b:b(v)-k(v)},{m:-1,b:b(v)+k(v)},[k(v),b(v)]),v=>graphSys({m:1,b:b(v)-k(v)},{m:-1,b:b(v)+k(v)},[k(v),b(v)])),
 B(10,3,v=>`ამოხსენი x + y = ${k(v)+b(v)} და x − y = ${k(v)-b(v)} შეკრების მეთოდით.`, 'add',v=>[`x+y=${k(v)+b(v)}`,`x-y=${k(v)-b(v)}`],v=>`2x=${2*k(v)}`,v=>[k(v),b(v)],'განტოლებების შეკრება აქრობს y-ს.'),
 S(10,4,v=>`კალამი 2 ლარი ღირს, რვეული 5 ლარი. მოსწავლემ ${k(v)+b(v)} ნივთში გადაიხადა ${5*k(v)+2*b(v)} ლარი. რამდენი რვეული და კალამი შეიძინა?`,v=>[k(v),b(v)],v=>[[1,1,k(v)+b(v)],[5,2,5*k(v)+2*b(v)]],['რვეული','კალამი']),
 P(10,5,'system_solution_checker',v=>`მოსწავლე ამტკიცებს, რომ ${xy(b(v),b(v)+k(v))} ამოხსნის სისტემას x + y = ${2*b(v)+k(v)}, x − y = ${k(v)}. სწორია? თუ არა, იპოვე სწორი წყვილი.`,v=>`no|${b(v)+k(v)}|${b(v)}`,()=>({kind:'math-fields',fields:[{label:'სწორია?',type:'choice',options:[{value:'yes',label:'კი'},{value:'no',label:'არა'}]},{label:'x',type:'number'},{label:'y',type:'number'}]}),'მოცემული წყვილი მეორე განტოლებაში ჩასვი და შემდეგ ამოხსენი სისტემა.'),

];
