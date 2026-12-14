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
 <div className="policy-notice"><strong>Draft — confirmation required</strong><p>Company and contact details have been supplied, but the registered legal entity name and registered address still require confirmation, and the final paid-service terms are not ready. Online payments are unavailable. This draft requires merchant and qualified Georgian legal review.</p></div>
 {policy.sections.map(section=><section key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</section>)}
 {(policy.id==='privacy'||policy.id==='legislative-compliance'||policy.id==='refund-cancellation')&&<section><h2>Legal references</h2><p><a href="https://matsne.gov.ge/en/document/view/5827307">Georgian Law on Personal Data Protection</a> · <a href="https://matsne.gov.ge/en/document/view/5420598">Georgian Law on the Protection of Consumer Rights</a></p></section>}
 <section aria-labelledby="merchant-title"><h2 id="merchant-title">Merchant and contact</h2><dl className="policy-merchant"><div><dt>Company / trading name</dt><dd>Axiom Academy</dd></div><div><dt>Identification code</dt><dd>01003006394</dd></div><div><dt>Registered legal name</dt><dd>Axiom Academy (trading name; registered legal entity name requires confirmation)</dd></div><div><dt>Registered address</dt><dd>Tskneti, Mwvane Street 11, Georgia (requires confirmation)</dd></div><div><dt>Website</dt><dd><a href="https://axiacad.uk">https://axiacad.uk</a></dd></div><div><dt>Support email</dt><dd><a href="mailto:axieduhelp@gmail.com">axieduhelp@gmail.com</a></dd></div><div><dt>Telephone</dt><dd>Not provided</dd></div><div><dt>Payment service provider</dt><dd>Flitt (subject to verification of the live integration)</dd></div></dl><p>The registered legal entity name and registered address shown above require confirmation before they are represented as independently verified facts. A privacy-request contact is axieduhelp@gmail.com.</p></section></>:<><h1>Page not found</h1><p>Choose a policy below or return to the home page.</p></>}
 </main><footer className="policy-footer"><strong>Policies and terms</strong><PolicyLinks language="en" className="policy-links"/><a href="#home">Home</a></footer></div>;
}
