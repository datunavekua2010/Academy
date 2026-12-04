import type {Vars} from './types';
import type {InteractionSpec} from '../interactions/types';
import {make,n,xy,coord,plane,picture,fields,matching,describeAnswer,fullLine,validationFor} from './g8-u10-11-helpers';
type Fn=(v:Vars)=>string|number;
const TYPES=[
 ['coordinate_plane_select','coordinate_plane_plot_point','multiple_choice','coordinate_label_drag','coordinate_plane_read'],
 ['coordinate_plane_plot_point','coordinate_plane_read','coordinate_reflection','coordinate_reflection','coordinate_plane_plot_points'],
 ['coordinate_plane_distance','coordinate_plane_distance','numeric_input','coordinate_plane_distance','multiple_choice'],
 ['numeric_input','coordinate_plane_midpoint','numeric_input','drag_drop_match','coordinate_plane_midpoint'],
 ['coordinate_plane_slope','numeric_input','slope_triangle','multiple_choice','coordinate_plane_compare'],
 ['equation_analyzer','coordinate_plane_intercept','equation_builder','linear_graph_slider','graph_to_equation'],
 ['equation_builder','equation_builder','equation_builder','drag_drop_match','coordinate_plane_draw_line'],
 ['multiple_choice','multiple_choice','coordinate_plane_compare','equation_builder','equation_builder'],
 ['numeric_input','equation_builder','function_table','coordinate_plane_plot_points','numeric_input'],
 ['coordinate_plane_midpoint','coordinate_plane_intersection','coordinate_plane_distance','equation_builder','coordinate_plane_challenge'],
];

