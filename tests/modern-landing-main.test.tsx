// @vitest-environment jsdom
import { StrictMode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Entry } from '../src/Entry';
beforeEach(() => { window.location.hash = ''; window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); window.location.hash = ''; });
it('restores the original landing and retains the selected family prices and real routes', async () => {
 const {container}=render(<StrictMode><Entry /></StrictMode>);
 expect(await screen.findByRole('heading',{level:1,name:/მათემატიკა, რომელიც აზროვნებას ავითარებს/})).toBeTruthy();
 expect(screen.getByRole('heading',{name:/მათემატიკა იწყება ცნობისმოყვარეობით/})).toBeTruthy();
 const plan=within(container.querySelector('#student-plan') as HTMLElement);
 expect(plan.getAllByText(/19\.99/).length).toBeGreaterThan(0);
 expect(plan.queryByText(/34\.99/)).toBeNull(); expect(plan.queryByText(/53\.99/)).toBeNull();
 expect(screen.getByText(/ბეტა პერიოდში მშობლებისთვის ხელმისაწვდომია ერთი პაკეტი/)).toBeTruthy();
 expect(screen.getAllByRole('link',{name:/მოსწავლის სივრცე/}).some(link=>link.getAttribute('href')==='#/preview/student')).toBe(true);
 const menu=screen.getByRole('button',{name:'მენიუს გახსნა'}); fireEvent.click(menu);expect(menu.getAttribute('aria-expanded')).toBe('true');fireEvent.keyDown(document,{key:'Escape'});expect(menu.getAttribute('aria-expanded')).toBe('false');
},30000);
