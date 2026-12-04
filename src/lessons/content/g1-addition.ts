import { choice, explain, explore, lesson, numeric, welcome } from './g1-foundation-helpers';
import { bank, screen } from './g1-counting-helpers';
import type { Activity, VisualSpec } from '../types';
const pic=(a:number,b:number):VisualSpec=>({type:'compare',a,b,view:'objects',glyph:'apple'});
const make=(id:string,objective:string,items:Activity[],concepts:string[],minutes=18)=>({...lesson(id,objective,items,4,concepts),minutes,screenCount:7});

export const g1AdditionLessons = [
 make('g1-u14-l1','ვაერთიანებ ჯგუფებს და შეკრებას სურათით ვწერ.',[
  ...screen(1,choice('predict','explore','რამდენი ვაშლი იქნება ერთად?', ['5','6','7'],0,'ორი და სამი ერთად ხუთია.',['ჯერ თითოეული ჯგუფი დაითვალე.'],'addMeaning',pic(2,3))),
  ...screen(2,explore('join','გავაერთიანოთ საგნები','შეეხე ღილაკებს და გადაიტანე ორივე ჯგუფის საგნები.',{tool:'joining',groups:[2,3]})),
  ...screen(3,explain('plus','პლუსი ნიშნავს ერთად','როცა ორ ჯგუფს ვაერთიანებთ, შეკრებას ვიყენებთ.',[{type:'text',text:'2 + 3 = 5. პლუსი (+) გვიჩვენებს, რომ რაოდენობები ერთად შევკრიბეთ.'}])),
  ...screen(4,choice('equation','practice','რომელი შეკრება შეესაბამება სურათს?', ['2 + 4 = 6','2 + 3 = 5','3 + 3 = 6'],1,'ორი ვაშლი და სამი ვაშლი ერთად ხუთია.',['ჯერ დაითვალე თითოეული ჯგუფი.'],'addMeaning',pic(2,3))),
  ...screen(5,bank('guided','addPictures','g1-u06-2-two-colours',411,'practice'),bank('guided2','addPictures','g1-u06-2-fill-sum',412,'practice')),
  ...screen(6,bank('c1','addMeaning','g1-u06-1-two-plates',411),bank('c2','addMeaning','g1-u06-1-which-expression',510),bank('c3','addPictures','g1-u06-2-stars',411),bank('c4','addPictures','g1-u06-2-fill-sum',510),choice('c5','check','რომელი ტოლობა შეესაბამება სურათს?', ['3 + 2 = 5','3 + 3 = 6','2 + 2 = 4'],0,'სამი და ორი ერთად ხუთია.',[],'addPictures',pic(3,2))),
 ],['ჯგუფების გაერთიანება','პლუსი']),
 make('g1-u14-l2','ვხსნი შეკრების ტექსტურ ამოცანებს და ვითვლი რიცხვით ღერძზე.',[
  ...screen(1,choice('warm','explore','2 ვაშლს კიდევ 3 დაემატა. რამდენია?', ['5','4','6'],0,'2 + 3 = 5.',['გაიხსენე ჯგუფების გაერთიანება.'],'addStories',pic(2,3))),
  ...screen(2,explore('story','ამოცანა საგნებით','იყო 4 საგანი და კიდევ 2 დაემატა. გააერთიანე.',{tool:'joining',groups:[4,2]})),
  ...screen(3,choice('translate','practice','4 ჩიტს 2 მოფრინდა. რომელი ტოლობა შეესაბამება?', ['4 + 2 = 6','4 + 4 = 8','4 − 2 = 2'],0,'არსებულ ოთხს ორი ემატება.',['რომელი რაოდენობა დაემატა?'],'addStories')),
  ...screen(4,bank('story-guided','addStories','g1-u06-3-pencils',411,'practice'),bank('walk','addLine','g1-u06-4-walk-small',411,'practice')),
  ...screen(5,explore('strategy','სცადე თვლის გზა','დაიწყე 4-დან და გადადი 2 ნაბიჯით მარჯვნივ; სურვილისამებრ გაიხსენე საგნებით თვლაც.',{tool:'addition-strategy',a:4,b:2})),
  ...screen(6,bank('c1','addStories','g1-u06-3-pencils',450),bank('c2','addStories','g1-u06-3-birds',511),bank('c3','addLine','g1-u06-4-walk-small',451),bank('c4','addLine','g1-u06-4-walk-small-two',520),numeric('c5','check','5-დან 3 ნაბიჯით მარჯვნივ სად მივალთ?',8,'5 + 3 = 8.',[],'addLine')),
 ],['ტექსტური ამოცანა','შეკრება ღერძზე']),
 make('g1-u14-l5','ვიკვლევ ნულს, ორმაგს და ვკრებ 20-მდე.',[
  ...screen(1,choice('zero','explore','4 საგანს არც ერთი არ დაემატა. რამდენია?', ['0','4','5'],1,'ოთხი უცვლელი დარჩა.',['არც ერთი ნიშნავს ნულს.'],'addZeroDoubles',pic(4,0))),
  ...screen(2,explore('zero-join','ნულის დამატება','გააერთიანე ჯგუფი ცარიელ ჯგუფთან.',{tool:'joining',groups:[4,0]})),
  ...screen(3,explore('double','ორი ტოლი ჯგუფი','გააერთიანე ტოლი ჯგუფები.',{tool:'joining',groups:[4,4]})),
  ...screen(4,explore('build-double','შექმენი ტოლი ჯგუფი','მეორე ჯგუფში იმდენივე დაამატე, რამდენიც პირველშია.',{tool:'build-double',amount:4})),
  ...screen(5,explore('twenty','ჯამები 20-მდე','ღერძზე დაამატე ნაბიჯები და დააკვირდი შედეგს.',{tool:'jump-line',direction:'forward',min:0,max:20,glyph:'star',examples:[{a:9,b:4},{a:8,b:7}]}),bank('guided','add20','g1-u06-6-carry-small',411,'practice')),
  ...screen(6,bank('c1','addZeroDoubles','g1-u06-5-plus-zero',410),bank('c2','addZeroDoubles','g1-u06-5-double-small',411),bank('c3','addZeroDoubles','g1-u06-5-double-mid',477),bank('c4','add20','g1-u06-6-carry-small',510),bank('c5','add20','g1-u06-6-two-digit',510)),
 ],['ნულის მიმატება','გაორმაგება','ჯამები 20-მდე'],20),
 make('g1-u15-l1','ვპოულობ უცნობ შესაკრებს და ვამოწმებ ტოლობას.',[
  ...screen(1,choice('missing','explore','3 + □ = 7. რა აკლია?', ['3','4','5'],1,'3 + 4 = 7.',['შვიდამდე რამდენი აკლია?'],'addMissing')),
  ...screen(2,explore('build','შეავსე რაოდენობა','აირჩიე 7 საგანი, გამოყავი 3 და დაითვალე დარჩენილი.',{tool:'missing-part',glyph:'apple',examples:[{whole:7,known:3}]})),
  ...screen(3,bank('guided','addMissing','g1-u06-7-missing-small',411,'practice'),bank('guided2','addMissing','g1-u06-7-missing-middle',412,'practice')),
  ...screen(4,bank('truth','addTruth','g1-u06-8-true-small',411,'practice')),
  ...screen(5,choice('fix','practice','რომელი რიცხვი გაასწორებს ტოლობას: 4 + 3 = □?', ['6','7','8'],1,'ოთხი და სამი შვიდია.',['დაითვალე ოთხის შემდეგ სამი ნაბიჯი.'],'addTruth',pic(4,3))),
  ...screen(6,bank('c1','addMissing','g1-u06-7-missing-small',511),bank('c2','addMissing','g1-u06-7-missing-first',450),bank('c3','addTruth','g1-u06-8-true-small',511),bank('c4','addTruth','g1-u06-8-true-mid',512),choice('c5','check','სწორია 5 + 2 = 8?', ['მართალია','მცდარია'],1,'5 + 2 = 7, ამიტომ ტოლობა მცდარია.',[],'addTruth')),
 ],['უცნობი შესაკრები','მართალია თუ არა']),
 make('g1-u15-l2','ვპოულობ რიცხვის მიღების სხვადასხვა გზას და ვკრებ რამდენიმე რიცხვს.',[
  ...screen(1,welcome('ბევრი გზა ერთ რიცხვამდე','მოდი ვიპოვოთ, როგორ მივიღოთ 8 სხვადასხვა შესაკრებით.')),
  ...screen(2,explore('target','შექმენი 8','აირჩიე ორი ჯგუფი და შეამოწმე ჯამი.',{tool:'addition-ways',target:8})),
  ...screen(3,explore('another','სხვა წყვილი','იპოვე რამდენიმე განსხვავებული წყვილი. შებრუნებული იგივე წყვილია.',{tool:'addition-ways',target:8})),
  ...screen(4,explore('three','სამი ჯგუფი','გააერთიანე ჯგუფები სათითაოდ და დაითვალე შუალედური ჯამი.',{tool:'joining',groups:[2,3,4]})),
  ...screen(5,bank('guided','addWays','g1-u06-9-pair-to-ten',411,'practice'),bank('guided2','addMulti','g1-u06-10-three-small',412,'practice')),
  ...screen(6,bank('c1','addWays','g1-u06-9-pair-to-ten',511),bank('c2','addWays','g1-u06-9-partner-choice',510),bank('c3','addMulti','g1-u06-10-three-small',511),bank('c4','addMulti','g1-u06-10-three-mid',512),bank('c5','addMulti','g1-u06-10-four-addends',411)),
 ],['რიცხვის მიღების გზები','სამი და მეტი შესაკრები'],20),
 make('g1-u15-l3','ვიკვლევ შეკრების ცხრილს და ვარჩევ შესაკრებებს.',[
  ...screen(1,explore('workshop','შეკრების სახელოსნო','შეეხე ცხრილის უჯრას.',{tool:'addition-table'})),
  ...screen(2,explore('table','აღმოაჩინე ცხრილი','მწკრივი და სვეტი გვიჩვენებს შესაკრებებს.',{tool:'addition-table'})),
  ...screen(3,bank('cell','addTable','g1-u06-12-table-cell',411,'practice')),
  ...screen(4,explore('pairs','აირჩიე შესაკრებები','შექმენი სხვადასხვა წყვილი, რომელთა ჯამიც 8-ია.',{tool:'addition-ways',target:8})),
  ...screen(5,choice('choose','practice','რომელი წყვილის ჯამია 9?', ['4 და 5','2 და 5','3 და 5'],0,'4 + 5 = 9.',['შეამოწმე თითოეული წყვილის ჯამი.'],'addChoose')),
  ...screen(6,bank('c1','addTable','g1-u06-12-table-cell',511),bank('c2','addTable','g1-u06-12-table-diagonal',412),choice('c3','check','რომელი წყვილის ჯამია 10?', ['3 და 7','3 და 6','2 და 7'],0,'3 + 7 = 10.',[],'addChoose'),choice('c4','check','რომელი წყვილის ჯამია 8?', ['1 და 5','2 და 6','4 და 3'],1,'2 + 6 = 8.',[],'addChoose'),numeric('c5','check','ცხრილის 4-ე მწკრივისა და 5-ე სვეტის ჯამი რა არის?',9,'4 + 5 = 9.',[],'addTable')),
 ],['შეკრების ცხრილი','შესაკრებების არჩევა'],20),
];
