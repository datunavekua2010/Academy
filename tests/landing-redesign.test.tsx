// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Shell } from '../src/Shell';
import { CURRICULUM } from '../src/practice/curriculum';
import { FAMILY_PLANS } from '../src/legal/plans';

beforeEach(() => { window.location.hash = '#home'; window.scrollTo = vi.fn(); });
afterEach(() => { cleanup(); window.location.hash = ''; });

it('presents the platform with real sections, product images and curriculum breadth', () => {
  const { container } = render(<Shell />);
  expect(screen.getByRole('banner')).toBeTruthy();
  expect(screen.getByRole('main')).toBeTruthy();
  expect(screen.getByRole('contentinfo')).toBeTruthy();
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 1, name: /მათემატიკაში საკუთარი გზის აღმოჩენა/ })).toBeTruthy();
  for (const heading of [
    /როგორ გამოიყურება\s*ერთი სავარჯიშო/,
    /არა მხოლოდ სავარჯიშოები/,
    /სამი რამ, რაც ყოველდღიურ ვარჯიშს ცვლის/,
    /დაეხმარე შვილს მათემატიკაში/,
    /ინსტრუმენტები, რომლებიც რეპეტიტორს საქმეს უმარტივებს/,
    /იპოვე სწორი\s*საწყისი წერტილი/,
    /ოთხი ნაბიჯი\s*დასაწყისისთვის/,
    /ერთი მარტივი პაკეტი/,
    /შენი შვილის შემდეგი ნაბიჯი აქ იწყება/,
  ]) expect(screen.getByRole('heading', { name: heading })).toBeTruthy();
  for (const img of [screen.getByAltText(/მათემატიკის სავარჯიშოს ინტერფეისი/), ...screen.getAllByAltText(/ტესტის შემქმნელში/), screen.getByAltText(/ბავშვი სახლში/)] as HTMLImageElement[]) {
    expect(img.getAttribute('src')).toBeTruthy();
  }
  expect(screen.queryByText(/დაჯავშნე/)).toBeNull();
  expect(screen.queryByText(/სატესტო რეჟიმი/)).toBeNull();
  expect(container.querySelector('.al-diagnostic-panel')).toBeNull();
});

it('links navigation, previews and signup to real destinations only', async () => {
  const { container } = render(<Shell />);
  const nav = screen.getByRole('navigation', { name: 'მთავარი ნავიგაცია' });
  const items = within(nav).getAllByRole('link');
  expect(items.map(link => link.textContent)).toEqual(['როგორ მუშაობს', 'სასწავლო გზა', 'მშობლებისთვის', 'მასწავლებლებისთვის', 'ფასები']);
  for (const link of items) {
    const href = link.getAttribute('href')!;
    expect(href.startsWith('#')).toBe(true);
    expect(container.querySelector(href)).toBeTruthy();
  }
  expect(screen.getAllByRole('link', { name: 'შესვლა' })).toHaveLength(1);
  expect(screen.getByRole('link', { name: 'შესვლა' }).getAttribute('href')).toBe('#/account/login');
  expect(screen.getAllByRole('link', { name: /დაიწყე სწავლა/ })[0].getAttribute('href')).toBe('#/account/register/parent');
  expect(container.querySelector('a[href="#/account/register/parent"]')).toBeTruthy();
  expect(container.querySelector('a[href="#/preview/student"]')).toBeTruthy();
  expect(container.querySelector('a[href="#/preview/student/practice"]')).toBeTruthy();
  expect(container.querySelector('a[href="#/preview/teacher/interventions"]')).toBeTruthy();
  for (const link of Array.from(container.querySelectorAll('a'))) {
    const href = link.getAttribute('href');
    expect(href, 'every link needs a destination').toBeTruthy();
    expect(href).not.toBe('#');
  }
});

