import {choice,explore,lesson,welcome} from './g1-foundation-helpers';
import {bank,screen} from './g1-counting-helpers';
import type {Lesson} from '../types';
export const g1NumberBonds:Lesson[]=[
 {...lesson('g1-u14-l3','ვყოფ მთელს ნაწილებად და ვპოულობ ხუთის შემადგენელ წყვილებს.',[
  ...screen(1,welcome('რიცხვის ნაწილები','ერთად აღმოვაჩინოთ ხუთის ნაწილები.'),choice('warm','explore','2 ვაშლი და 3 ვაშლი რამდენია ერთად?',['4','5','6'],1,'2 + 3 = 5.',['ორივე ჯგუფი დაითვალე.'],'addMeaning')),
  ...screen(2,explore('five-pairs','ხუთის ნაწილები','შეეხე საგნებს და გადაიტანე ერთი ჯგუფიდან მეორეში; მთელი არ იცვლება.',{tool:'frame-pairs',size:5,start:2,reveal:true,revealAfter:2})),
  ...screen(3,choice('parts','practice','რომელი წყვილი ქმნის 5-ს?',['1 და 4','2 და 4','3 და 3'],0,'1 + 4 = 5.',['შეკრიბე ორი ნაწილი.'],'addWays')),
  ...screen(4,explore('missing','დაფარული ნაწილი','მონიშნე ცნობილი ნაწილი და დაითვალე დარჩენილი.',{tool:'missing-part',glyph:'apple',examples:[{whole:5,known:2},{whole:5,known:4}]})),
  ...screen(5,explore('story','ნაწილები ამოცანაში','გამოყავი ცნობილი და საძიებელი ნაწილი.',{tool:'story-bond',glyph:'apple',stories:[{kind:'part',label:'ხუთი ვაშლი',text:'5 ვაშლიდან 2 წითელია. რამდენი არ არის წითელი?',a:2,b:3}]})),
  ...screen(6,bank('c1','addWays','g1-u06-9-partner-choice',510),bank('c2','addMissing','g1-u06-7-missing-small',511),bank('c3','addMeaning','g1-u06-1-two-plates',512),choice('c4','check','რომელი წყვილი ქმნის 5-ს?',['2 და 3','2 და 2','3 და 3'],0,'2 + 3 = 5.',['ორივე ნაწილი შეკრიბე.'],'addWays')),
 ],3,['ნაწილები და მთელი','ხუთის წყვილები']),screenCount:7,minutes:20,nextPreview:{label:'ათის შემადგენელი ნაწილები',lessonId:'g1-u14-l4'}},
 {...lesson('g1-u14-l4','ვპოულობ ათის შემადგენელ წყვილებს და ვიყენებ ათამდე შევსების ხერხს.',[
  ...screen(1,welcome('ათეული','რამდენი საგანი ავსებს ათეულს?'),choice('warm','explore','6-ს რამდენი უნდა დავუმატოთ 10-მდე?',['3','4','5'],1,'6 + 4 = 10.',['6-დან 10-მდე დაითვალე.'],'addWays')),
  ...screen(2,explore('ten-pairs','ათის წყვილები','გადაიტანე საგნები და დააკვირდი ორ ნაწილს.',{tool:'frame-pairs',size:10,start:6,reveal:true,revealAfter:2})),
  ...screen(3,explore('missing','რა აკლია ათამდე?','დაითვალე ცნობილი და დაფარული ნაწილები.',{tool:'missing-part',glyph:'star',examples:[{whole:10,known:7},{whole:10,known:3}]}),bank('partner','addWays','g1-u06-9-pair-to-ten',410,'practice')),
  ...screen(4,explore('make-ten','ათამდე შევსება','ჯერ შეავსე ათეული, შემდეგ დაამატე დარჩენილი საგნები.',{tool:'make-ten',examples:[{a:8,b:4},{a:9,b:3}]})),
  ...screen(5,choice('explain','practice','როგორ გამოვთვალოთ 8 + 4 ათამდე შევსებით?',['8 + 2 = 10 და კიდევ 2','8 + 4 = 10','8 − 2'],0,'4 დაიშალა 2-ად და 2-ად: 8 + 2 + 2 = 12.',['რამდენი აკლია 8-ს ათამდე?'],'add20')),
  ...screen(6,bank('c1','addWays','g1-u06-9-pair-to-ten',510),bank('c2','addMissing','g1-u06-7-missing-small',511),bank('c3','add20','g1-u06-6-carry-small',512),choice('c4','check','7 + □ = 10. რა აკლია?',['2','3','4'],1,'7 + 3 = 10.',['ათამდე დაითვალე.'],'addWays')),
 ],3,['ათის წყვილები','ათამდე შევსება']),screenCount:7,minutes:20,nextPreview:{label:'ნული და გაორმაგება',lessonId:'g1-u14-l5'}},
];
