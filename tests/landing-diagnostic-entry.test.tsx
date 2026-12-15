// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App';
import { SignupForm } from '../src/account/Signup';
beforeEach(()=>{window.location.hash='';window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();window.location.hash='';});
it('offers grade selection, parent registration, and states what is not available',()=>{
 render(<App/>);
 const button=screen.getByRole('button',{name:'აირჩიე შენი კლასი'});fireEvent.click(button);
 expect(button.getAttribute('aria-expanded')).toBe('true');
 const group=screen.getByRole('group',{name:'ბავშვის კლასი'});
 expect(within(group).getAllByRole('radio')).toHaveLength(9);
 expect(within(group).getByRole('radio',{name:'IX კლასი'})).toBeTruthy();
 expect(screen.getByText(/მასწავლებლის ტესტის შემქმნელს/)).toBeTruthy();
 fireEvent.click(within(group).getByRole('radio',{name:'V კლასი'}));
 expect(screen.getByText('ამ კლასისთვის საწყისი შეფასების სანიმუშო ვერსია ამჟამად არ არის; ეს არ ეხება მასწავლებლის ტესტის შექმნას.')).toBeTruthy();
 expect(screen.queryByRole('link',{name:/მშობლის რეგისტრაცია/})).toBeNull();
 fireEvent.click(within(group).getByRole('radio',{name:'I კლასი'}));
 expect(screen.getByRole('link',{name:/მშობლის რეგისტრაცია/}).getAttribute('href')).toBe('#/account/register/parent');
 expect(screen.getByText(/ბავშვის შექმნა და ანგარიშზე შენახული შეფასება ჯერ მიუწვდომელია/)).toBeTruthy();
 fireEvent.keyDown(group,{key:'Escape'});expect(button.getAttribute('aria-expanded')).toBe('false');expect(document.activeElement).toBe(button);
});
it('preselects the parent role without claiming that child setup is enabled',()=>{
 render(<SignupForm client={{} as never} initialRole="parent"/>);
 expect((screen.getByLabelText('სივრცე') as HTMLSelectElement).value).toBe('parent');
 expect(screen.getByText(/ბავშვის ანგარიშის შექმნა და საწყისი ტესტის ანგარიშით გავლა ჯერ მიუწვდომელია/)).toBeTruthy();
});
