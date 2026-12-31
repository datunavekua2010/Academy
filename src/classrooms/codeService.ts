import type { SupabaseClient } from '@supabase/supabase-js';
import type { StudentCodeService, StudentJoinResult, TeacherCodeService } from './ClassroomCodeControls';

const CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function newCode(): string {
  const bytes = new Uint8Array(26);
  crypto.getRandomValues(bytes);
  let code = '';
  for (const byte of bytes) code += CODE_ALPHABET[byte & 31];
  return code;
}

async function codeDigest(code: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  return Array.from(new Uint8Array(bytes), value => value.toString(16).padStart(2, '0')).join('');
}

/** Calls signed-in RPCs; the browser never receives a service-role secret. */
export function classroomCodeServices(client: SupabaseClient | null, enabled: boolean): {teacher:TeacherCodeService; student:StudentCodeService} | null {
  if (!client || !enabled) return null;
  return {
    teacher: {
      status:async classroomId => {
        const {data,error}=await client.rpc('teacher_classroom_code_status',{p_classroom:classroomId});
        if (error || !Array.isArray(data) || data.length!==1) throw new Error('Status unavailable');
        const x=data[0] as Record<string,unknown>;
        if (!(x.capacity===null || (Number.isSafeInteger(x.capacity) && (x.capacity as number)>0)) || !Number.isSafeInteger(x.active_students) || (x.active_students as number)<0 || typeof x.needs_membership_review !== 'boolean' || !(x.code_expires_at===null || (typeof x.code_expires_at==='string' && Number.isFinite(Date.parse(x.code_expires_at))))) throw new Error('Invalid status');
        return {capacity:x.capacity as number | null,activeStudents:x.active_students as number,needsReview:x.needs_membership_review as boolean,expiresAt:x.code_expires_at as string | null};
      },
      create:async input => {
        const code=newCode();
        const digest=await codeDigest(code);
        const {data,error}=await client.rpc('teacher_classroom_code_create',{
          p_classroom:input.classroomId,p_revision:input.revision,p_expiry_date:input.expiresOn,p_capacity:input.capacity,p_code_digest:digest,
        });
        if (error || data!==true) throw new Error('Operation failed');
        return {code};
      },
      revoke:async classroomId => {
        const {data,error}=await client.rpc('teacher_classroom_code_revoke',{p_classroom:classroomId});
        if (error || data!==true) throw new Error('Operation failed');
      },
      requests:async classroomId => {
        const {data,error}=await client.rpc('teacher_classroom_join_requests',{p_classroom:classroomId});
        if (error || !Array.isArray(data)) throw new Error('Requests unavailable');
        return data.map((row: unknown) => {
          if (!row || typeof row!=='object' || Array.isArray(row)) throw new Error('Invalid requests');
          const x=row as Record<string,unknown>;
          if (typeof x.request_id!=='string' || typeof x.student_id!=='string' || typeof x.display_name!=='string' || typeof x.requested_at!=='string' || !Number.isFinite(Date.parse(x.requested_at))) throw new Error('Invalid requests');
          return {id:x.request_id,studentId:x.student_id,name:x.display_name,requestedAt:x.requested_at};
        });
      },
      lessonStatus:async classroomId => {
        const {data,error}=await client.rpc('teacher_lesson_status',{p_classroom:classroomId});
        if (error || !Array.isArray(data) || data.length!==1) throw new Error('Lesson status unavailable');
        const x=data[0] as Record<string,unknown>;
        const validDate=(value:unknown)=>typeof value==='string' && Number.isFinite(Date.parse(value));
        if (typeof x.active!=='boolean' || !Number.isSafeInteger(x.joined) || (x.joined as number)<0) throw new Error('Invalid lesson status');
        if (x.active) {
          if (typeof x.code!=='string' || !/^[A-Z2-9]{6}$/.test(x.code) || !validDate(x.started_at) || !validDate(x.ends_at)) throw new Error('Invalid lesson status');
          return {active:true,code:x.code,startedAt:x.started_at as string,endsAt:x.ends_at as string,joined:x.joined as number};
        }
        return {active:false,code:null,startedAt:null,endsAt:null,joined:x.joined as number};
      },
      lessonStart:async classroomId => {
        const {data,error}=await client.rpc('teacher_lesson_start',{p_classroom:classroomId});
        if (error || !Array.isArray(data) || data.length!==1) throw new Error('Operation failed');
        const x=data[0] as Record<string,unknown>;
        if (typeof x.code!=='string' || !/^[A-Z2-9]{6}$/.test(x.code) || typeof x.started_at!=='string' || !Number.isFinite(Date.parse(x.started_at)) || typeof x.ends_at!=='string' || !Number.isFinite(Date.parse(x.ends_at))) throw new Error('Invalid lesson');
        return {code:x.code,startedAt:x.started_at,endsAt:x.ends_at};
      },
      lessonEnd:async classroomId => {
        const {data,error}=await client.rpc('teacher_lesson_end',{p_classroom:classroomId});
        if (error || data!==true) throw new Error('Operation failed');
      },
      decide:async (requestId,approve) => {
        const {data,error}=await client.rpc('teacher_classroom_join_request_decide',{p_request:requestId,p_approve:approve});
        if (error || data!==true) throw new Error('Operation failed');
      },
    },
    student: {
      join:async code => {
        const normalized=code.replace(/[ -]/g,'').toUpperCase();
        if (!/^[A-Z2-7]{26}$/.test(normalized)) throw new Error('Invalid code');
        const digest=await codeDigest(normalized);
        const {data,error}=await client.rpc('student_classroom_join_request',{p_code_digest:digest});
        if (error || (data!=='requested' && data!=='pending' && data!=='member')) throw new Error('Operation failed');
        return data as StudentJoinResult;
      },
    },
  };
}
