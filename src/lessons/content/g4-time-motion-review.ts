import {lesson,welcome} from './g1-foundation-helpers';
import {screen} from './g1-counting-helpers';
import {b} from './g4-lessons-28-41';
import type {Grade4Skill} from '../grade4Foundations';
/** Two questions per skill permit recommendations based on observed first attempts. */
function section(unit:number,count:number,screenNumber:number){
 return screen(screenNumber,...Array.from({length:count},(_,i)=>[0,1].map(j=>{
  const skill=`g4U${unit}_${i+1}` as Grade4Skill;const number=i*6+1+j;
  const q=b(skill,unit,number,2200+unit*100+i*2+j,'check');
  return {...q,hints:['მონიშნე მოცემული ინფორმაცია და ის, რასაც გეკითხებიან.','მოქმედება ან შედეგი პირობას შეუდარე.']};
 })).flat());
}
export const g4TimeMotionReview={...lesson('g4-u30-l1','დროის, მოძრაობისა და ალბათობის მიმართულებებს შევამოწმებთ.',[
 ...screen(1,welcome('შემოწმება','მოდი, რამდენიმე ამოცანით ვნახოთ, რომელი მიმართულება საჭიროებს მეტ ვარჯიშს. ეს ცალკე შემოწმებაა და არა ახალი სასწავლო გაკვეთილი.')),
 ...section(12,7,2),...section(13,4,3),...section(14,5,4),
 ],20,[]),screenCount:7,minutes:20,mascot:{complete:'შემოწმება დასრულდა. არჩეული სავარჯიშოები დაგეხმარება გამეორებაში.',retry:'შეცდომა სწავლის ნაწილია; შეგიძლია ხელახლა სცადო.'},nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:'g4-u24-l1'}};
