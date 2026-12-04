import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { FAMILY_PLANS } from '../src/legal/plans';

describe('picture-book landing', () => {
  it('shows the current plans and opens the real local practice preview in either language', () => {
    const dom = new JSDOM(readFileSync('picture-book-landing/index.html', 'utf8'), {
      runScripts: 'outside-only', url: 'https://axiom.example/picture-book-landing/',
    });
    Object.defineProperty(dom.window, 'matchMedia', { value: () => ({ matches: true }) });
    dom.window.eval(readFileSync('picture-book-landing/script.js', 'utf8'));
    const { document } = dom.window;
    expect(FAMILY_PLANS.map(plan => plan.price)).toEqual(['19.99', '34.99', '53.99']);
    expect([...document.querySelectorAll('.price-card .price')].map(el => el.textContent?.trim())).toEqual(['19.99 ₾', '34.99 ₾', '53.99 ₾']);
    expect(document.querySelectorAll('.grade-card')).toHaveLength(8);
    expect((document.querySelector('.practice-link') as HTMLAnchorElement).href).toBe('https://axiom.example/index.html#/preview/student/practice');
    expect(document.querySelector('.signup-link')?.getAttribute('aria-disabled')).toBe('true');
    (document.querySelector('[data-language="en"]') as HTMLElement).click();
    expect(document.querySelector('.price-card:last-child h3')?.textContent).toContain('three children');
    expect(document.querySelector('[data-i18n="practiceNote"]')?.textContent).toContain('Sample profile');
    dom.window.close();
  });
});
