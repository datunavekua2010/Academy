import {useState} from 'react';

type Mode='product-grid'|'divide-single'|'divide-two'|'guess'|'story'|'equation'|'order';
export function Grade4NextTools({mode}:{mode:Mode}){
 if(mode==='product-grid')return <ProductGrid/>;
 if(mode==='order')return <OrderSteps/>;
 if(mode==='divide-single')return <Steps key={mode} title="725 ÷ 4" steps={[
  {ask:'7 ასეული ÷ 4: განაყოფის ასეულების ციფრი',answer:1,hint:'რამდენჯერ თავსდება 4 შვიდში?',done:'7 − 4 = 3 ასეული რჩება.'},
  {ask:'ჩამოვიტანეთ 2: 32 ÷ 4',answer:8,hint:'რომელი რიცხვი გამრავლებული 4-ზე უდრის 32-ს?',done:'32 − 32 = 0; შემდეგ ჩამოვიტანოთ 5.'},
  {ask:'5 ÷ 4: განაყოფის ერთეულების ციფრი',answer:1,hint:'რამდენჯერ თავსდება 4 ხუთში?',done:'5 − 4 = 1: განაყოფია 181, ნაშთი 1. შემოწმება: 4 × 181 + 1 = 725.'},
 ]} />;
 if(mode==='divide-two')return <Steps key={mode} title="864 ÷ 24" steps={[
  {ask:'რამდენჯერ თავსდება 24 რიცხვში 86?',answer:3,hint:'შეადარე 24 × 3 და 24 × 4 რიცხვ 86-ს.',done:'86 − 72 = 14; ჩამოვიტანოთ 4 და მივიღებთ 144-ს.'},
  {ask:'144 ÷ 24',answer:6,hint:'გამოიყენე 24-ის გამრავლების ფაქტები.',done:'24 × 6 = 144; ნაშთი ნულია. განაყოფია 36.'},
 ]}/>;
 if(mode==='story')return <Steps key={mode} title="იყო 36 წიგნი, დაამატეს 24, შემდეგ 15 წაიღეს. რამდენი დარჩა?" steps={[
  {ask:'ჯერ: 36 + 24',answer:60,hint:'ჯერ არსებული და დამატებული წიგნები გააერთიანე.',done:'დამატების შემდეგ 60 წიგნია.'},
  {ask:'შემდეგ: 60 − 15',answer:45,hint:'დამატების შემდეგ მიღებულ რაოდენობას გამოაკელი წაღებული.',done:'დარჩა 45 წიგნი.'},
 ]}/>;
 if(mode==='equation')return <Steps key={mode} title="ამოხსენი 3x + 7 = 31" steps={[
  {ask:'ორივე მხარეს 7-ის გამოკლების შემდეგ: 3x = ?',answer:24,hint:'31-ს გამოაკელი 7.',done:'3x = 24.'},
  {ask:'გაყავი ორივე მხარე 3-ზე: x = ?',answer:8,hint:'24 ÷ 3 გამოთვალე.',done:'x = 8; შემოწმება: 3 × 8 + 7 = 31.'},
 ]}/>;
 return <Guess/>;
}
function Steps({title,steps}:{title:string;steps:{ask:string;answer:number;hint:string;done:string}[]}){
 const [idx,setIdx]=useState(0);const [value,setValue]=useState('');const [note,setNote]=useState('');const active=steps[idx];
 return <section className="lab"><p><strong>{title}</strong></p><ol>{steps.slice(0,idx).map((s,i)=><li key={i}>{s.done}</li>)}</ol>{active&&<><label>{active.ask} <input aria-label={active.ask} inputMode="numeric" value={value} onChange={e=>setValue(e.target.value.replace(/\D/g,''))}/></label> <button type="button" className="btn btn-ghost" onClick={()=>{if(!value){setNote('ჯერ ჩაწერე პასუხი.');return;}if(Number(value)===active.answer){setIdx(i=>i+1);setValue('');setNote('სწორია!');}else setNote(`კიდევ სცადე. ${active.hint}`);}}>შეამოწმე ნაბიჯი</button></>}<p role="status" aria-live="polite">{idx===steps.length?'ყველა ნაბიჯი შეასრულე!':note}</p><button type="button" className="btn btn-ghost" onClick={()=>{setIdx(0);setValue('');setNote('');}}>თავიდან</button></section>;
}
function ProductGrid(){
 const rows=[3,4],cols=[2,3,4];const [selected,setSelected]=useState<[number,number]|null>(null);const [done,setDone]=useState<string[]>([]);const [note,setNote]=useState('შეეხე უჯრას, შემდეგ აირჩიე ნამრავლი.');const [hint,setHint]=useState(false);
 return <section className="lab"><p>აირჩიე უჯრა და შემდეგ შესაფერისი ნამრავლი.</p><table aria-label="გამრავლების ცხრილი"><thead><tr><th>×</th>{cols.map((n,j)=><th key={n} scope="col" style={hint&&selected?.[1]===j?{background:'#ffdf94'}:undefined}>{n}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={r}><th scope="row" style={hint&&selected?.[0]===i?{background:'#ffdf94'}:undefined}>{r}</th>{cols.map((col,j)=>{const key=`${i}-${j}`,correct=done.includes(key);return <td key={col}><button className="btn btn-ghost" type="button" aria-label={`${r} × ${col}`} aria-pressed={selected?.[0]===i&&selected?.[1]===j} disabled={correct} onClick={()=>{setSelected([i,j]);setHint(false);}}>{correct?r*col:'?'}</button></td>})}</tr>)}</tbody></table><div role="group" aria-label="ნამრავლები">{[6,8,9,12,16].map(n=><button type="button" className="btn btn-ghost" key={n} disabled={!selected} onClick={()=>{if(!selected)return;const [i,j]=selected;if(rows[i]*cols[j]===n){setDone(d=>[...d,`${i}-${j}`]);setSelected(null);setHint(false);setNote('სწორია!');}else {setHint(true);setNote('კიდევ სცადე: შეამოწმე მონიშნული მწკრივი და სვეტი.');}}}>{n}</button>)}</div><button type="button" className="btn btn-ghost" disabled={!selected} onClick={()=>setHint(true)}>მწკრივისა და სვეტის მინიშნება</button><p role="status" aria-live="polite">{done.length===6?'ცხრილი სწორად შეავსე!':note}</p><button type="button" className="btn btn-ghost" onClick={()=>{setDone([]);setSelected(null);setHint(false);setNote('შეეხე უჯრას, შემდეგ აირჩიე ნამრავლი.');}}>თავიდან</button></section>;
}
function Guess(){
 const [tried,setTried]=useState<number[]>([]);const candidates=[21,22,24,26,27,28];
 const feedback=(n:number)=>n%2!==0?'კენტია — ლუწი უნდა იყოს.':n%3!==0?'ლუწია, მაგრამ 3-ზე უნაშთოდ არ იყოფა.':'ორივე პირობას აკმაყოფილებს!';
 return <section className="lab"><p>20-ზე მეტი და 30-ზე ნაკლები რიცხვი ლუწია და იყოფა 3-ზე. სცადე ვარიანტი, შემდეგ ორივე პირობა შეამოწმე.</p><div role="group" aria-label="შესამოწმებელი რიცხვები">{candidates.map(n=><button type="button" className="btn btn-ghost" key={n} onClick={()=>setTried(t=>[...t,n])}>{n}</button>)}</div><ol aria-label="წინა ცდები">{tried.map((n,i)=><li key={i}>{n}: {feedback(n)}</li>)}</ol><p role="status" aria-live="polite">{tried.length?`${tried[tried.length-1]}: ${feedback(tried[tried.length-1])}`:'აირჩიე პირველი კანდიდატი.'}</p><button type="button" className="btn btn-ghost" onClick={()=>setTried([])}>თავიდან</button></section>;
}

function OrderSteps(){
 const tasks=['8 − 6','3 × 2','12 + 6'];const [placed,setPlaced]=useState<string[]>([]);const [note,setNote]=useState('შეეხე მოქმედებებს შესრულების რიგით.');
 return <section className="lab"><p>12 + 3 × (8 − 6): აირჩიე მოქმედებები რიგით.</p><div role="group" aria-label="მოქმედებები">{tasks.map(t=><button type="button" className="btn btn-ghost" key={t} disabled={placed.includes(t)} onClick={()=>{if(t===tasks[placed.length]){setPlaced(p=>[...p,t]);setNote('სწორია!');}else setNote(`ჯერ ${tasks[placed.length]} შეასრულე: ${placed.length===0?'ფრჩხილებს შეხედე.':'გამრავლება შეკრებამდე სრულდება.'}`)}}>{t}</button>)}</div><ol aria-label="შესრულების რიგი">{placed.map(t=><li key={t}>{t}</li>)}</ol><p role="status" aria-live="polite">{placed.length===3?'სწორია! შედეგია 18.':note}</p><button type="button" className="btn btn-ghost" onClick={()=>{setPlaced([]);setNote('შეეხე მოქმედებებს შესრულების რიგით.')}}>თავიდან</button></section>;
}
