import { useEffect, useState } from 'react';
import { HeroSequence } from '../Interactive';

/** Landing navigation: section anchors on this page, sign-in and a real signup. */
const NAV_ITEMS = [
  ['#how', 'როგორ მუშაობს'],
  ['#path', 'სასწავლო გზა'],
  ['#parents', 'მშობლებისთვის'],
  ['#tutors', 'მასწავლებლებისთვის'],
  ['#pricing', 'ფასები'],
] as const;

export function LandingHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return <header className="alx-header">
    <div className="alx-container alx-nav">
      <a className="alx-brand" href="#home" aria-label="Axiom Academy — მთავარი">
        <span className="alx-brand-mark" aria-hidden="true">✦</span>
        <span>Axiom<strong> Academy</strong></span>
      </a>
      <nav
        id="landing-navigation"
        aria-label="მთავარი ნავიგაცია"
        className={open ? 'alx-nav-links is-open' : 'alx-nav-links'}
      >
        {NAV_ITEMS.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
        ))}
      </nav>
      <div className="alx-nav-actions">
        <a className="alx-login" href="#/account/login">შესვლა</a>
        <a className="alx-button alx-button-primary alx-button-small" href="#/account/register/parent">
          დაიწყე სწავლა <span aria-hidden="true">↗</span>
        </a>
        <button
          type="button"
          className="alx-menu"
          aria-label={open ? 'მენიუს დახურვა' : 'მენიუს გახსნა'}
          aria-expanded={open}
          aria-controls="landing-navigation"
          onClick={() => setOpen(value => !value)}
        >
          <span /><span /><span />
        </button>
      </div>
    </div>
  </header>;
}

const REASSURANCE = [
  'სწავლა საკუთარი ტემპით',
  'თემებად დალაგებული გზა',
  'უფასო ხელსაწყოები რეპეტიტორებისთვის',
];

export function LandingHero() {
  return <section className="alx-hero" id="home" aria-labelledby="hero-title">
    <div className="alx-container alx-hero-grid">
      <div className="alx-hero-copy">
        <p className="alx-eyebrow"><span aria-hidden="true" />მათემატიკის ვარჯიშის ახალი გზა</p>
        <h1 id="hero-title">მათემატიკაში <em>საკუთარი გზის</em> აღმოჩენა<span className="alx-dot">.</span></h1>
        <p className="alx-lead">Axiom Academy ბავშვებს ეხმარება მათემატიკის დამოუკიდებლად ვარჯიშში, ცოდნის ეტაპობრივად განვითარებასა და საკუთარი პროგრესის დანახვაში.</p>
        <div className="alx-hero-actions">
          <a className="alx-button alx-button-primary" href="#/account/register/parent">დაიწყე სწავლა <span aria-hidden="true">↗</span></a>
          <a className="alx-button alx-button-ghost" href="#how">როგორ მუშაობს <span aria-hidden="true">↓</span></a>
        </div>
        <ul className="alx-reassure">
          {REASSURANCE.map(point => <li key={point}><span aria-hidden="true">✓</span>{point}</li>)}
        </ul>
        <p className="alx-hero-note">ანგარიშის გარეშე შეგიძლია <a href="#/preview/student">სანიმუშო სივრცის დათვალიერება ↗</a></p>
      </div>
      <div className="alx-hero-art">
        <span className="alx-shape alx-shape-green" aria-hidden="true" />
        <span className="alx-shape alx-shape-yellow" aria-hidden="true" />
        <span className="alx-shape alx-shape-sky" aria-hidden="true" />
        <span className="alx-glyph alx-glyph-one" aria-hidden="true">÷</span>
        <span className="alx-glyph alx-glyph-two" aria-hidden="true">×</span>
        <div className="alx-preview">
          <div className="alx-preview-top">
            <span className="alx-preview-badge" aria-hidden="true">✦</span>
            <span className="alx-preview-label"><strong>მოსწავლის სივრცე</strong><small>III კლასი · გამრავლება</small></span>
            <span className="alx-preview-pill">ვარჯიში</span>
          </div>
          <HeroSequence />
          <div className="alx-preview-foot">
            <span>დაკვირვება · ვარჯიში · უკუკავშირი</span>
            <span aria-hidden="true">✳</span>
          </div>
        </div>
        <div className="alx-hero-note-card">
          <span aria-hidden="true">✳</span>
          <p>პატარა ნაბიჯი —<br />დიდი აღმოჩენა.</p>
        </div>
      </div>
    </div>
  </section>;
}
