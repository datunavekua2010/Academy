/** Exact comparison of the bounded one-variable intervals used in Grade 8.
 * No evaluation of arbitrary code; all endpoint arithmetic uses big integers. */
type R={n:bigint;d:bigint};
type Bound={value:R;closed:boolean};
type Range={low:Bound|null;high:Bound|null};
function number(s:string):R|null{
 const m=s.match(/^([+-]?)(\d+)(?:\.(\d+))?(?:\/(\d+))?$/);if(!m||s.length>32)return null;
 const decimals=m[3]??'',d=10n**BigInt(decimals.length)*BigInt(m[4]??'1');if(!d)return null;
 return {n:(m[1]==='-'?-1n:1n)*BigInt(m[2]+decimals),d};
}
const cmp=(a:R,b:R)=>{const v=a.n*b.d-b.n*a.d;return v<0n?-1:v>0n?1:0;};
function boundMatch(a:Bound|null,b:Bound|null):boolean {return a===null?b===null:b!==null&&a.closed===b.closed&&cmp(a.value,b.value)===0;}
const flip=(s:string)=>({'<':'>','<=':'>=','>':'<','>=':'<='}[s]??'');
function apply(range:Range,op:string,r:R):boolean{
 const low=op==='>'||op==='>=',closed=op.includes('=');const key=low?'low':'high',prior=range[key];
 if(!prior||(low?cmp(r,prior.value)>0:cmp(r,prior.value)<0))range[key]={value:r,closed};
 else if(cmp(r,prior.value)===0)prior.closed=prior.closed&&closed;
 return true;
}
function parse(input:string,variable:string,intervalOnly:boolean):Range|null {
 if(input.length>120)return null;
 const s=input.trim().replace(/\s+/g,'').replace(/−/g,'-').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/[∞]/g,'inf').toLowerCase();
 const interval=s.match(/^([[(])([^,]+),([^,]+)([\])])$/);
 if(interval){
  const low=interval[2]==='-inf'?null:number(interval[2]),high=interval[3]==='inf'||interval[3]==='+inf'?null:number(interval[3]);
  if((interval[2]!=='-inf'&&!low)||(!['inf','+inf'].includes(interval[3])&&!high))return null;
  if((!low&&interval[1]!=='(')||(!high&&interval[4]!==')'))return null;
  const range:Range={low:low?{value:low,closed:interval[1]==='['}:null,high:high?{value:high,closed:interval[4]===']'}:null};
  return valid(range)?range:null;
 }
 if(intervalOnly)return null;
 const range:Range={low:null,high:null};
 const chunks=s.split(/(?:&&|და)/);if(chunks.length>2)return null;
 for(const chunk of chunks){
  const tokens=chunk.split(/(<=|>=|<|>)/);if(tokens.length!==3&&tokens.length!==5)return null;
  if(tokens.length===3){const [a,op,b]=tokens;
   if(a===variable){const r=number(b);if(!r)return null;apply(range,op,r);}
   else if(b===variable){const r=number(a);if(!r)return null;apply(range,flip(op),r);}
   else return null;
  }else {const [a,op1,mid,op2,b]=tokens;if(mid!==variable)return null;const l=number(a),r=number(b);if(!l||!r)return null;apply(range,flip(op1),l);apply(range,op2,r);}
 }
 return valid(range)?range:null;
}
function valid(r:Range):boolean {return !r.low||!r.high||cmp(r.low.value,r.high.value)<0||(cmp(r.low.value,r.high.value)===0&&r.low.closed&&r.high.closed);}
export function equivalentSolutionSet(input:string,expected:string,variable='x',intervalOnly=false):boolean {
 const a=parse(input,variable,intervalOnly),b=parse(expected,variable,false);return !!a&&!!b&&boundMatch(a.low,b.low)&&boundMatch(a.high,b.high);
}
const gcd=(a:bigint,b:bigint):bigint=>{while(b){const t=a%b;a=b;b=t;}return a;};
export function equivalentRatio(input:string,expected:string,simplified=false):boolean {
 const read=(s:string)=>s.trim().replace(/\s/g,'').match(/^(\d{1,18})[:/]([0-9]{1,18})$/);
 const a=read(input),b=read(expected);if(!a||!b)return false;const x=BigInt(a[1]),y=BigInt(a[2]),u=BigInt(b[1]),v=BigInt(b[2]);
 return y!==0n&&v!==0n&&x*v===u*y&&(!simplified||gcd(x,y)===1n);
}
