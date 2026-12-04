import {algebra,choice,num,make,N} from './g8-polynomial-helpers';
const A=(s:number,t:number,e:Parameters<typeof algebra>[3],a:Parameters<typeof algebra>[4])=>algebra(4,s,t,e,a);
const C=(s:number,t:number,p:Parameters<typeof choice>[3],a:Parameters<typeof choice>[4],o:Parameters<typeof choice>[5],w:Parameters<typeof choice>[6],count=4)=>choice(4,s,t,p,a,o,w,count);
const Q=(s:number,t:number,p:Parameters<typeof num>[3],a:Parameters<typeof num>[4],w:Parameters<typeof num>[5])=>num(4,s,t,p,a,w);
const v=N;
/** Five parameterized exercise types for each of the ten ordered U04 subtopics. */
export const G8_U04_TEMPLATES=[
 // Variables and terms
 Q(1,1,x=>`გამოთვალე ${x.a}x + ${x.b}, თუ x = ${x.c}.`,x=>v(x,'a')*v(x,'c')+v(x,'b'),(x,a)=>`${x.a} × ${x.c} + ${x.b} = ${a}.`),
 Q(1,2,x=>`გამოთვალე ${x.a}x − ${x.b}y, თუ x = ${x.c} და y = ${x.d}.`,x=>v(x,'a')*v(x,'c')-v(x,'b')*v(x,'d'),(x,a)=>`ჩასმით: ${x.a} × ${x.c} − ${x.b} × ${x.d} = ${a}.`),
 C(1,3,x=>`რამდენი წევრია გამოსახულებაში ${x.a}x + ${x.b}y − ${x.c}?`,()=>3,()=>[1,2,3,4],()=> 'წევრებია ერთი x-იანი, ერთი y-იანი და ერთი მუდმივი; სულ სამი.'),
 C(1,4,x=>`რომელი წევრია ${x.a}x-ის მსგავსი გამოსახულებაში ${x.b}y + ${x.c}x + ${x.d}?`,x=>`${x.c}x`,x=>[`${x.c}x`,`${x.b}y`,String(x.d),`${x.c}x²`],x=>`მსგავს წევრებს ერთნაირი ცვლადები ერთნაირი ხარისხებით აქვთ: ${x.c}x.`),
 A(1,5,x=>`${x.a}x + ${x.b}x`,x=>`${v(x,'a')+v(x,'b')}x`),
 // Coefficients and constants
 Q(2,1,x=>`რა არის x-ის კოეფიციენტი გამოსახულებაში ${x.a}x + ${x.b}?`,x=>v(x,'a'),(x,a)=>`${x.a}x-ში x-ის კოეფიციენტია ${a}.`),
 Q(2,2,x=>`რა არის მუდმივი წევრი გამოსახულებაში ${x.a}x² − ${x.b}x + ${x.c}?`,x=>v(x,'c'),(_x,a)=>`ცვლადის გარეშე ჩაწერილი წევრია ${a}.`),
 Q(2,3,x=>`რა არის y-ის კოეფიციენტი გამოსახულებაში ${x.a}x − ${x.b}y + ${x.c}?`,x=>-v(x,'b'),(x,a)=>`გამოკლების ნიშანიც ეკუთვნის წევრს: −${x.b}y-ის კოეფიციენტია ${a}.`),
 C(2,4,x=>`რომელია ${x.a}x² + ${x.b}x − ${x.c}-ის მუდმივი წევრი?`,x=>-v(x,'c'),x=>[-v(x,'c'),v(x,'c'),v(x,'c')+10,v(x,'c')+20],x=>`მუდმივ წევრს ნიშანიც ეკუთვნის: −${x.c}.`),
 C(2,5,x=>`ჭეშმარიტია თუ მცდარია: ${x.a}x² + ${x.b}x + ${x.c}-ში x²-ის კოეფიციენტია ${x.a}?`,()=> 'ჭეშმარიტია',()=>['ჭეშმარიტია','მცდარია'],x=>`x² მრავლდება ${x.a}-ზე, ამიტომ მტკიცება ჭეშმარიტია.`,2),
 // Like terms
 A(3,1,x=>`${x.a}x + ${x.b}x − ${x.c}x`,x=>`${v(x,'a')+v(x,'b')-v(x,'c')}x`),
 A(3,2,x=>`${x.a}x + ${x.b}y + ${x.c}x − ${x.d}y`,x=>`${v(x,'a')+v(x,'c')}x + ${v(x,'b')-v(x,'d')}y`),
 A(3,3,x=>`${x.a}x² + ${x.b}x + ${x.c}x² − ${x.d}x`,x=>`${v(x,'a')+v(x,'c')}x² + ${v(x,'b')-v(x,'d')}x`),
 A(3,4,x=>`${x.a}x + ${x.b} − ${x.c}x + ${x.d}`,x=>`${v(x,'a')-v(x,'c')}x + ${v(x,'b')+v(x,'d')}`),
 A(3,5,x=>`${x.a}xy + ${x.b}x − ${x.c}xy + ${x.d}x`,x=>`${v(x,'a')-v(x,'c')}xy + ${v(x,'b')+v(x,'d')}x`),
 // Brackets
 A(4,1,x=>`(${x.a}x + ${x.b}) + (${x.c}x + ${x.d})`,x=>`${v(x,'a')+v(x,'c')}x + ${v(x,'b')+v(x,'d')}`),
 A(4,2,x=>`(${x.a}x + ${x.b}) − (${x.c}x + ${x.d})`,x=>`${v(x,'a')-v(x,'c')}x + ${v(x,'b')-v(x,'d')}`),
 A(4,3,x=>`(${x.a}x − ${x.b}) − (${x.c}x − ${x.d})`,x=>`${v(x,'a')-v(x,'c')}x + ${v(x,'d')-v(x,'b')}`),
 A(4,4,x=>`${x.a}x − (${x.b}x − ${x.c}) + ${x.d}`,x=>`${v(x,'a')-v(x,'b')}x + ${v(x,'c')+v(x,'d')}`),
 A(4,5,x=>`(${x.a}x² + ${x.b}x) − (${x.c}x² − ${x.d}x)`,x=>`${v(x,'a')-v(x,'c')}x² + ${v(x,'b')+v(x,'d')}x`),
 // Distributive property
 A(5,1,x=>`${x.a}(x + ${x.b})`,x=>`${x.a}x + ${v(x,'a')*v(x,'b')}`),
 A(5,2,x=>`${x.a}(${x.b}x − ${x.c})`,x=>`${v(x,'a')*v(x,'b')}x − ${v(x,'a')*v(x,'c')}`),
 A(5,3,x=>`−${x.a}(x + ${x.b}y)`,x=>`−${x.a}x − ${v(x,'a')*v(x,'b')}y`),
 A(5,4,x=>`${x.a}x(${x.b}x + ${x.c})`,x=>`${v(x,'a')*v(x,'b')}x² + ${v(x,'a')*v(x,'c')}x`),
 C(5,5,x=>`ჭეშმარიტია თუ მცდარია: ${x.a}(x + ${x.b}) = ${x.a}x + ${v(x,'a')*v(x,'b')}?`,()=> 'ჭეშმარიტია',()=>['ჭეშმარიტია','მცდარია'],x=>`${x.a} ორივე წევრზე მრავლდება.`,2),
 // Expanding one bracket
 A(6,1,x=>`${x.a}(x + ${x.b}) + ${x.c}x`,x=>`${v(x,'a')+v(x,'c')}x + ${v(x,'a')*v(x,'b')}`),
 A(6,2,x=>`${x.a}(${x.b}x − ${x.c}) + ${x.d}`,x=>`${v(x,'a')*v(x,'b')}x + ${v(x,'d')-v(x,'a')*v(x,'c')}`),
 A(6,3,x=>`${x.a}x − ${x.b}(x + ${x.c})`,x=>`${v(x,'a')-v(x,'b')}x − ${v(x,'b')*v(x,'c')}`),
 A(6,4,x=>`${x.a}x(${x.b}x − ${x.c}) + ${x.d}x`,x=>`${v(x,'a')*v(x,'b')}x² + ${v(x,'d')-v(x,'a')*v(x,'c')}x`),
 A(6,5,x=>`${x.a}(${x.b}x + ${x.c}y − ${x.d})`,x=>`${v(x,'a')*v(x,'b')}x + ${v(x,'a')*v(x,'c')}y − ${v(x,'a')*v(x,'d')}`),
 // Addition of polynomials
 A(7,1,x=>`(${x.a}x² + ${x.b}x) + (${x.c}x² + ${x.d}x)`,x=>`${v(x,'a')+v(x,'c')}x² + ${v(x,'b')+v(x,'d')}x`),
 A(7,2,x=>`(${x.a}x² − ${x.b}) + (${x.c}x + ${x.d})`,x=>`${x.a}x² + ${x.c}x + ${v(x,'d')-v(x,'b')}`),
 A(7,3,x=>`(${x.a}x + ${x.b}y) + (${x.c}x − ${x.d}y)`,x=>`${v(x,'a')+v(x,'c')}x + ${v(x,'b')-v(x,'d')}y`),
 A(7,4,x=>`(${x.a}x² + ${x.b}x + ${x.c}) + (x² − ${x.d}x)`,x=>`${v(x,'a')+1}x² + ${v(x,'b')-v(x,'d')}x + ${x.c}`),
 A(7,5,x=>`(${x.a}xy + ${x.b}y²) + (${x.c}xy + ${x.d}y²)`,x=>`${v(x,'a')+v(x,'c')}xy + ${v(x,'b')+v(x,'d')}y²`),
 // Subtraction of polynomials
 A(8,1,x=>`(${x.a}x² + ${x.b}x) − (${x.c}x² + ${x.d}x)`,x=>`${v(x,'a')-v(x,'c')}x² + ${v(x,'b')-v(x,'d')}x`),
 A(8,2,x=>`(${x.a}x² − ${x.b}) − (${x.c}x + ${x.d})`,x=>`${x.a}x² − ${x.c}x − ${v(x,'b')+v(x,'d')}`),
 A(8,3,x=>`(${x.a}x + ${x.b}y) − (${x.c}x − ${x.d}y)`,x=>`${v(x,'a')-v(x,'c')}x + ${v(x,'b')+v(x,'d')}y`),
 A(8,4,x=>`(${x.a}x² + ${x.b}x + ${x.c}) − (x² − ${x.d}x)`,x=>`${v(x,'a')-1}x² + ${v(x,'b')+v(x,'d')}x + ${x.c}`),
 A(8,5,x=>`(${x.a}xy − ${x.b}y²) − (${x.c}xy + ${x.d}y²)`,x=>`${v(x,'a')-v(x,'c')}xy − ${v(x,'b')+v(x,'d')}y²`),
 // Multiplying monomials and expressions
 A(9,1,x=>`(${x.a}x)(${x.b}x)`,x=>`${v(x,'a')*v(x,'b')}x²`),
 A(9,2,x=>`(${x.a}x²)(${x.b}y)`,x=>`${v(x,'a')*v(x,'b')}x²y`),
 A(9,3,x=>`(${x.a}xy)(${x.b}xy)`,x=>`${v(x,'a')*v(x,'b')}x²y²`),
 A(9,4,x=>`${x.a}x(${x.b}x² + ${x.c}x)`,x=>`${v(x,'a')*v(x,'b')}x³ + ${v(x,'a')*v(x,'c')}x²`),
 A(9,5,x=>`−${x.a}y(${x.b}x − ${x.c}y)`,x=>`−${v(x,'a')*v(x,'b')}xy + ${v(x,'a')*v(x,'c')}y²`),
 // Mixed operations
 A(10,1,x=>`${x.a}(x + ${x.b}) + ${x.c}(x − ${x.d})`,x=>`${v(x,'a')+v(x,'c')}x + ${v(x,'a')*v(x,'b')-v(x,'c')*v(x,'d')}`),
 A(10,2,x=>`${x.a}x(${x.b}x + ${x.c}) − ${x.d}x²`,x=>`${v(x,'a')*v(x,'b')-v(x,'d')}x² + ${v(x,'a')*v(x,'c')}x`),
 A(10,3,x=>`(${x.a}x + ${x.b}) + ${x.c}(${x.d}x − 1)`,x=>`${v(x,'a')+v(x,'c')*v(x,'d')}x + ${v(x,'b')-v(x,'c')}`),
 A(10,4,x=>`(${x.a}x² + ${x.b}x) − ${x.c}(x² − ${x.d}x)`,x=>`${v(x,'a')-v(x,'c')}x² + ${v(x,'b')+v(x,'c')*v(x,'d')}x`),
 make(4,10,5,{kind:'poly',prompt:x=>`მართკუთხედის გვერდებია ${x.a}x + ${x.b} და ${x.c}x + ${x.d}. ჩაწერე მისი პერიმეტრის გამარტივებული გამოსახულება: 2(${x.a}x + ${x.b}) + 2(${x.c}x + ${x.d}).`,answer:x=>`${2*(v(x,'a')+v(x,'c'))}x + ${2*(v(x,'b')+v(x,'d'))}`,why:(_x,a)=>`პერიმეტრი ტოლია ორი სიგრძისა და ორი სიგანის ჯამისა; მსგავსი წევრების შეკრების შემდეგ მივიღებთ ${a}-ს.`}),
];
