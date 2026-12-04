import {expect,it,vi} from 'vitest';
import type {SupabaseClient} from '@supabase/supabase-js';
import {createAdaptiveState,resultAdaptive} from '../src/adaptive/grade1-adaptive';
import {GRADE1_PLANS} from '../src/adaptive/grade1-diagnostic';
import {loadGrade1Remote,saveGrade1Remote} from '../src/adaptive/grade1-remote';

it('writes only a validated result to the separate diagnostic table and reports backend failures',async()=>{
 const finding=resultAdaptive(createAdaptiveState({target:GRADE1_PLANS[0].targets[0],originalQuestionId:'example~42',originalCorrect:null})!)!;
 const insert=vi.fn(async()=>({error:null}));const from=vi.fn(()=>({insert}));const client={from} as unknown as SupabaseClient;
 await saveGrade1Remote(client,'student',finding);expect(from).toHaveBeenCalledWith('adaptive_diagnostic_results');expect(insert).toHaveBeenCalledOnce();expect(insert.mock.calls[0][0]).toMatchObject({student_id:'student',grade:1,result:finding});
 insert.mockResolvedValueOnce({error:{message:'offline'} as never});await expect(saveGrade1Remote(client,'student',finding)).rejects.toThrow();
 await expect(saveGrade1Remote(client,'student',{...finding,skill:'invented'})).rejects.toThrow();
});
it('rejects backend read errors and ignores malformed or unrelated results',async()=>{
 const maybeSingle=vi.fn(async()=>({data:{result:{version:99}},error:null}));
 const chain={select(){return this;},eq(){return this;},order(){return this;},limit(){return this;},maybeSingle};
 const client={from:()=>chain} as unknown as SupabaseClient;
 expect(await loadGrade1Remote(client,'student')).toBeNull();maybeSingle.mockResolvedValueOnce({data:null as never,error:{message:'offline'} as never});await expect(loadGrade1Remote(client,'student')).rejects.toThrow();
});
