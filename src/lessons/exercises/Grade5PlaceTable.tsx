import {useState} from 'react';
const places=['მილიონები','ასიათასეულები','ათიათასეულები','ათასეულები','ასეულები','ათეულები','ერთეულები'];
/** A keyboard- and touch-operable place-value workspace, not a graded response. */
export function Grade5PlaceTable(){
 const [selected,setSelected]=useState<string|null>(null);const [digits,setDigits]=useState<string[]>(places.map(()=>''));
 const [message,setMessage]=useState('აირჩიე ციფრი, შემდეგ — თანრიგი.');
 const put=(digit:string,i:number)=>{if(!/^[0-9]$/.test(digit))return;setDigits(prev=>prev.map((v,j)=>j===i?digit:v));setMessage(`${places[i]}: ${digit}`);};
 return <section><p>გადაათრიე ციფრი თანრიგში, ან აირჩიე ციფრი და შემდეგ შეეხე თანრიგს. შეცვლა ნებისმიერ დროს შეგიძლია.</p>
 <div role="group" aria-label="ციფრები">{Array.from({length:10},(_,i)=><button type="button" key={i} aria-pressed={selected===String(i)} draggable onDragStart={event=>event.dataTransfer.setData('text/plain',String(i))} onClick={()=>{setSelected(String(i));setMessage(`არჩეულია ციფრი ${i}.`);}}>{i}</button>)}</div>
 <div role="group" aria-label="თანრიგების ცხრილი" style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:12}}>{places.map((place,i)=><button key={place} type="button" onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();put(event.dataTransfer.getData('text/plain'),i);}} onClick={()=>{if(selected!==null)put(selected,i);}}>{place}: {digits[i]||'ცარიელი'}</button>)}</div>
 <p role="status">{message}</p><button type="button" onClick={()=>{setDigits(places.map(()=>''));setSelected(null);setMessage('ცხრილი გასუფთავდა.');}}>ცხრილის გასუფთავება</button></section>;
}
