import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';

function page(url: string) {
  const dom = new JSDOM(readFileSync('premium-landing/index.html', 'utf8'), { runScripts: 'outside-only', url });
  Object.defineProperty(dom.window, 'matchMedia', { value: () => ({ matches: true }) });
  dom.window.eval(readFileSync('premium-landing/script.js', 'utf8'));
  return dom;
}

describe('premium standalone landing', () => {
  it('keeps promised prices, grade cards, and the app preview explicit', () => {
    const dom = page('https://axiom.example/premium-landing/');
    const d = dom.window.document;
    expect(d.querySelectorAll('.grade')).toHaveLength(7);
    expect([...d.querySelectorAll('.price')].map(el => el.textContent?.trim())).toEqual(['14.99 ₾', '22.99 ₾', '32.99 ₾']);
    expect((d.querySelector('.practice-link') as HTMLAnchorElement).href).toBe('https://axiom.example/index.html#/preview/student/practice');
    expect(d.querySelector('.signup-link')?.getAttribute('aria-disabled')).toBe('true');
    (d.querySelector('[data-lang="en"]') as HTMLElement).click();
    expect(d.documentElement.lang).toBe('en');
    expect(d.querySelector('.price-card:last-child h3')?.textContent).toBe('Family of four');
    expect(d.querySelector('#practice-note')?.textContent).toContain('Sample profile');
    dom.window.close();
  });
  it('keeps demo controls accessible and avoids broken links when opened as a file', () => {
    const dom = page('file:///premium-landing/index.html');
    const d = dom.window.document;
    expect(d.querySelector('.practice-link')?.getAttribute('aria-disabled')).toBe('true');
    (d.querySelector('[data-answer="10"]') as HTMLElement).click();
    expect(d.activeElement?.getAttribute('data-answer')).toBe('10');
    (d.querySelector('[data-answer="12"]') as HTMLElement).click();
    expect(d.activeElement?.id).toBe('new-question');
    expect(d.querySelectorAll('.confetti-piece')).toHaveLength(0);
    (d.querySelector('[data-day="0"]') as HTMLElement).click();
    expect(d.querySelector('[data-day="0"]')?.getAttribute('aria-pressed')).toBe('true');
    (d.querySelector('[data-pet="cat"]') as HTMLElement).click();
    (d.querySelector('#feed') as HTMLElement).click();
    (d.querySelector('#feed') as HTMLElement).click();
    expect(d.querySelector('#pet-grown')?.classList.contains('fed')).toBe(true);
    dom.window.close();
  });
});
