import { afterEach, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { classroomCodeServices } from '../src/classrooms/codeService';
afterEach(()=>vi.unstubAllGlobals());
const digest=(value:string)=>createHash('sha256').update(value).digest('hex');
const makeClient=(rpc:ReturnType<typeof vi.fn>)=>({rpc} as unknown as SupabaseClient);
it('is disabled without an enabled connected client',()=>{
 const client=makeClient(vi.fn());
 expect(classroomCodeServices(null,true)).toBeNull(); expect(classroomCodeServices(client,false)).toBeNull();
});
it('submits only the normalized code digest through the student RPC and reports the request state',async()=>{
 const rpc=vi.fn(async()=>({data:'requested',error:null}));
 const service=classroomCodeServices(makeClient(rpc),true)!;
 expect(await service.student.join('abcde-fghij-klmno-pqrst-uvwxyz')).toBe('requested');
 expect(rpc).toHaveBeenCalledWith('student_classroom_join_request',{p_code_digest:digest('ABCDEFGHIJKLMNOPQRSTUVWXYZ')});
 rpc.mockResolvedValueOnce({data:'pending',error:null});
 expect(await service.student.join('ABCDEFGHIJKLMNOPQRSTUVWXYZ')).toBe('pending');
 rpc.mockResolvedValueOnce({data:'member',error:null});
 expect(await service.student.join('ABCDEFGHIJKLMNOPQRSTUVWXYZ')).toBe('member');
 await expect(service.student.join('not-a-code')).rejects.toThrow();
 rpc.mockResolvedValueOnce({data:'unexpected',error:null});
 await expect(service.student.join('ABCDEFGHIJKLMNOPQRSTUVWXYZ')).rejects.toThrow();
 rpc.mockResolvedValueOnce({data:null,error:{message:'denied'}});
 await expect(service.student.join('ABCDEFGHIJKLMNOPQRSTUVWXYZ')).rejects.toThrow();
 expect(rpc).toHaveBeenCalledTimes(5);
});
it('creates and revokes classroom codes through teacher RPCs with a hashed code',async()=>{
 const rpc=vi.fn(async()=>({data:true,error:null}));
 const service=classroomCodeServices(makeClient(rpc),true)!;
 const {code}=await service.teacher.create({classroomId:'class-id',revision:4,expiresOn:'2027-01-01',capacity:15});
 expect(code).toMatch(/^[A-Z2-7]{26}$/);
 expect(rpc).toHaveBeenCalledWith('teacher_classroom_code_create',{
  p_classroom:'class-id',p_revision:4,p_expiry_date:'2027-01-01',p_capacity:15,p_code_digest:digest(code),
 });
 await service.teacher.revoke('class-id');
 expect(rpc).toHaveBeenCalledWith('teacher_classroom_code_revoke',{p_classroom:'class-id'});
 rpc.mockResolvedValueOnce({data:false,error:null});
 await expect(service.teacher.revoke('class-id')).rejects.toThrow();
 rpc.mockResolvedValueOnce({data:null,error:{message:'denied'}});
 await expect(service.teacher.create({classroomId:'class-id',revision:4,expiresOn:'2027-01-01',capacity:15})).rejects.toThrow();
});
it('lists and decides join requests through validated teacher RPCs',async()=>{
 const rpc=vi.fn(async()=>({data:[{request_id:'req-1',student_id:'student-1',display_name:'ნინო',requested_at:'2027-03-05T10:00:00Z'}],error:null}));
 const service=classroomCodeServices(makeClient(rpc),true)!;
 expect(await service.teacher.requests('class-id')).toEqual([{id:'req-1',studentId:'student-1',name:'ნინო',requestedAt:'2027-03-05T10:00:00Z'}]);
 expect(rpc).toHaveBeenCalledWith('teacher_classroom_join_requests',{p_classroom:'class-id'});
 rpc.mockResolvedValueOnce({data:true,error:null});
 await service.teacher.decide('req-1',true);
 expect(rpc).toHaveBeenCalledWith('teacher_classroom_join_request_decide',{p_request:'req-1',p_approve:true});
 rpc.mockResolvedValueOnce({data:false,error:null});
 await expect(service.teacher.decide('req-1',false)).rejects.toThrow();
 rpc.mockResolvedValueOnce({data:[{request_id:'req-1',student_id:'student-1',display_name:'ნინო',requested_at:'not-a-date'}],error:null});
 await expect(service.teacher.requests('class-id')).rejects.toThrow();
 rpc.mockResolvedValueOnce({data:null,error:{message:'denied'}});
 await expect(service.teacher.requests('class-id')).rejects.toThrow();
});
it('reads only scoped code status and rejects malformed or unauthorized responses',async()=>{
 const rpc=vi.fn(async()=>({data:[{capacity:5,active_students:2,needs_membership_review:false,code_expires_at:'2027-01-02T00:00:00Z'}],error:null}));
 const connected=makeClient(rpc);
 expect(await classroomCodeServices(connected,true)!.teacher.status('class-id')).toEqual({capacity:5,activeStudents:2,needsReview:false,expiresAt:'2027-01-02T00:00:00Z'});
 expect(rpc).toHaveBeenCalledWith('teacher_classroom_code_status',{p_classroom:'class-id'});
 rpc.mockResolvedValueOnce({data:[{capacity:5,active_students:-1,needs_membership_review:false,code_expires_at:null}],error:null});
 await expect(classroomCodeServices(connected,true)!.teacher.status('class-id')).rejects.toThrow();
});
