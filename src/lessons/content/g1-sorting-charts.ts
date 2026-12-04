import {choice,explore,lesson,welcome} from './g1-foundation-helpers';
import {bank,screen} from './g1-counting-helpers';
import type {Lesson,SortObjSpec} from '../types';
const objects:SortObjSpec[]=[
 {id:'red-circle',colour:'red',kind:'circle',size:'small',label:'წითელი წრე'},
 {id:'red-square',colour:'red',kind:'square',size:'large',label:'წითელი კვადრატი'},
 {id:'blue-circle',colour:'blue',kind:'circle',size:'large',label:'ლურჯი წრე'},
 {id:'blue-square',colour:'blue',kind:'square',size:'small',label:'ლურჯი კვადრატი'},
];
const q=(id:string,prompt:string,opts:string[],right:number,explanation:string)=>choice(id,'practice',prompt,opts,right,explanation,['შეხედე ფერს და ფორმას; ორივე პირობა შეამოწმე.'],'sortAttributes');
export const g1SortingCharts:Lesson[]=[
 {...lesson('g1-u10-l1','ვაჯგუფებ საგნებს ერთი და ორი ნიშნის მიხედვით და ვპოულობ გადაკვეთას.',[
  ...screen(1,welcome('გამარჯობა!','დავაჯგუფოთ საგნები.'),q('warm','წითელი წრე და წითელი კვადრატი რით ჰგავს ერთმანეთს?',['ფერით','ფორმით','არცერთით'],0,'ორივე წითელია, თუმცა მათი ფორმები განსხვავდება.')),
  ...screen(2,explore('one','ერთი ნიშანი','შეეხე საგანს და შემდეგ მის ჯგუფს; სცადე ფერისა და ფორმის მიხედვით.',{tool:'sort-lab',objects,attrs:['colour','kind']}),q('rule','რა ნიშნით დავაჯგუფებთ წრეებს და კვადრატებს?',['ფორმით','ფერით'],0,'წრე და კვადრატი ფორმებია.')),
  ...screen(3,explore('two','ორი ნიშანი','გაანაწილე საგნები ცხრილში ფერისა და ფორმის მიხედვით.',{tool:'grid-lab',objects,rowAttr:'colour',colAttr:'kind',rows:['red','blue'],cols:['circle','square']}),q('two-rule','სად უნდა მოთავსდეს ლურჯი წრე?',['ლურჯისა და წრის გადაკვეთაზე','წითელისა და კვადრატის გადაკვეთაზე'],0,'ლურჯი წრე ორივე პირობას აკმაყოფილებს.')),
  ...screen(4,explore('venn','გადამკვეთი ჯგუფები','დაალაგე საგნები; ორივე პირობის მქონე საგანი შუაშია.',{tool:'venn-lab',objects,pairs:[{leftAttr:'colour',leftValue:'red',rightAttr:'kind',rightValue:'circle'}]}),q('both','რომელია ერთდროულად წითელი და წრე?',['წითელი წრე','ლურჯი წრე','წითელი კვადრატი'],0,'მხოლოდ წითელი წრე აკმაყოფილებს ორივე პირობას.')),
  ...screen(5,q('neither','რომელი საგანი არ არის არც წითელი და არც წრე?',['ლურჯი კვადრატი','წითელი კვადრატი','ლურჯი წრე'],0,'ლურჯი კვადრატი არც წითელია და არც წრე.')),
  ...screen(6,bank('c1','sortAttributes','g1-sort-chart-one-attribute',510),bank('c2','sortAttributes','g1-sort-chart-both-attributes',511),bank('c3','sortAttributes','g1-sort-chart-different',512),bank('c4','sortAttributes','g1-sort-chart-both-attributes',513)),
 ],3,['ერთი და ორი ნიშანი','გადაკვეთა']),screenCount:7,minutes:20,nextPreview:{label:'სურათებიანი ცხრილები',lessonId:'g1-u10-l2'}},
 {...lesson('g1-u10-l2','ვკითხულობ და ვქმნი სურათებიან ცხრილს; ვადარებ რაოდენობებს.',[
  ...screen(1,welcome('გამარჯობა!','წაიკითხე სურათებიანი ცხრილი.'),choice('warm','explore','ვაშლი: ●●●; ბურთი: ●●. რომელი მეტია?',['ვაშლი','ბურთი','ტოლია'],0,'3 ვაშლი მეტია 2 ბურთზე.',['დაითვალე ორივე მწკრივი.'],'pictureCharts')),
  ...screen(2,explore('chart','დაათვალიერე ცხრილი','დაამატე ან წაშალე ნიშნები და დაითვალე თითოეული მწკრივი.',{tool:'chart-lab',glyph:'ball',labels:['წითელი','ლურჯი'],target:[3,2]})),
  ...screen(3,bank('read','pictureCharts','g1-sort-chart-count-row',410,'practice')),
  ...screen(4,bank('compare','pictureCharts','g1-sort-chart-compare-rows',411,'practice')),
  ...screen(5,explore('build','ააგე სურათებიანი ცხრილი','შეავსე სამი წითელი და ორი ლურჯი ნიშანი.',{tool:'chart-lab',glyph:'ball',labels:['წითელი','ლურჯი'],target:[3,2]}),bank('total','pictureCharts','g1-sort-chart-row-total',412,'practice')),
  ...screen(6,bank('c1','pictureCharts','g1-sort-chart-count-row',510),bank('c2','pictureCharts','g1-sort-chart-compare-rows',511),bank('c3','pictureCharts','g1-sort-chart-row-total',512),bank('c4','pictureCharts','g1-sort-chart-count-row',513)),
 ],3,['ცხრილის კითხვა','რაოდენობების შედარება']),screenCount:7,minutes:20},
];
