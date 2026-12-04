import {GRADE7_PRACTICE,GRADE7_HOMEWORK,GRADE7_LABEL,grade7FollowupId,type Grade7Skill} from './grade7Foundations';
import {GRADE6_PRACTICE,GRADE6_HOMEWORK,GRADE6_LABEL,grade6FollowupId,type Grade6Skill} from './grade6Foundations';
import {GRADE5_PRACTICE,GRADE5_HOMEWORK,GRADE5_LABEL,grade5FollowupId,type Grade5Skill} from './grade5Foundations';
import { GRADE4_PRACTICE, GRADE4_HOMEWORK, GRADE4_LABEL, grade4FollowupId, type Grade4Skill } from './grade4Foundations';
import { GRADE3_PRACTICE, GRADE3_HOMEWORK, GRADE3_LABEL, grade3FollowupId, type Grade3Skill } from './grade3Foundations';
import { GRADE1_PRACTICE, FOUNDATION_HOMEWORK, FOUNDATION_SKILL_LABEL, foundationFollowupId, type FoundationSkill } from './grade1Foundations';
import { GRADE2_PRACTICE, GRADE2_HOMEWORK, GRADE2_LABEL, grade2FollowupId, type Grade2Skill } from './grade2Foundations';
export type LessonSkill = FoundationSkill | Grade2Skill | Grade3Skill | Grade4Skill | Grade5Skill | Grade6Skill | Grade7Skill;
export const PRACTICE_REFS = {...GRADE1_PRACTICE, ...GRADE2_PRACTICE, ...GRADE3_PRACTICE, ...GRADE4_PRACTICE, ...GRADE5_PRACTICE, ...GRADE6_PRACTICE, ...GRADE7_PRACTICE};
export const PRACTICE_LABELS = {...FOUNDATION_SKILL_LABEL, ...GRADE2_LABEL, ...GRADE3_LABEL, ...GRADE4_LABEL, ...GRADE5_LABEL, ...GRADE6_LABEL, ...GRADE7_LABEL};
export function lessonHomework(id:string):LessonSkill[] { return id.startsWith('g7-') ? GRADE7_HOMEWORK[id]??[] : id.startsWith('g6-') ? GRADE6_HOMEWORK[id]??[] : id.startsWith('g5-') ? GRADE5_HOMEWORK[id]??[] : id.startsWith('g4-') ? GRADE4_HOMEWORK[id]??[] : id.startsWith('g3-') ? GRADE3_HOMEWORK[id]??[] : id.startsWith('g2-') ? GRADE2_HOMEWORK[id]??[] : FOUNDATION_HOMEWORK[id]??[]; }
export function practiceFollowupId(id:string,skill:LessonSkill):string {return id.startsWith('g7-')?grade7FollowupId(id,skill as Grade7Skill):id.startsWith('g6-')?grade6FollowupId(id,skill as Grade6Skill):id.startsWith('g5-')?grade5FollowupId(id,skill as Grade5Skill):id.startsWith('g4-')?grade4FollowupId(id,skill as Grade4Skill):id.startsWith('g3-')?grade3FollowupId(id,skill as Grade3Skill):id.startsWith('g2-')?grade2FollowupId(id,skill as Grade2Skill):foundationFollowupId(id,skill as FoundationSkill);}

/** Suggest only observed first-attempt misses; unanswered skills need more evidence. */
export function lessonReviewRecommendations<T extends LessonSkill>(results: Partial<Record<T,{firstCorrect:number;total:number}>>, skills:T[], includeInsufficient = true): {weak:T[];insufficient:T[]} {
 const weak=skills.filter(s=>{const r=results[s];return !!r && r.total>=2 && r.firstCorrect<r.total;}).sort((a,b)=>results[a]!.firstCorrect/results[a]!.total-results[b]!.firstCorrect/results[b]!.total);
 return {weak,insufficient:includeInsufficient?skills.filter(s=>(results[s]?.total??0)<2):[]};
}
