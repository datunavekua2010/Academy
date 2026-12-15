import type { ReactNode } from 'react';

export type NavTone = 'blue' | 'teal' | 'yellow' | 'pink' | 'violet' | 'green';

export interface StudentNavItem {
  /** Route segment after /student/ — also used as the page key. */
  key: string;
  to: string;
  label: string;
  /** Short helper text used by the footer fallback and page intros. */
  description: string;
  tone: NavTone;
  icon: ReactNode;
}

const iconProps = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
};

export const STUDENT_NAV: StudentNavItem[] = [
  {
    key: 'lessons',
    to: '/student/lessons',
    label: 'ჩემი გაკვეთილები',
    description: 'გაკვეთილები და თემები',
    tone: 'blue',
    icon: (
      <svg {...iconProps}>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
        <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20" />
        <path d="M8 7h8M8 10.5h5" />
      </svg>
    ),
  },
  {
    key: 'path',
    to: '/student/path',
    label: 'სასწავლო გზა',
    description: 'თემები ნაბიჯ-ნაბიჯ',
    tone: 'violet',
    icon: (
      <svg {...iconProps}>
        <path d="M6 6h7a4 4 0 0 1 0 8h-2a4 4 0 0 0 0 8h7" />
        <circle cx="5" cy="6" r="2" />
        <circle cx="19" cy="22" r="2" />
      </svg>
    ),
  },
  {
    key: 'homework',
    to: '/student/homework',
    label: 'საშინაო დავალება',
    description: 'მინიჭებული ქვეთემები',
    tone: 'yellow',
    icon: (
      <svg {...iconProps}>
        <path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1z" />
        <path d="M8 6H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2" />
        <path d="m8.5 14 2 2 4.5-4.5" />
      </svg>
    ),
  },
  {
    key: 'practice',
    to: '/student/practice',
    label: 'ვარჯიში',
    description: '100-ქულიანი სისტემა',
    tone: 'teal',
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="4.5" />
        <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    key: 'progress',
    to: '/student/progress',
    label: 'ჩემი პროგრესი',
    description: 'შედეგები და სტატისტიკა',
    tone: 'pink',
    icon: (
      <svg {...iconProps}>
        <path d="M4 20h16" />
        <path d="M7 20v-6M12 20V8M17 20v-9" />
        <path d="m5 9 4-4 3 3 5-5" />
      </svg>
    ),
  },
  {
    key: 'achievements',
    to: '/student/achievements',
    label: 'მიღწევები',
    description: 'სამახსოვრო ნიშნები',
    tone: 'yellow',
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="8.5" r="5.5" />
        <path d="m8.5 13-1 8 4.5-2.5 4.5 2.5-1-8M12 5.8l.8 1.7 1.8.3-1.3 1.2.3 1.8-1.6-.8-1.6.8.3-1.8-1.3-1.2 1.8-.3z" />
      </svg>
    ),
  },
  {
    key: 'streaks',
    to: '/student/streaks',
    label: 'სწავლის სერია',
    description: 'სასწავლო დღეები',
    tone: 'yellow',
    icon: (
      <svg {...iconProps}>
        <path d="M12 2c1 5-3 6-3 10-1-1-2-2-2-4-4 3-4 6-4 7.5a9 9 0 0 0 18 0C21 10 17 5 12 2z" />
        <path d="M12 13c0 2-2 3-2 5a2.5 2.5 0 0 0 5 0c0-2-1-3.5-3-5z" />
      </svg>
    ),
  },
  {
    key: 'profile',
    to: '/student/profile',
    label: 'ჩემი პროფილი',
    description: 'პირადი ინფორმაცია',
    tone: 'green',
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="8" r="3.6" />
        <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
      </svg>
    ),
  },
];

export function findNavItem(key: string): StudentNavItem | undefined {
  return STUDENT_NAV.find((item) => item.key === key);
}
