// @vitest-environment jsdom
import './helpers/signed-in-student';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {StudentApp} from '../src/student/StudentApp';
import {topicsForGrade,getLessonEntry,getUnit,allLessonEntries} from '../src/lessons/catalog';
import {LESSON_CONTENT} from '../src/lessons/content';
import {parseLessonsRoute,gradeFromLabel} from '../src/lessons/routes';
import {getSubtopic} from '../src/practice/curriculum';
import {LEARN_STORAGE_KEY,resetProgressCache,setLessonProgressOwner} from '../src/lessons/progress';
beforeEach(()=>{localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.scrollTo=vi.fn();window.location.hash='#/student/lessons';});
afterEach(()=>{cleanup();localStorage.clear();setLessonProgressOwner(null);resetProgressCache();window.location.hash='';});
describe('Grade 8 planned lesson schedule',()=>{
 it('registers 80 lessons across 16 units in order with all 160 explicit existing homework references',()=>{
  const topics=topicsForGrade(8);expect(topics).toHaveLength(16);const codes:string[]=[];const ids=new Set<string>();let seq=0;
  topics.forEach((topic,index)=>{expect(topic.grade).toBe(8);expect(topic.units).toHaveLength(1);const unit=topic.units[0]!,code=`U${String(index+1).padStart(2,'0')}`;expect(unit.id).toBe(`g8-${code.toLowerCase()}`);expect(unit.lessons).toHaveLength(5);expect(getUnit(unit.id)).toBe(unit);unit.lessons.forEach((lesson,j)=>{seq++;expect(lesson.id).toBe(`${unit.id}-l${j+1}`);expect(lesson.sequenceNumber).toBe(seq);expect(lesson.planned).toBe(seq>80);expect(lesson.title.trim()).toBeTruthy();expect(LESSON_CONTENT[lesson.id]?.id).toBe(lesson.id);expect(LESSON_CONTENT[lesson.id]?.status).toBe('published');expect(getLessonEntry(lesson.id)).toBe(lesson);expect(ids.has(lesson.id)).toBe(false);ids.add(lesson.id);expect(lesson.homeworkRefs?.map(x=>x.code)).toEqual([`${code}.${j*2+1}`,`${code}.${j*2+2}`]);lesson.homeworkRefs!.forEach(ref=>{expect(ref.grade).toBe(8);const actual=getSubtopic(8,ref.topicId,ref.subtopicId);expect(actual).toBeTruthy();expect(ref.title).toBe(actual!.title);codes.push(ref.code);});});});expect(seq).toBe(80);expect(new Set(codes).size).toBe(160);expect(allLessonEntries().filter(e=>e.grade===8)).toHaveLength(80);
 });
 it('displays the grade selector, honest planning status, unit and non-playable lesson references',async()=>{
  const {container}=render(<StudentApp/>);fireEvent.click(screen.getByRole('button',{name:'VIII კლასი'}));expect(screen.getByRole('button',{name:'VIII კლასი'}).getAttribute('aria-pressed')).toBe('true');const lib=container.querySelector('.lib')!;expect(within(lib as HTMLElement).getByRole('note').textContent).toContain('ეროვნული სასწავლო გეგმის');expect(within(lib as HTMLElement).getByRole('note').textContent).toContain('U14–U16');expect(within(lib as HTMLElement).getByRole('note').textContent).toContain('ავტომატურად არ ინიშნება');expect(within(lib as HTMLElement).getByRole('note').textContent).not.toContain('მონახაზ');const links=Array.from(lib.querySelectorAll('.lib-unit'));expect(links).toHaveLength(16);expect(links[12]!.textContent).not.toContain('დაგეგმილი გაკვეთილი');fireEvent.click(links[12]!);await waitFor(()=>expect(screen.getByRole('heading',{name:`U13. ${getUnit('g8-u13')!.title}`})).toBeTruthy());const items=within(screen.getByRole('list')).getAllByRole('listitem');expect(items).toHaveLength(5);expect(items[0]!.textContent).toContain('გაკვეთილი 61 · U13.1');expect(items[0]!.textContent).toContain(`U13.1 — ${getUnit('g8-u13')!.lessons[0].homeworkRefs![0].title}`);expect(items[0]!.textContent).toContain(`U13.2 — ${getUnit('g8-u13')!.lessons[0].homeworkRefs![1].title}`);expect(within(items[0]!).getByRole('link').getAttribute('href')).toContain('g8-u13-l1');expect(within(items[0]!).queryByTestId('dev-label')).toBeNull();expect(screen.getByRole('link',{name:/ჩემი გაკვეთილები/}).getAttribute('href')).toBe('#/student/lessons/grade/8');
 });
 it('opens the final lesson without recording progress before navigation',()=>{
  window.location.hash='#/student/lessons/g8-u16-l5';render(<StudentApp/>);expect(screen.getByRole('heading',{name:'სანამ დავიწყებთ'})).toBeTruthy();expect(screen.getByRole('button',{name:'პასუხის შემოწმება'})).toBeTruthy();expect(localStorage.getItem(LEARN_STORAGE_KEY)).toBeNull();expect(parseLessonsRoute('g8-u16-l5')).toEqual({page:'lesson',lessonId:'g8-u16-l5'});expect(gradeFromLabel('VIII კლასი')).toBe(8);expect(gradeFromLabel('8 კლასი')).toBe(8);
 });
});
