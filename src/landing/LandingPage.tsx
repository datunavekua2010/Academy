import { useEffect, useRef } from 'react';
import './editorial.css';
import { LandingHeader, LandingHero } from './editorial/HeaderHero';
import { LandingProduct, LandingPathSection } from './editorial/Product';
import { LandingFeatures, LandingParents, LandingTutors } from './editorial/Audiences';
import { LandingGrades, LandingHow, LandingPricing, LandingClosing, LandingFooter } from './editorial/Details';

/**
 * Public landing page. It reuses the real preview and account routes and keeps
 * its styles in `editorial.css`, apart from the dashboards.
 */
export function LandingPage() {
  const root = useRef<HTMLDivElement>(null);

  // Content is visible by default. Only sections still below the viewport get a
  // one-time entrance, and no entrance runs with reduced motion or no observer.
  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const elements = Array.from(node.querySelectorAll<HTMLElement>('.alx-reveal'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('alx-reveal-pending');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px 80px 0px', threshold: 0 });
    elements.forEach(element => {
      if (element.getBoundingClientRect().top > window.innerHeight + 80) element.classList.add('alx-reveal-pending');
      observer.observe(element);
    });
    return () => {
      observer.disconnect();
      elements.forEach(element => element.classList.remove('alx-reveal-pending'));
    };
  }, []);

  return <div className="axiom-landing" ref={root}>
    <a className="alx-skip" href="#main-content">მთავარ შიგთავსზე გადასვლა</a>
    <LandingHeader />
    <main id="main-content">
      <LandingHero />
      <LandingProduct />
      <LandingPathSection />
      <LandingFeatures />
      <LandingParents />
      <LandingTutors />
      <LandingGrades />
      <LandingHow />
      <LandingPricing />
      <LandingClosing />
    </main>
    <LandingFooter />
  </div>;
}
