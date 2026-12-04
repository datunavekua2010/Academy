import {equivalentEquations,equivalentPolynomials} from './polynomial';
import {equivalentMonomials} from './symbolic';
import type {InteractionSpec} from './interactions/types';
/** Parse bounded, integer lattice points sent by the coordinate control. */
export function parsePlanePoints(value:string):Array<[number,number]>|null {
 if(value.length>200)return null;
 const parts=value.split(';');if(!parts.length||parts.length>10)return null;
 const points:Array<[number,number]>=[];
 for(const part of parts){const m=part.trim().match(/^\(?\s*([+-]?\d+)\s*,\s*([+-]?\d+)\s*\)?$/);if(!m)return null;const x=Number(m[1]),y=Number(m[2]);if(!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||Math.abs(x)>1000||Math.abs(y)>1000)return null;points.push([x,y]);}
 return new Set(points.map(p=>p.join(','))).size===points.length?points:null;
}
export function validatePlaneAnswer(value:string,answer:string,spec:Extract<InteractionSpec,{kind:'plane'}>):boolean {
 const pts=parsePlanePoints(value);if(!pts||pts.length!==(spec.count??1))return false;
 if(pts.some(([x,y])=>x<spec.xmin||x>spec.xmax||y<spec.ymin||y>spec.ymax))return false;
 if(spec.lineAnswer){const {slope,intercept,tolerance=1e-9}=spec.lineAnswer;return pts.length===2&&pts.every(([x,y])=>Math.abs(y-(slope*x+intercept))<=tolerance);}
 const expected=parsePlanePoints(answer);return !!expected&&pts.length===expected.length&&pts.every(([x,y])=>expected.some(([a,b])=>a===x&&b===y));
}
/** All fields in a table must match, including fractions equal to decimals. */
export function validateNumericFields(value:string,answer:string):boolean {
 if(value.length>500)return false;const parts=value.split('|'),wanted=answer.split('|');
 return parts.length===wanted.length&&parts.every((p,i)=>p.trim()!==''&&equivalentMonomials(p,wanted[i]));
}
export function validateSlider(value:string,spec:Extract<InteractionSpec,{kind:'linear-slider'}>):boolean {
 const m=value.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?),([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?)$/);if(!m)return false;const slope=Number(m[1]),intercept=Number(m[2]);
 if(!Number.isFinite(slope)||!Number.isFinite(intercept)||slope<spec.min||slope>spec.max)return false;
 if(spec.interceptNotEqual===undefined&&(intercept<spec.min||intercept>spec.max))return false;
 return slope===spec.targetSlope&&(spec.interceptNotEqual===undefined?intercept===spec.targetIntercept:intercept!==spec.interceptNotEqual);
}

/** Compare finite integer sets, independent of ordering and duplicate entries. */
export function validateSetFields(value:string,answer:string):boolean {
 if(value.length>500)return false;
 const parse=(s:string):Set<number>|null=>{let text=s.trim().replace(/−/g,'-');if(text.startsWith('{')!==text.endsWith('}'))return null;if(text.startsWith('{'))text=text.slice(1,-1);if(!text.trim())return null;const values=text.split(/[,;]/).map(x=>x.trim());if(values.length>40||values.some(x=>!/^[-+]?\d+$/.test(x)||!Number.isSafeInteger(Number(x))))return null;return new Set(values.map(Number));};
 const actual=value.split('|'),expected=answer.split('|');if(actual.length!==expected.length)return false;
 return actual.every((part,i)=>{const a=parse(part),b=parse(expected[i]!);return !!a&&!!b&&a.size===b.size&&[...a].every(x=>b.has(x));});
}
export function validateJudgmentNumber(value:string,answer:string):boolean {
 const a=value.split('|'),b=answer.split('|');return a.length===2&&b.length===2&&a[0]===b[0]&&validateNumericFields(a[1]!,b[1]!);
}

export function validateMathFields(value:string,answer:string,spec:Extract<InteractionSpec,{kind:'math-fields'}>):boolean {
 if(value.length>1200)return false;const values=value.split('|'),keys=answer.split('|');
 if(values.length!==spec.fields.length||keys.length!==spec.fields.length)return false;
 return spec.fields.every((field,i)=>field.type==='number'?validateNumericFields(values[i]!,keys[i]!):field.type==='equation'?equivalentEquations(values[i]!,keys[i]!):values[i]===keys[i]&&!!field.options?.some(o=>o.value===values[i]));
}

