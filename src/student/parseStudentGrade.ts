import type { GradeId } from '../practice/types';

export function parseStudentGrade(value: string | undefined): GradeId | null {
  if (!value) return null;
  const match = value.trim().match(/^(VIII|VII|IX|VI|IV|V|III|II|I|[1-9])(?:\s*(?:კლასი|class|grade))?$/i);
  if (!match) return null;
  const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  const number = /^[1-9]$/.test(match[1]) ? Number(match[1]) : romans.indexOf(match[1].toUpperCase()) + 1;
  return number >= 1 && number <= 9 ? number as GradeId : null;
}

