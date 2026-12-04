// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Dashboard } from '../src/student/Dashboard';

vi.mock('../src/practice/PracticeProvider', async () => ({ getGrade: (await import('../src/practice/curriculum')).getGrade, usePractice: () => ({ grade: 1, attempts: [], assignments: [] }) }));
vi.mock('../src/student/session', () => ({ useStudentSession: () => ({ mode: 'test', student: { id: 'preview', firstName: 'ნინო', name: 'ნინო ბერიძე', initials: 'ნბ', grade: 'I კლასი' } }) }));

beforeEach(() => { localStorage.clear(); window.location.hash = '#/student'; });
afterEach(() => { cleanup(); localStorage.clear(); window.location.hash = ''; });

function swipe(element: Element, x: number, y: number, endX: number, endY: number) {
  fireEvent.touchStart(element, { touches: [{ clientX: x, clientY: y }] });
  fireEvent.touchEnd(element, { changedTouches: [{ clientX: endX, clientY: endY }] });
}

describe('student dashboard views', () => {
  it('starts with Axi and switches to a visual path and back using arrows', async () => {
    render(<Dashboard />);
    expect(screen.getByRole('heading', { name: /გამარჯობა, ნინო/ })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'შენი სასწავლო გზა' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Axi-ს ნავიგაციაზე გადასვლა' }).getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Axi-ს ნავიგაციის გახსნა' }));
    const nav = screen.getByRole('navigation', { name: 'მოსწავლის სექციები' });
    expect(within(nav).getAllByRole('link')).toHaveLength(5);
    expect(within(nav).getByRole('link', { name: /ვარჯიში/ }).getAttribute('href')).toBe('#/student/practice');
    fireEvent.click(screen.getByRole('button', { name: 'სასწავლო გზაზე გადასვლა' }));
    expect(screen.getByRole('heading', { name: 'შენი სასწავლო გზა' })).toBeTruthy();
    expect((await screen.findByRole('list', { name: 'პროგრამის სანახავი რიგი' })).querySelectorAll('.learning-path-node').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'პროგრესზე გადასვლა' }).getAttribute('aria-disabled')).toBe('false');
    fireEvent.click(screen.getByRole('button', { name: 'Axi-ს ნავიგაციაზე გადასვლა' }));
    expect(screen.getByRole('button', { name: 'Axi-ს ნავიგაციის გახსნა' })).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'მოსწავლის სექციები' })).toBeNull();
  });

  it('swipes left to the path and right to Axi without mistaking vertical scrolling, pinches or controls for a swipe', async () => {
    const { container } = render(<Dashboard />);
    const views = container.querySelector('.dash-views')!;
    swipe(views, 200, 40, 180, 42);
    swipe(views, 200, 40, 130, 180);
    fireEvent.touchStart(views, { touches: [{ clientX: 200, clientY: 40 }] });
    fireEvent.touchMove(views, { touches: [{ clientX: 190, clientY: 40 }, { clientX: 220, clientY: 40 }] });
    fireEvent.touchEnd(views, { changedTouches: [{ clientX: 70, clientY: 40 }] });
    expect(screen.getByRole('button', { name: 'Axi-ს ნავიგაციის გახსნა' })).toBeTruthy();
    swipe(screen.getByRole('button', { name: 'Axi-ს ნავიგაციის გახსნა' }), 200, 40, 80, 40);
    expect(screen.getByRole('button', { name: 'Axi-ს ნავიგაციის გახსნა' })).toBeTruthy();
    swipe(screen.getByRole('heading', { name: /გამარჯობა, ნინო/ }), 200, 40, 70, 45);
    expect(await screen.findByRole('list', { name: 'პროგრამის სანახავი რიგი' })).toBeTruthy();
    swipe(views, 70, 40, 200, 45);
    expect(screen.getByRole('button', { name: 'Axi-ს ნავიგაციის გახსნა' })).toBeTruthy();
  });

  it('provides four bottom icons and opens the real progress and profile views', () => {
    render(<Dashboard />);
    const pages = screen.getByRole('navigation', { name: 'დაფის გვერდები' });
    expect(within(pages).getAllByRole('button')).toHaveLength(4);
    expect(within(pages).getByRole('button', { name: 'Axi-ს ნავიგაცია', current: 'page' })).toBeTruthy();
    for (const button of within(pages).getAllByRole('button')) expect(button.querySelector('svg, img')).toBeTruthy();
    fireEvent.click(within(pages).getByRole('button', { name: 'ჩემი პროგრესი' }));
    expect(within(pages).getByRole('button', { name: 'ჩემი პროგრესი', current: 'page' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'შედეგები და შემდეგი ნაბიჯი' })).toBeTruthy();
    expect(screen.getByText(/ჯერ არ გაქვს დასრულებული სესია/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'პროფილზე გადასვლა' }));
    expect(within(pages).getByRole('button', { name: 'ჩემი პროფილი', current: 'page' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'პირადი ინფორმაცია' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'ნინო ბერიძე' })).toBeTruthy();
    const reminder = screen.getByRole('checkbox', { name: 'გაკვეთილის შეხსენება' }) as HTMLInputElement;
    fireEvent.click(reminder);
    expect(reminder.checked).toBe(false);
    fireEvent.click(within(pages).getByRole('button', { name: 'სასწავლო გზა' }));
    fireEvent.click(within(pages).getByRole('button', { name: 'ჩემი პროფილი' }));
    expect((screen.getByRole('checkbox', { name: 'გაკვეთილის შეხსენება' }) as HTMLInputElement).checked).toBe(false);
  });

  it('swipes through all four views in order and back without wrapping', () => {
    const { container } = render(<Dashboard />);
    const surface = container.querySelector('.dash-views')!;
    const pages = screen.getByRole('navigation', { name: 'დაფის გვერდები' });
    for (const label of ['სასწავლო გზა', 'ჩემი პროგრესი', 'ჩემი პროფილი']) {
      swipe(surface, 200, 40, 70, 40);
      expect(within(pages).getByRole('button', { name: label, current: 'page' })).toBeTruthy();
    }
    swipe(surface, 200, 40, 70, 40);
    expect(within(pages).getByRole('button', { name: 'ჩემი პროფილი', current: 'page' })).toBeTruthy();
    for (const label of ['ჩემი პროგრესი', 'სასწავლო გზა', 'Axi-ს ნავიგაცია']) {
      swipe(surface, 70, 40, 200, 40);
      expect(within(pages).getByRole('button', { name: label, current: 'page' })).toBeTruthy();
    }
  });

  it('keeps the existing path snapshot when switching views', async () => {
    render(<Dashboard />);
    fireEvent.click(screen.getByRole('button', { name: 'სასწავლო გზაზე გადასვლა' }));
    fireEvent.click(await screen.findByRole('button', { name: 'დროებითი გზის შექმნა' }));
    const list = await screen.findByRole('list', { name: 'შენახული თემების რიგი' });
    const before = within(list).getAllByRole('listitem').map(item => item.textContent);
    fireEvent.click(screen.getByRole('button', { name: 'Axi-ს ნავიგაციაზე გადასვლა' }));
    fireEvent.click(screen.getByRole('button', { name: 'სასწავლო გზაზე გადასვლა' }));
    expect(within(screen.getByRole('list', { name: 'შენახული თემების რიგი' })).getAllByRole('listitem').map(item => item.textContent)).toEqual(before);
  });
});
