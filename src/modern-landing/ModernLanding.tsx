import { useEffect, useRef } from 'react';
import markup from './content.html?raw';
import { mountModernLanding } from './mount';
import '../design/tokens.css';
import './modern-landing.css';
import './axiom-landing.css';

/** The existing premium design, mounted in the main app without changing its routes. */
export default function ModernLanding() {
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = content.current;
    if (!root) return;
    root.innerHTML = markup;
    return mountModernLanding(root);
  }, []);
  return <div className="premium-landing"><div ref={content} /></div>;
}
