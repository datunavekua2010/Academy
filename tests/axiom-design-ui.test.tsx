// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import ModernLanding from '../src/modern-landing/ModernLanding';
import { CompanionControl } from '../src/design/Companion';
beforeEach(()=>{localStorage.clear();window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();localStorage.clear();});
it('switches illustrative product tabs by keyboard without displaying multiple panels',()=>{
 render(<ModernLanding/>);const tabs=screen.getByRole('tablist',{name:'სანიმუშო სივრცეები'});const student=within(tabs).getByRole('tab',{name:'მოსწავლე'});student.focus();fireEvent.keyDown(student,{key:'ArrowRight'});
 const parent=within(tabs).getByRole('tab',{name:'მშობელი'});expect(parent.getAttribute('aria-selected')).toBe('true');expect(document.activeElement).toBe(parent);expect(screen.getByRole('tabpanel',{name:'მშობელი'})).toBeTruthy();expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
});
it('shares the companion preference with the exercise control',()=>{
 render(<><ModernLanding/><CompanionControl/></>);const buttons=screen.getAllByRole('button',{name:'მეგობრის დამალვა'});fireEvent.click(buttons[0]);expect(screen.getAllByRole('button',{name:'მეგობრის გამოჩენა'})).toHaveLength(2);expect(document.querySelector('.premium-landing')?.getAttribute('data-hide-companion')).toBe('true');
});
