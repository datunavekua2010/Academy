import { explore, lesson } from './g1-foundation-helpers';
import { bank, screen } from './g1-counting-helpers';
import type { Activity, Lesson } from '../types';
const make=(id:string,objective:string,items:Activity[],concepts:string[],nextPreview:NonNullable<Lesson['nextPreview']>):Lesson=>({...lesson(id,objective,items.map(a=>a.kind==='question'&&a.stage==='check'?{...a,hints:[a.fallbackFeedback??'დააკვირდი და სცადე ისევ.']}:a),4,concepts),minutes:20,screenCount:7,nextPreview});
export const g1MoneySharing:Lesson[]=[
 make('g1-u23-l2','ვპოულობ ცოტა მონეტით გადახდის გზას და ვამოწმებ საკმარის თანხას.',[
  ...screen(1,explore('welcome-money','ფულის ამოცანა','შეაგროვე 10 თეთრი. როგორ გადაიხდი ნაკლები მონეტით? გეყოფა თანხა?',{tool:'coin-collection',target:10})),
  ...screen(2,explore('count-coins','დაითვალე თანხა','დაამატე მონეტები და უკან დააბრუნე; დააკვირდი ჯამს.',{tool:'coin-collection'})),
  ...screen(3,explore('fewest','ყველაზე ცოტა მონეტა','შეადარე არსებული სავარჯიშოს ვარიანტები.',{tool:'fewest-coin-rows'})),
  ...screen(4,explore('enough','გეყოფა თანხა?','შეადარე თანხა და ფასი.',{tool:'enough-money'})),
  ...screen(5,explore('pay','აირჩიე მონეტები','აირჩიე მონეტები, რომლებიც ფასს ფარავს.',{tool:'pay-with-coins'}),bank('guided','moneyEnough','g1-u14-2-enough-for-one',410,'practice')),
  ...screen(6,bank('c1','moneyFewest','g1-u14-3-fewest-row',510),bank('c2','moneyFewest','g1-u14-3-biggest-coin-first',511),bank('c3','moneyFewest','g1-u14-3-min-coins-count',512),bank('c4','moneyEnough','g1-u14-2-enough-for-one',510),bank('c5','moneyEnough','g1-u14-2-enough-for-one',512)),
 ],['მცირე რაოდენობის მონეტები','საკმარისი თანხა'],{label:'თანაბარი განაწილება და ტოლი ნაწილები',lessonId:'g1-u25-l1'}),
 make('g1-u25-l1','ვუნაწილებ საგნებს თანაბრად და ვარჩევ ტოლ ნაწილებს.',[
  ...screen(1,explore('share-welcome','ვაშლების განაწილება','როგორ გავუნაწილოთ ექვსი ვაშლი ორ ბავშვს თანაბრად?',{tool:'share-lab',total:6,people:2,glyph:'apple'})),
  ...screen(2,explore('share','თანაბარი ჯგუფები','დაამატე საგნები სათითაოდ თითოეულ ჯგუფს.',{tool:'fair-share',total:6,groups:2})),
  ...screen(3,explore('fair','შეადარე ჯგუფები','სად არის სამართლიანი განაწილება?',{tool:'fair-groups'})),
  ...screen(4,explore('each','რამდენი შეხვდა თითოეულს?','გაანაწილე 9 საგანი სამ ჯგუფში და დაითვალე თითოეული.',{tool:'fair-share',total:9,groups:3}),bank('guided','sharing','g1-u15-1-share-children',410,'practice')),
  ...screen(5,explore('parts-pictures','ტოლი ნაწილები','შეადარე მართკუთხედის ნაწილების ზომები.',{tool:'equal-part-pictures'}),bank('parts','equalParts','g1-u15-1-equal-vs-unequal',410,'practice'),bank('parts2','equalParts','g1-u15-1-are-parts-equal',411,'practice')),
  ...screen(6,bank('c1','sharing','g1-u15-1-share-children',510),bank('c2','sharing','g1-u15-1-share-containers',511),bank('c3','sharing','g1-u15-2-fair-or-unfair-sharing',512),bank('c4','equalParts','g1-u15-1-equal-vs-unequal',510),bank('c5','equalParts','g1-u15-1-are-parts-equal',511)),
 ],['თანაბარი განაწილება','ტოლი ნაწილები'],{label:'ფერები და გამორიცხვა',lessonId:'g1-u24-l1'}),
];
