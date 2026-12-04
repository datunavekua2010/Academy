import { bank } from './content/g1-counting-helpers';
import { getLessonProgress, type ProgressMap } from './progress';
import type { Activity, QuestionActivity } from './types';
import type { FoundationSkill } from './grade1Foundations';

const candidates: Array<{skill:FoundationSkill; template:string}> = [
 {skill:'geometrySides',template:'g1-u12-3-corners-count'},
 {skill:'geometryDaily',template:'g1-u12-7-object-shape'},
 {skill:'geometryCount',template:'g1-u12-4-sides'},
 {skill:'geometryOpen',template:'g1-u12-5-ends-meet'},
 {skill:'geometrySimilar',template:'g1-u12-6-two-the-same'},
 {skill:'geometryDescribe',template:'g1-u12-8-cylinder-object'},
 {skill:'geometryFlat',template:'g1-u12-1-round-one'},
 {skill:'geometrySolid',template:'g1-u12-2-object-shape'},
];
/** Choose earlier observed mistakes first, never call a first-attempt observation mastery. */
export function geometryReviewActivities(activities:Activity[], progress:ProgressMap):Activity[] {
 const previous=['g1-u21-l1','g1-u21-l2','g1-u21-l3'];
 const ranked=candidates.flatMap((candidate,index)=>{
  let first=0,total=0;
  for(const id of previous){const r=getLessonProgress(progress,id)?.skills?.[candidate.skill];
   if(r && Number.isFinite(r.total) && Number.isFinite(r.firstCorrect) && r.total>0 && r.firstCorrect>=0 && r.firstCorrect<=r.total){first+=r.firstCorrect;total+=r.total;}}
  return total>0 && first<total ? [{candidate,index,ratio:first/total}] : [];
 }).sort((a,b)=>a.ratio-b.ratio || a.index-b.index);
 if(!ranked.length)return activities;
 const selected=ranked.map(x=>x.candidate);
 for(const candidate of candidates) if(selected.length<2 && !selected.some(x=>x.skill===candidate.skill)) selected.push(candidate);
 const build=(index:number):QuestionActivity=>{
  const c=selected[index];const item=bank(`c${index+4}`,c.skill,c.template,520+index);
  return {...item,hints:[item.fallbackFeedback ?? 'ყურადღებით დააკვირდი და სცადე.']};
 };
 return activities.map(a=>a.stage==='check'&&a.id==='c4'?{...build(0),screen:a.screen,mascot:a.mascot}:a.stage==='check'&&a.id==='c5'?{...build(1),screen:a.screen,mascot:a.mascot}:a);
}
