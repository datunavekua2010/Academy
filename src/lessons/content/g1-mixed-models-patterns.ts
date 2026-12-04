import { choice, explore, lesson, numeric, explain, q } from './g1-foundation-helpers';
import { bank, screen } from './g1-counting-helpers';
import type { Activity } from '../types';
const make=(id:string,objective:string,items:Activity[],concepts:string[],minutes=20)=>({...lesson(id,objective,items.map(a=>a.kind==='question' && a.stage==='check'?{...a,hints:[a.fallbackFeedback ?? 'ყურადღებით შეამოწმე და სცადე.']}:a),4,concepts),minutes,screenCount:7});
const stepOne=()=>numeric('step1','practice','კალათაში 5 ვაშლი იყო. 3 დაამატეს და შემდეგ 2 აიღეს. რამდენია პირველი ნაბიჯის შემდეგ?',8,'5 + 3 = 8.',['რომელი მოქმედებაა დამატება?'],'mixedSteps');
const stepTwo=()=>numeric('step2','practice','პირველი ნაბიჯის შემდეგ 8 ვაშლია. 2 აიღეს. რამდენი დარჩა?',6,'8 − 2 = 6. სულ: 5 + 3 − 2 = 6.',['8-დან ორი უკან დაითვალე.'],'mixedSteps');
const model=(tens:number,ones:number)=>({tool:'place-lab' as const,start:{hundreds:0,tens,ones},max:12,allowRegroup:true,tensAndOnesOnly:true,maxValue:100});
const pattern={tool:'pattern-lab' as const,patterns:[{start:2,step:2,count:5,holes:[4]},{start:5,step:1,count:5,holes:[4]}]};
export const g1MixedModelsPatterns = [
 make('g1-u17-l5','ვაგებ ათეულებს და შედეგს ვადარებ ათს.',[
 ...screen(1,choice('tens','explore','რამდენი სრული ათეულია?', ['2','3','4'],1,'სამი ათეულია.',['ჯგუფები დაითვალე.'],'tens100',{type:'quantity',tens:3,ones:2})),
 ...screen(2,explore('build','ათეულების აგება','დაამატე ან გამოაკელი ათეული და დააკვირდი რიცხვს.',{tool:'tens-work',start:3})),
 ...screen(3,choice('compare','practice','12 ათზე ნაკლებია, ტოლია თუ მეტია?', ['ნაკლები','ტოლი','მეტი'],2,'12 მეტია 10-ზე.',['ღერძზე მოძებნე 10 და 12.'],'compareTen',{type:'line',min:0,max:20,marker:12,labelled:[0,10,20]})),
 ...screen(4,choice('benchmark','practice','ორი ათეული მეტია თუ ნაკლები 10-ზე?', ['ნაკლები','ტოლი','მეტი'],2,'ორი ათეულია 20 და 20 მეტია 10-ზე.',['ერთი ათეული ათია.'],'tens100',{type:'quantity',tens:2,ones:0})),
 ...screen(5,bank('g1','tens100','g1-u08-7-plus-ten',430,'practice'),bank('g2','compareTen','g1-u08-8-sum-to-ten',431,'practice')),
 ...screen(6,bank('c1','tens100','g1-u08-7-plus-ten',630),bank('c2','tens100','g1-u08-7-minus-ten',631),bank('c3','compareTen','g1-u08-8-sum-to-ten',630),bank('c4','compareTen','g1-u08-8-difference-equals',631),bank('c5','tens100','g1-u08-7-plus-ten',632)),
 ],['ათეულები 100-მდე','შედარება 10-თან']),
 make('g1-u18-l1','ვიკვლევ მოქმედებების თვისებებს და ვარჩევ საჭირო მოქმედებას.',[
 ...screen(1,explore('strategy','გამოწვევა','5 ვაშლს 3 დაემატა. აირჩიე დათვლის ხერხი.',{tool:'addition-strategy',a:5,b:3}),numeric('warm','practice','რამდენია 5 + 3?',8,'5 + 3 = 8.',['დათვალე საგნებით ან ღერძზე.'],'mixedProperties')),
 ...screen(2,explore('join','შეკრება საგნებით','გააერთიანე 5 და 3 საგანი.',{tool:'joining',groups:[5,3]}),explore('take','გამოკლება საგნებით','გამოიტანე 2 საგანი 8-დან.',{tool:'remove-objects',total:8,goal:2})),
 ...screen(3,explain('story','ორი ნაბიჯი','5 ვაშლს 3 დაემატა, შემდეგ 2 აიღეს.',[{type:'text',text:'ჯერ 5 + 3 = 8. შემდეგ 8 − 2 = 6.'}])),
 ...screen(4,choice('op','practice','5 ვაშლს 3 დაემატა. რომელი მოქმედება გვჭირდება ჯერ?', ['შეკრება','გამოკლება'],0,'დამატებას შეკრებით ვპოულობთ.',['რაოდენობა იზრდება თუ მცირდება?'],'mixedOperation'),numeric('step1','practice','5-ს 3 რომ დავუმატოთ, რამდენია?',8,'5 + 3 = 8.',['დაითვალე 5-დან წინ.'],'mixedProperties')),
 ...screen(5,numeric('step2','practice','8 ვაშლიდან 2 აიღეს. რამდენი დარჩა?',6,'8 − 2 = 6; სრულად: 5 + 3 − 2 = 6.',['დაითვალე 8-დან უკან.'],'mixedOperation')),
 ...screen(6,bank('c1','mixedProperties','g1-u09-1-add',510),bank('c2','mixedProperties','g1-u09-1-commutative-choice',511),bank('c3','mixedOperation','g1-u09-2-which-operation',510),bank('c4','mixedOperation','g1-u09-2-take-and-solve',511),bank('c5','mixedOperation','g1-u09-2-cubes',512)),
 ],['მოქმედების არჩევა','ორი ნაბიჯი','შეკრების თვისებები']),
 make('g1-u18-l2','ვკრებ და ვაკლებ 20-მდე, ვხსნი ორ ნაბიჯს.',[
 ...screen(1,choice('op','explore','7 ვაშლს 4 დაემატა. რა მოქმედება გვჭირდება?', ['შეკრება','გამოკლება'],0,'დამატებას შეკრებით ვპოულობთ.',['რაოდენობა იზრდება.'],'mixed20')),
 ...screen(2,bank('operation','mixed20','g1-u09-3-add-cross',410,'practice')),
 ...screen(3,choice('first-operation','practice','5 ვაშლს 3 დაემატა, შემდეგ 2 აიღეს. ჯერ რა ვქნათ?', ['დავუმატოთ 3','გამოვაკლოთ 2'],0,'ჯერ 3 დაემატა.',['ჯერ პირველი ამბავი წაიკითხე.'],'mixedSteps'),stepOne()),
 ...screen(4,explore('support','დარჩენილი ვაშლები','8 ვაშლიდან 2 გამოიტანე.',{tool:'remove-objects',total:8,goal:2}),stepTwo()),
 ...screen(5,bank('g1','mixed20','g1-u09-3-sub-cross',410,'practice'),bank('g2','mixedSteps','g1-u09-4-pencils',410,'practice')),
 ...screen(6,bank('c1','mixed20','g1-u09-3-add-cross',510),bank('c2','mixed20','g1-u09-3-sub-cross',511),bank('c3','mixed20','g1-u09-3-add-then-sub',512),bank('c4','mixedSteps','g1-u09-4-pencils',510),bank('c5','mixedSteps','g1-u09-4-cakes',511)),
 ],['შეკრება და გამოკლება','შუალედური შედეგი']),
 make('g1-u18-l3','ვამოწმებ ტოლობებს და ვასახელებ მოქმედების წევრებს.',[
 ...screen(1,choice('predict','explore','4 + 3 = 7 მართალია?', ['მართალია','მცდარია'],0,'4 + 3 = 7.',['შეკრიბე 4 და 3.'],'mixedEquality')),
 ...screen(2,bank('truth','mixedEquality','g1-u09-5-true-small',410,'practice'),bank('truth2','mixedEquality','g1-u09-5-true-small-sub',411,'practice')),
 ...screen(3,explain('terms','მოქმედების წევრები','ვნახოთ შეკრება და გამოკლება.',[{type:'text',text:'4 + 3 = 7: 4 და 3 შესაკრებებია, 7 — ჯამი. 7 − 3 = 4: 7 საკლებია, 3 — მაკლები, 4 — სხვაობა.'}])),
 ...screen(4,choice('match','practice','7 − 3 = 4. რომელია სხვაობა?', ['7','3','4'],2,'სხვაობა გამოკლების შედეგია: 4.',['მოძებნე გამოკლების შედეგი.'],'mixedTerms')),
 ...screen(5,choice('fix','practice','რომელი რიცხვი გაასწორებს ტოლობას: 6 + 2 = □?', ['7','8','9'],1,'6 + 2 = 8.',['ექვსიდან ორი ნაბიჯით წინ წადი.'],'mixedEquality')),
 ...screen(6,bank('c1','mixedEquality','g1-u09-5-true-small',510),bank('c2','mixedEquality','g1-u09-5-true-small-sub',511),bank('c3','mixedTerms','g1-u09-6-addends',510),bank('c4','mixedTerms','g1-u09-6-difference',511),bank('c5','mixedTerms','g1-u09-6-sum',512)),
 ],['ტოლობები','ჯამი და სხვაობა']),
 make('g1-u18-l4','ვადარებ გამოსახულებებს და ვხსნი თავსატეხებს.',[
 ...screen(1,choice('predict','explore','3 + 4 და 9 − 1. რომელი შედეგია მეტი?', ['პირველი','მეორე','ტოლია'],1,'3 + 4 = 7; 9 − 1 = 8.',['ჯერ ორივე მხარე გამოთვალე.'],'mixedCompare')),
 ...screen(2,numeric('left','practice','რამდენია 3 + 4?',7,'3 + 4 = 7.',['წინ დაითვალე.'],'mixedCompare'),numeric('right','practice','რამდენია 9 − 1?',8,'9 − 1 = 8.',['ერთი ნაბიჯით უკან წადი.'],'mixedCompare')),
 ...screen(3,choice('compare','practice','შეადარე მიღებული შედეგები: 7 და 8.', ['7 ნაკლებია 8-ზე','7 მეტია 8-ზე','ტოლია'],0,'7 ნაკლებია 8-ზე.',['ღერძზე რომელი დგას მარცხნივ?'],'mixedCompare',{type:'line',min:0,max:10,marker:7,labelled:[0,7,8,10]})),
 ...screen(4,bank('puzzle','mixedPuzzle','g1-u09-8-missing-addend',410,'practice')),
 ...screen(5,bank('guided','mixedCompare','g1-u09-7-difference-vs-sum',410,'practice'),bank('guided2','mixedPuzzle','g1-u09-8-missing-subtrahend',411,'practice')),
 ...screen(6,bank('c1','mixedCompare','g1-u09-7-sum-to-number',510),bank('c2','mixedCompare','g1-u09-7-two-sums',511),bank('c3','mixedPuzzle','g1-u09-8-drag-add',510),bank('c4','mixedPuzzle','g1-u09-8-missing-addend',511),bank('c5','mixedPuzzle','g1-u09-8-two-step-puzzle',512)),
 ],['გამოთვლა და შედარება','თავსატეხი']),
 make('g1-u19-l1','ვკითხულობ და ვაგებ ათეულებისა და ერთეულების მოდელს.',[
 ...screen(1,choice('read','explore','რომელი რიცხვია ნაჩვენები?', ['23','32','25'],0,'ორი ათეული და სამი ერთეული არის 23.',['ათეულები ჯერ დაითვალე.'],'modelRead',{type:'quantity',tens:2,ones:3})),
 ...screen(2,explore('explore','ათეულები და ერთეულები','დაამატე ბლოკები და დააკვირდი ჯამს.',model(2,3))),
 ...screen(3,q('build','practice','ააგე 34 ათეულებითა და ერთეულებით.',{type:'place-build',target:34,max:9,allowRegroup:false},'34 არის 3 ათეული და 4 ერთეული.',['სამი ათეული და ოთხი ერთეული აარჩიე.'],'modelBuild')),
 ...screen(4,bank('match','modelBuild','g1-u10-3-number-to-model',410,'practice')),
 ...screen(5,bank('guided','modelTens','g1-u10-1-model-number',410,'practice'),bank('guided2','modelRead','g1-u10-2-model-to-number',411,'practice')),
 ...screen(6,bank('c1','modelTens','g1-u10-1-model-number',510),bank('c2','modelTens','g1-u10-1-round-tens',511),bank('c3','modelRead','g1-u10-2-model-to-number',510),bank('c4','modelBuild','g1-u10-3-number-to-model',510),bank('c5','modelBuild','g1-u10-3-complete-model',511)),
 ],['ათეული და ერთეული','მოდელი და რიცხვი']),
 make('g1-u19-l2','ვცვლი ათეულსა და ერთეულებს და ვპოულობ საჭირო რაოდენობას.',[
 ...screen(1,choice('read','explore','2 ათეული და 4 ერთეული რამდენია?', ['24','42','14'],0,'20 + 4 = 24.',['ერთი ათეული ათია.'],'modelExchange',{type:'quantity',tens:2,ones:4})),
 ...screen(2,explore('break','ათეულის დაშლა','დაშალე ერთი ათეული 10 ერთეულად. ჯამი არ იცვლება.',model(2,3))),
 ...screen(3,explore('exchange','ათის დაჯგუფება','ათი ერთეული ერთ ათეულად გადააჯგუფე.',model(1,10))),
 ...screen(4,q('target','practice','ააგე 26 ათეულებითა და ერთეულებით.',{type:'place-build',target:26,max:9,allowRegroup:false},'26 არის ორი ათეული და ექვსი ერთეული.',['ორი ათეული და ექვსი ერთეული აარჩიე.'],'modelQuantity')),
 ...screen(5,bank('g1','modelExchange','g1-u10-4-tens-to-ones',410,'practice'),bank('g2','modelQuantity','g1-u10-5-missing-to-next-ten',410,'practice')),
 ...screen(6,bank('c1','modelExchange','g1-u10-4-tens-to-ones',510),bank('c2','modelExchange','g1-u10-4-ones-to-tens',511),bank('c3','modelExchange','g1-u10-4-regroup',512),bank('c4','modelQuantity','g1-u10-5-missing-to-next-ten',510),bank('c5','modelQuantity','g1-u10-5-add-ones-to-tens',511)),
 ],['ათეულის დაშლა','დაჯგუფება','საჭირო რაოდენობა']),
 make('g1-u20-l1','ვაგრძელებ გამეორებად და მზარდ მიმდევრობებს.',[
 ...screen(1,choice('warm','explore','🔴 🔵 🔴 🔵 ... რა იქნება შემდეგ?', ['🔴','🔵','⭐'],0,'წითელი და ლურჯი მონაცვლეობს.',['პირველ ორ სიმბოლოს შეხედე.'],'patternRepeat')),
 ...screen(2,explore('repeat','გამეორებადი ნიმუში','დაასრულე გამეორებადი რიგი.',{tool:'pattern-shapes-lab',block:['🔴','🔵'],length:6})),
 ...screen(3,bank('rule','patternRepeat','g1-u11-1-fill-middle',410,'practice')),
 ...screen(4,explore('grow','მზარდი რიგი','შეადარე მეზობელი რიცხვები.',pattern)),
 ...screen(5,bank('guided','patternGrow','g1-u11-2-step-two',410,'practice')),
 ...screen(6,bank('c1','patternRepeat','g1-u11-1-alternate',510),bank('c2','patternRepeat','g1-u11-1-fill-middle',511),bank('c3','patternRepeat','g1-u11-1-three-cycle',512),bank('c4','patternGrow','g1-u11-2-step-one',510),bank('c5','patternGrow','g1-u11-2-step-two',511)),
 ],['გამეორება','ზრდა','მიმდევრობის გაგრძელება'],18),
 make('g1-u20-l2','ვპოულობ წესს და ვაგრძელებ რიცხვით მიმდევრობას.',[
 ...screen(1,choice('warm','explore','2, 4, 6 — რამდენით იზრდება?', ['1-ით','2-ით','3-ით'],1,'ყოველ ნაბიჯზე 2 ემატება.',['შეადარე 2 და 4.'],'patternRule')),
 ...screen(2,explore('sequence','მიმდევრობები','დააკვირდი ნაბიჯებს და შეავსე ადგილი.',pattern)),
 ...screen(3,bank('rule','patternRule','g1-u11-3-rule-rising',410,'practice')),
 ...screen(4,bank('next','patternNumbers','g1-u11-4-count-by-twos',410,'practice')),
 ...screen(5,bank('describe','patternRule','g1-u11-3-pick-rule',410,'practice'),bank('guided','patternNumbers','g1-u11-4-middle-hole',411,'practice')),
 ...screen(6,bank('c1','patternRule','g1-u11-3-rule-rising',510),bank('c2','patternRule','g1-u11-3-name-the-step',511),bank('c3','patternNumbers','g1-u11-4-count-by-twos',510),bank('c4','patternNumbers','g1-u11-4-count-by-fives',511),bank('c5','patternNumbers','g1-u11-4-middle-hole',512)),
 ],['წესის აღმოჩენა','რიცხვითი მიმდევრობა'],18),
 make('g1-u21-l1','ვარჩევ ბრტყელ და მოცულობით ფორმებს.',[
 ...screen(1,choice('warm','explore','ბურთი რომელ ფორმას ჰგავს?', ['სფეროს','სამკუთხედს','კვადრატს'],0,'ბურთი სფეროს ჰგავს.',['შეეხე ბურთს: ის მოცულობითია.'],'geometrySolid')),
 ...screen(2,explore('flat','ბრტყელი ფორმები','შეეხე ფიგურებს და დააკვირდი გვერდებსა და კუთხეებს.',{tool:'flat-lab',shapes:[{kind:'circle'},{kind:'triangle'},{kind:'square'},{kind:'rectangle'}]})),
 ...screen(3,explore('solids','მოცულობითი ფორმები','შეეხე ფორმას და მოაბრუნე მისი მოდელი.',{tool:'solid-shapes'}),bank('solid','geometrySolid','g1-u12-2-which-solid',410,'practice'),bank('object','geometrySolid','g1-u12-2-object-shape',411,'practice')),
 ...screen(4,explore('sort-models','ბრტყელი თუ მოცულობითი?','თითოეული ფორმისთვის აირჩიე ჯგუფი.',{tool:'foundation-shape-sort'}),choice('sort','practice','რომელი ფორმაა ბრტყელი?', ['კვადრატი','კუბი','სფერო'],0,'კვადრატი ბრტყელი ფიგურაა.',['კუბი და სფერო მოცულობითია.'],'geometryFlat')),
 ...screen(5,bank('match','geometrySolid','g1-u12-2-object-shape',510,'practice')),
 ...screen(6,bank('c1','geometryFlat','g1-u12-1-which-shape',510),bank('c2','geometryFlat','g1-u12-1-how-many-sides',511),bank('c3','geometryFlat','g1-u12-1-round-one',512),bank('c4','geometrySolid','g1-u12-2-which-solid',510),bank('c5','geometrySolid','g1-u12-2-object-shape',512)),
 ],['ბრტყელი ფორმები','მოცულობითი ფორმები']),
];
