import type { CSSProperties, ReactNode } from 'react';
import { cn } from './cn';

/**
 * Small shared pieces copied from the catalog-redesign prototype
 * (src/components/ui.tsx there): grade colour variable, collapse
 * animation, progress bar and the eyebrow pill.
 */

export const gradeVars = (color: string): CSSProperties => ({ ['--g' as string]: color });

export function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      )}
      inert={!open}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

export function ProgressBar({
  value,
  className,
  tone = 'g',
}: {
  value: number;
  className?: string;
  tone?: 'g' | 'accent';
}) {
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-ink/10', className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500', tone === 'g' ? 'bg-(--g)' : 'bg-accent')}
        style={{ width: `${Math.max(value > 0 ? 3 : 0, value * 100)}%` }}
      />
    </div>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent-soft px-3.5 py-1.5 text-[13px] font-semibold text-accent',
        className
      )}
    >
      <span className="size-2 rounded-full bg-accent" />
      {children}
    </span>
  );
}
