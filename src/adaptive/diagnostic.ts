import type { SubtopicRef } from '../practice/types';
import { getSubtopic } from '../practice/curriculum';
import { hasTemplates } from '../practice/generator';

export type DiagnosticSkill = 'place' | 'exchange' | 'regroup' | 'subtract';
export type DiagnosticQuestion = { id: DiagnosticSkill; prompt: string; options: readonly string[]; answer: string };
export type DiagnosticFinding = { version: 1; at: string; target: SubtopicRef; skill: DiagnosticSkill | 'application'; confidence: 'possible' | 'inconclusive'; outcomes: Record<DiagnosticSkill, boolean | null> };
export const REGROUPING: SubtopicRef = {grade:2,topicId:'g2-ornishna-gamokleba',subtopicId:'u05-with-regrouping'};
export function supportsDiagnostic(ref: SubtopicRef): boolean {
 return ref.grade===REGROUPING.grade && ref.topicId===REGROUPING.topicId && ref.subtopicId===REGROUPING.subtopicId;
}
export const QUESTIONS: readonly DiagnosticQuestion[] = [
 {id:'place',prompt:'42-ში რამდენი ათეული და რამდენი ერთეულია?',options:['4 ათეული და 2 ერთეული','2 ათეული და 4 ერთეული','4 ათეული და 12 ერთეული'],answer:'4 ათეული და 2 ერთეული'},
 {id:'exchange',prompt:'ერთი ათეული რამდენ ერთეულზე შეიძლება გადავცვალოთ?',options:['10 ერთეულზე','1 ერთეულზე','2 ერთეულზე'],answer:'10 ერთეულზე'},
 {id:'regroup',prompt:'4 ათეულსა და 2 ერთეულში ერთი ათეული 10 ერთეულად გადავცვალოთ. რამდენი ათეული და ერთეული იქნება?',options:['3 ათეული და 12 ერთეული','4 ათეული და 12 ერთეული','3 ათეული და 2 ერთეული'],answer:'3 ათეული და 12 ერთეული'},
 {id:'subtract',prompt:'რამდენია 12 − 7?',options:['5','6','7'],answer:'5'},
];
export const SKILL_REFS: Record<DiagnosticSkill, SubtopicRef> = {
 place:{grade:2,topicId:'g2-ricxvebi100',subtopicId:'u01-tens-and-ones'},
 exchange:{grade:2,topicId:'g2-raodenobis-modelebi',subtopicId:'u07-grouping-tens-ones'},
 regroup:REGROUPING,
 subtract:{grade:2,topicId:'g2-ertnishna-moqmedebebi',subtopicId:'u03-subtracting-to-20-pictures'},
};
/** Reject a misconfigured definition before presenting a check. */
export function validDiagnostic(): boolean {
 const expected: Record<DiagnosticSkill,string> = {place:'4 ათეული და 2 ერთეული',exchange:'10 ერთეულზე',regroup:'3 ათეული და 12 ერთეული',subtract:'5'};
 return QUESTIONS.length===4 && new Set(QUESTIONS.map(q=>q.id)).size===4 && QUESTIONS.every(q=>q.prompt.trim()!=='' && q.answer===expected[q.id] && new Set(q.options).size===q.options.length && q.options.filter(option=>option===q.answer).length===1) && validSkillRef(REGROUPING);
}
/** Only one response per skill: no confirmed gaps or mastery claims. */
export function diagnose(answers: Partial<Record<DiagnosticSkill,string>>, at = new Date().toISOString()): DiagnosticFinding {
 const outcomes = Object.fromEntries(QUESTIONS.map(q=>[q.id,!q.options.includes(answers[q.id] ?? '') ? null : answers[q.id] === q.answer])) as DiagnosticFinding['outcomes'];
 const wrong = QUESTIONS.find(q=>outcomes[q.id]===false);
 return {version:1,at,target:REGROUPING,skill:wrong?.id ?? 'application',confidence:wrong?'possible':'inconclusive',outcomes};
}
/** Defensively reject malformed or stale data, including invented targets and answers. */
export function parseFinding(value: unknown): DiagnosticFinding | null {
 if(!value || typeof value!=='object') return null;
 const f=value as DiagnosticFinding;
 if(f.version!==1 || !supportsDiagnostic(f.target ?? {} as SubtopicRef) || typeof f.at!=='string' || !Number.isFinite(Date.parse(f.at)) || !f.outcomes || typeof f.outcomes!=='object') return null;
 if(!QUESTIONS.every(q=>f.outcomes[q.id]===true || f.outcomes[q.id]===false || f.outcomes[q.id]===null)) return null;
 const wrong=QUESTIONS.find(q=>f.outcomes[q.id]===false);
 if(f.skill!==(wrong?.id ?? 'application') || f.confidence!==(wrong?'possible':'inconclusive')) return null;
 return f;
}
export function validSkillRef(ref: SubtopicRef): boolean { return Boolean(getSubtopic(ref.grade, ref.topicId, ref.subtopicId)) && hasTemplates(ref); }
export function freshFinding(f: DiagnosticFinding, now = Date.now()): boolean { const age = now - Date.parse(f.at); return age >= 0 && age <= 30 * 86400000; }
const key = (owner:string) => `axiom-academy.diagnostic.v1:${owner}`;
export function readFinding(owner:string): DiagnosticFinding | null {
 if(!owner) return null;
 try { return parseFinding(JSON.parse(localStorage.getItem(key(owner)) ?? 'null')); } catch { return null; }
}
export function saveFinding(owner:string, finding:DiagnosticFinding): boolean {
 if(!owner || !parseFinding(finding)) return false;
 try { localStorage.setItem(key(owner),JSON.stringify(finding)); return true; } catch { return false; }
}
