import {c} from './g5-first-lessons';
import type {QuestionActivity} from '../types';
/** Catch-up lessons had no scored source questions. These checks are new and
 * independent of their progress-sensitive practice panels. */
export const catchupQuestions:Record<string,QuestionActivity[]>={
 'g5-u20-l26':[
  c('axi-warm','explore','რომელი წილადი უდრის 2/5-ს?',['4/10','2/10','4/5'],'ორივე წევრი 2-ზე გავამრავლეთ: 2/5 = 4/10.','g5U07_6'),
  c('axi-check-1','check','გამოთვალე: 24 × 3.',['72','63','81'],'24 × 3 = 20 × 3 + 4 × 3 = 60 + 12 = 72.','g5U03_2'),
  c('axi-check-2','check','შეადარე: 3/8 და 5/8.',['3/8 ნაკლებია','3/8 მეტია','ტოლია'],'მნიშვნელები ტოლია; 3 < 5, ამიტომ 3/8 < 5/8.','g5U07_3'),
 ],
 'g5-u20-l46':[
  c('axi-warm','explore','რამდენია 0,2 + 0,3?',['0,5','0,6','0,23'],'2 მეათედი და 3 მეათედი ერთად 5 მეათედია.','g5U11_4'),
  c('axi-check-1','check','რამდენი სანტიმეტრია 3,6 მეტრი?',['360','36','306'],'ერთი მეტრი 100 სმ-ია; 3,6 × 100 = 360 სმ.','g5U13_1'),
  c('axi-check-2','check','რამდენია 70-ის 10%?',['7','70','10'],'10% ერთი მეათედია: 70 ÷ 10 = 7.','g5U12_1'),
 ],
};
