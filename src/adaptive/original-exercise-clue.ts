import type {Question} from '../practice/types';
export type OriginalRoutingClue='group'|'count-on'|'unknown';
/** A routing clue, never evidence of mastery or a diagnosis. Only explicitly reviewed templates. */
export function additionRoutingClue(question:Question,choice:string|undefined,correct:boolean|undefined):OriginalRoutingClue {
 if(correct!==false || !choice || !/^\d+$/.test(choice.trim()))return 'unknown';
 if(!/^(g1-u06-2-animals|g1-u06-2-two-colours)~\d+$/.test(question.id))return 'unknown';
 const vars=(question as Question & {vars?:Record<string,unknown>}).vars;
 const a=vars?.a,b=vars?.b,value=Number(choice.trim());
 if(typeof a!=='number'||typeof b!=='number'||!Number.isInteger(a)||!Number.isInteger(b)||a<1||b<1||a+b>10||String(a+b)!==question.answer)return 'unknown';
 const group=value===a || value===b, neighbour=Math.abs(value-(a+b))===1;
 // One answer may support both possibilities, so do not guess which one applies.
 if(group===neighbour)return 'unknown';
 return group?'group':'count-on';
}