export function validateTriangle(value:string,answer:string,spec:Extract<InteractionSpec,{kind:'slope-triangle'}>):boolean {
 const fields=value.split('|');return fields.length===4&&fields[0]===`${spec.x2},${spec.y1}`&&validateNumericFields(fields.slice(1).join('|'),answer.split('|').slice(1).join('|'));
}
export function validateGraphMatch(value:string,answer:string,spec:Extract<InteractionSpec,{kind:'graph-match'}>):boolean {
 if(!/^\d+(,\d+)*$/.test(value))return false;
 const choices=value.split(',').map(Number),keys=answer.split(',').map(Number);return choices.length===spec.lines.length&&new Set(choices).size===choices.length&&choices.every((v,i)=>Number.isInteger(v)&&v>=0&&v<spec.equations.length&&v===keys[i]);
}

export function validateLabelPlane(value:string,answer:string,spec:Extract<InteractionSpec,{kind:'label-plane'}>):boolean {
 const v=value.split('|'),a=answer.split('|');if(v.length!==spec.labels.length||a.length!==v.length)return false;
 return v.every((p,i)=>{const point=parsePlanePoints(p),expected=parsePlanePoints(a[i]!);return !!point&&!!expected&&point.length===1&&expected.length===1&&point[0]![0]>=spec.xmin&&point[0]![0]<=spec.xmax&&point[0]![1]>=spec.ymin&&point[0]![1]<=spec.ymax&&point[0]![0]===expected[0]![0]&&point[0]![1]===expected[0]![1];});
}

export function validatePlotJudgment(value:string,answer:string,spec:Extract<InteractionSpec,{kind:'plot-judgment'}>):boolean {
 const v=value.split('|'),a=answer.split('|');if(v.length!==2||a.length!==2)return false;
 return v[1]===a[1]&&validatePlaneAnswer(v[0]!,a[0]!,{kind:'plane',count:spec.count,xmin:spec.xmin,xmax:spec.xmax,ymin:spec.ymin,ymax:spec.ymax});
}

export function validateGraphSystem(value:string,spec:Extract<InteractionSpec,{kind:'graph-system'}>):boolean {
 const v=value.split('|');if(v.length!==3||spec.lines.length!==2)return false;
 return spec.lines.every((line,i)=>validatePlaneAnswer(v[i]!,'',{kind:'plane',xmin:spec.xmin,xmax:spec.xmax,ymin:spec.ymin,ymax:spec.ymax,count:2,lineAnswer:{slope:line.m,intercept:line.b}}))&&validatePlaneAnswer(v[2]!,spec.intersection.join(','),{kind:'plane',xmin:spec.xmin,xmax:spec.xmax,ymin:spec.ymin,ymax:spec.ymax});
}
export function validateBalance(value:string,answer:string,spec:Extract<InteractionSpec,{kind:'balance-system'}>):boolean {
 const v=value.split('|'),a=answer.split('|');return v.length===4&&a.length===4&&v[0]===spec.correctOperation&&equivalentEquations(v[1]!,a[1]!)&&validateNumericFields(`${v[2]}|${v[3]}`,`${a[2]}|${a[3]}`);
}
export function validateEquationSystem(value:string,answer:string):boolean {
 const v=value.split('|'),a=answer.split('|');return v.length===2&&a.length===2&&((equivalentEquations(v[0]!,a[0]!)&&equivalentEquations(v[1]!,a[1]!))||(equivalentEquations(v[0]!,a[1]!)&&equivalentEquations(v[1]!,a[0]!)));
}
export function validateOrderCards(value:string,answer:string,spec:Extract<InteractionSpec,{kind:'order-cards'}>):boolean {
 if(!spec.finalPair)return value===answer;const v=value.split('|'),a=answer.split('|');return v.length===3&&a.length===3&&v[0]===a[0]&&validateNumericFields(`${v[1]}|${v[2]}`,`${a[1]}|${a[2]}`);
}

export function validateSystemSolver(value:string,answer:string,spec:Extract<InteractionSpec,{kind:'system-solver'}>):boolean {
 const vals=value.split('|');if(vals.length!==2||!validateNumericFields(value,answer))return false;
 return spec.equations.length===2&&spec.equations.every(([a,b,c])=>equivalentPolynomials(`${a}*(${vals[0]})+${b}*(${vals[1]})`,String(c)));
}

