import { choice, explore, lesson } from './g1-foundation-helpers';
import { bank, screen } from './g1-counting-helpers';
import type { Activity, Lesson } from '../types';
const make=(id:string,objective:string,items:Activity[],concepts:string[],nextPreview?:Lesson['nextPreview']):Lesson=>({...lesson(id,objective,items.map(a=>a.kind==='question'&&a.stage==='check'?{...a,hints:[a.fallbackFeedback ?? 'ყურადღებით დააკვირდი და სცადე.']}:a),4,concepts),minutes:20,screenCount:7,nextPreview});
const symmetricPicture={width:4,height:3,cells:[{x:0,y:0},{x:3,y:0},{x:1,y:1},{x:2,y:1},{x:0,y:2},{x:3,y:2}]};
const halfPicture={width:4,height:3,cells:[{x:0,y:0},{x:1,y:1},{x:0,y:2}]};
const clockTimes=[{h:3,m:0},{h:6,m:30},{h:9,m:0}];
export const g1GeometryTimeLogicLessons:Lesson[] = [
 make('g1-u21-l2','ვპოულობ გვერდებსა და კუთხეებს, ვარჩევ ღია და დახურულ ფორმებს.',[
  ...screen(1,explore('meet','ფორმების დეტექტივი','აირჩიე ნაცნობი ფორმა და დააკვირდი.',{tool:'flat-lab',shapes:[{kind:'triangle'},{kind:'square'},{kind:'circle'}]})),
  ...screen(2,explore('sides','გვერდები','შეეხე თითოეულ გვერდს. გვერდი ფიგურის სწორი საზღვარია.',{tool:'shape-detective',mode:'side'})),
  ...screen(3,explore('corners','კუთხეები','იპოვე სამკუთხედისა და კვადრატის ყველა კუთხე.',{tool:'shape-detective',mode:'corner'})),
  ...screen(4,explore('open','ღია თუ დახურული?','შეაერთე ბოლოები და დაახარისხე ხაზები.',{tool:'open-closed-lab'})),
  ...screen(5,bank('g1','geometrySides','g1-u12-3-corners-count',410,'practice'),bank('g2','geometryOpen','g1-u12-5-open-line',411,'practice')),
  ...screen(6,bank('c1','geometrySides','g1-u12-3-more-sides',510),bank('c2','geometrySides','g1-u12-3-corners-count',511),bank('c3','geometryCount','g1-u12-4-corners',510),bank('c4','geometryCount','g1-u12-4-sides',511),bank('c5','geometryOpen','g1-u12-5-ends-meet',512)),
 ],['გვერდები','კუთხეები','ღია და დახურული'],{label:'ფორმები ყოველდღიურ ცხოვრებაში',lessonId:'g1-u21-l3'}),
 make('g1-u21-l3','ვამჩნევ მსგავს ფორმებს და აღვწერ ყოველდღიურ საგნებს.',[
  ...screen(1,choice('warm','explore','საათის მრგვალი ციფერბლატი რომელ ფორმას ჰგავს?', ['წრეს','სამკუთხედს','კვადრატს'],0,'მრგვალი ციფერბლატი წრეს ჰგავს.',['დააკვირდი მრგვალ საზღვარს.'],'geometryDaily')),
  ...screen(2,explore('turn','მსგავსი ფორმები','მოაბრუნე ფიგურა და შეადარე ფორმა.',{tool:'shape-turns'}),bank('similar','geometrySimilar','g1-u12-6-different-sizes',410,'practice')),
  ...screen(3,bank('objects','geometryDaily','g1-u12-7-object-shape',410,'practice'),bank('object-flat','geometryDaily','g1-u12-7-flat-behind-object',411,'practice')),
  ...screen(4,bank('describe','geometryDescribe','g1-u12-8-cylinder-object',410,'practice')),
  ...screen(5,choice('odd','practice','რომელი განსხვავდება: წრე, წრე, სამკუთხედი?', ['წრე','სამკუთხედი'],1,'ორი ფიგურა წრეა; სამკუთხედი მათგან განსხვავდება.',['შეადარე ფიგურების ფორმა.'],'geometrySimilar')),
  ...screen(6,bank('c1','geometrySimilar','g1-u12-6-two-the-same',510),bank('c2','geometrySimilar','g1-u12-6-different-sizes',511),bank('c3','geometryDaily','g1-u12-7-object-shape',510),bank('c4','geometryDaily','g1-u12-7-flat-behind-object',511),bank('c5','geometryDescribe','g1-u12-8-cylinder-object',512)),
 ],['მსგავსი ფორმები','საგნების ფორმები'],{label:'სიმეტრია',lessonId:'g1-u21-l4'}),
 make('g1-u21-l4','ვიკვლევ სიმეტრიას და ვიმეორებ გეომეტრიას.',[
  ...screen(1,bank('warm','geometrySymmetry','g1-u12-9-is-axis',410,'practice')),
  ...screen(2,explore('mirror','სიმეტრიის ხაზი','გადააადგილე ხაზი და შეადარე ფიგურის მხარეები.',{tool:'mirror-lab',pictures:[symmetricPicture]})),
  ...screen(3,explore('half','დაასრულე მეორე ნახევარი','შეავსე ცარიელი უჯრები სარკისებურად.',{tool:'symmetry-lab',pictures:[halfPicture],line:{axis:'vertical',at:3}}),bank('half-question','geometrySymmetry','g1-u12-9-complete-half',410,'practice')),
  ...screen(4,explore('symmetry-sort','სიმეტრიული თუ არა?','შეადარე ბადის ორივე მხარე.',{tool:'symmetry-sort'}),bank('sort','geometrySymmetry','g1-u12-9-is-axis',411,'practice'),bank('sort2','geometrySymmetry','g1-u12-9-which-symmetric',412,'practice')),
  ...screen(5,bank('review1','geometrySides','g1-u12-3-corners-count',410,'practice'),bank('review2','geometryDaily','g1-u12-7-object-shape',410,'practice')),
  ...screen(6,bank('c1','geometrySymmetry','g1-u12-9-which-symmetric',510),bank('c2','geometrySymmetry','g1-u12-9-is-axis',511),bank('c3','geometrySymmetry','g1-u12-9-complete-half',512),bank('c4','geometrySides','g1-u12-3-corners-count',510),bank('c5','geometryDaily','g1-u12-7-object-shape',511)),
 ],['სიმეტრია','ფორმების გამეორება'],{label:'საათის კითხვა',lessonId:'g1-u22-l1'}),
 make('g1-u22-l1','ვკითხულობ საათს და ვუსადაგებ ციფრულ დროს.',[
  ...screen(1,explore('clock','რას გვეუბნება საათი?','შეეხო ციფრულ დროს და შეხედო საათს.',{tool:'clock-lab',start:{h:3,m:0},times:clockTimes})),
  ...screen(2,explore('face','საათის ციფერბლატი','მოკლე ისარი საათს აჩვენებს, გრძელი — წუთებს.',{tool:'clock-lab',start:{h:6,m:0},times:clockTimes})),
  ...screen(3,explore('set','დააყენე საათი','გადაატრიალე ისრები ან გამოიყენე ღილაკები.',{tool:'time-set-lab',times:clockTimes,step:30})),
  ...screen(4,explore('match','საათი და ციფრული დრო','შეაერთე საათები და შესაბამისი დრო.',{tool:'time-match-lab',pairs:clockTimes.map(time=>({time}))})),
  ...screen(5,bank('guided1','timeClock','g1-u13-1-read-oclock',410,'practice'),bank('guided2','timeClock','g1-u13-1-half-past',411,'practice')),
  ...screen(6,bank('c1','timeClock','g1-u13-1-read-oclock',510),bank('c2','timeClock','g1-u13-1-read-oclock',511),bank('c3','timeClock','g1-u13-1-half-past',512),bank('c4','timeClock','g1-u13-1-which-clock',513),bank('c5','timeClock','g1-u13-1-minutes-past',514)),
 ],['საათის ისრები','ციფრული დრო'],{label:'დღეები, თვეები და სეზონები',lessonId:'g1-u22-l2'}),
 make('g1-u22-l2','ვარჩევ კვირის დღეებს, თვეებსა და სეზონებს.',[
  ...screen(1,explore('calendar','ჩვენი კალენდარი','კალენდარზე დღე და თვე მოძებნო.',{tool:'calendar-lab',year:2024,month:1,day:1})),
  ...screen(2,explore('week','კვირის დღეები','შეეხე დღეებს სწორი რიგით.',{tool:'week-order'})),
  ...screen(3,explore('months','თვეები','კალენდარზე გადაადგილდი და ნახე თვეები.',{tool:'calendar-lab',year:2024,month:1,day:30})),
  ...screen(4,explore('seasons','სეზონები და სურათები','შეუსაბამე სურათი სეზონს.',{tool:'season-match'}),choice('season','practice','რომელ სეზონს შეესაბამება თოვლიანი სურათი? ❄️', ['გაზაფხული','ზამთარი','ზაფხული'],1,'თოვლი ზამთრის ერთ-ერთი ნიშანია.',['რომელ სეზონში აცივდება?'],'timeSeason')),
  ...screen(5,bank('g1','timeWeek','g1-u13-2-next-day',410,'practice'),bank('g2','timeSeason','g1-u13-3-next-month',411,'practice')),
  ...screen(6,bank('c1','timeWeek','g1-u13-2-next-day',510),bank('c2','timeWeek','g1-u13-2-yesterday',511),bank('c3','timeSeason','g1-u13-3-next-month',510),bank('c4','timeSeason','g1-u13-3-season-of-month',511),bank('c5','timeSeason','g1-u13-3-next-season',512)),
 ],['კვირა','თვეები','სეზონები'],{label:'დროის ამოცანები',lessonId:'g1-u22-l3'}),
 make('g1-u22-l3','ვადარებ დროს და ვხსნი დროის მარტივ ამოცანებს.',[
  ...screen(1,choice('routine','explore','დილით 8:00-ზე საუზმეა, 9:00-ზე გაკვეთილი. რომელი ხდება პირველად?', ['საუზმე','გაკვეთილი'],0,'8:00 უფრო ადრეა, ვიდრე 9:00.',['დილის საათები შეადარე.'],'timeProblems')),
  ...screen(2,explore('elapsed','ადრე თუ გვიან?','დააკვირდი ორ საათს და შეცვალე დრო.',{tool:'elapsed-lab',from:{h:8,m:0},to:{h:9,m:0}})),
  ...screen(3,explore('different-clocks','რომელი საათია განსხვავებული?','შეადარე სამი საათი.',{tool:'different-clock'}),bank('different','timeOther','g1-u13-5-earlier-or-later',410,'practice')),
  ...screen(4,explore('routine-order','დღის რიგი','დაალაგე მოვლენები დროის მიხედვით.',{tool:'routine-order'}),choice('order','practice','დილის 8:00, 9:00 და 10:00. რომელი რიგია დროში სწორი?', ['8:00, 9:00, 10:00','10:00, 8:00, 9:00','9:00, 10:00, 8:00'],0,'დილით 8, შემდეგ 9 და შემდეგ 10 საათია.',['დაიწყე ყველაზე ადრეული დროით.'],'timeOther')),
  ...screen(5,bank('g1','timeProblems','g1-u13-4-end-after-hours',410,'practice'),bank('g2','timeOther','g1-u13-5-half-hour-back',411,'practice')),
  ...screen(6,bank('c1','timeProblems','g1-u13-4-end-after-hours',510),bank('c2','timeProblems','g1-u13-4-hours-between',511),bank('c3','timeOther','g1-u13-5-quarters-on',510),bank('c4','timeOther','g1-u13-5-earlier-or-later',511),bank('c5','timeOther','g1-u13-5-half-hour-on',512)),
 ],['ადრე და გვიან','დროის ამოცანები'],{label:'მონეტები',lessonId:'g1-u23-l1'}),
 make('g1-u23-l1','ვთვლი მონეტებს და ვპოულობ ტოლღირებულ თანხებს.',[
  ...screen(1,explore('coins','გაიცანი მონეტები','შეეხო მონეტებს და ნახო მათი ღირებულება.',{tool:'money-lab',tray:[1,2,5,10,20,50]})),
  ...screen(2,bank('recognize','moneyCoins','g1-u14-1-name-coin',410,'practice')),
  ...screen(3,bank('count','moneyCoins','g1-u14-1-two-same-coins',410,'practice'),bank('count2','moneyCoins','g1-u14-1-two-different-coins',411,'practice')),
  ...screen(4,bank('equivalent','moneyEquivalent','g1-u14-3-how-many-fit',410,'practice')),
  ...screen(5,explore('build','ააგე 10 თეთრი','დაამატე და დააბრუნე მონეტები; სცადე სხვადასხვა გზა.',{tool:'money-lab',tray:[1,2,5,10],target:10})),
  ...screen(6,bank('c1','moneyCoins','g1-u14-1-name-coin',510),bank('c2','moneyCoins','g1-u14-1-two-same-coins',511),bank('c3','moneyCoins','g1-u14-1-two-different-coins',512),bank('c4','moneyEquivalent','g1-u14-3-how-many-fit',510),bank('c5','moneyEquivalent','g1-u14-3-which-combination',511)),
 ],['მონეტების ღირებულება','ტოლღირებული თანხები'],{label:'ყველაზე ცოტა მონეტა და საკმარისი თანხა',lessonId:'g1-u23-l2'}),
 make('g1-u24-l1','ვპოულობ ფერების წესს და ვიყენებ გამორიცხვას.',[
  ...screen(1,choice('warm','explore','წითელი, ლურჯი, წითელი, ლურჯი — რომელი ფერია შემდეგ?', ['წითელი','ლურჯი','მწვანე'],0,'ფერები მონაცვლეობს; შემდეგ წითელია.',['პირველ ორ ფერს შეხედე.'],'logicColors')),
  ...screen(2,explore('pattern-preview','შეავსე ფერების მიმდევრობა','შეარჩიე გამოტოვებული ფერი.',{tool:'color-pattern-bank'}),bank('pattern','logicColors','g1-u16-1-ab-color-sequence',410,'practice')),
  ...screen(3,explore('clues','მინიშნებებს მივყვეთ','გამორიცხე შეუსაბამო ფიგურები და გახსენი მეორე მინიშნება.',{tool:'color-clues'})),
  ...screen(4,bank('eliminate','logicEliminate','g1-u16-2-category-elimination',410,'practice')),
  ...screen(5,explore('mystery','საიდუმლო','ორივე მინიშნებით იპოვე ერთადერთი ფიგურა.',{tool:'color-clues'})),
  ...screen(6,bank('c1','logicColors','g1-u16-1-ab-color-sequence',510),bank('c2','logicColors','g1-u16-1-aab-color-sequence',511),bank('c3','logicColors','g1-u16-1-middle-blank-color',512),bank('c4','logicEliminate','g1-u16-2-category-elimination',510),bank('c5','logicEliminate','g1-u16-2-parity-even-odd',511)),
 ],['ფერთა მიმდევრობა','მინიშნება და გამორიცხვა'],{label:'სასწორი და ჩაფიქრებული რიცხვი',lessonId:'g1-u24-l2'}),
 make('g1-u24-l2','ვამოწმებ სასწორს და ვპოულობ ჩაფიქრებულ რიცხვს.',[
  ...screen(1,explore('balance-welcome','სასწორი და საიდუმლო რიცხვი','შეხედე სასწორს და შემდეგ იპოვე მისი ჩაფიქრებული რიცხვი მინიშნებებით.',{tool:'balance-lab',weights:[1,1,1,1],start:{left:[1,1],right:[1,1]}}),choice('warm','explore','თუ სასწორის ორივე მხარეს 2 ერთნაირი ბურთია, თანაბარია?', ['კი','არა'],0,'ორივე მხარეს ერთი და იგივე რაოდენობაა.',['შეადარე ორი მხარე.'],'logicBalance')),
  ...screen(2,explore('balance','სასწორი','დააწყე ერთნაირი წონები ორივე მხარეს.',{tool:'balance-lab',weights:[1,1,1,1,1,1],start:{left:[1,1],right:[1,1]}})),
  ...screen(3,explore('missing','შეავსე სასწორი','დაამატე წონა მსუბუქ მხარეს, რომ გათანაბრდეს.',{tool:'balance-lab',weights:[1,1,1,1,1,1],start:{left:[1,1,1],right:[1]}}),bank('balance-q','logicBalance','g1-u16-3-add-to-balance',410,'practice')),
  ...screen(4,explore('number-clues','ჩაფიქრებული რიცხვი','გახსენი მინიშნებები და გამორიცხე შეუსაბამო რიცხვები.',{tool:'number-clues'}),bank('number','logicNumber','g1-u16-4-thought-add-single',410,'practice')),
  ...screen(5,explore('review-clues','სასწორი და რიცხვის მინიშნებები','დაუბრუნდი მინიშნებებს და იპოვე რიცხვი, რომელიც სასწორს გაათანაბრებს.',{tool:'balance-number-clues'}),bank('guided','logicNumber','g1-u16-4-mystery-box',411,'practice'),bank('guided2','logicBalance','g1-u16-3-is-scale-balanced',411,'practice')),
  ...screen(6,bank('c1','logicBalance','g1-u16-3-is-scale-balanced',510),bank('c2','logicBalance','g1-u16-3-add-to-balance',511),bank('c3','logicBalance','g1-u16-3-which-side-lower',512),bank('c4','logicNumber','g1-u16-4-thought-add-single',510),bank('c5','logicNumber','g1-u16-4-thought-sub-single',511)),
 ],['სასწორის წონასწორობა','ჩაფიქრებული რიცხვი']),
];
