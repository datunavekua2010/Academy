import { useEffect } from 'react';
import { findPolicy, POLICY_UPDATED, POLICY_VERSION } from './policies';
import { PolicyLinks } from './PolicyLinks';
import './policies.css';

export default function PolicyPage({path}:{path:string}) {
 const policy=findPolicy(path);
 useEffect(()=>{document.title=policy?`${policy.title} — Axiom Academy`:'Page not found — Axiom Academy';window.scrollTo({top:0,behavior:'auto'});},[policy]);
 return <div className="policy-page" lang="en"><header className="policy-header"><a href="#home" className="policy-brand">✦ Axiom Academy</a><a href="#home">Back to home</a></header>
 <main id="policy-main" className="policy-main">
 {policy?<><p className="policy-eyebrow">Axiom Academy · {POLICY_VERSION} · Last updated: <time dateTime="2026-11-16">{POLICY_UPDATED}</time></p><h1>{policy.title}</h1>
 <div className="policy-notice"><strong>Draft — confirmation required</strong><p>The merchant’s legal identity and contact details have not been supplied, and the final paid-service terms are not ready. Online payments are unavailable. This draft requires merchant and qualified Georgian legal review.</p></div>
 {policy.sections.map(section=><section key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</section>)}
 {(policy.id==='privacy'||policy.id==='legislative-compliance'||policy.id==='refund-cancellation')&&<section><h2>Legal references</h2><p><a href="https://matsne.gov.ge/en/document/view/5827307">Georgian Law on Personal Data Protection</a> · <a href="https://matsne.gov.ge/en/document/view/5420598">Georgian Law on the Protection of Consumer Rights</a></p></section>}
 <section aria-labelledby="merchant-title"><h2 id="merchant-title">Merchant and contact</h2><dl className="policy-merchant"><div><dt>Registered legal name</dt><dd>Not confirmed</dd></div><div><dt>Registered address</dt><dd>Not confirmed</dd></div><div><dt>Telephone</dt><dd>Not confirmed</dd></div><div><dt>Payment support email</dt><dd>Not confirmed</dd></div></dl><p>These details and a privacy-request contact must be supplied before paid service is enabled.</p></section></>:<><h1>Page not found</h1><p>Choose a policy below or return to the home page.</p></>}
 </main><footer className="policy-footer"><strong>Policies and terms</strong><PolicyLinks language="en" className="policy-links"/><a href="#home">Home</a></footer></div>;
}
