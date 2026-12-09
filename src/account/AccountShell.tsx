import type { ReactNode } from 'react';
import '../styles/dashboard.css';

export function AccountShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <main className="account-shell">
      <a className="account-back" href="#home">Axiom Academy</a>
      <div className="account-card">
        <h1>{title}</h1>
        {subtitle && <p className="account-sub">{subtitle}</p>}
        {children}
      </div>
    </main>
  );
}