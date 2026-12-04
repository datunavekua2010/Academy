import type { SupabaseClient } from '@supabase/supabase-js';
import { parseGrade1Finding, type Grade1Finding } from './grade1-diagnostic';

/** Diagnostic records are separate from ordinary exercise_attempts and carry no raw answer text. */
export async function saveGrade1Remote(client:SupabaseClient,studentId:string,finding:Grade1Finding):Promise<void> {
 const validated=parseGrade1Finding(finding);if(!studentId || !validated || validated.version!==2)throw new Error('Invalid diagnostic result');
 const diagnosticId=crypto.randomUUID();
 const {error}=await client.from('adaptive_diagnostic_results').insert({student_id:studentId,diagnostic_id:diagnosticId,grade:1,topic_id:validated.target.topicId,subunit_id:validated.target.subtopicId,result:validated});
 if(error)throw new Error('Diagnostic could not be saved');
}
export async function loadGrade1Remote(client:SupabaseClient,studentId:string):Promise<Grade1Finding|null> {
 if(!studentId)throw new Error('Missing student');
 const {data,error}=await client.from('adaptive_diagnostic_results').select('result').eq('student_id',studentId).eq('grade',1).order('created_at',{ascending:false}).limit(1).maybeSingle();
 if(error)throw new Error('Diagnostic unavailable');
 return data ? parseGrade1Finding(data.result) : null;
}
