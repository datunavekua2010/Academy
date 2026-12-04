import {equivalentMonomials} from './symbolic';
/** Normalized a × 10^n, 1 ≤ |a| < 10, with exact rational comparison. */
export function isEquivalentScientific(input:string,expected:string):boolean {
 const s=input.trim().replace(/\s+/g,'').replace(/−/g,'-').replace(/,/g,'.').replace(/[×·⋅]/g,'*');
 const supers:Record<string,string>={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
 const normal=s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,x=>`^${[...x].map(c=>supers[c]).join('')}`);
 const match=normal.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))(?:\*10\^\(?([+-]?\d+)\)?|[eE]([+-]?\d+))$/);
 if(!match)return false;
 const coefficient=Number(match[1]),exponent=Number(match[2]??match[3]);
 if(!Number.isFinite(coefficient)||Math.abs(coefficient)<1||Math.abs(coefficient)>=10||!Number.isInteger(exponent)||Math.abs(exponent)>30)return false;
 return equivalentMonomials(`${match[1]}*10^${exponent}`,expected);
}
