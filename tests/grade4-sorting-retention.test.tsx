// @vitest-environment jsdom
import {useState} from 'react';
import {describe,it,expect,afterEach} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {NumberBins} from '../src/lessons/exercises/NumberBins';
afterEach(cleanup);
function Harness(){const [value,setValue]=useState('');return <NumberBins items={['36','15','42','26']} bins={['1-ლი ადგილი','2-ე ადგილი','3-ე ადგილი','4-ე ადგილი']} answers={[2,0,3,1]} value={value} onChange={setValue} disabled={false}/>}
describe('Grade 4 number sorting',()=>{it('retains correctly placed cards when another card is misplaced and corrected',()=>{render(<Harness/>);const tray=screen.getByRole('group',{name:'დასალაგებელი ბარათები'});fireEvent.click(within(tray).getByRole('button',{name:'15'}));fireEvent.click(screen.getByRole('button',{name:'1-ლი ადგილი'}));fireEvent.click(within(tray).getByRole('button',{name:'26'}));fireEvent.click(screen.getByRole('button',{name:'3-ე ადგილი'}));expect(screen.getByRole('status').textContent).toContain('არ შეესაბამება');expect(screen.getByRole('button',{name:'ამოღება: 15'})).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'ამოღება: 26'}));fireEvent.click(within(tray).getByRole('button',{name:'26'}));fireEvent.click(screen.getByRole('button',{name:'2-ე ადგილი'}));expect(screen.getByRole('button',{name:'ამოღება: 15'})).toBeTruthy();expect(screen.getByRole('status').textContent).toContain('სწორ');});});
