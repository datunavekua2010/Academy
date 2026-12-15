// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { LessonLibrary } from '../src/lessons/LessonLibrary';
const state=vi.hoisted(()=>({grade:'1 კლასი'}));
vi.mock('../src/student/session',()=>({useStudentSession:()=>({student:{grade:state.grade}})}));
afterEach(()=>cleanup());
it('opens the assigned grade for every numeric connected-student profile',()=>{const romans=['','I','II','III','IV','V','VI','VII','VIII','IX'];for(let grade=1;grade<=9;grade++){state.grade=`${grade} კლასი`;const {unmount,container}=render(<LessonLibrary/>);expect(screen.getByRole('button',{name:`${romans[grade]} კლასი`}).getAttribute('aria-pressed')).toBe('true');const links=Array.from(container.querySelectorAll('.lib-unit'));expect(links.length).toBeGreaterThan(0);expect(links.every(l=>l.getAttribute('href')!.startsWith(`#/student/lessons/g${grade}-`))).toBe(true);unmount();}});
