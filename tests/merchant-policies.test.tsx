// @vitest-environment jsdom
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {Entry} from '../src/Entry';
import {POLICIES,POLICY_VERSION} from '../src/legal/policies';

beforeEach(()=>{window.location.hash='';window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();window.location.hash='';});
function go(hash:string){window.location.hash=hash;fireEvent(window,new HashChangeEvent('hashchange'));}
it('links all six policies in the public footer and loads every route and direct refresh',async()=>{
 render(<Entry/>);
 const footer=await screen.findByRole('contentinfo',{}, {timeout:15000});
 const nav=within(footer).getByRole('navigation',{name:'პოლიტიკები და პირობები'});
 expect(within(nav).getAllByRole('link')).toHaveLength(6);
 for(const policy of POLICIES){
  expect(within(nav).getByRole('link',{name:policy.georgianTitle}).getAttribute('href')).toBe(`#/policies/${policy.id}`);
  go(`#/policies/${policy.id}`);
  expect(await screen.findByRole('heading',{level:1,name:policy.title})).toBeTruthy();
  expect(document.title).toContain(policy.title);
  expect(screen.getByText(POLICY_VERSION,{exact:false})).toBeTruthy();
  expect(screen.getByText('Draft — confirmation required')).toBeTruthy();
  expect(screen.getAllByText('Not confirmed')).toHaveLength(4);
 }
 cleanup();window.location.hash='#/policies/privacy';render(<Entry/>);
 expect(await screen.findByRole('heading',{level:1,name:'Privacy Policy'})).toBeTruthy();
 go('#/policies/unknown');expect(await screen.findByRole('heading',{level:1,name:'Page not found'})).toBeTruthy();
 go('#home');expect(await screen.findByRole('navigation',{name:'მთავარი ნავიგაცია'}, {timeout:15000})).toBeTruthy();
},30000);
it('does not misrepresent a checkout or ask for card details',async()=>{
 render(<Entry/>);await screen.findByRole('navigation',{name:'მთავარი ნავიგაცია'},{timeout:15000});
 expect(screen.getByText(/რეგისტრაცია და ონლაინ შეძენა ამჟამად მიუწვდომელია/)).toBeTruthy();
 expect(document.querySelector('input[autocomplete="cc-number"],input[autocomplete="cc-csc"]')).toBeNull();
 go('#/policies/payment');expect(await screen.findByText(/No automatic charges, access activation or recurring billing currently occur/)).toBeTruthy();
});
it('keeps the policy text readable and structured with mobile layout rules',()=>{
 const css=readFileSync('src/legal/policies.css','utf8');
 expect(css).toContain('@media(max-width:480px)');expect(css).toContain('overflow-wrap:anywhere');expect(css).toContain('flex-direction:column');expect(css).toContain('line-height:1.7');
 expect(POLICIES).toHaveLength(6);for(const p of POLICIES){expect(p.sections.length).toBeGreaterThan(1);expect(p.sections.every(s=>s.title && s.paragraphs.length)).toBe(true);}
});
it('includes policy navigation in the public preview choice',async()=>{
 window.location.hash='#/spaces';render(<Entry/>);
 expect(await screen.findByRole('navigation',{name:'პოლიტიკები და პირობები'})).toBeTruthy();
});

it('shows the confirmed intended plans and makes their unavailable status clear',async()=>{
 render(<Entry/>);await screen.findByRole('navigation',{name:'მთავარი ნავიგაცია'},{timeout:15000});
 const prices=screen.getByText('Solo').closest('.al-price-rows')!;
 for(const [name,price,students] of [['Solo','19.99','1 მოსწავლე'],['Duo','34.99','2 მოსწავლე'],['Trio','53.99','3 მოსწავლე']]){
  const row=within(prices as HTMLElement).getByText(name).closest('div')!;expect(row.textContent).toContain(price);expect(row.textContent).toContain(students);
 }
 expect(prices.textContent).not.toContain('Four');expect(prices.textContent?.match(/30 დღე/g)).toHaveLength(3);expect(screen.getByText(/ავტომატური განახლება ყოველ 30 დღეში/)).toBeTruthy();
 go('#/policies/payment');expect(await screen.findByText(/Solo: ₾19.99 for 1 student; Duo: ₾34.99 for 2 students; Trio: ₾53.99 for 3 students/)).toBeTruthy();
 expect(screen.getByText(/renew automatically every 30 days/)).toBeTruthy();
 expect(screen.getByText(/eight lessons per 30-day period/)).toBeTruthy();
 expect(screen.getByText(/Neither a subscription cancellation control nor a verified support email is available/)).toBeTruthy();
});
it('preserves the undecided refund policy and distinguishes legal withdrawal from the business refund window',async()=>{
 window.location.hash='#/policies/refund-cancellation';render(<Entry/>);
 expect(await screen.findByText(/seven-day refund request window after purchase is proposed for legal review/)).toBeTruthy();
 expect(screen.getByText(/14-calendar-day withdrawal right/)).toBeTruthy();
 expect(screen.getByText(/Cancellation of future charges does not automatically refund a past payment/)).toBeTruthy();
});

it('describes intended cancellation and refund terms without claiming operational controls or limiting legal rights',async()=>{
 window.location.hash='#/policies/refund-cancellation';render(<Entry/>);
 expect(await screen.findByText(/access ordinarily continuing until the end of the paid 30-day period/)).toBeTruthy();
 expect(screen.getByText(/Neither method is available yet/)).toBeTruthy();
 expect(screen.getByText(/not a final rule and does not limit statutory rights/)).toBeTruthy();
 expect(screen.getByText(/No automatic denial follows from having used a lesson/)).toBeTruthy();
});
