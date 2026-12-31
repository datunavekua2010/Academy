// @vitest-environment jsdom
import './helpers/signed-in-student';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StudentApp } from '../src/student/StudentApp';
import { ResponseInput } from '../src/lessons/exercises/ResponseInput';
import { FeedbackSheet } from '../src/lessons/exercises/Feedback';
import type { AttemptState } from '../src/lessons/attempt';

function go(hash: string) {
  window.location.hash = hash;
  return render(<StudentApp />);
}

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = vi.fn();
});
afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.location.hash = '';
});

describe('Grade 9 exercise UI upgrades', () => {
  it('adds the g9 class to lessons in every grade', () => {
    go('#/student/lessons/g9-u01-l1');
    expect(screen.getByTestId('lesson-player').classList.contains('lp-root--g9')).toBe(true);
    cleanup();

    go('#/student/lessons/g4-u01-l1');
    const g4 = screen.getByTestId('lesson-player');
    expect(g4.classList.contains('lp-root--g9')).toBe(true);
    expect(g4.getAttribute('data-grade')).toBe('4');
  });

  it('shows a hint button on a Grade 9 question and opens the hint in the coach bubble', () => {
    go('#/student/lessons/g9-u01-l1');
    expect(screen.queryByRole('button', { name: 'მინიშნება' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'გაგრძელება' }));
    fireEvent.click(screen.getByRole('button', { name: 'მინიშნება' }));
    expect(screen.getByText('ნულზე დაბალი მნიშვნელობა ნულზე ნაკლებია.')).toBeTruthy();
    // the mascot avatar renders in the coach bubble for Grade 9
    expect(document.querySelector('.lp-bubble .lp-bubble-avatar')).toBeTruthy();
  });

  it('highlights an empty choice answer as incomplete', () => {
    go('#/student/lessons/g9-u01-l1');
    fireEvent.click(screen.getByRole('button', { name: 'გაგრძელება' }));
    fireEvent.click(screen.getByRole('button', { name: 'პასუხის შემოწმება' }));
    const sheet = document.querySelector('.lp-actions .lp-feedback-sheet');
    expect(sheet?.textContent).toContain('შეავსე პასუხი');
    expect(document.querySelector('.lp-choices.is-incomplete')).toBeTruthy();
  });

  it('shows the number pad for Grade 9 numeric answers and edits the value', () => {
    function Harness() {
      const [value, setValue] = useState('');
      return (
        <ResponseInput
          response={{ type: 'numeric', answer: 42 }}
          value={value}
          onChange={(next) => setValue(String(next))}
          onSubmit={() => undefined}
          disabled={false}
          label="პასუხი"
          grade9
        />
      );
    }
    const { container } = render(<Harness />);
    expect(container.querySelector('.lp-keypad')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '4' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect((screen.getByLabelText('პასუხი') as HTMLInputElement).value).toBe('42');
    fireEvent.click(screen.getByRole('button', { name: 'წაშლა' }));
    expect((screen.getByLabelText('პასუხი') as HTMLInputElement).value).toBe('4');
    fireEvent.click(screen.getByRole('button', { name: 'გასუფთავება' }));
    expect((screen.getByLabelText('პასუხი') as HTMLInputElement).value).toBe('');
  });

  it('adds the explanation after the second miss in Grade 9 feedback', () => {
    const state: AttemptState = {
      status: 'answering',
      attempts: 2,
      hintsShown: 0,
      firstTry: false,
      last: { verdict: 'incorrect', feedback: 'ჯერ არ არის სწორი.' },
    };
    const { container } = render(
      <FeedbackSheet
        question={{ id: 'q', kind: 'question', stage: 'practice', prompt: 'p', response: { type: 'numeric', answer: 4 }, hints: [], explanation: 'ახსნა მეორე ცდის შემდეგ.' } as never}
        state={state}
        grade9
      />,
    );
    expect(container.querySelector('.lp-feedback-extra')?.textContent).toContain('ახსნა მეორე ცდის შემდეგ.');
  });
});
