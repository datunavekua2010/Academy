import {algebra,choice,num,N} from './g8-polynomial-helpers';
const A=(s:number,t:number,e:Parameters<typeof algebra>[3],a:Parameters<typeof algebra>[4],factor=false)=>algebra(5,s,t,e,a,factor);
const F=(s:number,t:number,e:Parameters<typeof algebra>[3],a:Parameters<typeof algebra>[4])=>A(s,t,e,a,true);
const C=(s:number,t:number,p:Parameters<typeof choice>[3],a:Parameters<typeof choice>[4],o:Parameters<typeof choice>[5],w:Parameters<typeof choice>[6],count=4)=>choice(5,s,t,p,a,o,w,count);
const Q=(s:number,t:number,p:Parameters<typeof num>[3],a:Parameters<typeof num>[4],w:Parameters<typeof num>[5])=>num(5,s,t,p,a,w);
const v=N;
/** U05: products, identities, common factors, grouping and factorization. */
export const G8_U05_TEMPLATES=[
 // Products of sums
 A(1,1,x=>`(x + ${x.a})(x + ${x.b})`,x=>`x² + ${v(x,'a')+v(x,'b')}x + ${v(x,'a')*v(x,'b')}`),
 A(1,2,x=>`(x − ${x.a})(x + ${x.b})`,x=>`x² + ${v(x,'b')-v(x,'a')}x − ${v(x,'a')*v(x,'b')}`),
 A(1,3,x=>`(x − ${x.a})(x − ${x.b})`,x=>`x² − ${v(x,'a')+v(x,'b')}x + ${v(x,'a')*v(x,'b')}`),
 A(1,4,x=>`(${x.a}x + ${x.b})(x + ${x.c})`,x=>`${x.a}x² + ${v(x,'a')*v(x,'c')+v(x,'b')}x + ${v(x,'b')*v(x,'c')}`),
 A(1,5,x=>`(${x.a}x + ${x.b})(${x.c}x + ${x.d})`,x=>`${v(x,'a')*v(x,'c')}x² + ${v(x,'a')*v(x,'d')+v(x,'b')*v(x,'c')}x + ${v(x,'b')*v(x,'d')}`),
 // General binomial squares
 A(2,1,x=>`(${x.a}x + ${x.b})²`,x=>`${v(x,'a')**2}x² + ${2*v(x,'a')*v(x,'b')}x + ${v(x,'b')**2}`),
 A(2,2,x=>`(${x.a}x − ${x.b})²`,x=>`${v(x,'a')**2}x² − ${2*v(x,'a')*v(x,'b')}x + ${v(x,'b')**2}`),
 A(2,3,x=>`(${x.a}x + ${x.b}y)²`,x=>`${v(x,'a')**2}x² + ${2*v(x,'a')*v(x,'b')}xy + ${v(x,'b')**2}y²`),
 A(2,4,x=>`(${x.a}x − ${x.b}y)²`,x=>`${v(x,'a')**2}x² − ${2*v(x,'a')*v(x,'b')}xy + ${v(x,'b')**2}y²`),
 Q(2,5,x=>`იპოვე x-ის კოეფიციენტი (${x.a}x + ${x.b})²-ის გაშლის შემდეგ.`,x=>2*v(x,'a')*v(x,'b'),(x,a)=>`შუა წევრია 2 · ${x.a}x · ${x.b}; კოეფიციენტია ${a}.`),
 // Square of a sum
 A(3,1,x=>`(x + ${x.a})²`,x=>`x² + ${2*v(x,'a')}x + ${v(x,'a')**2}`),
 A(3,2,x=>`(x + ${x.a}y)²`,x=>`x² + ${2*v(x,'a')}xy + ${v(x,'a')**2}y²`),
 A(3,3,x=>`(${x.a}x + y)²`,x=>`${v(x,'a')**2}x² + ${2*v(x,'a')}xy + y²`),
 Q(3,4,x=>`იპოვე მუდმივი წევრი (x + ${x.a})²-ის გაშლაში.`,x=>v(x,'a')**2,(x,a)=>`ბოლო წევრია ${x.a}² = ${a}.`),
 C(3,5,x=>`ჭეშმარიტია თუ მცდარია: (x + ${x.a})² = x² + ${v(x,'a')**2}?`,()=> 'მცდარია',()=>['ჭეშმარიტია','მცდარია'],x=>`აკლია შუა წევრი ${2*v(x,'a')}x; ამიტომ მცდარია.`,2),
 // Square of a difference
 A(4,1,x=>`(x − ${x.a})²`,x=>`x² − ${2*v(x,'a')}x + ${v(x,'a')**2}`),
 A(4,2,x=>`(x − ${x.a}y)²`,x=>`x² − ${2*v(x,'a')}xy + ${v(x,'a')**2}y²`),
 A(4,3,x=>`(${x.a}x − y)²`,x=>`${v(x,'a')**2}x² − ${2*v(x,'a')}xy + y²`),
 Q(4,4,x=>`იპოვე x-ის კოეფიციენტი (x − ${x.a})²-ის გაშლაში.`,x=>-2*v(x,'a'),(x,a)=>`შუა წევრია −2 · x · ${x.a}, ამიტომ კოეფიციენტია ${a}.`),
 C(4,5,x=>`ჭეშმარიტია თუ მცდარია: (x − ${x.a})² = x² − ${2*v(x,'a')}x + ${v(x,'a')**2}?`,()=> 'ჭეშმარიტია',()=>['ჭეშმარიტია','მცდარია'],()=> '(a−b)² = a²−2ab+b²; ბოლო წევრი დადებითია.',2),
 // Difference of squares
 A(5,1,x=>`(x + ${x.a})(x − ${x.a})`,x=>`x² − ${v(x,'a')**2}`),
 A(5,2,x=>`(${x.a}x + ${x.b})(${x.a}x − ${x.b})`,x=>`${v(x,'a')**2}x² − ${v(x,'b')**2}`),
 F(5,3,x=>`x² − ${v(x,'a')**2}`,x=>`(x − ${x.a})(x + ${x.a})`),
 F(5,4,x=>`${v(x,'a')**2}x² − ${v(x,'b')**2}y²`,x=>`(${x.a}x − ${x.b}y)(${x.a}x + ${x.b}y)`),
 Q(5,5,x=>`იპოვე მუდმივი წევრი (x + ${x.a})(x − ${x.a})-ის გაშლის შემდეგ.`,x=>-(v(x,'a')**2),(x,a)=>`კვადრატების სხვაობის ბოლო წევრია −${x.a}² = ${a}.`),
 // Common factor
 F(6,1,x=>`${x.a}x + ${v(x,'a')*v(x,'b')}`,x=>`${x.a}(x + ${x.b})`),
 F(6,2,x=>`${v(x,'a')*v(x,'b')}x − ${v(x,'a')*v(x,'c')}`,x=>`${x.a}(${x.b}x − ${x.c})`),
 F(6,3,x=>`${x.a}x² + ${x.b}x`,x=>`x(${x.a}x + ${x.b})`),
 F(6,4,x=>`${v(x,'a')*v(x,'b')}x² − ${v(x,'a')*v(x,'c')}x`,x=>`${x.a}x(${x.b}x − ${x.c})`),
 F(6,5,x=>`${x.a}xy + ${x.b}y²`,x=>`y(${x.a}x + ${x.b}y)`),
 // Quadratic trinomials and grouping
 F(7,1,x=>`x² + ${v(x,'a')+v(x,'b')}x + ${v(x,'a')*v(x,'b')}`,x=>`(x + ${x.a})(x + ${x.b})`),
 F(7,2,x=>`x² − ${v(x,'a')+v(x,'b')}x + ${v(x,'a')*v(x,'b')}`,x=>`(x − ${x.a})(x − ${x.b})`),
 F(7,3,x=>`x² + ${v(x,'b')-v(x,'a')}x − ${v(x,'a')*v(x,'b')}`,x=>`(x − ${x.a})(x + ${x.b})`),
 F(7,4,x=>`x² + ${x.a}x + ${x.b}x + ${v(x,'a')*v(x,'b')}`,x=>`(x + ${x.a})(x + ${x.b})`),
 F(7,5,x=>`${x.a}x² + ${v(x,'a')*v(x,'b')}x + ${x.c}x + ${v(x,'b')*v(x,'c')}`,x=>`(${x.a}x + ${x.c})(x + ${x.b})`),
 // Recognizing identities
 F(8,1,x=>`x² + ${2*v(x,'a')}x + ${v(x,'a')**2}`,x=>`(x + ${x.a})²`),
 F(8,2,x=>`x² − ${2*v(x,'a')}x + ${v(x,'a')**2}`,x=>`(x − ${x.a})²`),
 F(8,3,x=>`${v(x,'a')**2}x² + ${2*v(x,'a')*v(x,'b')}xy + ${v(x,'b')**2}y²`,x=>`(${x.a}x + ${x.b}y)²`),
 F(8,4,x=>`${v(x,'a')**2}x² − ${2*v(x,'a')*v(x,'b')}xy + ${v(x,'b')**2}y²`,x=>`(${x.a}x − ${x.b}y)²`),
 C(8,5,x=>`რომელი ფორმულით იშლება x² − ${v(x,'a')**2}?`,()=> 'კვადრატების სხვაობა',()=>['კვადრატების სხვაობა','ჯამის კვადრატი','სხვაობის კვადრატი','კუბების ჯამი'],x=>`x² − ${v(x,'a')**2} = (x − ${x.a})(x + ${x.a}): კვადრატების სხვაობაა.`),
 // Choosing expansion or factorization
 A(9,1,x=>`(x + ${x.a})(${x.b}x + ${x.c})`,x=>`${x.b}x² + ${v(x,'a')*v(x,'b')+v(x,'c')}x + ${v(x,'a')*v(x,'c')}`),
 F(9,2,x=>`${x.a}x² + ${v(x,'a')*v(x,'b')}x`,x=>`${x.a}x(x + ${x.b})`),
 F(9,3,x=>`x² − ${v(x,'a')**2}y²`,x=>`(x − ${x.a}y)(x + ${x.a}y)`),
 A(9,4,x=>`(${x.a}x − ${x.b})(${x.a}x + ${x.b})`,x=>`${v(x,'a')**2}x² − ${v(x,'b')**2}`),
 F(9,5,x=>`x² + ${2*v(x,'a')}x + ${v(x,'a')**2}`,x=>`(x + ${x.a})²`),
 // Mixed identities
 A(10,1,x=>`(x + ${x.a})² − (x − ${x.a})²`,x=>`${4*v(x,'a')}x`),
 A(10,2,x=>`(x + ${x.a})(x − ${x.a}) + ${x.b}x`,x=>`x² + ${x.b}x − ${v(x,'a')**2}`),
 F(10,3,x=>`${x.a}x² − ${v(x,'a')*v(x,'b')**2}`,x=>`${x.a}(x − ${x.b})(x + ${x.b})`),
 F(10,4,x=>`x² + ${v(x,'a')+v(x,'b')}x + ${v(x,'a')*v(x,'b')}`,x=>`(x + ${x.a})(x + ${x.b})`),
 F(10,5,x=>`${x.a}x² + ${2*v(x,'a')*v(x,'b')}x + ${v(x,'a')*v(x,'b')**2}`,x=>`${x.a}(x + ${x.b})²`),
];
