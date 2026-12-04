import { useState } from 'react';
/** Tap an item and its destination, or drag it; tap a placed item to take it back. */
export function NumberBins({items,bins,answers,value,onChange,disabled}:{items:string[];bins:string[];answers?:number[];value:string;onChange:(s:string)=>void;disabled:boolean}) {
 const parsed=value ? value.split(',').map(x=>x==='' ? -1 : Number(x)) : items.map(()=>-1);
 const placed=parsed.length===items.length?parsed:items.map(()=>-1);
 const [held,setHeld]=useState<number|null>(null);
 const [message,setMessage]=useState('');
 const put=(i:number,b:number)=>{
  if(disabled||i<0||i>=items.length||b < -1||b>=bins.length)return;
  const next=placed.map((v,j)=>j===i?b:v);onChange(next.join(','));setHeld(null);
  const ordering=answers && bins.length===items.length && new Set(answers).size===items.length;
  const inversion=ordering && next.some((position,j)=>position>=0 && next.some((other,k)=>other===position+1 && answers[j]>answers[k]));
  setMessage(b===-1?'ბარათი შეგიძლია სხვა ჯგუფში გადაიტანო.':inversion?'მეზობლად მდგომი ბარათების რიგი გადაამოწმე; შეგიძლია ამოიღო და ხელახლა სცადო.':answers?(answers[i]===b?'ბარათი სწორ ჯგუფშია.':`${items[i]} ამ ჯგუფს არ შეესაბამება. შეამოწმე ჯგუფის წესი. ბარათის ამოღება და ხელახლა ცდა შეგიძლია.`):'ბარათი ჯგუფშია.');
 };
 return <div className="ix-widget ix-bins"><p>აირჩიე ბარათი და შეეხე ყუთს, ან გადაათრიე.</p><div className="ix-items" role="group" aria-label="დასალაგებელი ბარათები">{items.map((item,i)=>placed[i]===-1&&<button type="button" key={i} disabled={disabled} draggable={!disabled} aria-pressed={held===i} onClick={()=>setHeld(held===i?null:i)} onDragStart={e=>e.dataTransfer.setData('text/plain',String(i))}>{item}</button>)}</div><div className="ix-bin-row">{bins.map((name,b)=><div className="ix-bin" key={b} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const raw=e.dataTransfer.getData('text/plain');if(/^\d+$/.test(raw))put(Number(raw),b);}}><button className="ix-bin-name" type="button" disabled={disabled||held===null} onClick={()=>held!==null&&put(held,b)}>{name}</button><div className="ix-bin-items">{items.map((item,i)=>placed[i]===b&&<button key={i} type="button" disabled={disabled} aria-label={`ამოღება: ${item}`} onClick={()=>put(i,-1)}>{item}</button>)}</div></div>)}</div><p role="status" aria-live="polite">{message}</p></div>;
}
