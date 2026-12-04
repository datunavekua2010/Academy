/** Bounded exact polynomial arithmetic; student input is never evaluated as code.
 * Grammar: numbers, single-letter variables, +, -, *, / by a constant,
 * parentheses, implicit multiplication and nonnegative integer powers.
 */
type Rat={n:bigint;d:bigint};
type Poly=Map<string,Rat>; // monomial keys are sorted variable letters, with repetitions
interface Node {value:Poly; kind:'atom'|'sum'|'product'|'power'|'neg'|'divide'; children:Node[]; exponent?:number}
const gcd=(a:bigint,b:bigint):bigint=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){const t=a%b;a=b;b=t;}return a||1n;};
function rat(n:bigint,d=1n):Rat {if(!d)throw Error('zero denominator');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);n/=g;d/=g;if(n.toString().length>300||d.toString().length>300)throw Error('coefficient limit');return {n,d};}
const plus=(a:Rat,b:Rat)=>rat(a.n*b.d+b.n*a.d,a.d*b.d);
const times=(a:Rat,b:Rat)=>rat(a.n*b.n,a.d*b.d);
const constant=(r:Rat):Poly=>r.n===0n?new Map():new Map([['',r]]);
const one=()=>constant(rat(1n));
function add(a:Poly,b:Poly,sign=1n):Poly {const p=new Map(a);for(const [key,c] of b){const r=plus(p.get(key)??rat(0n),rat(sign*c.n,c.d));if(r.n)p.set(key,r);else p.delete(key);}if(p.size>128)throw Error('terms');return p;}
function multiply(a:Poly,b:Poly):Poly {const p:Poly=new Map();for(const [ka,ca] of a)for(const [kb,cb] of b){const key=(ka+kb).split('').sort().join('');if(key.length>12)throw Error('degree');const r=plus(p.get(key)??rat(0n),times(ca,cb));if(r.n)p.set(key,r);else p.delete(key);if(p.size>128)throw Error('terms');}return p;}
function power(a:Poly,n:number):Poly {let p=one();for(let i=0;i<n;i++)p=multiply(p,a);return p;}
const supers:Record<string,string>={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
function parse(input:string):Node {
 if(input.length>160)throw Error('length');
 const text=input.replace(/\s+/g,'').replace(/−/g,'-').replace(/,/g,'.').replace(/[×·⋅]/g,'*').replace(/÷/g,'/').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,s=>`^${[...s].map(c=>supers[c]).join('')}`);
 let pos=0,depth=0;
 function atom():Node {
  if(text[pos]==='('){if(++depth>20)throw Error('depth');pos++;const x=sum();if(text[pos++]!==')')throw Error('bracket');depth--;return x;}
  const ch=text[pos];if(ch&&/[a-z]/i.test(ch)){pos++;return {value:new Map([[ch,rat(1n)]]),kind:'atom',children:[]};}
  const m=text.slice(pos).match(/^(?:\d+(?:\.\d+)?|\.\d+)/);if(!m||m[0].length>25)throw Error('number');pos+=m[0].length;const [whole,decimal='']=m[0].split('.');return {value:constant(rat(BigInt((whole||'0')+decimal),10n**BigInt(decimal.length))),kind:'atom',children:[]};
 }
 function factor():Node {
  let negative=false;while(text[pos]==='+'||text[pos]==='-'){if(text[pos++]==='-')negative=!negative;}
  let x=atom();if(text[pos]==='^'){pos++;const bracket=text[pos]==='(';if(bracket)pos++;const m=text.slice(pos).match(/^\+?\d+/);if(!m)throw Error('exponent');pos+=m[0].length;if(bracket&&text[pos++]!==')')throw Error('exponent bracket');const n=Number(m[0]);if(!Number.isSafeInteger(n)||n>8)throw Error('power');x={value:power(x.value,n),kind:'power',children:[x],exponent:n};}
  return negative?{value:multiply(constant(rat(-1n)),x.value),kind:'neg',children:[x]}:x;
 }
 function product():Node {
  let x=factor();while(pos<text.length){const ch=text[pos];if(ch===')'||ch==='+'||ch==='-')break;let divide=false;if(ch==='*'||ch==='/'){divide=ch==='/';pos++;}else if(!/[a-z0-9.(]/i.test(ch))throw Error('operator');const y=factor();
   if(divide){if(y.value.size!==1||!y.value.has(''))throw Error('nonconstant denominator');const d=y.value.get('')!;if(!d.n)throw Error('zero');x={value:multiply(x.value,constant(rat(d.d,d.n))),kind:'divide',children:[x,y]};}
   else x={value:multiply(x.value,y.value),kind:'product',children:[x,y]};
  }return x;
 }
 function sum():Node {let x=product();while(text[pos]==='+'||text[pos]==='-'){const sign=text[pos++]==='+'?1n:-1n;const y=product();x={value:add(x.value,y.value,sign),kind:'sum',children:[x,y]};}return x;}
 const result=sum();if(pos!==text.length)throw Error('trailing');return result;
}
function equal(a:Poly,b:Poly):boolean {if(a.size!==b.size)return false;for(const [key,r] of a){const s=b.get(key);if(!s||r.n!==s.n||r.d!==s.d)return false;}return true;}
function isUnit(p:Poly):boolean {const c=p.get('');return p.size===1&&!!c&&(c.n===c.d||c.n===-c.d);}
function hasVariables(p:Poly):boolean {return [...p.keys()].some(k=>k.length>0);}
/** Require a visible product with at least two non-unit factors, including an
 * additive polynomial, or an additive polynomial raised to a power >= 2.
 * This excludes expanded answers and cosmetic ×1 rewrites while allowing
 * reordered factors and common numerical/monomial factors.
 */
function factored(node:Node):boolean {
 while(node.kind==='neg')node=node.children[0];
 if(node.kind==='power')return (node.exponent??0)>=2&&node.children[0].kind==='sum'&&hasVariables(node.children[0].value);
 if(node.kind!=='product')return false;
 const parts:Node[]=[];const flatten=(n:Node)=>{if(n.kind==='product')n.children.forEach(flatten);else parts.push(n);};flatten(node);
 const meaningful=parts.filter(p=>!isUnit(p.value));
 return meaningful.length>=2&&meaningful.every(p=>p.value.size>0)&&meaningful.some(p=>hasVariables(p.value))&&meaningful.some(p=>p.kind==='sum'||p.kind==='power'&&p.children[0].kind==='sum');
}
// Preserve the nonconstant factor structure of the requested factorization:
// multiplying an expanded quadratic by 2 and 1/2 is not a meaningful rewrite.
function variableFactors(node:Node):number {
 if(node.kind==='neg')return variableFactors(node.children[0]);
 if(node.kind==='product')return node.children.reduce((sum,child)=>sum+variableFactors(child),0);
 if(node.kind==='power')return (node.exponent??0)*variableFactors(node.children[0]);
 return hasVariables(node.value)?1:0;
}
export function equivalentPolynomials(input:string,expected:string,requireFactored=false):boolean {
 try{const actual=parse(input),wanted=parse(expected);return (!requireFactored||(factored(actual)&&variableFactors(actual)>=variableFactors(wanted)))&&equal(actual.value,wanted.value);}catch{return false;}
}

/** Equations represent the same nontrivial algebraic relation when their
 * differences are proportional by a nonzero constant. Coefficients are exact. */
export function equivalentEquations(input:string,expected:string):boolean {
 try {
  const split=(s:string)=>{const p=s.split('=');if(p.length!==2)throw Error('equation');return add(parse(p[0]).value,parse(p[1]).value,-1n);};
  const a=split(input),b=split(expected);if(!a.size||a.size!==b.size)return false;
  const first=[...a.keys()][0],ar=a.get(first)!,br=b.get(first);if(!br)return false;
  for(const [key,x] of a){const y=b.get(key);if(!y||x.n*y.d*br.n*ar.d!==y.n*x.d*ar.n*br.d)return false;}
  return true;
 } catch {return false;}
}