it('shows only the verified family plan and keeps tutor tools free without a price', () => {
  const { container } = render(<Shell />);
  const plan = FAMILY_PLANS[0];
  const studentPlan = within(container.querySelector('#student-plan') as HTMLElement);
  const tutorPlan = within(container.querySelector('#tutor-plan') as HTMLElement);
  const price = studentPlan.getByText(`${plan.price} ₾`).closest('.alx-plan-price')!;
  expect(price.textContent).toContain('30 დღე');
  expect(price.textContent).toContain(`${plan.students} ბავშვი`);
  expect(screen.getByText(/ბეტას პირობები/).textContent).toContain('გადახდა ინვოისით');
  expect(studentPlan.getByText(/35,000-ზე მეტი გენერირებული/)).toBeTruthy();
  expect(studentPlan.getByText(/ონლაინ გადახდა — ჯერ არ მუშაობს/)).toBeTruthy();
  expect(studentPlan.getByRole('link', { name: /მოსწავლის სივრცის ნახვა/ }).getAttribute('href')).toBe('#/preview/student');
  expect(studentPlan.getByRole('link', { name: /გამოწერისა და გაუქმების პირობები/ }).getAttribute('href')).toBe('#/policies/refund-cancellation');
  expect(tutorPlan.getByText('უფასო')).toBeTruthy();
  expect(tutorPlan.queryByText(/₾/)).toBeNull();
  expect(tutorPlan.getByRole('link').getAttribute('href')).toBe('#/preview/teacher/interventions');
  expect(screen.queryByText(/14\.99 ₾|22\.99 ₾|32\.99 ₾|39\.99 ₾/)).toBeNull();
  expect(screen.queryByText(/უფასო საცდელი პერიოდი|გარანტირებული შეფასება|უკვე 10 000 მოსწავლე/)).toBeNull();
});

it('opens the responsive menu and preserves meaningful FAQ answers', () => {
  render(<Shell />);
  const menu = screen.getByRole('button', { name: 'მენიუს გახსნა' });
  fireEvent.click(menu);
  expect(menu.getAttribute('aria-expanded')).toBe('true');
  expect(screen.getByRole('navigation', { name: 'მთავარი ნავიგაცია' }).className).toContain('is-open');
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(menu.getAttribute('aria-expanded')).toBe('false');
  const faq = screen.getByText('არსებობს უფასო პაკეტი?').closest('details')!;
  fireEvent.click(within(faq).getByText('არსებობს უფასო პაკეტი?'));
  expect(faq.open).toBe(true);
  expect(within(faq).getByText(/მასწავლებლებისთვის პროგრამა უფასოა/)).toBeTruthy();
  expect(within(faq).getByText(/მშობლებისთვის განკუთვნილია ფასიანი საოჯახო პაკეტი/)).toBeTruthy();
  fireEvent.click(within(faq).getByText('არსებობს უფასო პაკეტი?'));
  expect(faq.open).toBe(false);
  const payment = screen.getByText('რას მოიცავს საოჯახო პაკეტი?').closest('details')!;
  expect(within(payment).getByText(/ონლაინ შეძენა ჯერ არ არის ხელმისაწვდომი/)).toBeTruthy();
  expect(within(payment).getByText(/ინტერაქტიულ ვარჯიშს/)).toBeTruthy();
  expect(within(payment).getByText(/ინვოისი ეგზავნებათ/)).toBeTruthy();
});

it('lets visitors try the sample question and get feedback', () => {
  render(<Shell />);
  const answers = screen.getByRole('group', { name: 'სანიმუშო სავარჯიშო' });
  fireEvent.click(within(answers).getByRole('button', { name: '20' }));
  expect(within(answers).getByText(/სცადე ისევ/)).toBeTruthy();
  fireEvent.click(within(answers).getByRole('button', { name: '24' }));
  expect(within(answers).getByText(/სწორია! 6 × 4 = 24/)).toBeTruthy();
  expect(within(answers).getByRole('button', { name: '24' }).getAttribute('aria-pressed')).toBe('true');
});

it('offers grade entry points for the supported grades only', () => {
  const { container } = render(<Shell />);
  const cards = Array.from(container.querySelectorAll('.alx-grade'));
  expect(cards).toHaveLength(7);
  expect(cards.map(card => card.querySelector('.alx-grade-roman')?.textContent)).toEqual(
    CURRICULUM.filter(grade => grade.grade <= 7).map(grade => grade.roman),
  );
  for (const card of cards) {
    expect(card.getAttribute('href')).toBe('#/preview/student/practice');
    expect(card.textContent).toContain('თემა');
  }
  expect(screen.queryByText(/VIII კლასი/)).toBeNull();
});
