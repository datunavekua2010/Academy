import { useEffect, useState } from 'react';
import { companionHidden, onCompanionChange, setCompanionHidden } from './companion';
export function CompanionControl() {
  const [hidden, setHidden] = useState(companionHidden);
  useEffect(() => onCompanionChange(() => setHidden(companionHidden())), []);
  return <span className="axiom-companion-control">
    {!hidden && <svg className="axiom-small-companion" viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="9" width="48" height="47" rx="22" fill="#ea580c"/><circle cx="24" cy="31" r="2" fill="#4a2c1c"/><circle cx="40" cy="31" r="2" fill="#4a2c1c"/><path d="M26 41q6 5 12 0" fill="none" stroke="#4a2c1c" strokeWidth="2" strokeLinecap="round"/></svg>}
    <button type="button" aria-pressed={hidden} onClick={() => setCompanionHidden(!hidden)}>{hidden ? 'მეგობრის გამოჩენა' : 'მეგობრის დამალვა'}</button>
  </span>;
}
