import { choice, explore, lesson, welcome } from './g1-foundation-helpers';
import { bank, screen } from './g1-counting-helpers';

/** Two first-attempt observations for each existing U06 subtopic, not mastery. */
export const g1AdditionReview = {...lesson('g1-u15-l4','ვიმეორებ შეკრების შესწავლილ ხერხებს.',[
 ...screen(1,welcome('შეკრების გამეორება','ვცადოთ მშვიდად. დრო შეზღუდული არ არის.')),
 ...screen(2,bank('meaning1','addMeaning','g1-u06-1-two-plates',410),bank('meaning2','addMeaning','g1-u06-1-which-expression',411),bank('picture1','addPictures','g1-u06-2-stars',410),bank('picture2','addPictures','g1-u06-2-fill-sum',411),bank('story1','addStories','g1-u06-3-pencils',410),bank('story2','addStories','g1-u06-3-birds',411),bank('line1','addLine','g1-u06-4-walk-small',410),bank('line2','addLine','g1-u06-4-walk-small-two',411)),
 ...screen(3,bank('zero1','addZeroDoubles','g1-u06-5-plus-zero',410),bank('zero2','addZeroDoubles','g1-u06-5-double-small',411)),
 ...screen(4,bank('sum1','add20','g1-u06-6-carry-small',410),bank('sum2','add20','g1-u06-6-carry-large',411)),
 ...screen(5,bank('missing1','addMissing','g1-u06-7-missing-small',410),bank('missing2','addMissing','g1-u06-7-missing-first',411)),
 ...screen(6,bank('ways1','addWays','g1-u06-9-pair-to-ten',410),bank('ways2','addWays','g1-u06-9-partner-choice',411),bank('multi1','addMulti','g1-u06-10-three-small',410),bank('multi2','addMulti','g1-u06-10-three-mid',411)),
 ...screen(7,bank('truth1','addTruth','g1-u06-8-true-small',410),bank('truth2','addTruth','g1-u06-8-true-mid',411),bank('table1','addTable','g1-u06-12-table-cell',410),bank('table2','addTable','g1-u06-12-table-cell',512),choice('choose1','check','რომელი წყვილის ჯამია 10?', ['4 და 6','4 და 5','3 და 6'],0,'4 + 6 = 10.',[],'addChoose'),choice('choose2','check','რომელი წყვილის ჯამია 7?', ['3 და 3','2 და 5','1 და 5'],1,'2 + 5 = 7.',[],'addChoose')),
 ...screen(8,explore('frame','ათიანი ჩარჩო','ააგე ჯამები ჩარჩოზე და შეამოწმე.',{tool:'zip-ten-frame'})),
],18,['შეკრება სურათებით','ნული და ორმაგი','უცნობი შესაკრები','შეკრების ცხრილი']),minutes:25,screenCount:10};
