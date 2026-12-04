/** Exact, deliberately limited monomial equivalence for power-rule answers.
 * No evaluation of user code, floating-point sampling, functions, or sums.
 * Grammar: integer coefficients, single-letter variables, *, /, parentheses,
 * implicit multiplication and integer powers (also Unicode superscripts).
 */
type Monomial = {n: bigint; d: bigint; powers: Map<string, number>; nonzero: Set<string>};
const gcd = (a:bigint,b:bigint):bigint => {a=a<0n?-a:a; b=b<0n?-b:b; while(b){const t=a%b;a=b;b=t;}return a || 1n;};
const normalize = (m:Monomial):Monomial => {
 if(m.d===0n)throw Error('division by zero');
 if(m.d<0n){m.n=-m.n;m.d=-m.d;}
 const g=gcd(m.n,m.d);m.n/=g;m.d/=g;
 for(const [k,v] of m.powers)if(v===0||m.n===0n)m.powers.delete(k);
 return m;
};
const constant=(n:bigint):Monomial=>({n,d:1n,powers:new Map(),nonzero:new Set()});
const combine=(a:Monomial,b:Monomial,divide:boolean):Monomial=>{
 if(divide && b.n===0n)throw Error('division by zero');
 const powers=new Map(a.powers), nonzero=new Set([...a.nonzero,...b.nonzero]);
 for(const [key,value] of b.powers){powers.set(key,(powers.get(key)??0)+(divide?-value:value));if(divide)nonzero.add(key);}
 if([...powers.values()].some(n=>Math.abs(n)>100))throw Error('exponent too large');
 return normalize({n:a.n*(divide?b.d:b.n),d:a.d*(divide?b.n:b.d),powers,nonzero});
};
const power=(a:Monomial,k:number):Monomial=>{
 if(!Number.isSafeInteger(k)||Math.abs(k)>40 || (a.n===0n && k<=0))throw Error('invalid power');
 const nonzero=new Set(a.nonzero);if(k<=0)for(const name of a.powers.keys())nonzero.add(name);
 const exp=BigInt(Math.abs(k));const powers=new Map([...a.powers].map(([name,n])=>[name,n*k]));
 return normalize({n:k<0?a.d**exp:a.n**exp,d:k<0?a.n**exp:a.d**exp,powers,nonzero});
};
const superscripts:Record<string,string>={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
function parse(input:string):Monomial {
 if(input.length>120)throw Error('too long');
 const text=input.replace(/\s+/g,'').replace(/−/g,'-').replace(/,/g,'.').replace(/[×·⋅]/g,'*').replace(/÷/g,'/').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,s=>`^${[...s].map(c=>superscripts[c]).join('')}`);
 let pos=0,depth=0;
 const atom=():Monomial=>{
  const ch=text[pos];
  if(ch==='('){if(++depth>20)throw Error('nested');pos++;const v=product();if(text[pos++]!==')')throw Error('parenthesis');depth--;return v;}
  if(ch && /[a-z]/i.test(ch)){pos++;return {n:1n,d:1n,powers:new Map([[ch,1]]),nonzero:new Set()};}
  const match=text.slice(pos).match(/^(?:\d+(?:\.\d+)?|\.\d+)/);if(!match||match[0].length>12)throw Error('number');pos+=match[0].length;const [whole, fractional='']=match[0].split('.');const value=constant(BigInt((whole||'0')+fractional));value.d=10n**BigInt(fractional.length);return normalize(value);
 };
 const factor=():Monomial=>{
  let sign=1;while(text[pos]==='+'||text[pos]==='-'){if(text[pos++]==='-')sign=-sign;}
  let v=atom();
  if(text[pos]==='^'){
   pos++;const bracket=text[pos]==='(';if(bracket)pos++;
   const match=text.slice(pos).match(/^[+-]?\d+/);if(!match)throw Error('exponent');pos+=match[0].length;
   if(bracket&&text[pos++]!==')')throw Error('exponent parenthesis');v=power(v,Number(match[0]));
  }
  if(sign<0)v.n=-v.n;return v;
 };
 const product=():Monomial=>{
  let v=factor();
  while(pos<text.length&&text[pos]!==')'){
   const ch=text[pos];let divide=false;
   if(ch==='*'||ch==='/'){divide=ch==='/';pos++;}
   else if(!/[a-z0-9(]/i.test(ch))throw Error('operator');
   v=combine(v,factor(),divide);
  }
  return v;
 };
 const result=product();if(pos!==text.length)throw Error('trailing');return normalize(result);
}
/** True only for equal expressions on the question's stated domain. */
export function equivalentMonomials(input:string,expected:string,allowedNonzero:string[]=[],positiveOnly=false):boolean {
 try {
  if (positiveOnly) {
   const text=input.replace(/\s+/g,'').replace(/−/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,s=>`^${[...s].map(c=>superscripts[c]).join('')}`);
   if([...text.matchAll(/\^\(?([+-]?\d+)/g)].some(m=>Number(m[1])<=0))return false;
  }
  const actual=parse(input), wanted=parse(expected), allowed=new Set(allowedNonzero);
  if([...actual.nonzero,...wanted.nonzero].some(name=>!allowed.has(name)))return false;
  if(actual.n!==wanted.n||actual.d!==wanted.d||actual.powers.size!==wanted.powers.size)return false;
  return [...wanted.powers].every(([key,n])=>actual.powers.get(key)===n);
 } catch {return false;}
}
