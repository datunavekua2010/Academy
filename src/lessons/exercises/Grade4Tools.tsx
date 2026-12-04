import {useState} from 'react';
import {monthGrid,weekdayName,WEEKDAY_SHORT} from './CalendarGeometry';

type Mode='roman-match'|'calendar'|'written-multiply'|'pyramid';
export function Grade4Tools({mode}:{mode:Mode}){
 if(mode==='roman-match')return <RomanMatch/>;
 if(mode==='calendar')return <Calendar/>;
 if(mode==='written-multiply')return <WrittenMultiply/>;
 return <Pyramid/>;
}
function RomanMatch(){
 const rows=[['XII',12],['XIX',19],['XXIV',24]] as const;
 const [selected,setSelected]=useState<number|null>(null);const [done,setDone]=useState<number[]>([]);const [note,setNote]=useState('შეეხე ჩანაწერს, შემდეგ შესაბამის რიცხვს.');
 return <section className="lab"><p>I = 1, V = 5, X = 10; პატარა სიმბოლო დიდის წინ ნიშნავს გამოკლებას.</p><div role="group" aria-label="რომაული ჩანაწერები">{rows.map(([symbol],i)=><button className="btn btn-ghost" key={symbol} disabled={done.includes(i)} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{symbol}</button>)}</div><div role="group" aria-label="რიცხვები">{[24,12,19].map(n=><button className="btn btn-ghost" key={n} disabled={selected===null||done.some(i=>rows[i][1]===n)} onClick={()=>{if(selected!==null&&rows[selected][1]===n){setDone(d=>[...d,selected]);setNote(`${rows[selected][0]} = ${n}. სწორია!`);setSelected(null);}else setNote('კიდევ სცადე: X ათია, I ერთია; IV არის 5 − 1.');}}>{n}</button>)}</div>{selected!==null && note.startsWith('კიდევ') && <p>შეადარე სიმბოლოები: {rows[selected][0].split('').map((symbol,i)=><mark key={i}>{symbol}</mark>)}</p>}<p role="status" aria-live="polite">{done.length===3?'ყველა წყვილი სწორად შეუსაბამე!':note}</p><button className="btn btn-ghost" onClick={()=>{setDone([]);setSelected(null);setNote('შეეხე ჩანაწერს, შემდეგ შესაბამის რიცხვს.')}}>თავიდან</button></section>;
}
function Calendar(){
 const [day,setDay]=useState<number|null>(null);const weeks=monthGrid(2028,5);
 return <section className="lab"><p>მაისი 2028: შეეხე 12 მაისს. შემდეგ იპოვე 3 დღის შემდეგი თარიღი.</p><div style={{overflowX:'auto'}}><table aria-label="2028 წლის მაისის კალენდარი"><thead><tr>{Array.from({length:7},(_,i)=><th key={i} scope="col" aria-label={weekdayName(i)}>{WEEKDAY_SHORT[i]}</th>)}</tr></thead><tbody>{weeks.map((week,i)=><tr key={i}>{week.map((d,j)=><td key={j}>{d?.month===5&&<button className="btn btn-ghost btn-small" aria-pressed={day===d.day} aria-label={`${d.day} მაისი`} onClick={()=>setDay(d.day)}>{d.day}</button>}</td>)}</tr>)}</tbody></table></div><p role="status" aria-live="polite">{day===null?'მონიშნე თარიღი.':day===12?'12 მაისიდან სამი დღეა 13, 14, 15.':day===15?'15 მაისი 12 მაისიდან სამი დღით გვიანაა.':`მონიშნულია ${day} მაისი. თვლა 12-ის შემდეგ დაიწყე.`}</p></section>;
}
function WrittenMultiply(){
 const steps=[{label:'24 × 3: ერთეულების ნაწილობრივი ნამრავლი',answer:12,hint:'4 × 3: ერთეულების ნამრავლი შეამოწმე.'},{label:'24 × 3: ათეულების ნაწილობრივი ნამრავლი',answer:60,hint:'20 × 3: სამი ოცეული რამდენია?'},{label:'24 × 3: ჯამი',answer:72,hint:'12-ს დაუმატე 60.'},{label:'24 × 20: ათეულების მწკრივი',answer:480,hint:'24 × 2 = 48; ორი ათეულია, არა ორი ერთეული.'},{label:'24 × 23: საბოლოო ნამრავლი',answer:552,hint:'72 და 480 შეკრიბე, თანრიგები გაასწორე.'}];
 const [index,setIndex]=useState(0);const [value,setValue]=useState('');const [note,setNote]=useState('');const step=steps[index];
 return <section className="lab"><p>24 × 23 = 24 × 3 + 24 × 20. ათეულების ნაწილობრივი ნამრავლი ათეულების თანრიგიდან იწყება.</p><pre aria-label="ნაწილობრივი ნამრავლების განლაგება">{`   24\n×  23\n─────\n${index>=3?'   72':'    ?'}  ← 24 × 3\n${index>=4?'  480':'    ?'}  ← 24 × 20\n─────\n${index>=5?'  552':'    ?'}`}</pre>{index<steps.length&&<><label>{step.label} <input aria-label={step.label} inputMode="numeric" value={value} onChange={e=>setValue(e.target.value.replace(/\D/g,''))}/></label><button className="btn btn-ghost" onClick={()=>{if(!value){setNote('ჯერ ჩაწერე პასუხი.');return;}if(Number(value)===step.answer){setIndex(i=>i+1);setValue('');setNote('სწორია!');}else setNote(`კიდევ სცადე. ${step.hint}`);}}>შეამოწმე ნაბიჯი</button></>}<p role="status" aria-live="polite">{index===steps.length?'ნაწილობრივი ნამრავლები სწორად შეავსე!':note}</p><button className="btn btn-ghost" onClick={()=>{setIndex(0);setValue('');setNote('');}}>თავიდან</button></section>;
}
function Pyramid(){
 const [value,setValue]=useState('');const [note,setNote]=useState('');return <section className="lab"><p>ზედა უჯრა ქვემოთ მდგომი მეზობელი ორი უჯრის ჯამია.</p><pre aria-label="რიცხვითი პირამიდა">{'     ?\n   7   9\n  3  4  5'}</pre><label>ზედა უჯრა <input inputMode="numeric" value={value} onChange={e=>setValue(e.target.value.replace(/\D/g,''))}/></label><button className="btn btn-ghost" onClick={()=>setNote(!value?'ჩაწერე რიცხვი.':Number(value)===16?'სწორია: 7 + 9 = 16.':'კიდევ სცადე: ზედა უჯრის ქვემოთ 7 და 9 დგას.')}>შეამოწმე</button><p role="status" aria-live="polite">{note}</p></section>;
}
