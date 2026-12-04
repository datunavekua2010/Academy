import {useState} from 'react';
export function Grade6Reflection(){
 const [easier,setEasier]=useState('');const [hard,setHard]=useState('');const options=['რიცხვები','მოქმედებები','წილადები','ათწილადები და პროცენტები','ალგებრა','გაზომვა','კოორდინატები','სტატისტიკა','ლოგიკა და კანონზომიერებები','გეომეტრია'];
 return <section><p>აირჩიე თითოეული. პასუხები მხოლოდ ამ ეკრანზე რჩება და ქულას არ ცვლის.</p><label>გამიადვილდა <select value={easier} onChange={e=>setEasier(e.target.value)}><option value="">აირჩიე</option>{options.map(x=><option key={x}>{x}</option>)}</select></label><label>ჯერ კიდევ რთულია <select value={hard} onChange={e=>setHard(e.target.value)}><option value="">აირჩიე</option>{options.map(x=><option key={x}>{x}</option>)}</select></label></section>;
}
