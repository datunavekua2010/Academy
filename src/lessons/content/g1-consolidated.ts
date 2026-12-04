import {choice,explore,lesson,welcome} from './g1-foundation-helpers';
import {bank,screen} from './g1-counting-helpers';
import type {Activity,Lesson} from '../types';
const make=(id:string,objective:string,activities:Activity[]):Lesson=>({...lesson(id,objective,activities.map(a=>a.kind==='question'&&a.stage==='check'?{...a,hints:[a.fallbackFeedback??'დააკვირდი და კვლავ სცადე.']}:a),3,[]),screenCount:7,minutes:20,nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:`g1-u${String(Number(id.slice(4,6))+1).padStart(2,'0')}-l1`}});
export const g1ConsolidatedLessons:Lesson[]=[
 make('g1-u03-l1','ვპოულობ მთელის უცნობ ნაწილს და ვამოწმებ შეკრებით.',[
 ...screen(1,welcome('ნაწილები და მთელი','ვიპოვოთ დაკარგული ნაწილი.'),choice('warm','explore','2 და 3 რამდენია ერთად?',['4','5','6'],1,'2 + 3 = 5.',['ორივე ნაწილი დაითვალე.'],'addMeaning')),
 ...screen(2,explore('parts','მთელი არ იცვლება','გადაიტანე საგნები ერთი ნაწილიდან მეორეში.',{tool:'frame-pairs',size:10,start:4,reveal:true,revealAfter:2})),
 ...screen(3,explore('missing','დაფარული ნაწილი','იპოვე რაც აკლია მთელს.',{tool:'missing-part',glyph:'apple',examples:[{whole:10,known:4},{whole:5,known:3}]})),
 ...screen(4,explore('story','ამოცანა ნაწილებზე','ცნობილი ნაწილი და მთელი შეადარე.',{tool:'story-bond',glyph:'apple',stories:[{kind:'part',label:'ხუთი ვაშლი',text:'5 ვაშლიდან 2 წითელია. რამდენი არ არის წითელი?',a:2,b:3}]})),
 ...screen(5,bank('practice','addMissing','g1-u06-7-missing-small',410,'practice')),
 ...screen(6,bank('c1','addMissing','g1-u06-7-missing-small',510),bank('c2','addWays','g1-u06-9-pair-to-ten',511),bank('c3','addMeaning','g1-u06-1-two-plates',512),choice('c4','check','5 = 2 + □. რა აკლია?',['2','3','4'],1,'2 + 3 = 5.',['ხუთამდე დაითვალე.'],'addMissing'))]),
 make('g1-u04-l1','ვითვლი წინ და უკან და გონებაში ვკრებ და ვაკლებ.',[
 ...screen(1,welcome('ნაბიჯები რიცხვებზე','დაიწყე თვლა და გააგრძელე.')),
 ...screen(2,explore('forward','ნაბიჯები წინ','მარჯვნივ ყოველი ნაბიჯი ერთს ამატებს.',{tool:'jump-line',direction:'forward',min:0,max:20,glyph:'apple',examples:[{a:5,b:3}]})),
 ...screen(3,explore('back','ნაბიჯები უკან','მარცხნივ ყოველი ნაბიჯი ერთს აკლებს.',{tool:'jump-line',direction:'back',min:0,max:20,glyph:'apple',examples:[{a:9,b:4}]})),
 ...screen(4,explore('ten','ათამდე შევსება','ჯერ ათი შეავსე, შემდეგ დაამატე დარჩენილი.',{tool:'make-ten',examples:[{a:8,b:4},{a:9,b:3}]})),
 ...screen(5,bank('practice','addLine','g1-u06-4-walk-small',410,'practice'),bank('practice2','subLine','g1-u07-4-walk-small',411,'practice')),
 ...screen(6,bank('c1','addLine','g1-u06-4-walk-small',510),bank('c2','subLine','g1-u07-4-walk-small',511),bank('c3','add20','g1-u06-6-carry-small',512),bank('c4','addLine','g1-u06-4-walk-small-two',513))]),
 make('g1-u05-l1','ვარჩევ მთელს, ტოლ ნაწილებს, ნახევარს და მეოთხედს.',[
 ...screen(1,welcome('ტოლი ნაწილები','ნაწილები შევადაროთ.')),
 ...screen(2,explore('equal','ტოლი თუ არატოლი','შეადარე ნაწილების ზომები.',{tool:'equal-part-pictures'})),
 ...screen(3,explore('half','ორი ტოლი ნაწილი','დაყავი ფიგურა ორ თანაბარ ნაწილად.',{tool:'halves-lab',shapes:['circle','square']})),
 ...screen(4,explore('quarter','ოთხი ტოლი ნაწილი','აირჩიე ერთი მეოთხედი.',{tool:'quarters-lab',shapes:['circle','square']})),
 ...screen(5,bank('practice','equalParts','g1-u15-1-equal-vs-unequal',410,'practice'),bank('practice2','equalParts','g1-u15-1-are-parts-equal',411,'practice')),
 ...screen(6,bank('c1','equalParts','g1-u15-1-equal-vs-unequal',510),bank('c2','equalParts','g1-u15-1-are-parts-equal',511),choice('c3','check','ნახევრის მისაღებად რამდენ ტოლ ნაწილად ვყოფთ მთელს?',['2','3','4'],0,'ნახევარი ორი ტოლი ნაწილიდან ერთია.',['ნახევარი ორ ნაწილს უკავშირდება.'],'equalParts'),choice('c4','check','მეოთხედის მისაღებად რამდენ ტოლ ნაწილად ვყოფთ მთელს?',['2','3','4'],2,'მეოთხედი ოთხი ტოლი ნაწილიდან ერთია.',['დაითვალე ტოლი ნაწილები.'],'equalParts'))]),
 make('g1-u06-l1','ვადარებ სიგრძეებს და ვარჩევ გაზომვის ერთეულებს.',[
 ...screen(1,welcome('სიგრძის აღმოჩენა','საერთო დასაწყისიდან შევადაროთ.')),
 ...screen(2,explore('compare','გრძელი თუ მოკლე?','გაასწორე დასაწყისები და შეადარე ბოლოები.',{tool:'length-lab',pairs:[{label:'ფანქარი და ლენტი',a:{kind:'pencil',cm:7},b:{kind:'ribbon',cm:4}}]})),
 ...screen(3,bank('units','measureLength','g1-measure-units',410,'practice')),
 ...screen(4,explore('ruler','სახაზავი','მოათავსე დასაწყისი ნულთან და წაიკითხე ბოლო.',{tool:'ruler-lab',objects:[{label:'ფანქარი',object:{kind:'pencil',cm:6}}]})),
 ...screen(5,explore('metre','მეტრი და სანტიმეტრი','შეადარე პატარა და დიდი სიგრძის ერთეულები.',{tool:'metre-lab',items:[{label:'კარი',cm:200},{label:'ფანქარი',cm:15}],demoCm:[100,200]}),bank('cm','measureLength','g1-measure-cm',411,'practice'),bank('unit','measureLength','g1-measure-unit',412,'practice')),
 ...screen(6,bank('c1','measureLength','g1-measure-units',510),bank('c2','measureLength','g1-measure-cm',511),bank('c3','measureLength','g1-measure-difference',512),bank('c4','measureLength','g1-measure-unit',513),bank('c5','measureLength','g1-measure-unit-large',514))]),
 make('g1-u07-l1','ვკითხულობ სრულ საათს და ნახევარს და ვუკავშირებ ციფრულ დროს.',[
 ...screen(1,welcome('საათი','მოკლე ისარს და გრძელ ისარს დავაკვირდეთ.')),
 ...screen(2,explore('face','საათის ისრები','მოკლე ისარი საათს აჩვენებს, გრძელი წუთებს.',{tool:'clock-lab',start:{h:3,m:0},times:[{h:3,m:0},{h:6,m:30},{h:9,m:0}]})),
 ...screen(3,explore('set','დააყენე დრო','გამოიყენე ღილაკები და დააყენე სრული საათი ან ნახევარი.',{tool:'time-set-lab',times:[{h:3,m:0},{h:6,m:30}],step:30})),
 ...screen(4,explore('match','შეუსაბამე დრო','საათები და ციფრული დრო ერთმანეთს შეუსაბამე.',{tool:'time-match-lab',pairs:[{time:{h:3,m:0}},{time:{h:6,m:30}}]})),
 ...screen(5,bank('guided','timeClock','g1-u13-1-read-oclock',410,'practice'),bank('half','timeClock','g1-u13-1-half-past',411,'practice')),
 ...screen(6,bank('c1','timeClock','g1-u13-1-read-oclock',510),bank('c2','timeClock','g1-u13-1-half-past',511),bank('c3','timeClock','g1-u13-1-which-clock',512),bank('c4','timeClock','g1-u13-1-read-oclock',513))]),
 make('g1-u08-l1','ვცნობ ბრტყელ ფორმებს მათი გვერდებითა და კუთხეებით.',[
 ...screen(1,welcome('ფორმების ძიება','დააკვირდი ფორმის საზღვარს.')),
 ...screen(2,explore('flat','წრე, სამკუთხედი და კვადრატი','შეეხე ფორმას და დააკვირდი.',{tool:'flat-lab',shapes:[{kind:'triangle'},{kind:'square'},{kind:'circle'}]})),
 ...screen(3,explore('side','გვერდები','შეეხე თითოეულ გვერდს ერთხელ.',{tool:'shape-detective',mode:'side'})),
 ...screen(4,explore('corner','კუთხეები','დათვალე კუთხეები.',{tool:'shape-detective',mode:'corner'})),
 ...screen(5,bank('guided','geometryFlat','g1-u12-1-which-shape',410,'practice'),bank('guided2','geometrySides','g1-u12-3-corners-count',411,'practice')),
 ...screen(6,bank('c1','geometryFlat','g1-u12-1-which-shape',510),bank('c2','geometryFlat','g1-u12-1-how-many-sides',511),bank('c3','geometrySides','g1-u12-3-corners-count',512),bank('c4','geometryFlat','g1-u12-1-round-one',513))]),
 make('g1-u09-l1','ვადარებ ტოლობებს და ვათანაბრებ სასწორის მხარეებს.',[
 ...screen(1,welcome('სასწორი','ვნახოთ, როდის არის მხარეები თანაბარი.')),
 ...screen(2,explore('balance','შეადარე მხარეები','დადე წონები ორივე მხარეს.',{tool:'balance-lab',weights:[1,1,1,1,1,1],start:{left:[1,1,1],right:[1]}})),
 ...screen(3,bank('guided','logicBalance','g1-u16-3-add-to-balance',410,'practice')),
 ...screen(4,explore('sentence','ააწყვე ტოლობა','შეარჩიე ბარათები და შეამოწმე ტოლობა.',{tool:'sentence-lab',cards:[1,2,3,4],signs:['+','−'],result:4})),
 ...screen(5,bank('true','addTruth','g1-u06-8-true-small',411,'practice')),
 ...screen(6,bank('c1','logicBalance','g1-u16-3-is-scale-balanced',510),bank('c2','logicBalance','g1-u16-3-add-to-balance',511),bank('c3','logicBalance','g1-u16-3-which-side-lower',512),bank('c4','addTruth','g1-u06-8-true-small',513))]),
];
