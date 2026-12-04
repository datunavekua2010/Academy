import { choice, explore, lesson, numeric } from './g1-foundation-helpers';
import { bank, screen } from './g1-counting-helpers';
import type { Activity } from '../types';
const make=(id:string,objective:string,items:Activity[],concepts:string[])=>({...lesson(id,objective,items.map(a=>a.kind==='question' && a.stage==='check'?{...a,hints:[a.fallbackFeedback ?? 'ყურადღებით შეამოწმე და სცადე.']}:a),4,concepts),minutes:20,screenCount:7});
export const g1TensOperationsLessons = [
 make('g1-u17-l1','ვკრებ და ვაკლებ ათეულებს.',[
  ...screen(1,explore('groups','ათეულების ჯგუფები','დათვალე ჯგუფები, თითოეულში ათი საგანია.',{tool:'ten-groups',groups:3})),
  ...screen(2,explore('add','ათეულების შეკრება','20-ს დაამატე სამი ათეული.',{tool:'tens-work',start:2})),
  ...screen(3,explore('line','ათეულებით ღერძზე','გადახტი ათ-ათი ნაბიჯით.',{tool:'skip-line',min:0,max:100,steps:[10]})),
  ...screen(4,explore('subtract','ათეულების გამოკლება','ხუთ ათეულს გამოაკელი ორი.',{tool:'tens-work',start:5})),
  ...screen(5,bank('guided1','tensAdd','g1-u08-1-tens-small',411,'practice'),bank('guided2','tensSubtract','g1-u08-2-tens-small',411,'practice')),
  ...screen(6,bank('c1','tensAdd','g1-u08-1-tens-small',510),bank('c2','tensAdd','g1-u08-1-tens-mid',511),bank('c3','tensSubtract','g1-u08-2-tens-small',510),bank('c4','tensSubtract','g1-u08-2-tens-mid',511),numeric('c5','check','რამდენია 30 + 20?',50,'სამი ათეული და ორი ათეული ხუთი ათეულია.',[],'tensAdd')),
 ],['ათეულების შეკრება','ათეულების გამოკლება']),
 make('g1-u17-l2','ვუმატებ ერთნიშნა რიცხვს ორნიშნა რიცხვს გადაჯგუფებით და მის გარეშე.',[
  ...screen(1,choice('identify','explore','რომელი რიცხვია ნაჩვენები?', ['23','32','25'],0,'ორი ათეული და სამი ერთეული არის 23.',['ჯერ ათეულები დაითვალე.'],'addOnes',{type:'quantity',tens:2,ones:3})),
  ...screen(2,explore('add-ones','დავამატოთ ერთეულები','შეისწავლე 23 + 4 ბლოკებით.',{tool:'add-lab',examples:[{a:23,b:4}]})),
  ...screen(3,explore('line','ღერძზე შეკრება','დაიწყე 23-დან და გადადი ოთხი ნაბიჯით.',{tool:'jump-line',direction:'forward',min:20,max:40,glyph:'star',examples:[{a:23,b:4}]})),
  ...screen(4,explore('regroup','როცა ათი ერთეული შეგროვდება','ააგე 27 + 5 და ათი ერთეული გაცვალე ათეულზე.',{tool:'add-lab',examples:[{a:27,b:5}]})),
  ...screen(5,bank('guided1','addOnes','g1-u08-3-add-small',411,'practice'),bank('guided2','addRegroup','g1-u08-4-carry-small',411,'practice')),
  ...screen(6,bank('c1','addOnes','g1-u08-3-add-small',510),bank('c2','addOnes','g1-u08-3-add-mid',511),bank('c3','addRegroup','g1-u08-4-carry-small',510),bank('c4','addRegroup','g1-u08-4-carry-mid',511),numeric('c5','check','რამდენია 26 + 7?',33,'26 + 4 = 30 და კიდევ 3 არის 33.',[],'addRegroup')),
 ],['ორნიშნა პლუს ერთნიშნა','გადაჯგუფება']),
 make('g1-u17-l3','ვაკლებ ერთნიშნა რიცხვს ორნიშნა რიცხვს.',[
  ...screen(1,choice('identify','explore','რომელი რიცხვია ნაჩვენები?', ['34','43','31'],0,'სამი ათეული და ოთხი ერთეული არის 34.',['ჯერ ათეულები დაითვალე.'],'subOnes',{type:'quantity',tens:3,ones:4})),
  ...screen(2,explore('remove','ერთეულების გამოკლება','ააგე 34 − 2 ბლოკებით.',{tool:'subtract-lab',examples:[{a:34,b:2}]})),
  ...screen(3,explore('line','ღერძზე გამოკლება','დაიწყე 34-დან და გადადი სამი ნაბიჯით უკან.',{tool:'jump-line',direction:'back',min:20,max:40,glyph:'apple',examples:[{a:34,b:3}]})),
  ...screen(4,explore('regroup','ათეულის დაშლა','32 − 5-ისთვის ჯერ ერთი ათეული დაშალე.',{tool:'subtract-lab',examples:[{a:32,b:5}]})),
  ...screen(5,bank('guided1','subOnes','g1-u08-5-within-ten',411,'practice'),bank('guided2','subDigit','g1-u08-6-mid',411,'practice')),
  ...screen(6,bank('c1','subOnes','g1-u08-5-within-ten',510),bank('c2','subOnes','g1-u08-5-break-ten',511),bank('c3','subDigit','g1-u08-6-to-ten',510),bank('c4','subDigit','g1-u08-6-mid',511),numeric('c5','check','რამდენია 42 − 5?',37,'42 − 2 = 40 და კიდევ 3-ის გამოკლებით მივიღებთ 37-ს.',[],'subDigit')),
 ],['ორნიშნა მინუს ერთნიშნა','ათეულის დაშლა']),
 make('g1-u17-l4','ვმოქმედებ ათეულებით 100-მდე და შედეგებს ვადარებ 10-ს.',[
  ...screen(1,choice('tens','explore','რამდენი სრული ათეულია ნაჩვენები?', ['2','3','4'],1,'სამი სრული ათეულია.',['დიდი ჯგუფები დაითვალე.'],'tens100',{type:'quantity',tens:3,ones:4})),
  ...screen(2,explore('build','ათეულების აგება','შეცვალე ათეულების რაოდენობა და ნახე მიღებული რიცხვი.',{tool:'tens-work',start:2})),
  ...screen(3,choice('compare','practice','8 არის 10-ზე ნაკლები, ტოლი თუ მეტი?', ['ნაკლები','ტოლი','მეტი'],0,'8 ნაკლებია 10-ზე.',['10-მდე ორი ნაბიჯი აკლია.'],'compareTen',{type:'line',min:0,max:20,marker:8,labelled:[0,10,20]})),
  ...screen(4,choice('sum','practice','ჯერ გამოთვალე 4 + 6; როგორ შეადარებ შედეგს 10-ს?', ['ნაკლებია','ტოლია','მეტია'],1,'4 + 6 = 10.', ['შეკრიბე და შედეგი შეადარე 10-ს.'],'compareTen')),
  ...screen(5,bank('guided1','tens100','g1-u08-7-plus-ten',411,'practice'),bank('guided2','compareTen','g1-u08-8-sum-to-ten',411,'practice')),
  ...screen(6,bank('c1','tens100','g1-u08-7-plus-ten',510),bank('c2','tens100','g1-u08-7-minus-ten',511),bank('c3','compareTen','g1-u08-8-sum-to-ten',510),bank('c4','compareTen','g1-u08-8-difference-equals',511),numeric('c5','check','რამდენია 46 + 20?',66,'ორი ათეული დავამატეთ; ერთეულები უცვლელია.',[],'tens100')),
 ],['ათეულები 100-მდე','შედარება 10-თან']),
];
