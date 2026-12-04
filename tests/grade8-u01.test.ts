import {describe,it,expect} from 'vitest';
import {G8_U01_TEMPLATES} from '../src/practice/templates/g8-u01-real-numbers';
import {TEMPLATE_REGISTRY} from '../src/practice/templates/catalog';
import {generateFromTemplate} from '../src/practice/templates/generate';
import {generateBatch, regenerateFromId} from '../src/practice/generator';
import {startSession,submitAnswer} from '../src/practice/session';

const ref=(n:number)=>({grade:8 as const,topicId:'g8-real-numbers',subtopicId:`u01-${String(n).padStart(2,'0')}`});
const template=(n:number,t:number)=>G8_U01_TEMPLATES.find(x=>x.id===`g8-u01-${String(n).padStart(2,'0')}-q${t}`)!;
const answer=(q:ReturnType<typeof generateFromTemplate>,response:string)=>submitAnswer(startSession(ref(Number(q.subtopicId.slice(-2))),[q]),response)!.result.correct;

describe('Grade 8 real numbers',()=>{
 it('registers all 50 types, exactly five in each subtopic',()=>{
  expect(G8_U01_TEMPLATES).toHaveLength(50);
  for(let n=1;n<=10;n++){
   expect(TEMPLATE_REGISTRY.forSubtopic(ref(n))).toHaveLength(5);
   for(let t=1;t<=5;t++)expect(template(n,t)).toBeTruthy();
  }
 });
 it('generates valid and reproducible exercises from every type',()=>{
  for(const t of G8_U01_TEMPLATES)for(let seed=1;seed<=30;seed++){
   const q=generateFromTemplate(t,{seed});
   expect(q.prompt).not.toMatch(/\{\w+\}/);expect(q.explanation.length).toBeGreaterThan(0);
   expect(regenerateFromId(q.id)).toEqual(q);
   expect(answer(q,q.answer),`${t.id}/${seed}`).toBe(true);
   if(q.answerMode==='choice') {expect(q.options).toContain(q.answer);expect(new Set(q.options).size).toBe(q.options.length);}
   if(q.answerMode==='multi') {expect(q.answer.split(',').every(x=>q.options.includes(x.trim()))).toBe(true);}
  }
 });
 it('provides enough distinct variations for a full run in every subtopic',()=>{
  for(let n=1;n<=10;n++){
   const batch=generateBatch(ref(n),35,{seed:2026});
   expect(batch,`subtopic ${n}`).toHaveLength(35);
   expect(new Set(batch.map(q=>q.signature)).size).toBe(35);
  }
 });
 it('honors all integers from 17 through 24, and rejects values outside the interval',()=>{
  const q=generateFromTemplate(template(8,4),{seed:3});
  for(let n=17;n<=24;n++)expect(answer(q,String(n))).toBe(true);
  for(const n of [15,16,25,26,17.5])expect(answer(q,String(n))).toBe(false);
  expect(q.answerDisplay).toBe('17, 18, 19, 20, 21, 22, 23, 24');
 });
 it('accepts either ordering of equivalent 0.25 and 1/4 without accepting an incorrect order',()=>{
  let q:ReturnType<typeof generateFromTemplate>|undefined;
  for(let seed=0;seed<10000;seed++){const candidate=generateFromTemplate(template(2,1),{seed});if(candidate.orderItems?.includes('0.25')&&candidate.orderItems.includes('1/4')){q=candidate;break;}}
  expect(q).toBeDefined();const indices=q!.answer.split(',');const a=q!.orderItems!.indexOf('0.25')+1,b=q!.orderItems!.indexOf('1/4')+1;
  const swapped=indices.map(x=>Number(x)===a?String(b):Number(x)===b?String(a):x).join(',');
  expect(answer(q!,swapped)).toBe(true);expect(answer(q!,indices.slice().reverse().join(','))).toBe(false);
 });
 it('enforces complete multi-select sets and the matching task',()=>{
  for(const [n,t] of [[1,2],[5,3],[7,4],[10,4]]){const q=generateFromTemplate(template(n,t),{seed:1});expect(q.answerMode).toBe('multi');expect(answer(q,q.answer)).toBe(true);expect(answer(q,q.answer.split(',').slice(0,-1).join(','))).toBe(false);}
  const q=generateFromTemplate(template(6,4),{seed:1});expect(q.interaction?.kind).toBe('bins');expect(answer(q,'0,1,2')).toBe(true);expect(answer(q,'1,0,2')).toBe(false);
 });
});
