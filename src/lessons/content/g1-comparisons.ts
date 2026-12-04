import { choice, explain, explore, lesson, numeric, objects, welcome } from './g1-foundation-helpers';
import { bank, screen } from './g1-counting-helpers';

export const g1ComparisonLessons = [
  { ...lesson('g1-u13-l1', 'ვადარებ ჯგუფებსა და რიცხვებს 10-მდე.', [
    ...screen(1, choice('mystery','explore','რომელ ჯგუფში მეტია?', ['ა','ბ','ტოლია'],1,'ბ ჯგუფში მეტი საგანია.', ['დაითვალე ორივე ჯგუფი.'],'moreLess',{type:'compare',a:3,b:5,view:'objects',glyph:'apple'})),
    ...screen(2, explore('pair','შევადაროთ წყვილებით','დაამატე ან მოაკელი საგნები; აირჩიე წყვილებით ჩვენება.',{tool:'compare',max:10,start:[4,6],glyph:'ball'})),
    ...screen(3, explain('words','მეტი, ნაკლები, ტოლი','როცა ორივე ჯგუფში ერთნაირი რაოდენობაა, ისინი ტოლია.',[{type:'text',text:'5 მეტია 3-ზე. 3 ნაკლებია 5-ზე. 4 და 4 ტოლია.'}])),
    ...screen(4, bank('compare','compare10','g1-u05-2-larger',411,'practice'), bank('smaller','compare10','g1-u05-2-smaller',430,'practice')),
    ...screen(5, explore('build','შევქმნათ ორი ჯგუფი','შეცვალე რაოდენობები და შეამოწმე, როდის არის ჯგუფები ტოლი.',{tool:'compare',max:10,start:[3,5],glyph:'star'})),
    ...screen(6,
      choice('c1','check','რომელ ჯგუფში მეტია?', ['ა','ბ','ტოლია'],0,'ა ჯგუფში მეტი საგანია.',[],'moreLess',{type:'compare',a:7,b:4,view:'objects',glyph:'apple'}),
      choice('c2','check','რომელი წინადადებაა სწორი?', ['ა მეტია','ბ მეტია','ტოლია'],2,'ორივე ჯგუფში ოთხი საგანია.',[],'moreLess',{type:'compare',a:4,b:4,view:'objects',glyph:'ball'}),
      bank('c3','compare10','g1-u05-2-larger', 417), bank('c4','compare10','g1-u05-2-smaller', 510),
      numeric('c5','check','რომელია ნაკლები: 8 თუ 5?',5,'5 ნაკლებია 8-ზე.',[],'compare10')),
  ], 4, ['მეტი, ნაკლები, ტოლი', 'შედარება 10-მდე']), minutes:18, screenCount:7 },
  { ...lesson('g1-u13-l2', 'ვადარებ რიცხვებს 100-მდე და ვამრგვალებ უახლოეს ათეულამდე.', [
    ...screen(1, welcome('დიდი თუ პატარა?', 'შევადარებთ რიცხვებს და ვიპოვით უახლოეს ათეულს.'),
      explore('intro-line','რიცხვები ღერძზე','იპოვე 34 და 43. რომელი დგას უფრო მარჯვნივ?',{tool:'number-line',min:0,max:100,start:34})),
    ...screen(2, bank('compare','compare100','g1-u05-3-larger', 411,'practice'), bank('compare2','compare100','g1-u05-3-larger-close', 411,'practice')),
    ...screen(3, explore('tens','ჯერ ათეულები, მერე ერთეულები','ააგე ერთი რიცხვი, დაიმახსოვრე მისი ათეულები და შემდეგ შეცვალე. შეადარე ათეულები.',{tool:'place-lab',start:{hundreds:0,tens:3,ones:4},max:9,allowRegroup:false})),
    ...screen(4, choice('estimate','practice','დაახლოებით რომელ ათეულთანაა საგნების რაოდენობა ყველაზე ახლოს?', ['20','30'],0,'24 საგანი უფრო ახლოსაა 20-თან.', ['დაითვალე ან ჯგუფებად შეხედე; შემდეგ შეადარე 20 და 30.'],'roundTens',objects(24,'star',51))),
    ...screen(5, explore('round','უახლოესი ათეული ღერძზე','მოათავსე რიცხვი და შეადარე დაშორება ორ ათეულამდე. შუაში მდგომი რიცხვი მაღლა მრგვალდება.',{tool:'rounding-lab',mode:'tens',place:10,examples:[{number:24},{number:37},{number:45}]})),
    ...screen(6,
      bank('c1','compare100','g1-u05-3-larger', 420), bank('c2','compare100','g1-u05-3-larger-close', 511),
      bank('c3','roundTens','g1-u05-5-nearest-ten', 510), bank('c4','roundTens','g1-u05-5-nearest-ten-up', 511),
      choice('c5','check','45 რომელ ათეულამდე მრგვალდება?', ['40','50'],1,'45 შუაშია; წესით მაღლა, 50-მდე მრგვალდება.',[],'roundTens'),
      choice('c6','check','რომელ ათეულთანაა 67 უფრო ახლოს?', ['60','70'],1,'67 უფრო ახლოსაა 70-თან.',[],'roundTens',{type:'line',min:60,max:70,marker:67,labelled:[60,65,70]})),
  ], 4, ['შედარება 100-მდე', 'უახლოესი ათეული']), minutes:20, screenCount:7 },
];
