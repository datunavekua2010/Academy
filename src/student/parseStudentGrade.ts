import type { GradeId } from '../practice/types';

export function parseStudentGrade(value: string | undefined): GradeId | null {
  if (!value) return null;
  const match = value.trim().match(/^(VIII|VII|VI|IV|V|III|II|I|[1-8])(?:\s*(?:კლასი|class|grade))?$/i);
  if (!match) return null;
  const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  const number = /^[1-8]$/.test(match[1]) ? Number(match[1]) : romans.indexOf(match[1].toUpperCase()) + 1;
  return number >= 1 && number <= 8 ? number as GradeId : null;
}