export function validatePlotDistance(value:string,answer:string,spec:Extract<InteractionSpec,{kind:'plot-distance'}>):boolean {
 const v=value.split('|'),a=answer.split('|');return v.length===2&&a.length===2&&validatePlaneAnswer(v[0]!,a[0]!,{kind:'plane',xmin:spec.xmin,xmax:spec.xmax,ymin:spec.ymin,ymax:spec.ymax,count:2})&&validateNumericFields(v[1]!,a[1]!);
}
export function validatePlotThenPoint(value:string,answer:string,spec:Extract<InteractionSpec,{kind:'plot-then-point'}>):boolean {
 const v=value.split('|'),a=answer.split('|');return v.length===2&&a.length===2&&validatePlaneAnswer(v[0]!,a[0]!,{kind:'plane',xmin:spec.xmin,xmax:spec.xmax,ymin:spec.ymin,ymax:spec.ymax,count:2})&&validatePlaneAnswer(v[1]!,a[1]!,{kind:'plane',xmin:spec.xmin,xmax:spec.xmax,ymin:spec.ymin,ymax:spec.ymax});
}

/** The scale is bounded and the tolerance belongs to the authored diagram. */
export function validateGeometryAngle(value:string,spec:Extract<InteractionSpec,{kind:'geometry-angle'}>):boolean {
 if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value.trim()))return false;const n=Number(value);
 return Number.isFinite(n)&&n>=0&&n<=180&&Math.abs(n-spec.target)<=spec.tolerance;
}

export function validateAngleCross(value:string,spec:Extract<InteractionSpec,{kind:'angle-cross'}>):boolean {
 if(spec.mode==='select-opposite')return value==='bottom';
 return validateNumericFields(value,`${spec.top}|${180-spec.top}|${180-spec.top}`);
}


/** Compare exact symbolic multiples of π; the submitted radius is checked too. */
export function validateCircle(value:string,spec:Extract<InteractionSpec,{kind:'circle-measure'}>):boolean {
 const parts=value.split('|');if(parts.length!==2||!validateNumericFields(parts[0]!,String(spec.radius)))return false;
 const normalize=(s:string)=>s.toLowerCase().replace(/π/g,'p').replace(/pi/g,'p');
 if(!/(?:π|pi)/i.test(parts[1]!))return false;
 const coefficient=spec.mode==='area'?spec.radius**2:2*spec.radius;
 return equivalentMonomials(normalize(parts[1]!),`${coefficient}p`);
}

/** The baseline is fixed, but either reflected placement of the third vertex is valid. */
export function validateTriangleBuilder(value:string,spec:Extract<InteractionSpec,{kind:'triangle-builder'}>):boolean {
 if(value.length>100)return false;const parts=value.split('|');if(parts.length!==2||parts.some(p=>!/^[-+]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(p.trim())))return false;
 const [x,y]=parts.map(Number) as [number,number];if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>20||Math.abs(y)>20||Math.abs(y)<1e-6)return false;
 const l=Math.hypot(x,y),r=Math.hypot(x-spec.base,y),b=spec.base;
 if(!(l+r>b&&l+b>r&&r+b>l&&Math.abs(l-spec.left)<=spec.tolerance&&Math.abs(r-spec.right)<=spec.tolerance))return false;
 if(spec.angle!==undefined){const angle=Math.acos(Math.max(-1,Math.min(1,x/l)))*180/Math.PI;if(Math.abs(angle-spec.angle)>(spec.angleTolerance??2))return false;}
 return true;
}

export function validateTriangleAngleBuilder(value:string,spec:Extract<InteractionSpec,{kind:'triangle-angle-builder'}>):boolean {
 if(value.length>100)return false;const parts=value.split('|');if(parts.length!==3||parts[2]!=='acute'||parts.slice(0,2).some(p=>!/^[-+]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(p.trim())))return false;const x=Number(parts[0]),y=Number(parts[1]);if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>20||Math.abs(y)>20||Math.abs(y)<1e-6)return false;
 const left=Math.atan2(Math.abs(y),x)*180/Math.PI,right=Math.atan2(Math.abs(y),spec.base-x)*180/Math.PI,apex=180-left-right;
 return [left,right,apex].every(a=>a>0&&a<90)&&Math.abs(left-spec.leftAngle)<=spec.tolerance&&Math.abs(right-spec.rightAngle)<=spec.tolerance&&Math.abs(apex-spec.apexAngle)<=spec.tolerance;
}

