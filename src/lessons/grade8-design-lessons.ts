import type {ExplainActivity, Lesson, QuestionActivity} from './types';
import {FIRST_G8_PAGES} from './grade8-first-design';
import {GRADE8_DESIGNS} from './grade8-design-data';
import {grade8DetailedExplanation} from './grade8-detailed-explanations';

/** Keep the public content registry consistent with the screen-based player.
 * Questions paired with explanations share that screen and are formative.
 * The dedicated Grade 8 player provides ungraded retries and exploratory labs. */
export function withGrade8Design(base:Lesson):Lesson {
 const other=GRADE8_DESIGNS[base.id];
 if (!other && base.id!=='g8-u01-l1') return base;
 const pages=other?.pages ?? FIRST_G8_PAGES;
 const diagnostic=other?.diagnostic ?? {
  prompt:'რომელი რიცხვი ვერ ჩაიწერება ორი მთელი რიცხვის წილადად?',
  options:['0,75','−4','√2','0,333…'],answer:2,
  feedback:['0,75 = 3/4, ამიტომ რაციონალურია.','−4 = −4/1, ამიტომ რაციონალურია.','√2 ირაციონალურია.','0,333… = 1/3, ამიტომ რაციონალურია.'],
 };
 const opening:QuestionActivity={id:'diagnostic',kind:'question',stage:'challenge',screen:1,title:'საწყისი კითხვა',prompt:diagnostic.prompt,response:{type:'choice',options:diagnostic.options.map((text,i)=>({id:String(i),text})),answer:String(diagnostic.answer)},hints:[],explanation:diagnostic.feedback[diagnostic.answer],fallbackFeedback:'ეს საწყისი კითხვა არ ფასდება.'};
 const activities=pages.flatMap((page,index):Array<ExplainActivity|QuestionActivity>=>[
  {id:`explain-${index+1}`,kind:'explain',stage:'understand',screen:index+2,title:page.title,prompt:[page.text,...(grade8DetailedExplanation(base.id,index)??[]),page.example].join(' '),blocks:[]},
  {id:`formative-${index+1}`,kind:'question',stage:'practice',screen:index+2,title:'გაგების შემოწმება',prompt:page.check.prompt,response:{type:'choice',options:page.check.options.map((text,i)=>({id:String(i),text})),answer:String(page.check.answer)},hints:[page.hint],explanation:page.check.explanation,fallbackFeedback:page.check.explanation},
 ]);
 return {...base,activities:[opening,...activities],screenCount:10,completion:{minCheckCorrect:0}};
}
