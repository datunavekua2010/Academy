// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import App from '../src/App';
afterEach(()=>{cleanup();vi.unstubAllGlobals();vi.restoreAllMocks();});
it('adds student benefits with real preview routes and no made-up metrics',()=>{
 const {container}=render(<App/>);
 const section=container.querySelector('.al-student-benefits') as HTMLElement;
 expect(within(section).getByRole('heading',{name:/პატარა ნაბიჯები/})).toBeTruthy();
 expect(within(section).getAllByRole('article')).toHaveLength(3);
 expect(within(section).getByRole('link',{name:/თემების დათვალიერება/}).getAttribute('href')).toBe('#/preview/student/practice');
 expect(screen.getByRole('heading',{name:/გაიგე, სცადე და ისევ აღმოაჩინე/})).toBeTruthy();
 expect(section.textContent).not.toMatch(/\d+%|\d+,\d+/);
 expect(container.querySelector('.al-axi-badge, .al-art-mascot, img[src*="raccoon-mascot"]')).toBeNull();
 expect(container.textContent).not.toContain('გამარჯობა, მე Axi ვარ');
 expect(container.querySelectorAll('.al-reveal-pending')).toHaveLength(0);
});
it('reveals offscreen sections once and disconnects the observer',()=>{
 let callback:IntersectionObserverCallback=()=>{}; const observed:Element[]=[];const unobserve=vi.fn(),disconnect=vi.fn();
 class MockObserver {constructor(cb:IntersectionObserverCallback){callback=cb;} observe(element:Element){observed.push(element);} unobserve=unobserve; disconnect=disconnect;}
 vi.stubGlobal('IntersectionObserver',MockObserver);
 vi.stubGlobal('matchMedia',vi.fn(()=>({matches:false})));
 vi.spyOn(HTMLElement.prototype,'getBoundingClientRect').mockReturnValue({top:2000} as DOMRect);
 const {container,unmount}=render(<App/>);expect(observed.length).toBeGreaterThan(0);
 const element=observed[0];expect(element.classList.contains('al-reveal-pending')).toBe(true);
 callback([{target:element,isIntersecting:true} as IntersectionObserverEntry],{} as IntersectionObserver);
 expect(element.classList.contains('al-reveal-pending')).toBe(false);expect(unobserve).toHaveBeenCalledWith(element);
 unmount();expect(disconnect).toHaveBeenCalled();expect(container.querySelectorAll('.al-reveal-pending')).toHaveLength(0);
});
it('leaves all sections visible for reduced motion',()=>{
 const observer=vi.fn();vi.stubGlobal('IntersectionObserver',observer);vi.stubGlobal('matchMedia',vi.fn(()=>({matches:true})));
 const {container}=render(<App/>);expect(observer).not.toHaveBeenCalled();expect(container.querySelectorAll('.al-reveal-pending')).toHaveLength(0);
});
