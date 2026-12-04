/** Presentation density only; never use this value for curriculum selection. */
export function learningStage(grade:number):'early'|'middle'|'senior' {
 return grade <= 3 ? 'early' : grade <= 7 ? 'middle' : 'senior';
}
