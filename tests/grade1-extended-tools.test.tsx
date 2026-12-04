// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { CountPath, HundredChart, SortSymbols, TenGroups } from '../src/lessons/exercises/FoundationTools';
import { CountObjects } from '../src/lessons/exercises/ExploreToolsU02';
afterEach(cleanup);
it('counts each object once and gives a useful double-count message', () => {
 render(<CountObjects spec={{tool:'count-objects',glyph:'apple',counts:[2],layouts:[{layout:'scatter',seed:2}]}} />);
 fireEvent.click(screen.getByRole('button',{name:'ვაშლი 1'}));
 fireEvent.click(screen.getByRole('button',{name:'ვაშლი 1'}));
 expect(screen.getByText(/ეს უკვე დათვლილია/)).toBeTruthy();
 fireEvent.click(screen.getByRole('button',{name:'ვაშლი 2'}));
 expect(screen.getByText(/ყველა საგანი დავთვალეთ/)).toBeTruthy();
});
it('moves forward and back one step and handles an incorrect selection', () => {
 const view=render(<CountPath start={5} direction="forward" steps={2} />);
 fireEvent.click(screen.getByRole('button',{name:'5'})); expect(screen.getByText(/სცადე ისევ/)).toBeTruthy();
 fireEvent.click(screen.getByRole('button',{name:'6'})); fireEvent.click(screen.getByRole('button',{name:'7'}));
 expect(screen.getByText(/გზა გაიარე/)).toBeTruthy(); view.unmount();
 render(<CountPath start={5} direction="backward" steps={1} />);
 fireEvent.click(screen.getByRole('button',{name:'4'})); expect(screen.getByText(/გზა გაიარე/)).toBeTruthy();
});
it('explores a hundred chart by buttons and directions', () => {
 render(<HundredChart start={24} />);
 fireEvent.click(screen.getByRole('button',{name:'ქვემოთ'})); expect(screen.getByRole('button',{name:'რიცხვი 34'}).getAttribute('aria-pressed')).toBe('true');
 fireEvent.click(screen.getByRole('button',{name:'მარჯვნივ'})); expect(screen.getByRole('button',{name:'რიცხვი 35'}).getAttribute('aria-pressed')).toBe('true');
});
it('reveals tens without a timer', () => {
 render(<TenGroups groups={3} />); fireEvent.click(screen.getByRole('button',{name:'კიდევ ერთი ათეული'}));
 expect(screen.getByText(/ათეულები: 2/)).toBeTruthy();
 const group=screen.getByRole('button',{name:'ათეული 2'}); fireEvent.click(group);
 const field=screen.getByRole('group',{name:'ათეული 2'}); fireEvent.click(within(field).getByRole('button',{name:'ვარსკვლავი 1'}));
 expect(screen.getByText('დათვლილია 1.')).toBeTruthy();
});
it('sorts numbers and symbols with feedback and retries', () => {
 const view=render(<SortSymbols mode="parity" />);
 fireEvent.click(screen.getByRole('button',{name:'კენტი'})); expect(screen.getByText(/ჯერ არ არის სწორი/)).toBeTruthy();
 fireEvent.click(screen.getByRole('button',{name:'ლუწი'})); expect(screen.getByText('7')).toBeTruthy(); view.unmount();
 render(<SortSymbols mode="symbols" />); fireEvent.click(screen.getByRole('button',{name:'ასო'})); expect(screen.getByText('4')).toBeTruthy();
});
