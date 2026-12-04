import { POLICIES } from './policies';
export function PolicyLinks({className='',language='ka'}:{className?:string;language?:'ka'|'en'}) {
 return <nav aria-label={language==='en'?'Policies and terms':'პოლიტიკები და პირობები'} lang={language} className={className}>{POLICIES.map(policy=><a key={policy.id} href={`#/policies/${policy.id}`}>{language==='en'?policy.title:policy.georgianTitle}</a>)}</nav>;
}
