import {useState} from 'react';
export function Grade5Reflection({scope}:{scope?:'year'}){
 const [confident,setConfident]=useState('');const [practice,setPractice]=useState('');
 const options=scope==='year'?['რიცხვები','მოქმედებები','წილადები','ათწილადები','გეომეტრია','გაზომვები','მონაცემები','დრო და ფული','ლოგიკა']:['ათწილადები','პროცენტები','გაზომვები'];
 return <section><p>აირჩიე, რა გაგიადვილდა და რისი გამეორება გინდა. პასუხები მხოლოდ ამ ეკრანისთვისაა და ქულას არ ცვლის.</p><label>თავდაჯერებულად ვგრძნობ თავს: <select value={confident} onChange={e=>setConfident(e.target.value)}><option value="">აირჩიე</option>{options.map(x=><option key={x}>{x}</option>)}</select></label><label>მეტი პრაქტიკა მჭირდება: <select value={practice} onChange={e=>setPractice(e.target.value)}><option value="">აირჩიე</option>{options.map(x=><option key={x}>{x}</option>)}</select></label></section>;
}
