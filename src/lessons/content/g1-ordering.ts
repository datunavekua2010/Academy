import { choice, explore, lesson, numeric, q, welcome } from './g1-foundation-helpers';
import { bank, screen } from './g1-counting-helpers';
import type { FoundationSkill } from '../grade1Foundations';
const order = (id:string, stage:'practice'|'check', items:number[], direction:'asc'|'desc', skill:FoundationSkill='orderUpDown') => q(id,stage,`დაალაგე რიცხვები ${direction==='asc'?'ზრდით':'კლებად'}.`,{type:'order',items,direction,lineAfterHint:true,min:0,max:20},`შეამოწმე რიგი: ${[...items].sort((a,b)=>direction==='asc'?a-b:b-a).join(', ')}.`,['იპოვე პირველი რიცხვი; შემდეგი შეადარე დარჩენილებს.'],skill);
const compare = (a:number,b:number) => ({type:'compare' as const, a,b,view:'objects' as const,glyph:'apple' as const});
export const g1OrderingLessons = [
  {...lesson('g1-u13-l3','ვალაგებ რიცხვებს ზრდით და კლებით.',[
    ...screen(1,choice('first','explore','ზრდით დალაგებისას რომელი რიცხვით დავიწყოთ: 8, 2, 5?', ['8','2','5'],1,'ჯერ უმცირესი — 2.',['მოძებნე უმცირესი.'],'orderUpDown')),
    ...screen(2,explore('guided-asc','დავალაგოთ ზრდით','აირჩიე რიცხვები სათითაოდ.',{tool:'guided-order',items:[7,2,5,4],direction:'asc'}),order('asc','practice',[7,2,5,4],'asc')),
    ...screen(3,explore('direction','მოძრაობა ღერძზე','მარჯვნივ რიცხვები იზრდება, მარცხნივ მცირდება.',{tool:'number-line',min:0,max:20,start:10}), explore('guided-desc','დავალაგოთ კლებად','აირჩიე რიცხვები სათითაოდ.',{tool:'guided-order',items:[3,9,6,1],direction:'desc'}),order('desc','practice',[3,9,6,1],'desc')),
    ...screen(4,explore('line','ბარათები ღერძზე','აირჩიე ბარათი და მონიშნე მისი ადგილი ღერძზე.',{ tool: 'zip-number-line' })),
    ...screen(5,choice('which','practice','თუ პირველია უდიდესი, რა მიმართულებით ვალაგებთ?', ['ზრდით','კლებად'],1,'უდიდესიდან უმცირესისკენ ვალაგებთ კლებად.',['შეადარე პირველი და ბოლო.'],'orderUpDown'),order('guided','practice',[8,3,6],'desc','orderCards')),
    ...screen(6,order('c1','check',[6,1,4],'asc'),order('c2','check',[5,9,2],'desc'),order('c3','check',[13,7,18,10],'asc','orderCards'),order('c4','check',[12,4,16,8],'desc','orderCards'),numeric('c5','check','რიცხვებს 3, 5, 7 შორის რომელი აკლია: 3, □, 7?',5,'მათ შორის 5 დგას.',[],'orderUpDown')),
  ],4,['ზრდით დალაგება','კლებად დალაგება']),minutes:18,screenCount:7},
  {...lesson('g1-u13-l4','ვპოულობ რამდენით მეტია და ვადარებ ტოლ და არატოლ ჯგუფებს.',[
    ...screen(1,choice('guess','explore','რამდენით მეტია საგანი ა ჯგუფში?', ['1','2','3'],1,'ა ჯგუფში ორი საგნით მეტია.',['საგნები წყვილებად შეადარე.'],'difference',compare(6,4))),
    ...screen(2,explore('pair','დავაწყვილოთ საგნები','ყოველი შეხებით შექმენი ერთი წყვილი.',{ tool: 'zip-ten-frame' })),
    ...screen(3,numeric('left','practice','ა ჯგუფში 7 საგანია, ბ ჯგუფში 4. რამდენი დარჩება უწყვილოდ?',3,'ოთხი წყვილის შემდეგ სამი საგანი რჩება.',['შექმენი ოთხი წყვილი.'],'difference',compare(7,4))),
    ...screen(4,explore('equal','ტოლი თუ არატოლი?','შეცვალე ჯგუფები და აირჩიე წყვილებით ჩვენება.',{tool:'compare',max:10,start:[4,6],glyph:'star'}),choice('equal-question','practice','ტოლია ჯგუფები?', ['კი','არა'],0,'ორივე ჯგუფში ხუთი საგანია.',['შეადარე წყვილებით.'],'equalGroups',compare(5,5))),
    ...screen(5,bank('guided1','difference','g1-u05-4-plates',411,'practice'),bank('guided2','equalGroups','g1-u05-8-fewer-group',420,'practice')),
    ...screen(6,bank('c1','difference','g1-u05-4-cubes',411),bank('c2','difference','g1-u05-4-plates',491),bank('c3','equalGroups','g1-u05-8-fewer-group',511),bank('c4','equalGroups','g1-u05-8-more-in-first',451),choice('c5','check','ტოლია რაოდენობები?', ['კი','არა'],1,'ოთხი და ექვსი ტოლი არ არის.',[],'equalGroups',compare(4,6))),
  ],4,['სხვაობა','ტოლი რაოდენობები']),minutes:18,screenCount:7},
  {...lesson('g1-u13-l5','ვიმეორებ შედარებას, დალაგებას და რაოდენობებს შორის სხვაობას.',[
    ...screen(1,welcome('გამეორება: შედარება და დალაგება','დრო შეზღუდული არ არის. სცადე დამოუკიდებლად; შეცდომა სწავლის ნაწილია.')),
    ...screen(2,choice('eq','check','რომელი წინადადებაა სწორი?', ['ა მეტია','ბ მეტია','ტოლია'],2,'ორივე ჯგუფში ოთხი საგანია.',[],'compare100',compare(4,4))),
    ...screen(3,bank('cmp','compare100','g1-u05-3-larger',411)),
    ...screen(4,order('ord1','check',[9,2,6],'asc'),order('ord2','check',[7,3,8],'desc')),
    ...screen(5,numeric('diff1','check','რამდენით მეტია ა ჯგუფში?',3,'შვიდი და ოთხი საგნის დაწყვილების შემდეგ სამი რჩება.',[],'difference',compare(7,4))),
    ...screen(6,bank('diff2','difference','g1-u05-4-plates',477),bank('cmp2','compare100','g1-u05-3-smallest-of-three',411)),
    ...screen(7,explore('review-frame','ათის ჩარჩო გამეორებისთვის','შეავსე ათის ჩარჩო და შეადარე რაოდენობები.',{tool:'zip-ten-frame'})),
  ],5,['შედარება','დალაგება','სხვაობა']),minutes:20,screenCount:9},
];
