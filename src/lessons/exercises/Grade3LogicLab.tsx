import {useState} from 'react';
import './grade3-world-lab.css';

type Candidate={name:string;pass:boolean[];reasons:string[]};
type Mode='interval'|'clues'|'color'|'conditions'|'advanced'|'gaps';
const scenarios:Record<Exclude<Mode,'gaps'>,{intro:string;conditions:string[];candidates:Candidate[]}>= {
 // The number interval and divisibility structure follows bank U14 Q28.
 interval:{intro:'რომელი რიცხვია 18-სა და 23-ს შორის და იყოფა 5-ზე? შეამოწმე თითოეული პირობა.',conditions:['18-სა და 23-ს შორისაა','იყოფა 5-ზე'],candidates:[
  {name:'17',pass:[false,false],reasons:['17 საზღვრებს შორის არ არის.','17 არ იყოფა 5-ზე.']},
  {name:'19',pass:[true,false],reasons:['19 საზღვრებს შორისაა.','19 არ იყოფა 5-ზე.']},
  {name:'20',pass:[true,true],reasons:['20 საზღვრებს შორისაა.','20 იყოფა 5-ზე.']},
  {name:'22',pass:[true,false],reasons:['22 საზღვრებს შორისაა.','22 არ იყოფა 5-ზე.']},
  {name:'24',pass:[false,false],reasons:['24 საზღვრებს შორის არ არის.','24 არ იყოფა 5-ზე.']},
 ]},
 clues:{intro:'სამი ვარიანტიდან იპოვე რიცხვი, რომელიც ლუწია და 10-ზე მეტია.',conditions:['ლუწია','10-ზე მეტია'],candidates:[
  {name:'8',pass:[true,false],reasons:['8 ლუწია.','8 არ არის 10-ზე მეტი.']},
  {name:'11',pass:[false,true],reasons:['11 კენტია და არა ლუწი.','11 მეტია 10-ზე.']},
  {name:'12',pass:[true,true],reasons:['12 ლუწია.','12 მეტია 10-ზე.']},
 ]},
 // Based on U14 Q33: three colors, two excluded.
 color:{intro:'ანის მაისური წითელი, მწვანე ან ლურჯია. არ არის წითელი და არც მწვანე. გამორიცხე შეუსაბამო ფერები.',conditions:['არ არის წითელი','არ არის მწვანე'],candidates:[
  {name:'წითელი',pass:[false,true],reasons:['პირველი პირობით წითელი გამორიცხულია.','წითელი არ არის მწვანე.']},
  {name:'მწვანე',pass:[true,false],reasons:['მწვანე არ არის წითელი.','მეორე პირობით მწვანე გამორიცხულია.']},
  {name:'ლურჯი',pass:[true,true],reasons:['ლურჯი არ არის წითელი.','ლურჯი არ არის მწვანე.']},
 ]},
 conditions:{intro:'შეამოწმე თითოეული ბარათი: რიცხვი ლუწია და 30-ზე მეტია.',conditions:['ლუწია','30-ზე მეტია'],candidates:[
  {name:'28',pass:[true,false],reasons:['28 ლუწია.','28 არ არის 30-ზე მეტი.']},
  {name:'31',pass:[false,true],reasons:['31 კენტია.','31 მეტია 30-ზე.']},
  {name:'34',pass:[true,true],reasons:['34 ლუწია.','34 მეტია 30-ზე.']},
  {name:'37',pass:[false,true],reasons:['37 კენტია.','37 მეტია 30-ზე.']},
 ]},
 // Based on U14 Q46: compare a bound, parity and divisibility by five.
 advanced:{intro:'რომელი რიცხვია 35-ზე ნაკლები, ლუწი და იყოფა 5-ზე? თითოეული პირობა ცალკე შეამოწმე.',conditions:['35-ზე ნაკლებია','ლუწია','იყოფა 5-ზე'],candidates:[
  {name:'25',pass:[true,false,true],reasons:['25 ნაკლებია 35-ზე.','25 კენტია.','25 იყოფა 5-ზე.']},
  {name:'30',pass:[true,true,true],reasons:['30 ნაკლებია 35-ზე.','30 ლუწია.','30 იყოფა 5-ზე.']},
  {name:'32',pass:[true,true,false],reasons:['32 ნაკლებია 35-ზე.','32 ლუწია.','32 არ იყოფა 5-ზე.']},
  {name:'35',pass:[false,false,true],reasons:['35 არ არის 35-ზე ნაკლები.','35 კენტია.','35 იყოფა 5-ზე.']},
 ]},
};
export function Grade3LogicLab({mode}:{mode:Mode}) {
 const [condition,setCondition]=useState(0);const [removed,setRemoved]=useState<string[]>([]);const [message,setMessage]=useState('');const [hint,setHint]=useState(false);const [gaps,setGaps]=useState<number[]>([]);
 if(mode==='gaps')return <section className="g3-world"><p>სწორ ბილიკზე 5 ხეა. თითოეულ მეზობელ ხეს შორის მონიშნე შუალედი.</p><div className="g3-gap-row" role="group" aria-label="ხეები და შუალედები">{[0,1,2,3,4].map((i)=><span key={i}>🌳{i<4&&<button type="button" aria-label={`შუალედი ${i+1}`} aria-pressed={gaps.includes(i)} onClick={()=>setGaps(v=>v.includes(i)?v.filter(x=>x!==i):[...v,i])}>─</button>}</span>)}</div><p role="status">მონიშნულია {gaps.length} შუალედი. {gaps.length===4?'ხუთ ხეს შორის ოთხი შუალედია.':''}</p><button type="button" onClick={()=>setGaps([])}>თავიდან</button></section>;
 const task=scenarios[mode];
 const choose=(candidate:Candidate)=>{const passed=candidate.pass[condition];setMessage(`${candidate.name}: ${candidate.reasons[condition]} ${passed?'ამ პირობით არ გამოირიცხება.':'ეს ვარიანტი გამოირიცხა; სხვა პირობებიც შეამოწმე.'}`);if(!passed)setRemoved(v=>v.includes(candidate.name)?v:[...v,candidate.name]);};
 return <section className="g3-world"><p>{task.intro}</p><div role="group" aria-label="შესამოწმებელი პირობა">{task.conditions.map((s,i)=><button key={s} type="button" aria-pressed={condition===i} onClick={()=>{setCondition(i);setMessage('');}}>{i+1}. {s}</button>)}</div>
 {mode==='interval'&&<><button type="button" aria-expanded={hint} onClick={()=>setHint(v=>!v)}>მინიშნება: რიცხვითი ღერძი</button><div className="g3-timeline" role="img" aria-label={hint?'რიცხვითი ღერძი 17-დან 24-მდე; 18-სა და 23-ს შორისაა 19, 20, 21 და 22':'რიცხვითი ღერძი 17-დან 24-მდე'}>{[17,18,19,20,21,22,23,24].map(v=><span key={v} className={hint&&v>18&&v<23?'active':''}>{v}</span>)}</div></>}
 <p>შეეხე ვარიანტს: თუ არჩეულ პირობას არ აკმაყოფილებს, გამოირიცხება.</p><div role="group" aria-label="დარჩენილი ვარიანტები">{task.candidates.filter(c=>!removed.includes(c.name)).map(c=><button type="button" key={c.name} onClick={()=>choose(c)}>{c.name}</button>)}</div>
 <p role="status" aria-live="polite">{message||'აირჩიე პირობა და შეამოწმე ვარიანტი.'} დარჩა: {task.candidates.filter(c=>!removed.includes(c.name)).map(c=>c.name).join(', ')}.</p>{removed.length>0&&<div><p>გამორიცხულია — დასაბრუნებლად შეეხე:</p>{removed.map(x=><button type="button" key={x} onClick={()=>{setRemoved(v=>v.filter(a=>a!==x));setMessage(`${x} დაბრუნდა.`)}}>{x} ↩</button>)}</div>}<button type="button" onClick={()=>{setRemoved([]);setCondition(0);setMessage('');setHint(false)}}>თავიდან</button></section>;
}
