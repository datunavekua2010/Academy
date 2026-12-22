// @vitest-environment jsdom
import { StrictMode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Entry } from '../src/Entry';
beforeEach(() => { window.location.hash = ''; window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); window.location.hash = ''; });
it('restores the original landing and retains the selected family prices and real routes', async () => {
 const {container}=render(<StrictMode><Entry /></StrictMode>);
 expect(await screen.findByRole('heading',{level:1,name:/შენი პირადი დამრიგებელი მათემატიკასა და ლოგიკაში/})).toBeTruthy();
 expect(screen.getByRole('heading',{name:/გაიცანი Axi, შენი პირადი დამრიგებელი/})).toBeTruthy();
 const plan=within(container.querySelector('#student-plan') as HTMLElement);
 for (const price of ['19.99','37.99','53.99']) expect(plan.getByText(new RegExp(price.replace('.', '\\.')))).toBeTruthy();
 expect(screen.getByText(/ბილინგის პერიოდი, საგადასახადო რეჟიმი და საბოლოო პირობები დასაზუსტებელია/)).toBeTruthy();
 expect(screen.getAllByRole('link',{name:/მოსწავლის სივრცე/}).some(link=>link.getAttribute('href')==='#/preview/student')).toBe(true);
 const menu=screen.getByRole('button',{name:'მენიუს გახსნა'}); fireEvent.click(menu);expect(menu.getAttribute('aria-expanded')).toBe('true');fireEvent.keyDown(document,{key:'Escape'});expect(menu.getAttribute('aria-expanded')).toBe('false');
},30000);
