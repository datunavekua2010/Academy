import { explore, lesson } from './g1-foundation-helpers';
import { screen } from './g1-counting-helpers';
import { g2Bank as b, g2TableBank as tb } from './g2-helpers';
import type { Activity, Lesson } from '../types';
const make=(id:string,objective:string,activities:Activity[],concepts:string[],next?:Lesson['nextPreview']):Lesson=>({...lesson(id,objective,activities,4,concepts),minutes:19,screenCount:7,...(next?{nextPreview:next}:{})});
export const g2AddSubLessons:Lesson[]=[
 make('g2-u04-l1','ვაერთიანებ ათეულებს და ვკრებ ორნიშნა რიცხვებს.',[
  ...screen(1,b('warm','g2AddTens','g2-u04-03',410,'practice')),
  ...screen(2,explore('tens','შექმენი ათეულები','დაიწყე ორი ათეულით და დაუმატე კიდევ სამი.',{tool:'tens-work',start:2})),
  ...screen(3,explore('jump','ათი-ათი ნაბიჯი','დაიწყე 20-დან და სამი ათეულით წინ მიდი.',{tool:'g2-line-walk',start:20,target:50})),
  ...screen(4,explore('combine','შეკრება ბლოკებით','შეაერთე ათეულები და ერთეულები. თუ ათი ერთეული დაგროვდა, გადააჯგუფე.',{tool:'add-lab',examples:[{a:23,b:14},{a:27,b:15}]})),
  ...screen(5,explore('strategy','აირჩიე ხერხი','გამოიყენე ბლოკები, რიცხვითი ღერძი ან გონებაში გამოთვლა.',{tool:'g2-operation-strategy',a:24,b:13,op:'add'})),
  ...screen(6,b('c1','g2AddTens','g2-u04-03',510),b('c2','g2AddTens','g2-u04-02',511),b('c3','g2AddPlain','g2-u04-07',510),b('c4','g2AddPlain','g2-u04-09',511),b('c5','g2AddCarry','g2-u04-13',510),b('c6','g2AddCarry','g2-u04-17',511)),
 ],['ათეულები','ორნიშნა ჯამი'],{label:'შეკრების ცხრილი და ამოცანები',lessonId:'g2-u04-l2'}),
 make('g2-u04-l2','ვიყენებ შეკრების ცხრილს, ვპოულობ შესაკრებებს და ვხსნი ამოცანებს.',[
  ...screen(1,b('warm','g2AddTable','g2-u04-19',410,'practice')),
  ...screen(2,explore('table','შეკრების ცხრილი','აირჩიე უჯრა; დააკვირდი მწკრივს, სვეტს და ჯამს.',{tool:'addition-table'}),b('table-q','g2AddTable','g2-u04-20',410,'practice')),
  ...screen(3,explore('ways','ორი შესაკრები','შექმენი ორი ჯგუფი ისე, რომ ჯამი 8 იყოს.',{tool:'addition-ways',target:8})),
  ...screen(4,explore('all','რამდენი გზა არსებობს?','იპოვე ახალი წყვილები; შებრუნებული წყვილი მეორედ არ ჩაითვლება.',{tool:'addition-ways',target:10})),
  ...screen(5,b('story','g2AddStory','g2-u04-31',410,'practice'),explore('counters','გააერთიანე ჯგუფები','ცალკე მაგალითში გააერთიანე 4 და 3 საგანი.',{tool:'joining',groups:[4,3]}),b('story-sum','g2AddStory','g2-u04-32',411,'practice')),
  ...screen(6,b('c1','g2AddTable','g2-u04-19',510),b('c2','g2AddTable','g2-u04-20',511),b('c3','g2AddWays','g2-u04-26',510),b('c4','g2AddWays','g2-u04-28',511),b('c5','g2AddStory','g2-u04-31',510),b('c6','g2AddStory','g2-u04-32',511)),
 ],['შეკრების ცხრილი','შესაკრებები','ამოცანა'],{label:'გამოტოვებული შესაკრები და შედარება',lessonId:'g2-u04-l3'}),
 make('g2-u04-l3','ვპოულობ გამოტოვებულ შესაკრებს და ვადარებ ჯამებს.',[
  ...screen(1,b('warm','g2AddMissing','g2-u04-37',410,'practice')),
  ...screen(2,explore('missing-model','რამდენი აკლია?','შექმენი ორი ჯგუფი, რომელთა ჯამია 10; ნახე რამდენი აკლია პირველ ჯგუფს.',{tool:'addition-ways',target:10})),
  ...screen(3,b('left','g2AddMissing','g2-u04-38',410,'practice'),b('right','g2AddMissing','g2-u04-39',411,'practice')),
  ...screen(4,b('compare','g2CompareSums','g2-u04-43',410,'practice'),b('compare2','g2CompareSums','g2-u04-44',411,'practice')),
  ...screen(5,b('statement','g2CompareSums','g2-u04-45',410,'practice'),b('statement2','g2CompareSums','g2-u04-46',411,'practice')),
  ...screen(6,b('c1','g2AddMissing','g2-u04-37',510),b('c2','g2AddMissing','g2-u04-38',511),b('c3','g2AddMissing','g2-u04-40',512),b('c4','g2CompareSums','g2-u04-43',510),b('c5','g2CompareSums','g2-u04-45',511)),
 ],['უცნობი შესაკრები','ჯამების შედარება'],{label:'რამდენიმე შესაკრები და გამოტოვებული ციფრები',lessonId:'g2-u04-l4'}),
 make('g2-u04-l4','ვკრებ რამდენიმე რიცხვს და ვპოულობ გამოტოვებულ ციფრებს.',[
  ...screen(1,b('warm','g2ManyAdd','g2-u04-49',410,'practice')),
  ...screen(2,explore('pair','აირჩიე პირველი წყვილი','აირჩიე ორი შესაკრები ნებისმიერი რიგით, შემდეგ დაამატე მესამე.',{tool:'g2-helpful-pair'})),
  ...screen(3,explore('helpful','მოხერხებული წყვილი','ნახე, რომელი წყვილი ქმნის ათეულს; სცადე სხვა წყვილიც.',{tool:'g2-helpful-pair'}),b('order','g2ManyAdd','g2-u04-51',410,'practice')),
  ...screen(4,b('digit','g2MissingDigit','g2-u04-55',410,'practice'),b('digit2','g2MissingDigit','g2-u04-56',411,'practice')),
  ...screen(5,b('verify','g2MissingDigit','g2-u04-58',410,'practice'),b('review','g2AddReview','g2-u04-review-55',411,'practice')),
  ...screen(6,b('c1','g2ManyAdd','g2-u04-49',510),b('c2','g2ManyAdd','g2-u04-50',511),b('c3','g2MissingDigit','g2-u04-55',510),b('c4','g2MissingDigit','g2-u04-56',511),b('c5','g2AddReview','g2-u04-review-49',512),b('c6','g2AddReview','g2-u04-review-55',513)),
 ],['რამდენიმე შესაკრები','გამოტოვებული ციფრი'],{label:'შეკრების ცხრილის შევსება და სამნიშნა ჯამები',lessonId:'g2-u04-l5'}),
 make('g2-u04-l5','ვავსებ შეკრების ცხრილს და ვკრებ სამნიშნა რიცხვებს.',[
  ...screen(1,explore('warm','ასეულები, ათეულები, ერთეულები','შეეხე თითოეულ ციფრს და გაიგე მისი მნიშვნელობა.',{tool:'digit-lab',numbers:[324]})),
  ...screen(2,tb('table','g2FillAddTable','g2-u04-table-a',410,'practice')),
  ...screen(3,explore('place','სამნიშნა რიცხვი','შეეხე თითოეულ თანრიგს.',{tool:'digit-lab',numbers:[324,215]})),
  ...screen(4,explore('combine','შეაერთე თანრიგები','გააერთიანე ასეულები, ათეულები და ერთეულები.',{tool:'three-digit-lab',op:'add',examples:[{a:324,b:215}]})),
  ...screen(5,explore('solve','სამნიშნა ჯამი','ბლოკებით შეკრიბე და შეამოწმე.',{tool:'three-digit-lab',op:'add',examples:[{a:236,b:152}]}),b('sum','g2ThreeAdd','g2-u04-three-no-carry',410,'practice')),
  ...screen(6,tb('c1','g2FillAddTable','g2-u04-table-a',510),tb('c2','g2FillAddTable','g2-u04-table-b',511),b('c3','g2ThreeAdd','g2-u04-three-no-carry',510),b('c4','g2ThreeAdd','g2-u04-three-carry',511),b('c5','g2ThreeAdd','g2-u04-three-hundreds',512)),
 ],['ცხრილის შევსება','სამნიშნა ჯამი'],{label:'ათეულების და ორნიშნა რიცხვების გამოკლება',lessonId:'g2-u05-l1'}),
 make('g2-u05-l1','ვაკლებ ათეულებს და ვპოულობ ორნიშნა სხვაობებს.',[
  ...screen(1,explore('warm','ერთი ათეული ნაკლები','ხუთი ათეულიდან ამოიღე ერთი ათეული.',{tool:'tens-work',start:5})),
  ...screen(2,explore('remove','ამოიღე ათეულები','გამოაკელი ორი ათეული და დააკვირდი დარჩენილს.',{tool:'tens-work',start:5})),
  ...screen(3,explore('back','ნახტომები უკან','50-დან ორი ათეულით უკან წადი.',{tool:'g2-line-walk',start:50,target:30})),
  ...screen(4,explore('blocks','გამოკლება ბლოკებით','ამოიღე ათეულები და ერთეულები. საჭიროებისას დაშალე ათეული.',{tool:'subtract-lab',examples:[{a:57,b:21},{a:52,b:27}]})),
  ...screen(5,explore('strategy','აირჩიე ხერხი','გამოიყენე ბლოკები, ღერძი ან გონებაში გამოთვლა.',{tool:'g2-operation-strategy',a:54,b:21,op:'subtract'})),
  ...screen(6,b('c1','g2SubTens','g2-u05-01',510),b('c2','g2SubTens','g2-u05-06',511),b('c3','g2SubPlain','g2-u05-07',510),b('c4','g2SubPlain','g2-u05-08',511),b('c5','g2SubBorrow','g2-u05-13',510),b('c6','g2SubBorrow','g2-u05-14',511)),
 ],['ათეულების გამოკლება','ორნიშნა სხვაობა'],{label:'გამოკლება სურათებით და ცხრილი',lessonId:'g2-u05-l2'}),
 make('g2-u05-l2','სურათს ვუსადაგებ გამოკლებას და ვიკვლევ ცხრილს.',[
  ...screen(1,explore('warm','რამდენი დარჩა?','12 საგნიდან 4 ამოიღე.',{tool:'remove-objects',total:12,goal:4})),
  ...screen(2,explore('picture','სურათიდან ტოლობამდე','ამოიღე სამი საგანი და შეხედე ტოლობას.',{tool:'remove-objects',total:9,goal:3}),b('expression','g2SubPictures','g2-u05-20',410,'practice')),
  ...screen(3,b('match','g2SubPictures','g2-u05-19',410,'practice'),b('match2','g2SubPictures','g2-u05-24',411,'practice')),
  ...screen(4,explore('table','გამოკლების ცხრილი','აირჩიე მწკრივი და სვეტი.',{tool:'subtraction-table'})),
  ...screen(5,b('missing','g2SubTable','g2-u05-25',410,'practice'),b('missing2','g2SubTable','g2-u05-26',411,'practice')),
  ...screen(6,b('c1','g2SubPictures','g2-u05-19',510),b('c2','g2SubPictures','g2-u05-20',511),b('c3','g2SubPictures','g2-u05-24',512),b('c4','g2SubTable','g2-u05-25',510),b('c5','g2SubTable','g2-u05-26',511)),
 ],['სურათი და გამოსახულება','გამოკლების ცხრილი'],{label:'ამოცანები და სხვაობების შედარება',lessonId:'g2-u05-l3'}),
 make('g2-u05-l3','ვხსნი გამოკლების ამოცანებს და ვადარებ სხვაობებს.',[
  ...screen(1,explore('warm','რა ვიცით?','12 საგანი იყო, 4 წავიღეთ. რას ვეძებთ?',{tool:'remove-objects',total:12,goal:4})),
  ...screen(2,b('operation','g2SubPictures','g2-u05-24',410,'practice'),b('story','g2SubStory','g2-u05-31',410,'practice'),b('story2','g2SubStory','g2-u05-32',411,'practice')),
  ...screen(3,explore('represent','გამოსახე და ამოხსენი','მოდელით გამოაკელი 24-ს 11.',{tool:'g2-operation-strategy',a:24,b:11,op:'subtract'})),
  ...screen(4,explore('ways','მიიღე სამიზნე','შეცვალე საწყისი და გამოტანილი რაოდენობა; იპოვე რამდენიმე გზა.',{tool:'subtraction-ways',target:6}),b('ways-q','g2SubWays','g2-u05-39',410,'practice')),
  ...screen(5,b('compare','g2CompareDiff','g2-u05-43',410,'practice'),b('compare2','g2CompareDiff','g2-u05-44',411,'practice')),
  ...screen(6,b('c1','g2SubStory','g2-u05-31',510),b('c2','g2SubStory','g2-u05-32',511),b('c3','g2SubWays','g2-u05-37',510),b('c4','g2SubWays','g2-u05-39',511),b('c5','g2CompareDiff','g2-u05-43',510),b('c6','g2CompareDiff','g2-u05-44',511)),
 ],['სიტყვიერი ამოცანა','სხვაობის მიღება','შედარება'],{label:'გამოკლების ცხრილი და სამნიშნა რიცხვები',lessonId:'g2-u05-l4'}),
 make('g2-u05-l4','ვავსებ გამოკლების ცხრილს და ვაკლებ სამნიშნა რიცხვებს.',[
  ...screen(1,explore('warm','სამნიშნა რიცხვი','დააკვირდი ასეულებს, ათეულებს და ერთეულებს.',{tool:'digit-lab',numbers:[356]})),
  ...screen(2,tb('table','g2FillSubTable','g2-u05-49',410,'practice')),
  ...screen(3,explore('place','თანრიგები','შეეხე 356-ის ციფრებს და ნახე მათი მნიშვნელობა.',{tool:'digit-lab',numbers:[356]})),
  ...screen(4,explore('subtract','გამოკლება თანრიგებით','356-ს გამოაკელი 24; შეადარე თითოეული თანრიგი.',{tool:'three-digit-lab',op:'subtract',allowExchange:false,examples:[{a:356,b:24}]})),
  ...screen(5,explore('solve','შეამოწმე სხვაობა','ასეულებს, ათეულებს და ერთეულებს სათითაოდ შეხედე.',{tool:'three-digit-lab',op:'subtract',allowExchange:false,examples:[{a:475,b:123}]}),b('question','g2ThreeSub','g2-u05-56',410,'practice')),
  ...screen(6,tb('c1','g2FillSubTable','g2-u05-49',510),b('c2','g2FillSubTable','g2-u05-54',511),b('c3','g2ThreeSub','g2-u05-55',510),b('c4','g2ThreeSub','g2-u05-56',511),b('c5','g2ThreeSub','g2-u05-59',512)),
 ],['გამოკლების ცხრილი','ასეულები და ათეულები'],{label:'გამოკლება ათეულის დაშლით',lessonId:'g2-u05-l5'}),
];
