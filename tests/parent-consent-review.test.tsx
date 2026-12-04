// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import {ConsentReview,type ConsentReviewService} from '../src/parent-consent/ConsentReview';
afterEach(cleanup);
const item={purpose:'sample',version:'v1',notice:'შეტყობინება ტესტისთვის',state:'not_recorded' as const,recordedVersion:null,revision:0};
it('is unavailable by default and does not present a consent checkbox',()=>{
 render(<ConsentReview childId="child"/>);expect(screen.queryByRole('checkbox')).toBeNull();expect(screen.getByText(/თანხმობის მართვა ჯერ მიუწვდომელია/)).toBeTruthy();
});
it('requires an unchecked, explicit choice for each purpose and displays the server notice',async()=>{
 const change=vi.fn().mockResolvedValue(undefined);const service:ConsentReviewService={list:vi.fn().mockResolvedValue([item]),change};
 render(<ConsentReview childId="child" service={service}/>);await screen.findByText(item.notice);
 const checkbox=screen.getByRole('checkbox') as HTMLInputElement;expect(checkbox.checked).toBe(false);
 const button=screen.getByRole('button',{name:'თანხმობის დადასტურება'}) as HTMLButtonElement;expect(button.disabled).toBe(true);
 fireEvent.click(checkbox);fireEvent.click(button);
 await waitFor(()=>expect(change).toHaveBeenCalledTimes(1));expect(change).toHaveBeenCalledWith(expect.objectContaining({childId:'child',purpose:'sample',version:'v1',action:'grant',expectedRevision:0,confirmed:true}));
});
it('requires a separate explicit action to withdraw the recorded notice version',async()=>{
 const change=vi.fn().mockResolvedValue(undefined);const service:ConsentReviewService={list:vi.fn().mockResolvedValue([{...item,state:'granted',recordedVersion:'v0',revision:3}]),change};
 render(<ConsentReview childId="child" service={service}/>);await screen.findByText(item.notice);
 expect(screen.getByText(/საჭიროა ახალი შეტყობინების განხილვა/)).toBeTruthy();
 fireEvent.click(screen.getByRole('checkbox'));fireEvent.click(screen.getByRole('button',{name:'თანხმობის გამოთხოვა'}));
 await waitFor(()=>expect(change).toHaveBeenCalledWith(expect.objectContaining({action:'withdraw',version:'v0',expectedRevision:3})));
});
it('does not claim success on an uncertain result',async()=>{
 const service:ConsentReviewService={list:vi.fn().mockResolvedValue([item]),change:vi.fn().mockRejectedValue(new Error('private'))};
 render(<ConsentReview childId="child" service={service}/>);await screen.findByText(item.notice);fireEvent.click(screen.getByRole('checkbox'));fireEvent.click(screen.getByRole('button',{name:'თანხმობის დადასტურება'}));
 await screen.findByRole('alert');expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false);expect(screen.queryByText('private')).toBeNull();
});
