import {defineTemplate,type QuestionTemplate,type Vars} from './types';
const make=(id:string,spec:Omit<QuestionTemplate,'id'|'grade'|'topicId'|'unitId'|'subtopicId'>)=>defineTemplate({id:`g1-measure-${id}`,grade:1,topicId:'mdebareoba',unitId:'mdebareoba',subtopicId:'sigrzis-gazomva',...spec});
const v=(x:Vars,k:string)=>Number(x[k]);
export const G1_LENGTH_EXTRA:QuestionTemplate[]=[
 make('units',{prompt:'ფანქარი ფარავს {a} ერთნაირ კუბს. რამდენი კუბის სიგრძეა ფანქარი?',variables:{a:{kind:'int',min:3,max:9}},answer:x=>v(x,'a'),format:{kind:'integer',min:0},visual:x=>`ფანქარი: ${'▰ '.repeat(v(x,'a'))}\nკუბები: ${'□ '.repeat(v(x,'a'))}`,explanation:({answer})=>`ფანქარი ფარავს ${answer} ერთნაირ კუბს.`}),
 make('cm',{prompt:'სახაზავზე ფანქარი იწყება 0-დან და მთავრდება {a}-ზე. რამდენი სანტიმეტრია მისი სიგრძე?',variables:{a:{kind:'int',min:2,max:10}},answer:x=>v(x,'a'),format:{kind:'integer',min:0},explanation:({answer})=>`0-დან ${answer}-მდე სიგრძეა ${answer} სანტიმეტრი.`}),
 make('difference',{prompt:'ერთი ლენტი {a} სმ-ია, მეორე {b} სმ. რამდენი სანტიმეტრით გრძელია პირველი?',variables:{b:{kind:'int',min:2,max:5},d:{kind:'int',min:1,max:4},a:{kind:'choice',values:x=>[v(x,'b')+v(x,'d')]}},answer:x=>v(x,'d'),format:{kind:'integer',min:0},explanation:({vars,answer})=>`${vars.a} − ${vars.b} = ${answer} სმ.`}),
 make('unit-large',{prompt:'რომელი ერთეულით არის მოსახერხებელი {item}-ის სიგრძის გაზომვა?',variables:{item:{kind:'choice',values:['ოთახის','სკოლის ეზოს','დერეფნის']}},answer:()=> 'მეტრით',format:{kind:'text'},options:()=>['სანტიმეტრით','მეტრით'],optionCount:2,explanation:()=> 'დიდი მანძილის გასაზომად მეტრი მოხერხებულია.'}),
 make('unit',{prompt:'რომელი საზომი ერთეულით ჯობია {item}-ის სიგრძის გაზომვა?',variables:{item:{kind:'choice',values:['ფანქრის','საშლელის','კოვზის']}},answer:()=> 'სანტიმეტრით',format:{kind:'text'},options:()=>['სანტიმეტრით','მეტრით'],optionCount:2,explanation:()=> 'პატარა საგნის სიგრძის გასაზომად სანტიმეტრი მოხერხებულია.'}),
];
