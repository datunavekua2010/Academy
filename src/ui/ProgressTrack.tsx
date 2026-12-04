import type {ReactNode} from 'react';

export type ProgressTrackProps = {
  value:number; max:number; label:string; valueText?:string; percent?:number;
  className?:string; fillClassName?:string; segments?:number; children?:ReactNode;
};
/** Shared accessible track. `percent` permits a more granular visual fraction
 * when the accessible value describes the current lesson screen. */
export function ProgressTrack({value,max,label,valueText,percent,className='',fillClassName='',segments,children}:ProgressTrackProps) {
 const upper=Number.isFinite(max)&&max>0?max:1;
 const current=Number.isFinite(value)?Math.max(0,Math.min(value,upper)):0;
 const fill=Number.isFinite(percent)?Math.max(0,Math.min(percent!,100)):current/upper*100;
 const count=Number.isInteger(segments)&&segments!>=2&&segments!<=30?segments!:0;
 return <div className={`axi-progress-track ${className}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={upper} aria-valuenow={current} aria-valuetext={valueText}>
  <div className={`axi-progress-fill ${fillClassName}`} style={{width:`${fill}%`}} />
  {count>0&&<span className="axi-progress-segments" aria-hidden="true" style={{gridTemplateColumns:`repeat(${count}, minmax(0, 1fr))`}}>{Array.from({length:count},(_,i)=><span key={i}/>)}</span>}
  {children}
 </div>;
}
