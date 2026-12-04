import {useState} from 'react';
const symbols=[['I',1],['V',5],['X',10],['L',50],['C',100],['D',500],['M',1000]] as const;
export function Grade5RomanLab(){const [active,setActive]=useState(0);return <section className="lab"><p>აირჩიე რომაული სიმბოლო. პატარა სიმბოლო დიდის წინ აკლდება: IV = 5 − 1 = 4.</p><div role="group" aria-label="რომაული სიმბოლოები">{symbols.map(([symbol],i)=><button key={symbol} type="button" className="btn btn-ghost" aria-pressed={active===i} onClick={()=>setActive(i)}>{symbol}</button>)}</div><p role="status">{symbols[active][0]} = {symbols[active][1]}</p></section>}