export function validateSymmetryLines(value:string,spec:Extract<InteractionSpec,{kind:'symmetry-lines'}>):boolean {
 const vals=value?value.split(','):[];if(vals.some(x=>!['horizontal','vertical','diagonal1','diagonal2'].includes(x))||new Set(vals).size!==vals.length)return false;
 if(spec.mode==='one')return spec.shape==='square'&&spec.width===spec.height&&vals.length===1;
 return spec.shape==='rectangle'&&spec.width!==spec.height&&vals.length===2&&vals.includes('horizontal')&&vals.includes('vertical');
}

/** Validate entered datasets as multisets, preserving repeated observations. */
export function validateStatisticsData(value:string,spec:Extract<InteractionSpec,{kind:'statistics-data'}>):boolean {
 if(value.length>500)return false;const parts=value.split('|');if(parts.length!==spec.datasets.length+1)return false;
 const same=spec.datasets.every((set,i)=>{const raw=parts[i]!.split(',').map(x=>x.trim());if(raw.length!==set.length||raw.some(x=>!/^[-+]?\d+$/.test(x)))return false;const a=raw.map(Number).sort((x,y)=>x-y),b=[...set].sort((x,y)=>x-y);return a.every((x,j)=>x===b[j]);});
 if(!same)return false;const ranges=spec.datasets.map(a=>Math.max(...a)-Math.min(...a));return spec.mode==='range'?validateNumericFields(parts.at(-1)!,String(ranges[0])):parts.at(-1)===(ranges[0]!>ranges[1]!?'A':ranges[1]!>ranges[0]!? 'B':'equal');
}
export function validateFrequencyBuilder(value:string,spec:Extract<InteractionSpec,{kind:'frequency-builder'}>):boolean {
 const expected=spec.categories.map(c=>spec.data.filter(v=>v===c).length);return validateNumericFields(value,[...expected,spec.data.filter(v=>v===spec.target).length].join('|'));
}
export function validateStatisticsPlot(value:string,spec:Extract<InteractionSpec,{kind:'statistics-plot'}>):boolean {
 const p=value.split('|');if(p.length!==2)return false;const target=spec.points.map(pt=>pt.join(',')).join(';');return validatePlaneAnswer(p[0]!,target,{kind:'plane',count:spec.points.length,xmin:0,xmax:4,ymin:0,ymax:spec.ymax})&&(spec.mode==='line'?validateNumericFields(p[1]!,spec.answer):p[1]===spec.answer);
}
export function validateSampleBuilder(value:string,spec:Extract<InteractionSpec,{kind:'sample-builder'}>):boolean {
 const p=value.split('|');if(p.length!==3||p[0]!=='spin')return false;const selected=p[1]!.split(',').filter(Boolean);return selected.length===spec.labels.length&&new Set(selected).size===selected.length&&selected.every(x=>spec.labels.includes(x))&&validateNumericFields(p[2]!,String(spec.labels.length));
}
export function validateProbabilityBag(value:string,spec:Extract<InteractionSpec,{kind:'probability-bag'}>):boolean {
 const p=value.split('|');return p.length===4&&validateNumericFields(p.slice(0,3).join('|'),spec.counts.join('|'))&&validateNumericFields(p[3]!,`${spec.counts[1]}/${spec.counts.reduce((a,b)=>a+b,0)}`);
}
export function validateDiceExperiment(value:string,spec:Extract<InteractionSpec,{kind:'dice-experiment'}>):boolean {
 const p=value.split('|');return p.length===2&&p[0]==='run'&&validateNumericFields(p[1]!,`${spec.rolls.filter(x=>x===6).length}/${spec.rolls.length}`);
}
export function validateProbabilityTree(value:string):boolean {
 const p=value.split('|');if(p.length!==2)return false;const paths=p[0]!.split(',').filter(Boolean);return paths.length===2&&new Set(paths).size===2&&paths.includes('HT')&&paths.includes('TH')&&validateNumericFields(p[1]!,'1/2');
}
