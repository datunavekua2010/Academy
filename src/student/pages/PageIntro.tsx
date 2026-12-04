import type { ReactNode } from 'react';
import { Link } from '../../router';

interface PageIntroProps {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
  embedded?: boolean;
}

export function PageIntro({ eyebrow, title, description, children, embedded = false }: PageIntroProps) {
  return (
    <div className="page-intro">
      {!embedded && <Link to="/student" className="back-link">
        <span aria-hidden="true">←</span> დაფაზე დაბრუნება
      </Link>}
      <span className="eyebrow">
        <span className="eyebrow-dot" /> {eyebrow}
      </span>
      {embedded ? <h2>{title}</h2> : <h1>{title}</h1>}
      <p className="lead">{description}</p>
      {children}
    </div>
  );
}
