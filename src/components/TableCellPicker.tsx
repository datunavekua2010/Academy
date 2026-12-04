import { useState } from 'react';

/** A single blank in a data table, filled by tap-to-select/tap-to-place or drag. */
export function TableCellPicker({rows,cards,value,onChange,disabled=false}:{rows:string[][];cards:Array<{id:string;text:string}>;value:string;onChange:(value:string)=>void;disabled?:boolean}) {
 const [picked,setPicked]=useState('');
 const choose=(id:string)=>{if(!disabled && cards.some(o=>o.id===id)){onChange(id);setPicked(id);}};
 const placed=cards.find(o=>o.id===value)?.text;
 return <div className="foundation-lab"><p>აირჩიე ბარათი და შეეხე ცარიელ უჯრას, ან გადაიტანე ბარათი უჯრაში.</p>
 <div role="group" aria-label="რიცხვის ბარათები" className="foundation-actions">{cards.map(o=><button type="button" className="btn btn-ghost" key={o.id} disabled={disabled} aria-pressed={picked===o.id} draggable={!disabled} onDragStart={e=>e.dataTransfer.setData('text/plain',o.id)} onClick={()=>setPicked(o.id)}>{o.text}</button>)}</div>
 <div style={{overflowX:'auto'}}><table className="three-table" aria-label="შესავსები ცხრილი"><tbody>{rows.map((row,i)=><tr key={i}>{row.map((cell,j)=>i===0?<th key={j} scope="col">{cell}</th>:<td key={j}>{cell==='❓'?<button type="button" className="btn btn-ghost" disabled={disabled} aria-label="ცარიელი უჯრა" onClick={()=>choose(picked)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();choose(e.dataTransfer.getData('text/plain'));}}>{placed??'?'}</button>:cell}</td>)}</tr>)}</tbody></table></div>
 <p role="status">{placed?`უჯრაშია ${placed}. შეგიძლია შეამოწმო.`:picked?'ახლა შეეხე ცარიელ უჯრას.':'აირჩიე ბარათი.'}</p></div>;
}
