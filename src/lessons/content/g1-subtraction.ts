import { choice, explain, explore, lesson, numeric, q } from './g1-foundation-helpers';
import { bank, screen } from './g1-counting-helpers';
import type { Activity, VisualSpec } from '../types';
const make=(id:string,objective:string,items:Activity[],concepts:string[],minutes=20)=>({...lesson(id,objective,items.map(a=>a.kind==='question' && a.stage==='check'?{...a,hints:[a.fallbackFeedback ?? 'ყურადღებით შეამოწმე და სცადე.']}:a),4,concepts),minutes,screenCount:7});
const story=(first:number,change:number):VisualSpec=>({type:'story',glyph:'apple',first,change,mode:'separate'});
export const g1SubtractionLessons = [
 make('g1-u16-l1','ვაცალკევებ საგნებს და ვწერ გამოკლებას.',[
  ...screen(1,choice('predict','explore','6 ვაშლიდან 2 წავიდა. რამდენი დარჩა?', ['3','4','5'],1,'ექვსს ორი მოვაკელით — დარჩა ოთხი.',['დაითვალე დარჩენილი ვაშლები.'],'subMeaning',story(6,2))),
  ...screen(2,explore('remove','გამოვიტანოთ საგნები','შეეხე საგნებს, რომ გამოიტანო; შეგიძლია დააბრუნო.',{tool:'remove-objects',total:6,goal:2})),
  ...screen(3,explain('minus','მინუსი ნიშნავს გამოკლებას','როცა საგნები მიდის, ვაკლებთ.',[{type:'text',text:'6 − 2 = 4: ექვსიდან ორი წავიდა და ოთხი დარჩა.'}])),
  ...screen(4,choice('equation','practice','რომელი ტოლობა შეესაბამება სურათს?', ['6 − 2 = 4','6 + 2 = 8','6 − 4 = 2'],0,'ექვსიდან ორი წავიდა, ოთხი დარჩა.',['ჯერ საწყისი და გამოტანილი დაითვალე.'],'subPictures',story(6,2))),
  ...screen(5,explore('guided-model','სცადე თავად','გამოიტანე 3 საგანი და დაითვალე დარჩენილი.',{tool:'remove-objects',total:8,goal:3}),bank('guided','subPictures','g1-u07-2-balls',411,'practice')),
  ...screen(6,bank('c1','subMeaning','g1-u07-1-basket',411),bank('c2','subMeaning','g1-u07-1-which-operation',510),bank('c3','subPictures','g1-u07-2-birds',412),bank('c4','subPictures','g1-u07-2-stars',510),q('c5','check','6 ვაშლიდან გამოიტანე 2.',{type:'takeaway',total:6,remove:2,glyph:'apple'},'გამოიტანე ორი; დარჩა ოთხი.',[],'subPictures')),
 ],['საგნების გამოკლება','მინუსი'],18),
 make('g1-u16-l2','ვხსნი ტექსტურ ამოცანებს საგნებით და ღერძზე.',[
  ...screen(1,choice('story-question','explore','იყო 7 ვაშლი; 3 აჩუქა. რა უნდა ვიპოვოთ?', ['რამდენი დარჩა','რამდენი დაემატა','რამდენი ჰქონდა თავიდან'],0,'ვიპოვით, რამდენი დარჩა.',['დააკვირდი: ვაშლები წავიდა.'],'subStories',story(7,3))),
  ...screen(2,choice('quantities','practice','ამ ამბავში რამდენი ვაშლი იყო თავიდან?', ['3','7','4'],1,'თავიდან შვიდი იყო.',['მოძებნე საწყისი რაოდენობა.'],'subStories',story(7,3))),
  ...screen(3,explore('act','გავითამაშოთ ამბავი','გამოიტანე 3 და დაითვალე დარჩენილი.',{tool:'remove-objects',total:7,goal:3})),
  ...screen(4,explore('line','უკან ღერძზე','დაიწყე 7-დან და გადადი 3 ნაბიჯით მარცხნივ.',{tool:'jump-line',direction:'back',min:0,max:20,glyph:'apple',examples:[{a:7,b:3}]})),
  ...screen(5,explore('strategy','აირჩიე ხერხი','შეამოწმე 8 − 3 საგნებით ან ღერძით.',{tool:'subtraction-strategy',a:8,b:3}),bank('guided','subStories','g1-u07-3-pencils',411,'practice')),
  ...screen(6,bank('c1','subStories','g1-u07-3-pencils',511),bank('c2','subStories','g1-u07-3-cakes',512),bank('c3','subLine','g1-u07-4-walk-small',411),bank('c4','subLine','g1-u07-4-walk-small-two',512),numeric('c5','check','9-დან 4 ნაბიჯით უკან სად მოვხვდებით?',5,'9 − 4 = 5.',[],'subLine')),
 ],['ტექსტური ამოცანები','უკან ღერძზე']),
 make('g1-u16-l3','ვაკლებ ნულს, ვანახევრებ და ვპოულობ სხვაობებს 20-მდე.',[
  ...screen(1,choice('zero','explore','5 საგანს თუ არაფერს მოვაკლებთ, რამდენი დარჩება?', ['0','5','4'],1,'5 − 0 = 5.',['არაფერი ნიშნავს ნულს.'],'subZeroHalf',story(5,0))),
  ...screen(2,explore('zero-model','ნულის გამოკლება','ნულს გამოვაკლებთ — არც ერთ საგანს არ გამოვიტანთ.',{tool:'remove-objects',total:5,goal:0}),bank('zero-guided','subZeroHalf','g1-u07-5-minus-zero',411,'practice')),
  ...screen(3,explore('halve','ორი ტოლი ჯგუფი','გადაიტანე საგნები ისე, რომ ორივე ჯგუფი ტოლი იყოს.',{tool:'equal-halves',total:8})),
  ...screen(4,explore('halve2','განახევრება','გაყავი 10 ორ ტოლ ჯგუფად.',{tool:'equal-halves',total:10})),
  ...screen(5,explore('difference','სხვაობა 20-მდე','გადადი უკან და დაითვალე.',{tool:'jump-line',direction:'back',min:0,max:20,glyph:'star',examples:[{a:15,b:6},{a:18,b:9}]}),bank('guided','sub20','g1-u07-6-small',411,'practice')),
  ...screen(6,bank('c1','subZeroHalf','g1-u07-5-minus-zero',512),bank('c2','subZeroHalf','g1-u07-5-halve',511),bank('c3','sub20','g1-u07-6-small',510),bank('c4','sub20','g1-u07-6-across-ten',411),bank('c5','sub20','g1-u07-6-from-twenty',510)),
 ],['ნულის გამოკლება','განახევრება','სხვაობები 20-მდე']),
 make('g1-u16-l4','ვპოულობ უცნობ რიცხვს და ვამოწმებ გამოკლებას.',[
  ...screen(1,choice('missing','explore','7 − □ = 4. რა აკლია?', ['2','3','4'],1,'7 − 3 = 4.',['რამდენი უნდა გავიტანოთ, რომ ოთხი დარჩეს?'],'subMissing')),
  ...screen(2,explore('model','შექმენი დარჩენილი რაოდენობა','გამოიტანე საგნები, სანამ 4 დარჩება. რამდენი გამოიტანე?',{tool:'remove-objects',total:7})),
  ...screen(3,bank('guided1','subMissing','g1-u07-7-missing-small',411,'practice'),bank('guided2','subMissing','g1-u07-7-missing-whole',411,'practice')),
  ...screen(4,bank('truth','subTruth','g1-u07-8-true-small',411,'practice'),explore('verify','გადაამოწმე საგნებით','სცადე 6 − 2.',{tool:'remove-objects',total:6,goal:2})),
  ...screen(5,choice('fix','practice','რომელი რიცხვი გაასწორებს ტოლობას: 7 − 2 = □?', ['4','5','6'],1,'შვიდიდან ორი რომ წავიღოთ, ხუთი რჩება.',['შვიდიდან ორი ნაბიჯით უკან გადადი.'],'subTruth',story(7,2))),
  ...screen(6,bank('c1','subMissing','g1-u07-7-missing-small',510),bank('c2','subMissing','g1-u07-7-missing-whole',511),bank('c3','subTruth','g1-u07-8-true-small',510),bank('c4','subTruth','g1-u07-8-true-mid',511),choice('c5','check','მართალია 8 − 3 = 6?', ['მართალია','მცდარია'],1,'8 − 3 = 5, ამიტომ მცდარია.',[],'subTruth')),
 ],['უცნობი რიცხვი','ტოლობის შემოწმება'],18),
 make('g1-u16-l5','ვპოულობ გამოკლების სხვადასხვა გზას და რაოდენობებს შორის სხვაობას.',[
  ...screen(1,choice('predict','explore','8-დან რამდენი უნდა გამოვაკლოთ, რომ 5 დარჩეს?', ['2','3','4'],1,'8 − 3 = 5.',['ხუთამდე რამდენი საგანი უნდა წავიდეს?'],'subWays')),
  ...screen(2,explore('build','დარჩეს ხუთი','გამოიტანე საგნები და დააკვირდი ტოლობას.',{tool:'remove-objects',total:8,goal:3})),
  ...screen(3,explore('ways','სხვადასხვა გზა','იპოვე სხვადასხვა საწყისი რაოდენობა და გამოკლება, რომ 5 დარჩეს.',{tool:'subtraction-ways',target:5})),
  ...screen(4,explore('pair','რამდენით ნაკლებია?','შექმენი წყვილები და დაითვალე დარჩენილი საგნები.',{tool:'pair-groups',a:7,b:4})),
  ...screen(5,choice('equation','practice','ა ჯგუფში 7-ია, ბ ჯგუფში 4. რომელი ტოლობა გვიჩვენებს სხვაობას?', ['7 − 4 = 3','7 + 4 = 11','4 − 4 = 0'],0,'შვიდსა და ოთხს შორის სხვაობაა სამი.',['დააწყვილე ჯგუფები.'],'subFewer',{type:'compare',a:7,b:4,view:'objects',glyph:'apple'})),
  ...screen(6,bank('c1','subWays','g1-u07-9-which-expression',411),bank('c2','subWays','g1-u07-9-missing',510),bank('c3','subFewer','g1-u07-10-plates',411),bank('c4','subFewer','g1-u07-10-boxes',511),numeric('c5','check','რამდენით ნაკლებია 3, ვიდრე 8?',5,'8 − 3 = 5.',[],'subFewer')),
 ],['გამოკლების გზები','რამდენით ნაკლები']),
 make('g1-u16-l6','ვიკვლევ გამოკლების ცხრილს და ვარჩევ გამოკლების წევრებს.',[
  ...screen(1,explore('workshop','გამოკლების ცხრილი','აირჩიე ცხრილის უჯრა.',{tool:'subtraction-table'})),
  ...screen(2,explore('table','შეისწავლე ცხრილი','აირჩიე უჯრა და შეადარე მწკრივი და სვეტი.',{tool:'subtraction-table'})),
  ...screen(3,bank('cell','subTable','g1-u07-12-table-cell',411,'practice')),
  ...screen(4,bank('term','subChoose','g1-u07-11-which-subtrahend',411,'practice')),
  ...screen(5,bank('guided','subTable','g1-u07-12-table-missing-col',411,'practice'),bank('guided2','subChoose','g1-u07-11-which-subtrahend',412,'practice')),
  ...screen(6,bank('c1','subTable','g1-u07-12-table-cell',510),bank('c2','subTable','g1-u07-12-table-row',411),bank('c3','subChoose','g1-u07-11-which-subtrahend',510),bank('c4','subChoose','g1-u07-11-which-subtrahend',600),numeric('c5','check','ცხრილში 5-ის მწკრივი და 2-ის სვეტი იძლევა რამდენს?',3,'5 − 2 = 3.',[],'subTable')),
 ],['გამოკლების ცხრილი','გამოკლების წევრები']),
];
