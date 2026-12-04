// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CurriculumAccordion } from '../src/practice/components/CurriculumAccordion';
import type { Topic } from '../src/practice/types';
import { useState } from 'react';

it('renders exercise rows only when their topic and unit are open and remembers unit state', () => {
  const topics: Topic[] = [{ id:'one', title:'თემა', summary:'', emoji:'', tone:'blue', units:[{id:'unit',code:'U01',title:'ერთეული',subtopics:[{id:'a',title:'ქვეთემა',summary:''}]}] }];
  const renderSubtopic = vi.fn(() => <p>სავარჯიშო</p>);
  function Example() {
    const [open,setOpen] = useState<string|null>(null);
    return <CurriculumAccordion topics={topics} openTopicId={open} onToggleTopic={id=>setOpen(open ? null : id)} renderSubtopic={renderSubtopic}/>;
  }
  render(<Example />);
  expect(renderSubtopic).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button',{name:/თემა.*1 ქვეთემა/}));
  expect(renderSubtopic).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button',{name:/U01.*ერთეული/}));
  expect(screen.getByText('სავარჯიშო')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/თემა.*1 ქვეთემა/}));
  expect(screen.queryByText('სავარჯიშო')).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:/თემა.*1 ქვეთემა/}));
  expect(screen.getByText('სავარჯიშო')).toBeTruthy();
});
