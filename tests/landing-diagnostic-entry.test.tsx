// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App';
import { SignupForm } from '../src/account/Signup';
beforeEach(()=>{window.location.hash='';window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();window.location.hash='';});
it('offers grade selection, links account diagnostics for Grades I–VIII, and marks Grade IX unavailable',()=>{
 render(<App/>);
 const button=screen.getByRole('button',{name:'აირჩიე შენი კლასი'});fireEvent.click(button);
 expect(button.getAttribute('aria-expanded')).toBe('true');
 const group=screen.getByRole('group',{name:'ბავშვის კლასი'});
 expect(within(group).getAllByRole('radio')).toHaveLength(9);
 expect(within(group).getByRole('radio',{name:'IX კლასი'})).toBeTruthy();
 expect(screen.getByText(/მასწავლებლის ტესტის შემქმნელს/)).toBeTruthy();
 fireEvent.click(within(group).getByRole('radio',{name:'V კლასი'}));
 expect(screen.getByText(/ანგარიშზე მიბმული საწყისი შეფასება ხელმისაწვდომია I–VIII კლასის მოსწავლეებისთვის/)).toBeTruthy();
 expect(screen.getAllByRole('link',{name:'შესვლა'}).some(link => link.getAttribute('href') === '#/account/login')).toBe(true);
 fireEvent.click(within(group).getByRole('radio',{name:'IX კლასი'}));
 expect(screen.getByText('IX კლასის ანგარიშზე მიბმული საწყისი შეფასება ჯერ ხელმისაწვდომი არ არის; ეს არ ეხება მასწავლებლის ტესტის შექმნას.')).toBeTruthy();
 expect(screen.queryByRole('link',{name:/მშობლის რეგისტრაცია/})).toBeNull();
 fireEvent.click(within(group).getByRole('radio',{name:'I კლასი'}));
 expect(screen.getAllByRole('link',{name:'შესვლა'}).some(link => link.getAttribute('href') === '#/account/login')).toBe(true);
 expect(screen.getByText(/სანიმუშო ტესტი შეგიძლიათ დაათვალიეროთ/)).toBeTruthy();
 fireEvent.keyDown(group,{key:'Escape'});expect(button.getAttribute('aria-expanded')).toBe('false');expect(document.activeElement).toBe(button);
});
it('preselects the parent role without claiming that child setup is enabled',()=>{
 render(<SignupForm client={{} as never} initialRole="parent"/>);
 expect((screen.getByLabelText('სივრცე') as HTMLSelectElement).value).toBe('parent');
 expect(screen.getByText(/ბავშვის ანგარიშის შექმნა და საწყისი ტესტის ანგარიშით გავლა ჯერ მიუწვდომელია/)).toBeTruthy();
});
