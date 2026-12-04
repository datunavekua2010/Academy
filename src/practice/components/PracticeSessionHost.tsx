import {PracticeSnapshot, usePractice} from '../PracticeProvider';
import {PracticeSession} from './PracticeSession';

/** Both homework and practice retain the original runner while targeted practice is active. */
export function PracticeSessionHost(){
 const {session,suspendedSession,preview,clearSession,stop}=usePractice();
 if(!session)return null;
 const onExit=()=>preview || session.completed || session.diagnosticDone ? clearSession() : stop();
 return <>
  <div hidden={Boolean(suspendedSession)} inert={Boolean(suspendedSession)}>
   <PracticeSnapshot session={suspendedSession ?? session}><PracticeSession onExit={onExit}/></PracticeSnapshot>
  </div>
  {suspendedSession && <PracticeSession onExit={onExit}/>}
 </>;
}
