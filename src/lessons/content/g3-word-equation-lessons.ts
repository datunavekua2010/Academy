import {explore,lesson,welcome} from './g1-foundation-helpers';
import {screen} from './g1-counting-helpers';
import {bank,c,n} from './g3-helpers';
import type {Activity,Lesson,QuestionActivity} from '../types';
const make=(id:string,objective:string,warm:Activity,parts:[Activity[],Activity[],Activity[],Activity[]],checks:QuestionActivity[],next?:string):Lesson=>({...lesson(id,objective,[...screen(1,welcome('გამარჯობა!','იფიქრე, სცადე და შეამოწმე.'),warm),...parts.flatMap((x,i)=>screen(i+2,...x)),...screen(6,...checks)],3,[]),screenCount:7,minutes:20,...(next?{nextPreview:{label:'შემდეგი გაკვეთილი',lessonId:next}}:{})});
const story='ბიბლიოთეკაში იყო 245 წიგნი. მიიტანეს კიდევ 132 წიგნი. სულ რამდენი წიგნია?';
const storyInfo=()=>explore('information','მოცემულობა და კითხვა','მონიშნე ტექსტში ცნობილი რაოდენობები და კითხვა.',{tool:'g3-schedule-lab',mode:'story-information'});
export const g3WordEquationLessons:Lesson[]=[
 make('g3-u03-l7','ვკითხულობ მრავალნიშნა რიცხვების ამოცანას, ვადგენ მოქმედებას და ვამოწმებ პასუხს.',storyInfo(),[
  [c('known','practice',`${story} რა არის ცნობილი?`,['245 წიგნი და 132 დამატებული წიგნი','მხოლოდ წიგნების ჯამი','მხოლოდ 132 წიგნი'],0,'ცნობილია თავდაპირველი 245 და დამატებული 132 წიგნი.','g3WordProblems'),c('unknown','practice',`${story} რას ვეძებთ?`,['წიგნების საერთო რაოდენობას','მხოლოდ დამატებულ წიგნებს','წიგნის ფასს'],0,'კითხვა სულ წიგნების რაოდენობას ეხება.','g3WordProblems')],
  [c('operation','practice',`${story} რა უნდა გავაკეთოთ, რომ პასუხი ვიპოვოთ?`,['245 + 132','245 − 132','132 − 245'],0,'დამატებული წიგნები საწყის რაოდენობას უნდა მივუმატოთ.','g3WordProblems')],
  [explore('model','ნაწილები და მთელი','მოათავსე ცნობილი რიცხვები მოდელში; რას წარმოადგენს მთელი?',{tool:'bar-model-lab',buildSegments:true,examples:[{story,a:245,b:132,missing:'whole'}]}),c('model-q','practice',`${story} რა გვიჩვენებს მთელი ზოლი?`,['სულ წიგნების რაოდენობას','მხოლოდ 132 წიგნს','მხოლოდ 245 წიგნს'],0,'მთელი ზოლი აერთიანებს საწყის და დამატებულ რაოდენობას.','g3WordProblems')],
  [n('solve','practice',`${story} გამოთვალე პასუხი.`,377,'245 + 132 = 377 წიგნი.','g3WordProblems'),c('sense','practice',`${story} რატომ არის 377 გონივრული პასუხი?`,['377 მეტია 245-ზე, რადგან წიგნები დაემატა','377 ნაკლებია 245-ზე','წიგნები არ შეცვლილა'],0,'დამატების შემდეგ საერთო რაოდენობა თავდაპირველზე მეტია.','g3WordProblems')],
 ],[bank('c1','g3WordProblems','g3-schedule-story-add',610,'check'),bank('c2','g3WordProblems','g3-schedule-story-sub',611,'check'),bank('c3','g3WordProblems','g3-schedule-story-add',612,'check'),bank('c4','g3WordProblems','g3-schedule-story-sub',613,'check')],'g3-u03-l8'),
 make('g3-u03-l8','ვპოულობ უცნობ შესაკრებს, საკლებსა და მაკლებს და პასუხს ჩასმით ვამოწმებ.',c('warm','explore','რომელი რიცხვი აკლია 20 + □ = 50?',['20','30','40'],1,'20 + 30 = 50.','g3UnknownAdd'),[
  [explore('part-whole','ნაწილები და მთელი','მთელი 50-ია; ერთი ნაწილი 20. იპოვე მეორე ნაწილი.',{tool:'bar-model-lab',buildSegments:true,examples:[{story:'მთელი 50-ია, ერთი ნაწილი 20. იპოვე მეორე.',a:20,b:30,missing:'b'}]}),n('addend','practice','□ + 120 = 350. იპოვე უცნობი შესაკრები.',230,'350 − 120 = 230; 230 + 120 = 350.','g3UnknownAdd')],
  [n('minuend','practice','□ − 120 = 230. რა იყო საწყისი რიცხვი?',350,'230 + 120 = 350; 350 − 120 = 230.','g3UnknownMinuend')],
  [n('subtrahend','practice','350 − □ = 120. რამდენი გამოაკლეს?',230,'350 − 120 = 230; 350 − 230 = 120.','g3UnknownSubtrahend')],
  [explore('substitute','შეამოწმე ჩასმით','შეუსაბამე რიცხვი და ტოლობა.',{tool:'g3-schedule-lab',mode:'equations'}),c('verify','practice','თუ □ − 30 = 50, რომელი ჩასმა ამოწმებს პასუხს?',['80 − 30 = 50','20 − 30 = 50','50 − 30 = 50'],0,'80 − 30 = 50: ორივე მხარე ტოლია.','g3UnknownSub')],
 ],[n('c1','check','□ + 140 = 380',240,'380 − 140 = 240.','g3UnknownAdd'),n('c2','check','230 + □ = 470',240,'470 − 230 = 240.','g3UnknownAdd'),n('c3','check','□ − 150 = 240',390,'240 + 150 = 390.','g3UnknownMinuend'),n('c4','check','500 − □ = 320',180,'500 − 320 = 180.','g3UnknownSubtrahend'),n('c5','check','□ − 200 = 400',600,'400 + 200 = 600.','g3UnknownMinuend')],'g3-u04-l1'),
];