const hint='გამოიყენე კოორდინატების შესაბამისი წესი და შეამოწმე პასუხი.';
const basic=(s:number,t:number,type:string,p:(v:Vars)=>string,a:Fn,i?: (v:Vars)=>InteractionSpec,o?: (v:Vars)=>Array<string|number>,h=hint,pics?:Parameters<typeof make>[3]['pictures'])=>make(10,s,t,{type:TYPES[s-1]?.[t-1]??type,rule:i?validationFor(i({a:1,b:1,m:2,x:1})):o?'exactly one correct option':'numeric equality',prompt:p,answer:a,interaction:i,options:o,format:!i&&!o?{kind:'decimal',decimals:6,entry:true}:undefined,hint:h,pictures:pics,explain:v=>`${h} პასუხი: ${describeAnswer(a(v),i?.(v))}.`});
const N=(s:number,t:number,p:(v:Vars)=>string,a:Fn,h=hint,pics?:Parameters<typeof make>[3]['pictures'])=>basic(s,t,'numeric_input',p,a,undefined,undefined,h,pics);
const C=(s:number,t:number,p:(v:Vars)=>string,a:Fn,o:(v:Vars)=>Array<string|number>,h=hint,pics?:Parameters<typeof make>[3]['pictures'])=>basic(s,t,'multiple_choice',p,a,undefined,o,h,pics);
const P=(s:number,t:number,p:(v:Vars)=>string,a:(v:Vars)=>string,i:(v:Vars)=>InteractionSpec,h=hint)=>basic(s,t,'coordinate_plane',p,a,i,undefined,h);
const E=(s:number,t:number,p:(v:Vars)=>string,a:(v:Vars)=>string,h=hint,pics?:Parameters<typeof make>[3]['pictures'])=>basic(s,t,'equation_builder',p,a,()=>fields(['განტოლება','equation']),undefined,h,pics);
const M=(s:number,t:number,p:(v:Vars)=>string,pairs:(v:Vars)=>[string[],string[]],h=hint)=>basic(s,t,'drag_drop_match',p,v=>matching(v,...pairs(v)).answer,v=>matching(v,...pairs(v)).spec,undefined,h);
const b=(v:Vars)=>n(v,'b')%5+1;
const k=(v:Vars)=>n(v,'a')%4+1;
const m=(v:Vars)=>n(v,'m')%3+1;
export const G8_U10_TEMPLATES=[
 // The coordinate plane.
 C(1,1,v=>`რომელ მეოთხედშია წერტილი ${xy(-k(v),b(v))}?`,()=> 'II',()=>['I','II','III','IV'],'მეორე მეოთხედში x უარყოფითია, y დადებითი.',v=>picture([[-k(v),b(v)]])),
 P(1,2,v=>`მონიშნე P = ${xy(k(v),-b(v))}.`,v=>coord(k(v),-b(v)),()=>plane()),
 C(1,3,v=>`რომელი წერტილი მდებარეობს y-ღერძზე? გამოიყენე რიცხვები ${k(v)} და ${b(v)}.`,v=>xy(0,-b(v)),v=>[xy(k(v),0),xy(0,-b(v)),xy(k(v),b(v)),xy(-k(v),b(v))],'y-ღერძზე x = 0.'),
 P(1,4,v=>`მონიშნე თითოეული წერტილი შესაბამისი ნიშნით: A = ${xy(k(v),b(v))}, B = ${xy(-k(v),b(v))}, C = ${xy(-k(v),-b(v))}, D = ${xy(k(v),-b(v))}.`,v=>[coord(k(v),b(v)),coord(-k(v),b(v)),coord(-k(v),-b(v)),coord(k(v),-b(v))].join('|'),()=>({kind:'label-plane',labels:['A','B','C','D'],xmin:-6,xmax:6,ymin:-6,ymax:6})),
 P(1,5,v=>`საწყისი წერტილიდან ${k(v)} ერთეულით მარცხნივ და ${b(v)} ერთეულით ზემოთ მდებარე წერტილი მონიშნე.`,v=>coord(-k(v),b(v)),()=>plane()),
 // Plotting and reflecting.
 P(2,1,v=>`მონიშნე P = ${xy(-k(v),b(v))}.`,v=>coord(-k(v),b(v)),()=>plane()),
 P(2,2,v=>`მონიშნე წერტილი, რომელიც საწყისიდან ${k(v)} ერთეულით მარჯვნივ და ${b(v)} ერთეულით ქვემოთაა.`,v=>coord(k(v),-b(v)),()=>plane()),
 P(2,3,v=>`ასახე A = ${xy(k(v),-b(v))} x-ღერძის მიმართ და მონიშნე ანარეკლი.`,v=>coord(k(v),b(v)),v=>plane([[k(v),-b(v)]]),'x უცვლელია, y-ის ნიშანი იცვლება.'),
 P(2,4,v=>`ასახე B = ${xy(-k(v),b(v))} y-ღერძის მიმართ და მონიშნე ანარეკლი.`,v=>coord(k(v),b(v)),v=>plane([[-k(v),b(v)]]),'y უცვლელია, x-ის ნიშანი იცვლება.'),
 P(2,5,v=>`მონიშნე A = ${xy(-k(v),-b(v))}, B = ${xy(0,b(v))}, C = ${xy(k(v),b(v))}.`,v=>[coord(-k(v),-b(v)),coord(0,b(v)),coord(k(v),b(v))].join(';'),()=>({kind:'plane',xmin:-7,xmax:7,ymin:-7,ymax:7,count:3})),
 // Distance.
 N(3,1,v=>`იპოვე მანძილი A = ${xy(1,b(v))} და B = ${xy(1+k(v),b(v))} წერტილებს შორის.`,v=>k(v),'ჰორიზონტალური მანძილია x-კოორდინატების სხვაობის მოდული.',v=>picture([[1,b(v)],[1+k(v),b(v)]])),
 N(3,2,v=>`იპოვე მანძილი A = ${xy(-k(v),-1)} და B = ${xy(-k(v),-1+b(v))} შორის.`,v=>b(v),'ვერტიკალური მანძილია y-კოორდინატების სხვაობის მოდული.',v=>picture([[-k(v),-1],[-k(v),-1+b(v)]])),
 N(3,3,v=>`იპოვე მანძილი (0, 0)-დან ${xy(3*k(v),4*k(v))} წერტილამდე.`,v=>5*k(v),'გამოიყენე პითაგორას თეორემა: √(x² + y²).'),
 P(3,4,v=>`შეაერთე A = ${xy(0,b(v))}, B = ${xy(3,b(v)+4)} და იპოვე მათ შორის მანძილი.`,v=>`0,${b(v)};3,${b(v)+4}|5`,v=>({kind:'plot-distance',xmin:-4,xmax:5,ymin:-2,ymax:10,points:[{x:0,y:b(v),label:'A'},{x:3,y:b(v)+4,label:'B'}]}),'მართკუთხა სამკუთხედის კათეტებია 3 და 4, ჰიპოტენუზაა 5.'),
 C(3,5,v=>`იპოვე მანძილი ${xy(k(v),b(v))} და ${xy(k(v)+3,b(v)+4)} შორის.`,()=>5,()=>[5,3,4,7],'მანძილია √(3² + 4²) = 5.'),
 // Midpoints.
 N(4,1,v=>`იპოვე ${xy(0,b(v))} და ${xy(2*k(v),b(v)+4)} წერტილების შუაწერტილის x-კოორდინატი.`,v=>k(v),'შუაწერტილის x-კოორდინატია ბოლოების x-ების საშუალო.'),
 P(4,2,v=>`მონიშნე A = ${xy(-2,b(v))} და B = ${xy(2*k(v),b(v)+4)} მონაკვეთის შუაწერტილი.`,v=>coord(k(v)-1,b(v)+2),v=>plane([[-2,b(v)],[2*k(v),b(v)+4]]),'შუაწერტილის თითოეული კოორდინატი შესაბამისი კოორდინატების საშუალოა.'),
 N(4,3,v=>`წერტილების (2, 3) და (x, 7) შუაწერტილია ${xy(k(v)+2,5)}. იპოვე x.`,v=>2*k(v)+2,'შეადგინე (2 + x)/2 = შუაწერტილის x-კოორდინატი.'),
 M(4,4,v=>`შეუსაბამე მონაკვეთები შუაწერტილებს; b = ${v.b}.`,v=>{const b0=b(v);return [[`${xy(0,0)} და ${xy(4,6)}`,`${xy(2,4)} და ${xy(6,8)}`,`${xy(-2,b0)} და ${xy(4,b0+4)}`,`${xy(-4,b0)} და ${xy(2,b0+4)}`],[xy(2,3),xy(4,6),xy(1,b0+2),xy(-1,b0+2)]];},'თითოეული შუაწერტილის კოორდინატი ბოლოების საშუალოა.'),
 P(4,5,v=>`მონიშნე A = ${xy(-3,b(v))} და B = ${xy(5,b(v)+4)}, შემდეგ იპოვე მათი შუაწერტილი.`,v=>`-3,${b(v)};5,${b(v)+4}|1,${b(v)+2}`,()=>({kind:'plot-then-point',xmin:-5,xmax:6,ymin:-3,ymax:10}),'იპოვე ორივე კოორდინატის საშუალო.'),
 // Slope.
 N(5,1,v=>`გრაფიკზე A = ${xy(0,b(v))} და B = ${xy(2,b(v)+2*m(v))}. იპოვე წრფის დახრილობა.`,v=>m(v),'დახრილობა = (y₂ − y₁)/(x₂ − x₁).',v=>picture([[0,b(v)],[2,b(v)+2*m(v)]],[[[0,b(v)],[2,b(v)+2*m(v)]]])),
 N(5,2,v=>`იპოვე დახრილობა ${xy(k(v),b(v))} და ${xy(k(v)+2,b(v)+2*m(v))} წერტილებს შორის.`,v=>m(v),'დახრილობაა y-ის ცვლილება გაყოფილი x-ის ცვლილებაზე.'),
 P(5,3,v=>`ააგე დახრილობის სამკუთხედი A = ${xy(0,b(v))} და B = ${xy(2,b(v)+2*m(v))} წერტილებისთვის; შეიყვანე აწევა, გარბენი და დახრილობა.`,v=>`2,${b(v)}|${2*m(v)}|2|${m(v)}`,v=>({kind:'slope-triangle',x1:0,y1:b(v),x2:2,y2:b(v)+2*m(v),min:-2,max:12}),'გარბენი 2-ია, აწევა — y-კოორდინატების სხვაობა.'),
 C(5,4,v=>`იპოვე დახრილობა ${xy(k(v),b(v)+4)} და ${xy(k(v)+2,b(v))} წერტილებს შორის.`,()=>-2,()=>[-2,2,-4,4],'დახრილობაა −4/2 = −2.'),
 C(5,5,v=>`A გადის (0, 0) და (2, ${2*m(v)+2}) წერტილებზე; B გადის (0, 1) და (2, ${2*m(v)+1}) წერტილებზე. რომელი წრფეა უფრო ციცაბო?`,()=> 'A',()=>['A','B','ერთნაირია','ვერ განისაზღვრება'],'შეადარე დახრილობების მოდულები.',v=>picture([[0,0],[2,2*m(v)+2],[0,1],[2,2*m(v)+1]],[[[0,0],[2,2*m(v)+2]],[[0,1],[2,2*m(v)+1]]])),
 // Slope-intercept form.
 N(6,1,v=>`იპოვე დახრილობა განტოლებისთვის y = ${v.m}x − ${v.b}.`,v=>n(v,'m'),'y = mx + b სახეში დახრილობა m-ია.'),
 P(6,2,v=>`მონიშნე y = −2x + ${b(v)} წრფის y-ღერძთან გადაკვეთა.`,v=>coord(0,b(v)),v=>plane([],[[[0,b(v)],[2,b(v)-4]]]),'y-ღერძზე x = 0.'),
 E(6,3,v=>`დაწერე წრფის განტოლება, თუ დახრილობაა ${v.m} და y-ღერძთან გადაკვეთა −${v.b}.`,v=>`y=${v.m}x-${v.b}`,'ჩასვი m და b წესში y = mx + b.'),
 P(6,4,v=>`სლაიდერებით დააყენე y = −x + ${b(v)}.`,v=>`-1,${b(v)}`,v=>({kind:'linear-slider',min:-6,max:6,targetSlope:-1,targetIntercept:b(v)}),'m = −1 და b მოცემული გადაკვეთაა.'),
 E(6,5,v=>`წრფე გადის ${xy(0,b(v))} და ${xy(2,b(v)+2*m(v))} წერტილებზე. დაწერე განტოლება.`,v=>`y=${m(v)}x+${b(v)}`,'იპოვე დახრილობა ორი წერტილიდან და გამოიყენე (0, b).',v=>picture([[0,b(v)],[2,b(v)+2*m(v)]],[fullLine(m(v),b(v))])),
 // Writing equations.
 E(7,1,v=>`დაწერე წრფის განტოლება, რომლის დახრილობაა ${v.m}, ხოლო y-გადაკვეთაა ${v.b}.`,v=>`y=${v.m}x+${v.b}`,'გამოიყენე y = mx + b.'),
 E(7,2,v=>`დაწერე წრფის განტოლება, რომელიც გადის ${xy(0,b(v))} და ${xy(2,b(v)+2*m(v))} წერტილებზე.`,v=>`y=${m(v)}x+${b(v)}`,'გამოთვალე დახრილობა და y-გადაკვეთა.'),
 E(7,3,v=>`წრფეს აქვს დახრილობა ${m(v)} და გადის ${xy(k(v),m(v)*k(v)+b(v))} წერტილზე. დაწერე განტოლება.`,v=>`y=${m(v)}x+${b(v)}`,'წერტილის ჩასმით იპოვე მუდმივი წევრი.'),
 M(7,4,v=>`შეუსაბამე წრფის აღწერები განტოლებებს; b = ${v.b}.`,v=>{const b0=n(v,'b');return [[`დახრილობა 2, გადაკვეთა ${b0}`,`დახრილობა −1, გადაკვეთა ${b0+1}`,`დახრილობა 0, გადაკვეთა ${b0+2}`,`დახრილობა 3, გადაკვეთა −${b0}`],[`y = 2x + ${b0}`,`y = −x + ${b0+1}`,`y = ${b0+2}`,`y = 3x − ${b0}`]];},'შეადარე თითოეულ აღწერაში m და b შესაბამის კოეფიციენტებს.'),
 P(7,5,v=>`ორი წერტილის არჩევით დახაზე წრფე, რომელიც გადის ${xy(-1,b(v)-2)} და ${xy(2,b(v)+4)} წერტილებზე.`,v=>`0,${b(v)};1,${b(v)+2}`,v=>({kind:'plane',xmin:-5,xmax:5,ymin:-7,ymax:12,count:2,lineAnswer:{slope:2,intercept:b(v)},points:[{x:-1,y:b(v)-2,label:'A'},{x:2,y:b(v)+4,label:'B'}]}),'დახრილობაა 2; ნებისმიერი ორი განსხვავებული წერტილი ამ წრფეზე საკმარისია.'),
 // Parallel and perpendicular.
 C(8,1,v=>`რომელი წრფეა y = ${v.m}x + ${v.b} წრფის პარალელური?`,v=>`y = ${v.m}x − ${v.b}`,v=>[`y = ${v.m}x − ${v.b}`,`y = −${v.m}x + ${v.b}`,`y = x + ${v.b}`,`y = −x + ${v.b}`],'პარალელურ, განსხვავებულ წრფეებს ტოლი დახრილობა აქვთ.'),
 C(8,2,v=>`რომელი დახრილობაა ${v.m}-ის მართობული?`,v=>`-1/${v.m}`,v=>[`-1/${v.m}`,String(v.m),`1/${v.m}`,String(-n(v,'m'))],'მართობული დახრილობების ნამრავლია −1.'),
 C(8,3,v=>`როგორია y = ${v.m}x + ${v.b} და y = ${v.m}x − ${v.b} წრფეები?`,()=> 'პარალელური',()=>['პარალელური','მართობული','თანმხვედრი','ერთ წერტილში გადამკვეთი'],'დახრილობები ტოლია, გადაკვეთები განსხვავდება.'),
 E(8,4,v=>`დაწერე y = −${v.m}x + ${v.b} წრფის პარალელური წრფე, რომელიც გადის (0, ${b(v)+1}) წერტილზე.`,v=>`y=-${v.m}x+${b(v)+1}`,'პარალელურ წრფეებს ერთი დახრილობა აქვთ.'),
 E(8,5,v=>`დაწერე y = 2x + ${v.b} წრფის მართობული წრფე, რომელიც გადის (0, ${b(v)}).`,v=>`y=-x/2+${b(v)}`,'მართობული დახრილობაა −1/2, გადაკვეთა კი მოცემულია.'),
 // Linear models.
 N(9,1,v=>`ტაქსის საწყისი საფასურია ${v.b} ლარი, ხოლო თითო კილომეტრზე ${v.m} ლარი. რა ღირს ${v.x} კმ?`,v=>n(v,'b')+n(v,'m')*n(v,'x'),'საწყის თანხას დაუმატე მანძილის საფასური.'),
 E(9,2,v=>`მობილური პაკეტი ღირს ${v.b} ლარი და დამატებით ${v.m} ლარი თითო გიგაბაიტზე. დაწერე ჯამური ფასი C x გიგაბაიტისთვის.`,v=>`C=${v.m}x+${v.b}`,'ჯამური ფასი საწყისი თანხისა და მოხმარების ნამრავლის ჯამია.'),
 P(9,3,v=>`ავზში თავდაპირველად ${v.b} ლიტრია და წუთში ${v.m} ლიტრი ემატება. შეავსე ცხრილი.`,v=>[0,1,2,3].map(x=>n(v,'b')+n(v,'m')*x).join('|'),()=>({kind:'function-table',rows:[['წუთი','0','1','2','3'],['ლიტრი','?','?','?','?']],blanks:[{row:1,col:1},{row:1,col:2},{row:1,col:3},{row:1,col:4}]}),'ყოველ წუთზე დაამატე ერთ წუთში შემოსული წყალი.'),
 P(9,4,v=>`დანაზოგი იწყება ${v.b} ლარით და ყოველ კვირას ${v.m} ლარით იზრდება. მონიშნე წერტილები w = 0, 1, 2, 3 კვირისთვის.`,v=>[0,1,2,3].map(x=>coord(x,n(v,'b')+n(v,'m')*x)).join(';'),()=>({kind:'plane',xmin:0,xmax:3,ymin:0,ymax:24,count:4,cell:20}),'წესი არის S = საწყისი თანხა + კვირების რაოდენობა × ყოველკვირეული დანაზოგი.'),
 N(9,5,v=>`C = ${v.m}x + ${v.b}. რამდენია x, თუ C = ${n(v,'m')*n(v,'x')+n(v,'b')}?`,v=>n(v,'x'),'გამოაკელი საწყისი თანხა და გაყავი კოეფიციენტზე.'),
 // Mixed coordinate geometry.
 P(10,1,v=>`იპოვე ${xy(-2,b(v))} და ${xy(2*k(v),b(v)+4)} შუაწერტილი.`,v=>coord(k(v)-1,b(v)+2),v=>plane([[-2,b(v)],[2*k(v),b(v)+4]]),'შუაწერტილის კოორდინატები ბოლოების კოორდინატების საშუალოა.'),
 P(10,2,v=>`მონიშნე y = 2x + ${b(v)} და y = x + ${b(v)+k(v)} წრფეების გადაკვეთა.`,v=>coord(k(v),2*k(v)+b(v)),v=>plane([],[fullLine(2,b(v)),fullLine(1,b(v)+k(v))]),'გაატოლე წრფეების გამოსახულებები.'),
 N(10,3,v=>`იპოვე მანძილი ${xy(k(v),b(v))} და ${xy(k(v)+3,b(v)+4)} წერტილებს შორის.`,()=>5,'მანძილია √(3² + 4²) = 5.',v=>picture([[k(v),b(v)],[k(v)+3,b(v)+4]])),
 E(10,4,v=>`დაწერე წრფის განტოლება, რომელიც გადის ${xy(1,b(v)+2)} და ${xy(3,b(v)+6)} წერტილებზე.`,v=>`y=2x+${b(v)}`,'დახრილობაა 2; ჩასმით იპოვე გადაკვეთა.'),
 P(10,5,v=>`მონიშნე A = ${xy(0,b(v))}, B = ${xy(2,b(v)+2*m(v))}, C = ${xy(4,b(v)+4*m(v))}. ერთ წრფეზეა?`,v=>`${coord(0,b(v))};${coord(2,b(v)+2*m(v))};${coord(4,b(v)+4*m(v))}|yes`,()=>({kind:'plot-judgment',xmin:0,xmax:4,ymin:0,ymax:20,count:3}),'შეამოწმე, აკმაყოფილებს თუ არა სამივე წერტილი ერთსა და იმავე წრფივ განტოლებას.'),

];
