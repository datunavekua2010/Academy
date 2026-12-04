import { subtopicKey, type SubtopicRef } from '../practice/types';
import { hasTemplates } from '../practice/generator';
import { getSubtopic } from '../practice/curriculum';
import type { SkillEvidence } from './evidence';

const ref = (topicId:string,subtopicId:string): SubtopicRef => ({grade:2,topicId,subtopicId});
const place = ref('g2-ricxvebi100','u01-tens-and-ones');
const single = ref('g2-ertnishna-moqmedebebi','u03-subtracting-to-20-pictures');
const plain = ref('g2-ornishna-gamokleba','u05-without-regrouping');
/** Locally curated instructional links, not verified national curriculum prerequisites. */
export const PREREQUISITES: Readonly<Record<string, readonly SubtopicRef[]>> = {
 [subtopicKey(plain)]: [place,single],
 [subtopicKey(ref('g2-ornishna-gamokleba','u05-with-regrouping'))]: [place,single,plain],
};
export type Recommendation = { ref:SubtopicRef; title:string; kind:'diagnostic'|'prerequisite'|'practice'|'revision'; reason:string; target?:string };
/** Recalculate only from completed/ended session records, never on an in-flight answer. */
export function recommendNext(evidence: SkillEvidence[]): Recommendation | null {
 const byKey = new Map(evidence.map(item=>[item.key,item]));
 const target = evidence.filter(item=>item.status==='developing').sort((a,b)=>a.recentCorrect/a.recentTotal-b.recentCorrect/b.recentTotal || a.key.localeCompare(b.key))[0];
 if (target) {
  for (const prerequisite of PREREQUISITES[target.key] ?? []) {
   if (!hasTemplates(prerequisite)) continue;
   const known = byKey.get(subtopicKey(prerequisite));
   const title = getSubtopic(prerequisite.grade,prerequisite.topicId,prerequisite.subtopicId)?.title;
   if (!title || known?.status === 'demonstrated' || known?.status === 'revision') continue;
   return {ref:prerequisite,title,kind:known?.status==='developing'?'prerequisite':'diagnostic',target:target.title,reason:known?.status==='developing' ? `ჯერ გავიმეოროთ „${title}“ — ეს შეიძლება დაგეხმაროს თემაში „${target.title}“.` : `„${title}“ შეიძლება დაგვეხმაროს თემაში „${target.title}“. ჯერ საკმარისი პასუხი არ გვაქვს; შეგიძლია ჩვეულებრივად ივარჯიშო.`};
  }
  if (hasTemplates(target.ref)) return {ref:target.ref,title:target.title,kind:'practice',reason:'ბოლო პასუხებში ამ საკითხზე მეტი ვარჯიში გამოგადგება.'};
 }
 const review = evidence.filter(item=>item.status==='revision' && hasTemplates(item.ref)).sort((a,b)=>a.lastAt.localeCompare(b.lastAt) || a.key.localeCompare(b.key))[0];
 return review ? {ref:review.ref,title:review.title,kind:'revision',reason:'ამ საკითხზე დიდი ხანია არ გივარჯიშია — თუ გინდა, გაიმეორე.'} : null;
}
