import {G7_U14_TEMPLATES} from '../../practice/templates/g7-u14-lines-circles';
import {G7_U15_TEMPLATES} from '../../practice/templates/g7-u15-triangles';
import {G7_U16_TEMPLATES} from '../../practice/templates/g7-u16-quadrilaterals';
import {G7_U08_TEMPLATES} from '../../practice/templates/g7-u08-proportion-percent';
import {G7_U09_TEMPLATES} from '../../practice/templates/g7-u09-multistep';
import {G7_U10_TEMPLATES} from '../../practice/templates/g7-u10-number-line';
import {G7_U11_TEMPLATES} from '../../practice/templates/g7-u11-data';
import {G7_U12_TEMPLATES} from '../../practice/templates/g7-u12-probability';
import {G7_U13_TEMPLATES} from '../../practice/templates/g7-u13-logic';
import {G7_U06_TEMPLATES} from '../../practice/templates/g7-u06-expressions';
import {G7_U07_TEMPLATES} from '../../practice/templates/g7-u07-equations';
import {G7_U01_TEMPLATES} from '../../practice/templates/g7-u01-numbers-ops';
import {G7_U02_TEMPLATES} from '../../practice/templates/g7-u02-comparing';
import {G7_U03_TEMPLATES} from '../../practice/templates/g7-u03-sets';
import {G7_U04_TEMPLATES} from '../../practice/templates/g7-u04-sequences';
import {G7_U05_TEMPLATES} from '../../practice/templates/g7-u05-powers-roots';
import {generateQuestion} from '../../practice/generator';
import {GRADE7_PRACTICE,type Grade7Skill} from '../grade7Foundations';
import type {QuestionActivity} from '../types';
export const G7_LESSON_TEMPLATES=[...G7_U01_TEMPLATES,...G7_U02_TEMPLATES,...G7_U03_TEMPLATES,...G7_U04_TEMPLATES,...G7_U05_TEMPLATES,...G7_U06_TEMPLATES,...G7_U07_TEMPLATES,...G7_U08_TEMPLATES,...G7_U09_TEMPLATES,...G7_U10_TEMPLATES,...G7_U11_TEMPLATES,...G7_U12_TEMPLATES,...G7_U13_TEMPLATES,...G7_U14_TEMPLATES,...G7_U15_TEMPLATES,...G7_U16_TEMPLATES];
const hints:Record<string,string>={g7U14:'ნახაზზე შეამოწმე მდებარეობა, კუთხის წვერო და რომელი სიგრძე ან რკალია მოცემული.',g7U15:'ამოიცანი შესაბამისი გვერდები, კუთხეები და გამოსაყენებელი თეორემის პირობები.',g7U16:'შეამოწმე გვერდების პარალელურობა, სიგრძეები და კუთხეები; გარეგნობა საკმარისი არ არის.',g7U08:'შეადარე ფარდობები ან ნამრავლი და დაადგინე, რომელი სიდიდეა საფუძველი.',g7U09:'გამოყავი მოცემული, ერთეულები და საძიებელი; შეადგინე შესაბამისი კავშირი.',g7U10:'დააკვირდი საზღვრების ჩართვას, კოორდინატების რიგსა და ნიშნებს.',g7U11:'გამოყავი მონაცემები, რაოდენობა და საჭირო გამოთვლა.',g7U12:'გამოავლინე შესაძლო და სასურველი შედეგები; შეამოწმე დამოუკიდებლობა და რიგი.',g7U13:'ყურადღებით შეამოწმე პირობა და დასკვნა, არა მხოლოდ მსგავსი ფორმულირება.',g7U01:'დააკვირდი ნიშნებს, რიცხვის წარმოდგენასა და მოქმედების წესს.',g7U02:'გამოთვალე ან ერთ ფორმაში წარმოადგინე ორივე მხარე და შეადარე.',g7U03:'გაითვალისწინე სიმრავლის ყველა განსხვავებული ელემენტი და ოპერაციის პირობა.',g7U04:'მეზობელი წევრები შეადარე და შეარჩიე შესაბამისი წესი.',g7U06:'ჩასმისას გამოიყენე ფრჩხილები; მსგავს წევრებსა და ნიშნებს ყურადღებით დააკვირდი.',g7U07:'თანაბარი მოქმედება შეასრულე ორივე მხარეს; უარყოფითზე გაყოფისას უტოლობის ნიშანი შეცვალე.',g7U05:'აირჩიე ხარისხის ან ფესვის სწორი წესი და შეამოწმე განსაზღვრის პირობები.'};
const diagnostics:Partial<Record<Grade7Skill,string>>={g7D_opposite:'g7-u01-q07',g7D_reciprocal:'g7-u01-q08',g7D_prime:'g7-u01-q49',g7D_gcd:'g7-u01-q51',g7D_lcm:'g7-u01-q52',g7D_difference:'g7-u03-q25',g7D_symmetric:'g7-u03-q27',g7D_geomRule:'g7-u04-q31',g7D_geomNth:'g7-u04-q33'};
export function bank7(skill:Grade7Skill,seed:number,stage:'practice'|'check',id:string,templateId?:string):QuestionActivity{
 const ref=GRADE7_PRACTICE[skill]; const template=templateId??diagnostics[skill]??G7_LESSON_TEMPLATES.find(t=>t.topicId===ref.topicId&&t.subtopicId===ref.subtopicId)?.id;
 if(!template)throw Error(`Missing template for ${skill}`);const item=generateQuestion(ref,seed,{templateId:template});
 if(!item||item.interaction||item.pictures?.length||item.clocks?.length||!item.options.includes(item.answer))throw Error(`Unsupported Grade 7 bank template ${template}`);
 const hint=hints[skill.slice(0,5)]??'განიხილე მოცემული პირობა ნაბიჯ-ნაბიჯ.';
 return {id,kind:'question',stage,prompt:item.prompt,response:{type:'choice',options:item.options.map((text,i)=>({id:String(i),text})),answer:String(item.options.indexOf(item.answer))},skill,explanation:item.explanation,hints:['განსაზღვრე, რა არის მოცემული და რა უნდა იპოვო.',hint],fallbackFeedback:hint,...(item.visual?{visual:{type:'bank-text' as const,text:item.visual}}:{}),sourceTemplateId:template,sourceSeed:seed};
}
