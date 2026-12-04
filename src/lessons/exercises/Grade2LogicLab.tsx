import {useState} from 'react';

type Mode='triangle'|'code'|'age'|'eliminate'|'color'|'conditions'|'estimate';
const tasks:Record<Mode,{prompt:string;visual:string;choices:string[];answer:string;hint:string;explanation:string}>={
 triangle:{prompt:'რომელი რიცხვი აკლია სამკუთხედს?',visual:'　　　 8\n　　　/　\\\n　　 3　　?',choices:['4','5','6'],answer:'5',hint:'ზედა რიცხვი ქვედა ორი რიცხვის ჯამია.',explanation:'3 + 5 = 8.'},
 code:{prompt:'გახსენით სიმბოლოების კოდი: ★ + ● = ?',visual:'★ = 3　　● = 5',choices:['7','8','9'],answer:'8',hint:'სიმბოლოები მათი რიცხვებით შეცვალე.',explanation:'★ + ● = 3 + 5 = 8.'},
 age:{prompt:'ნინო ახლა 7 წლისაა. რამდენი წლის იქნება 3 წლის შემდეგ?',visual:'ახლა: 7 წელი　→　3 წლის შემდეგ: ?',choices:['4','9','10'],answer:'10',hint:'შემდეგ წლები ემატება.',explanation:'7 + 3 = 10 წელი.'},
 eliminate:{prompt:'რომელი ფიგურაა განსხვავებული?',visual:'⭐　⭐　❤️　⭐',choices:['⭐','❤️'],answer:'❤️',hint:'სამი ერთნაირია; ერთი განსხვავდება.',explanation:'გული განსხვავდება სამი ვარსკვლავისგან.'},
 color:{prompt:'აირჩიე წითელი წრე.',visual:'🔴　🔵　🔺',choices:['🔴','🔵','🔺'],answer:'🔴',hint:'შეამოწმე ფერიც და ფორმაც.',explanation:'წითელი წრე ორივე პირობას აკმაყოფილებს.'},
 conditions:{prompt:'აირჩიე ლუწი რიცხვი, რომელიც 10-ზე მეტია და 15-ზე ნაკლები.',visual:'10 < ? < 15　　ლუწი',choices:['9','12','15'],answer:'12',hint:'შეამოწმე ყველა პირობა.',explanation:'12 ლუწია და 10-სა და 15-ს შორისაა.'},
 estimate:{prompt:'3 ლარი და 90 თეთრი უახლოეს მთელ ლარამდე რამდენია?',visual:'3 ლარი　90 თეთრი　≈　? ლარი',choices:['3','4','5'],answer:'4',hint:'90 თეთრი 50 თეთრზე მეტია; შეადარე 3 და 4 ლარს.',explanation:'3 ლარი 90 თეთრი უფრო ახლოსაა 4 ლართან.'},
};
export function Grade2LogicLab({mode}:{mode:Mode}) {
 const [chosen,setChosen]=useState(''); const t=tasks[mode];
 return <section className="lab" aria-label={t.prompt}>
  <p>{t.prompt}</p><pre style={{whiteSpace:'pre-wrap',fontSize:'1.2rem',textAlign:'center'}} aria-label={t.visual}>{t.visual}</pre>
  <div className="xt-row" role="group" aria-label="აირჩიე პასუხი">{t.choices.map(c=><button className="btn btn-ghost" type="button" key={c} aria-pressed={chosen===c} onClick={()=>setChosen(c)}>{c}</button>)}</div>
  <p className="lab-note lab-status" role="status" aria-live="polite">{!chosen?'აირჩიე პასუხი.':chosen===t.answer?`სწორია! ${t.explanation}`:`კიდევ სცადე. ${t.hint}`}</p>
  <button className="btn btn-ghost" type="button" onClick={()=>setChosen('')}>თავიდან</button>
 </section>;
}
