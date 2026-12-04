import {useState} from 'react';
/** A single temperature shown on linked, keyboard-accessible Celsius/Fahrenheit scales. */
export function Grade6TemperatureLab(){
 const [c,setC]=useState(20);const f=9*c/5+32;
 const thermometer=(name:string,current:string,top:string,bottom:string)=><div>
  <strong>{name}</strong><svg viewBox="0 0 80 150" width="80" height="150" aria-hidden="true">
   <rect x="30" y="14" width="20" height="110" rx="10" fill="#eef3f7" stroke="#526477" strokeWidth="2"/>
   <rect x="35" y={114-(c+20)/60*95} width="10" height={(c+20)/60*95+10} rx="5" fill="#cb4c4c"/>
   <circle cx="40" cy="125" r="12" fill="#cb4c4c" stroke="#526477" strokeWidth="2"/>
   <text x="1" y="18" fontSize="10">{top}</text><text x="1" y="119" fontSize="10">{bottom}</text>
  </svg><p>{current}</p>
 </div>;
 return <section className="lab"><p>ორივე თერმომეტრი ერთსა და იმავე ტემპერატურას სხვადასხვა სკალით აჩვენებს.</p>
  <label htmlFor="g6-temperature">ცელსიუსი: {c}°C</label>{' '}<input id="g6-temperature" type="range" min={-20} max={40} step={5} value={c} onChange={e=>setC(Number(e.target.value))}/>
  <div role="img" aria-label={`${c} გრადუსი ცელსიუსით უდრის ${f} გრადუსს ფარენჰაიტით`} style={{display:'flex',gap:'2rem',flexWrap:'wrap'}}>
   {thermometer('ცელსიუსი',`${c}°C`,'40','−20')}{thermometer('ფარენჰაიტი',`${f}°F`,'104','−4')}
  </div><p>წყლის გაყინვა: 0°C = 32°F.</p><p role="status">{c}°C = 9/5 × {c} + 32 = {f}°F</p>
 </section>;
}
