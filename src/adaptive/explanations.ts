import type { SubtopicRef } from '../practice/types';
import { subtopicKey } from '../practice/types';

/** Reviewed hand-written examples. Only show a worked answer after submission. */
export function alternativeExample(ref:SubtopicRef, repeatedMistakes:boolean): {title:string; steps:string[]} | null {
 if (ref.grade!==2 || ref.topicId!=='g2-ornishna-gamokleba' || !['u05-without-regrouping','u05-with-regrouping'].includes(ref.subtopicId)) return null;
 return repeatedMistakes
  ? {title:'სხვა ხერხი: რიცხვით ღერძზე',steps:['მაგალითი: 42 − 18. ჯერ 10-ით უკან: 42 → 32.','შემდეგ კიდევ 8-ით უკან: 32 → 24. ამიტომ 42 − 18 = 24.']}
  : {title:'მაგალითი ათეულებითა და ერთეულებით',steps:['მაგალითი: 42 − 18. ერთი ათეული ათ ერთეულად დავაშალოთ: 42 = 30 + 12.','12 − 8 = 4 და 30 − 10 = 20. ერთად 20 + 4 = 24.']};
}

/** Existing lesson follow-up mappings, not official curriculum alignment. */
const LESSONS: Record<string,string> = {
 '2/g2-ricxvebi100/u01-tens-and-ones':'g2-u01-l2',
 '2/g2-ertnishna-moqmedebebi/u03-subtracting-to-20-pictures':'g2-u03-l2',
 '2/g2-ornishna-gamokleba/u05-without-regrouping':'g2-u05-l1',
 '2/g2-ornishna-gamokleba/u05-with-regrouping':'g2-u05-l1',
};
export const lessonForSkill=(ref:SubtopicRef): string | undefined => LESSONS[subtopicKey(ref)];
