// @vitest-environment jsdom
import {afterEach,describe,it,expect} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {Grade2LogicLab} from '../src/lessons/exercises/Grade2LogicLab';
import {CalendarLab} from '../src/lessons/exercises/CalendarTools';
import {EqualPartsLab} from '../src/lessons/exercises/FractionTools';
afterEach(cleanup);
describe('Grade 2 interactive explorations',()=>{
 it.each([['triangle','4','5'],['code','7','8'],['age','4','10'],['eliminate','⭐','❤️'],['color','🔵','🔴'],['conditions','9','12'],['estimate','3','4']] as const)('supports hint, retry, success and reset: %s',(mode,wrong,right)=>{render(<Grade2LogicLab mode={mode}/>);fireEvent.click(screen.getByRole('button',{name:wrong}));expect(screen.getByRole('status').textContent).toContain('კიდევ სცადე');fireEvent.click(screen.getByRole('button',{name:right}));expect(screen.getByRole('status').textContent).toContain('სწორია');fireEvent.click(screen.getByRole('button',{name:'თავიდან'}));expect(screen.getByRole('status').textContent).toContain('აირჩიე');});
 it('walks through leap day and supports button navigation',()=>{render(<CalendarLab tool={{tool:'calendar-lab',year:2024,month:2,day:28}}/>);fireEvent.click(screen.getByRole('button',{name:'ერთი დღით წინ'}));expect(screen.getByRole('status').textContent).toContain('29');fireEvent.click(screen.getByRole('button',{name:'ერთი დღით წინ'}));expect(screen.getByRole('status').textContent).toContain('მარტ');});
 it('supports selecting three equal parts',()=>{render(<EqualPartsLab tool={{tool:'equal-parts-lab',parts:3,shapes:['square']}}/>);fireEvent.click(screen.getByRole('button',{name:'აიღე ერთი ნაწილი'}));expect(screen.getByRole('status').textContent).toContain('1/3');});
});
