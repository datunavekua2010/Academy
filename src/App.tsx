import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CURRICULUM } from './practice/curriculum';
import practiceImage from './assets/landing/practice.png';
import testMakerImage from './assets/landing/test-maker.png';
import studentStudyImage from './assets/landing/student-study.webp';
import teacherImage from './assets/landing/teacher-session.webp';
import './academy-landing.css';
import { PolicyLinks } from './legal/PolicyLinks';
import { FAMILY_PLANS } from './legal/plans';

const navigation = [
  ['#platform', 'პლატფორმა'], ['#students', 'მოსწავლეებისთვის'], ['#tutors', 'მასწავლებლებისთვის'], ['#approach', 'რატომ Axiom?'], ['#pricing', 'ფასები'],
] as const;
/** Grades with a local, tab-only placement preview. */
// The student placement-assessment preview currently covers Grades I–IV only.
const PLACEMENT_PREVIEW_GRADES = [1, 2, 3, 4] as const;

const topics = CURRICULUM.find((grade) => grade.grade === 3)!.topics.filter((topic) => [
  'g3-ricxvebi100', 'g3-ertnishna-moqmedebebi', 'g3-gamravleba', 'g3-gazomva-geometria', 'g3-kanonzomiereba-logika', 'g3-wiladebi-shesavali',
].includes(topic.id));
const familyPlans = FAMILY_PLANS.map(plan => [plan.name, plan.price, `${plan.students} მოსწავლე`]);
const faq = [
  ['რა არის Axiom Academy?', 'Axiom Academy მათემატიკის ციფრული პლატფორმაა: აქ ერთიანდება თემების მიხედვით დალაგებული მასალა, სავარჯიშოები და ტესტის შექმნის ხელსაწყო.'],
  ['ვის შეუძლია პლატფორმის გამოყენება?', 'პლატფორმა განკუთვნილია მოსწავლეებისთვის, ოჯახებისთვის და მასწავლებლებისთვის, რომლებსაც მათემატიკის პრაქტიკა და სასწავლო რესურსები სჭირდებათ.'],
  ['რას მოიცავს მოსწავლის პაკეტი?', 'მოსწავლის მიმართულება აერთიანებს არსებულ სასწავლო მასალას, ინტერაქტიულ ვარჯიშს და მოსწავლის სივრცეში პროგრესის ნახვას. პაკეტის საბოლოო პირობები და შეძენა ჯერ არ არის ხელმისაწვდომი.'],
  ['რას მოიცავს მასწავლებლის სივრცე?', 'მასწავლებლებისთვის პროგრამა უფასოა. შეგიძლიათ დაათვალიეროთ სავარჯიშოების შაბლონები და შექმნათ ტესტი პასუხების ფურცლით. ანგარიშის რეგისტრაცია ჯერ არ არის ხელმისაწვდომი.'],
  ['როგორ მუშაობს სავარჯიშოების ბიბლიოთეკა?', 'აირჩიეთ კლასი, თემა და ქვეთემა. არსებულ შაბლონებს შეუძლიათ სხვადასხვა ვარიანტის შექმნა; ხელმისაწვდომობა ქვეთემის მიხედვით განსხვავდება.'],
  ['როგორ შევქმნა ტესტი?', 'მასწავლებლის სივრცეში დაამატეთ სავარჯიშოს ტიპები, აირჩიეთ შაბლონები და რაოდენობები, შემდეგ შექმენით ერთი გაერთიანებული ტესტი. ქაღალდის ფორმატს ყველა შაბლონი არ უჭერს მხარს.'],
  ['აქვს თუ არა ტესტს პასუხების ფურცელი?', 'დიახ. შექმნილი დავალებების მიხედვით შეგიძლიათ ცალ-ცალკე ჩამოტვირთოთ მოსწავლის ტესტისა და პასუხების PDF ფაილები.'],
  ['რომელი კლასები და თემებია ხელმისაწვდომი?', 'სასწავლო გეგმა მოიცავს I–IX კლასებს, მათ შორის რიცხვებს, მოქმედებებს, გეომეტრიასა და ლოგიკას. ყველა დაგეგმილი გაკვეთილი ჯერ გამოქვეყნებული არ არის.'],
  ['არსებობს უფასო პაკეტი?', 'მასწავლებლებისთვის პროგრამა უფასოა. მშობლებისთვის განკუთვნილია ფასიანი საოჯახო პაკეტები; მათი ონლაინ შეძენა ჯერ არ არის ხელმისაწვდომი.'],
  ['როგორ მივიღო წვდომა პლატფორმაზე?', 'გამოიყენეთ მოსწავლის ან მასწავლებლის სივრცის ბმული. ანგარიშის რეგისტრაცია და პაკეტის ონლაინ შეძენა ამჟამად ხელმისაწვდომი არ არის.'],
];
type IconName = 'grid' | 'layers' | 'check' | 'spark' | 'chart' | 'file' | 'plus' | 'compass';
function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    layers: <><path d="m3 8 9-5 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
    check: <><rect x="3" y="3" width="18" height="18" rx="5"/><path d="m8 12 2.5 2.5L16.5 9"/></>,
    spark: <><path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/></>,
    chart: <><path d="M4 20h16M6 17v-5M11 17V7M16 17v-8M21 17V4"/></>,
    file: <><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h4M9 12h6M9 16h6"/></>,
    plus: <><path d="M12 4v16M4 12h16"/><circle cx="12" cy="12" r="10"/></>,
    compass: <><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
function PriceRows({ items }: { items: string[][] }) {
  return <div className="al-price-rows">{items.map(([name, price, detail]) => <div key={name}><span><strong>{name}</strong>{detail && <small>{detail}</small>}</span><b>{price} ₾</b></div>)}</div>;
}

export default function App() {
  const landingRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [diagnosticOpen, setDiagnosticOpen] = useState(false);
  const [diagnosticGrade, setDiagnosticGrade] = useState<number | null>(null);
  const diagnosticButton = useRef<HTMLButtonElement>(null);
  const diagnosticPanel = useRef<HTMLDivElement>(null);
  useEffect(() => { if (diagnosticOpen) diagnosticPanel.current?.focus(); }, [diagnosticOpen]);
  // Reveal only elements initially below the viewport. Without observer support,
  // JavaScript, or with reduced motion, all content remains visible.
  useEffect(() => {
    const root = landingRef.current;
    if (!root || typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const elements = Array.from(root.querySelectorAll<HTMLElement>('.al-reveal'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('al-reveal-pending');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px 60px 0px', threshold: 0 });
    elements.forEach(element => {
      if (element.getBoundingClientRect().top > window.innerHeight + 60) element.classList.add('al-reveal-pending');
      observer.observe(element);
    });
    return () => { observer.disconnect(); elements.forEach(element => element.classList.remove('al-reveal-pending')); };
  }, []);
  const [selectedGrade, setSelectedGrade] = useState(3);
  const [exampleAnswer, setExampleAnswer] = useState<string | null>(null);
  const selectedTopics = selectedGrade === 3 ? topics : CURRICULUM.find(grade => grade.grade === selectedGrade)!.topics.slice(0, 6);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return <div className="axiom-landing" ref={landingRef}>
    <a className="al-skip" href="#main-content">მთავარ შიგთავსზე გადასვლა</a>
    <header className="al-header"><div className="al-container al-nav">
      <a className="al-brand" href="#home" aria-label="Axiom Academy — მთავარი"><span className="al-brand-mark" aria-hidden="true">✦</span><span>Axiom<strong> Academy</strong></span></a>
      <nav id="landing-navigation" aria-label="მთავარი ნავიგაცია" className={menuOpen ? 'al-nav-links is-open' : 'al-nav-links'}>{navigation.map(([href,label]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}</nav>
      <a className="al-login" href="#/account/login">შესვლა <span aria-hidden="true">↗</span></a>
      <button type="button" className="al-menu" aria-label={menuOpen ? 'მენიუს დახურვა' : 'მენიუს გახსნა'} aria-expanded={menuOpen} aria-controls="landing-navigation" onClick={() => setMenuOpen(!menuOpen)}><span/><span/><span/></button>
    </div></header>
    <main id="main-content">
      <section className="al-hero" id="home"><div className="al-container al-hero-grid">
        <div className="al-hero-copy"><p className="al-kicker"><span/> მათემატიკა იწყება ცნობისმოყვარეობით</p>
          <h1>მათემატიკა, რომელიც <em>მომავლისთვის</em> გამზადებს<span className="al-period">.</span></h1>
          <p className="al-hero-intro">აღმოაჩინე ახალი იდეები, იფიქრე სხვადასხვა გზით და ივარჯიშე შენს ტემპში — ერთი პატარა ნაბიჯით ერთ ჯერზე.</p>
          <div className="al-actions"><button type="button" ref={diagnosticButton} className="al-button al-button-primary al-diagnostic-button" aria-expanded={diagnosticOpen} aria-controls="landing-diagnostic" onClick={() => setDiagnosticOpen(open => !open)}>აირჩიე შენი კლასი <span aria-hidden="true">↗</span></button><a className="al-button al-button-outline" href="#/preview/student">დაათვალიერე პლატფორმა <span aria-hidden="true">↗</span></a></div>
          <div className="al-diagnostic-entry">
            {diagnosticOpen && <div id="landing-diagnostic" className="al-diagnostic-panel" ref={diagnosticPanel} tabIndex={-1} onKeyDown={event => { if (event.key === 'Escape') { setDiagnosticOpen(false); diagnosticButton.current?.focus(); } }}>
              <h2>აირჩიეთ კლასი</h2><p>ეს არჩევანი ეხება მოსწავლის საწყის შეფასებას და არა მასწავლებლის ტესტის შემქმნელს. მასწავლებლის სივრცეში ტესტის შექმნა და პასუხების PDF ჩამოტვირთვა ხელმისაწვდომია.</p>
              <fieldset className="al-diagnostic-grades"><legend>ბავშვის კლასი</legend>{CURRICULUM.map(grade => <label key={grade.grade}><input type="radio" name="diagnostic-grade" value={grade.grade} checked={diagnosticGrade === grade.grade} onChange={() => setDiagnosticGrade(grade.grade)} /><span>{grade.roman} კლასი</span></label>)}</fieldset>
              {diagnosticGrade !== null && <div className="al-diagnostic-status" role="status">{diagnosticGrade <= 8 ? <p>{PLACEMENT_PREVIEW_GRADES.includes(diagnosticGrade as 1 | 2 | 3 | 4) ? `${['','პირველი','მეორე','მესამე','მეოთხე'][diagnosticGrade]} კლასის სანიმუშო ტესტი შეგიძლიათ დაათვალიეროთ;` : ''} ანგარიშზე მიბმული საწყისი შეფასება ხელმისაწვდომია I–VIII კლასის მოსწავლეებისთვის შესვლის შემდეგ. შედეგები ანგარიშზე ინახება.</p> : <p>IX კლასის ანგარიშზე მიბმული საწყისი შეფასება ჯერ ხელმისაწვდომი არ არის; ეს არ ეხება მასწავლებლის ტესტის შექმნას.</p>}</div>}
              {diagnosticGrade !== null && diagnosticGrade <= 8 && <a className="al-button al-button-primary" href="#/account/login">შესვლა <span aria-hidden="true">↗</span></a>}
              <button type="button" className="al-diagnostic-close" onClick={() => { setDiagnosticOpen(false); diagnosticButton.current?.focus(); }}>დახურვა</button>
            </div>}
          </div>
          <p className="al-hero-caption">სანიმუშო სივრცეების დათვალიერება ანგარიშის გარეშე</p>
        </div>
        <div className="al-hero-art" aria-label="მოსწავლე და მასწავლებელი მათემატიკას სწავლობენ">
          <figure className="al-hero-photo al-hero-photo-main"><img src={studentStudyImage} alt="მოსწავლე რვეულით მათემატიკის სავარჯიშოს ასრულებს"/><figcaption>აღმოაჩინე შენი გზა <span aria-hidden="true">↗</span></figcaption></figure>
          <figure className="al-hero-photo al-hero-photo-side"><img src={teacherImage} alt="მასწავლებელი მოსწავლეს მათემატიკის ამოცანაში ეხმარება"/><figcaption>ერთად ვსწავლობთ <span aria-hidden="true">✳</span></figcaption></figure>
          <div className="al-hero-note"><span className="al-hero-note-symbol" aria-hidden="true">+ ÷</span><span><strong>იფიქრე. სცადე. აღმოაჩინე.</strong><small>პატარა ნაბიჯები — დიდი იდეებისკენ</small></span></div>
          <span className="al-hero-sparkle" aria-hidden="true">✳</span>
        </div>
      </div></section>
      <section className="al-proof al-container" aria-label="პლატფორმის შესაძლებლობები"><div><span className="al-proof-icon">I–IX</span><strong>კლასების მიხედვით</strong><small>თემები დალაგებულია სასწავლო გზად</small></div><div><span className="al-proof-icon">500+</span><strong>ინტერაქტიული შაბლონი</strong><small>სხვადასხვა ტიპის მათემატიკური სავარჯიშო</small></div><div><span className="al-proof-icon">PDF</span><strong>ტესტი და პასუხები</strong><small>მასწავლებლის ტესტის შემქმნელიდან</small></div></section>
      <section className="al-discover al-section" id="platform"><div className="al-container"><div className="al-discover-head al-reveal"><p className="al-eyebrow">სწავლა აღმოჩენით</p><h2>მათემატიკა იწყება ცნობისმოყვარეობით<span className="al-period">.</span></h2><p>ყველაფერი, რაც მათემატიკის პრაქტიკისთვის გჭირდება — ერთ სივრცეში.</p></div>
        <div className="al-story-list">
          <article className="al-story al-reveal"><div className="al-story-art al-art-blue"><div className="al-mini-card"><span className="al-mini-label">აღმოაჩინე კანონზომიერება</span><svg viewBox="0 0 260 190" aria-hidden="true"><defs><pattern id="al-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#d4e0e8" strokeWidth="1"/></pattern></defs><rect x="12" y="10" width="236" height="160" fill="url(#al-grid)"/><path d="M35 146h180M78 165V27" stroke="#181b1b" strokeWidth="2"/><path d="M78 124 122 102 166 80 210 58" fill="none" stroke="#527dec" strokeWidth="3"/><g fill="#527dec"><circle cx="78" cy="124" r="5"/><circle cx="122" cy="102" r="5"/><circle cx="166" cy="80" r="5"/><circle cx="210" cy="58" r="5"/></g></svg><span className="al-mini-note">ყოველ ნაბიჯზე — ერთი აღმოჩენა</span></div></div><div className="al-story-copy"><span className="al-story-number">01 / გაიგე</span><h3>ცნებები, რომლებიც გასაგები ხდება</h3><p>ვიზუალური მაგალითები და ნაბიჯ-ნაბიჯ ახსნა რთულ იდეებს უფრო ახლოს მოგიტანს. ჯერ დაინახე, შემდეგ თავად სცადე.</p><a href="#/preview/student/lessons">გაკვეთილების ნახვა <span>↗</span></a></div></article>
          <article className="al-story al-story-reverse al-reveal"><div className="al-story-art al-art-peach"><div className="al-mini-card al-math-card"><span className="al-mini-label">სცადე თავად</span><p>რამდენია <strong>3/4 + 1/4</strong> ?</p><div className="al-answer-grid" role="group" aria-label="მაგალითის პასუხები">{['1/2','1','4/8','2'].map(answer=><button key={answer} type="button" aria-pressed={exampleAnswer===answer} className={exampleAnswer===answer ? (answer==='1' ? 'is-answer' : 'is-incorrect') : undefined} onClick={()=>setExampleAnswer(answer)}>{answer}</button>)}</div><small aria-live="polite">{exampleAnswer ? exampleAnswer==='1' ? 'სწორია! 3/4 + 1/4 = 4/4 = 1.' : 'კიდევ სცადე — შეკრიბე მრიცხველები.' : 'იფიქრე, სანამ პასუხს აირჩევ'}</small></div></div><div className="al-story-copy"><span className="al-story-number">02 / იფიქრე</span><h3>შექმნილია იმისთვის, რომ იფიქრო</h3><p>მრავალფეროვანი სავარჯიშოები გიბიძგებს, გამოსავალი დამოუკიდებლად მოძებნო და პასუხთან ერთად მისი გზაც გაიაზრო.</p><a href="#/preview/student/practice">სავარჯიშოების ნახვა <span>↗</span></a></div></article>
          <article className="al-story al-reveal" id="students"><div className="al-story-art al-art-green"><div className="al-product-card"><img src={practiceImage} alt="მათემატიკის სავარჯიშოს ინტერფეისი გამრავლების თემაზე" loading="lazy"/></div><span className="al-floating-star">✳</span></div><div className="al-story-copy"><span className="al-story-number">03 / ივარჯიშე</span><h3>პრაქტიკა შენს ტემპში</h3><p>აირჩიე კლასი და თემა, მიიღე უკუკავშირი და დაუბრუნდი იმ საკითხებს, რომელთა განმტკიცებაც გინდა.</p><a href="#/preview/student">მოსწავლის სივრცე <span>↗</span></a></div></article>
          <article className="al-story al-story-reverse al-reveal"><div className="al-story-art al-art-lavender"><div className="al-mini-card al-progress-card"><span className="al-mini-label">პატარა ნაბიჯები, დიდი გზა</span><div className="al-progress-lines"><span><i/> ახალი თემა <b>✓</b></span><span><i/> სავარჯიშოები <b>✓</b></span><span><i/> შემდეგი ნაბიჯი <b>→</b></span></div></div></div><div className="al-story-copy"><span className="al-story-number">04 / გააგრძელე</span><h3>შექმნილია სწავლის გასაგრძელებლად</h3><p>თემებად დალაგებული გზა გეხმარება დაინახო, რა გაიარე და საიდან გააგრძელო. თითოეული მცდელობა წინ გადადგმული ნაბიჯია.</p><a href="#/preview/student">დაიწყე დათვალიერება <span>↗</span></a></div></article>
        </div>
      </div></section>
      <section className="al-curriculum al-section" id="program"><div className="al-container al-curriculum-panel al-reveal"><div className="al-center"><p className="al-eyebrow">აღმოაჩინე შენი გზა</p><h2>I–IX კლასების მათემატიკა — ნაბიჯ-ნაბიჯ<span className="al-period">.</span></h2><p>საფუძვლებიდან უფრო რთულ იდეებამდე — თემა-თემად, შენს ტემპში.</p></div><div className="al-grade-tabs" role="group" aria-label="კლასის არჩევა">{CURRICULUM.map(grade=><button key={grade.grade} type="button" aria-pressed={selectedGrade===grade.grade} onClick={()=>setSelectedGrade(grade.grade)}>{grade.roman} კლასი</button>)}</div><div className="al-curriculum-content"><div className="al-curriculum-list"><span>სასწავლო თემები</span><div className="al-topic-grid">{selectedTopics.map(topic=><article key={topic.id}><h3>{topic.title}</h3></article>)}</div><a href="#/preview/student/practice">ყველა თემის ნახვა ↗</a></div><div className="al-curriculum-visual"><div className="al-curriculum-squares" aria-hidden="true"><span>×</span><span>+</span><span>÷</span><span>=</span></div><strong>სწავლა აღმოჩენით</strong><small>ყოველდღე ცოტა მეტი გაგება.</small></div></div></div></section>
      <section className="al-student-benefits al-section al-reveal" aria-labelledby="student-benefits-title"><div className="al-container">
        <div className="al-student-benefits-heading"><div><p className="al-eyebrow">მოსწავლეებისთვის</p><h2 id="student-benefits-title">პატარა ნაბიჯები.<br/>მეტი აღმოჩენა<span className="al-period">.</span></h2></div><p>მათემატიკის სწავლას თავისი რიტმი აქვს. აირჩიე, რას დაუთმობ დროს დღეს, და დაუბრუნდი თემას მაშინ, როცა დაგჭირდება.</p></div>
        <div className="al-student-benefit-grid">
          <article className="al-student-benefit"><span className="al-benefit-mark al-benefit-lilac" aria-hidden="true">✳</span><h3>დაიწყე ნაცნობი თემით</h3><p>დაათვალიერე კლასები და თემები, შემდეგ აირჩიე, რისი შესწავლა ან გამეორება გინდა.</p><a href="#/preview/student/practice">თემების დათვალიერება <span aria-hidden="true">↗</span></a></article>
          <article className="al-student-benefit"><span className="al-benefit-mark al-benefit-peach" aria-hidden="true">+</span><h3>იფიქრე სხვადასხვა გზით</h3><p>სურათები, მაგალითები და სხვადასხვა ტიპის კითხვები იდეის დანახვაში დაგეხმარება.</p><a href="#/preview/student/lessons">გაკვეთილების დათვალიერება <span aria-hidden="true">↗</span></a></article>
          <article className="al-student-benefit"><span className="al-benefit-mark al-benefit-green" aria-hidden="true">↗</span><h3>გააგრძელე შენს ტემპში</h3><p>დაუთმე დრო რთულ საკითხს, სცადე კიდევ ერთხელ და ნაბიჯ-ნაბიჯ განამტკიცე ნასწავლი.</p><a href="#/preview/student">მოსწავლის სივრცის ნახვა <span aria-hidden="true">↗</span></a></article>
        </div><p className="al-student-benefits-note">სანიმუშო სივრცეში ხელმისაწვდომობა თემისა და ანგარიშის რეჟიმის მიხედვით განსხვავდება.</p>
      </div></section>
      <section className="al-student-journey al-section" aria-labelledby="student-journey-title"><div className="al-container al-student-journey-grid al-reveal">
        <div className="al-journey-art" aria-hidden="true"><div className="al-journey-paper"><span className="al-journey-label">ერთი ნაბიჯი ერთ დროს</span><div className="al-journey-row"><span>01</span><strong>აირჩიე თემა</strong><b>↗</b></div><div className="al-journey-row"><span>02</span><strong>დააკვირდი მაგალითს</strong><b>✳</b></div><div className="al-journey-row"><span>03</span><strong>სცადე თავად</strong><b>✓</b></div></div><span className="al-journey-spark">✳</span></div>
        <div className="al-journey-copy"><p className="al-eyebrow">სწავლის შენი გზა</p><h2 id="student-journey-title">გაიგე, სცადე და ისევ აღმოაჩინე<span className="al-period">.</span></h2><p>ახალი იდეის გაგებას დრო სჭირდება. შეგიძლია ჯერ მაგალითს დააკვირდე, შემდეგ სავარჯიშოები დაათვალიერო და ნასწავლს ისევ დაუბრუნდე.</p><a className="al-text-link" href="#/preview/student/practice">ნახე სავარჯიშოები <span aria-hidden="true">↗</span></a></div>
      </div></section>
      <section className="al-real-life al-section" id="approach"><div className="al-container al-real-list"><span id="benefits" className="al-anchor"/><span id="testimonials" className="al-anchor"/><article className="al-real-row al-reveal"><img src={studentStudyImage} alt="მოსწავლე მათემატიკას სწავლობს სამუშაო მაგიდასთან" loading="lazy"/><div><p className="al-eyebrow">სწავლა შენს რიტმში</p><h2>მეტი, ვიდრე უბრალოდ სავარჯიშოები<span className="al-period">.</span></h2><p>შეისწავლე ახალი ცნებები და იმუშავე დამოუკიდებლად, მაშინ, როცა შენთვის მოსახერხებელია. შენ ირჩევ, საიდან დაიწყო.</p><a className="al-text-link" href="#/preview/student">გაიცანი მოსწავლის სივრცე ↗</a></div></article><article className="al-real-row al-real-reverse al-reveal" id="tutors"><img src={teacherImage} alt="მასწავლებელი და მოსწავლე ერთად მუშაობენ სავარჯიშოზე" loading="lazy"/><div><p className="al-eyebrow">მასწავლებლებისთვის</p><h2>ნაკლები დრო სავარჯიშოების მომზადებაზე<span className="al-period">.</span></h2><p>შეარჩიე თემები, შექმენი ტესტი და ჩამოტვირთე პასუხების ფურცელი — მეტი დრო დაუთმე სწავლების პროცესს.</p><a className="al-text-link" href="#/preview/teacher/interventions">ნახე ტესტის შემქმნელი ↗</a></div></article></div></section>
      <section className="al-teacher-demo al-section"><div className="al-container al-demo-grid"><div><p className="al-eyebrow">მასწავლებლის ხელსაწყო</p><h2>რამდენიმე თემა.<br/>ერთი ტესტი.</h2><p>აირჩიე სავარჯიშოების ტიპები და შექმენი ტესტი პასუხების ფურცლით.</p><small>საილუსტრაციო მაგალითი; შაბლონების ხელმისაწვდომობა და ვარიანტების რაოდენობა განსხვავდება.</small></div><img src={testMakerImage} alt="ტესტის შემქმნელში არჩეული სავარჯიშოს ტიპი და რაოდენობა" loading="lazy"/></div></section>
      <section className="al-section al-pricing" id="pricing"><div className="al-container"><div className="al-section-head al-center"><p className="al-eyebrow">პაკეტები</p><h2>შეარჩიე შენთვის შესაფერისი პაკეტი<span className="al-period">.</span></h2><p>აირჩიე, როგორ გსურს Axiom Academy-ის გამოყენება.</p></div><p className="al-pricing-notice">მასწავლებლებისთვის პროგრამა უფასოა; მშობლებისთვის განკუთვნილია ქვემოთ მოცემული ფასიანი საოჯახო პაკეტები. რეგისტრაცია და ონლაინ შეძენა ამჟამად მიუწვდომელია; ბილინგის პერიოდი, საგადასახადო რეჟიმი და საბოლოო პირობები დასაზუსტებელია. ბმულები პლატფორმის დათვალიერებაზე გადადის.</p><div className="al-pricing-grid"><article className="al-price-card" id="student-plan"><span className="al-price-eyebrow"><Icon name="spark"/> მშობლებისა და ოჯახებისთვის</span><h3>საოჯახო პაკეტები</h3><p>ფასიანი პაკეტები ბავშვების მათემატიკის პრაქტიკისა და არსებული სასწავლო მასალისთვის.</p><PriceRows items={familyPlans}/><p>პაკეტების პირობები და ბილინგის პერიოდი დასადასტურებელია. გამოწერა და ონლაინ გადახდა ჯერ არ მუშაობს.</p><p className="al-benefits-note">ქვემოთ მოცემულია პლატფორმის შესაძლებლობები; ფასიან პაკეტებში მათი ზუსტი შემადგენლობა ჯერ დადასტურებული არ არის.</p><ul className="al-check-list">
          <li>სხვადასხვა ტიპის გენერირებული მათემატიკის სავარჯიშო</li>
          <li className="al-benefit-unavailable">500-ზე მეტი ინტერაქტიული გაკვეთილი — სამომავლო მიზანი</li>
          <li>შესაბამისი დონის სავარჯიშოები</li>
          <li>პროგრესის ნახვა მოსწავლის სივრცეში</li>
          <li>სწავლა ნებისმიერ დროსა და ადგილას, ინტერნეტით</li>
          <li>მყისიერი უკუკავშირი პასუხებზე</li>
          <li>კლასებისა და თემების მიხედვით დალაგებული სასწავლო გზა</li>
          <li>თავდაჯერებულობის გაძლიერება პრაქტიკით</li>
          <li>დამოუკიდებლად სწავლა</li>
          <li>ყველაფერი ერთ პლატფორმაზე</li>
        </ul><a href="#/preview/student" className="al-button al-button-outline">ნახე მოსწავლის სივრცე <span aria-hidden="true">↗</span></a></article>
        <article className="al-price-card al-price-tutor" id="tutor-plan"><span className="al-price-eyebrow"><Icon name="file"/> მასწავლებლებისთვის</span><h3>მასწავლებლის სივრცე</h3><p>სავარჯიშოები და ტესტის შექმნის ხელსაწყო.</p><div className="al-free-price"><strong>უფასო</strong><span>მასწავლებლებისთვის</span></div><ul className="al-check-list"><li>არსებული გენერირებული სავარჯიშოების დათვალიერება</li><li>მოსწავლეების შედეგების ერთ სივრცეში ნახვა.</li><li>სავარჯიშოებისა და საშინაო დავალებების მართვა.</li><li>ტესტების შედგენა არსებული სავარჯიშოებიდან.</li><li>მშობლისთვის გასაზიარებელი პროგრესის ანგარიშების მომზადება.</li><li>გაკვეთილის ჩანაწერებისა და უკუკავშირის ორგანიზება.</li><li>ტესტის ავტომატური შედგენა და პასუხების PDF</li><li>საკლასო ოთახების ნიმუში</li><li>პროგრესის ანგარიშის ავტომატური მომზადება ბრაუზერში შენახული მონაცემებით</li><li className="al-benefit-unavailable">ტესტის ავტომატური შეფასება — სამომავლო მიზანი</li></ul><p className="al-benefits-note">მოსწავლის შედეგები და დავალებები ამ ბრაუზერის ერთ სანიმუშო პროფილს უკავშირდება. გაკვეთილის ჩანაწერები დროებითია და პირადი არ არის. ანგარიშის გაზიარებას მასწავლებელი თავად იწყებს; შედეგები სერვერზე არ მოწმდება.</p><a href="#/preview/teacher/interventions" className="al-button al-button-primary">ნახე მასწავლებლის სივრცე <span aria-hidden="true">↗</span></a></article></div></div></section>
      <section className="al-section al-faq-section" id="faq"><div className="al-container al-faq-grid"><div><p className="al-eyebrow">ხშირი კითხვები</p><h2>კითხვები?<br/>მოვძებნოთ პასუხები<span className="al-period">.</span></h2><p className="al-body">რაც უნდა იცოდე პლატფორმის, რესურსებისა და წვდომის შესახებ.</p></div><div className="al-faq-list">{faq.map(([q,a]) => <details key={q}><summary>{q}<span aria-hidden="true"/></summary><p>{a}</p></details>)}</div></div></section>
      <section className="al-final" style={{backgroundImage:`linear-gradient(90deg, rgba(15,18,15,.82), rgba(15,18,15,.3)), url(${studentStudyImage})`}}><div className="al-container al-final-inner"><p className="al-eyebrow">პატარა ნაბიჯებით წინ</p><h2>მოდი, ერთად<br/>აღმოვაჩინოთ.</h2><p>მათემატიკის ახალი თავგადასავალი აქ იწყება.</p><a className="al-button al-button-light" href="#/preview/student">გაიცანი პლატფორმა <span aria-hidden="true">↗</span></a></div></section>
    </main>
    <footer className="al-footer"><div className="al-container al-footer-grid"><div><a className="al-brand" href="#home"><span className="al-brand-mark" aria-hidden="true">✦</span><span>Axiom<strong> Academy</strong></span></a><p>სწავლა, პრაქტიკა და აღმოჩენები<br/>ერთ სივრცეში.</p><p>მოვაჭრის იურიდიული სახელი, მისამართი, ტელეფონი და გადახდის მხარდაჭერის ელფოსტა: დაუდასტურებელია.</p></div><div><strong>პლატფორმა</strong><a href="#platform">როგორ მუშაობს</a><a href="#program">სასწავლო გეგმა</a><a href="#pricing">პაკეტები</a><a href="#faq">ხშირი კითხვები</a></div><div><strong>სივრცეები</strong><a href="#/preview/student">მოსწავლეებისთვის</a><a href="#/preview/teacher">მასწავლებლებისთვის</a><a href="#/spaces">სივრცის არჩევა</a><a href="#/account/login">შესვლა</a></div><div><strong>ჩვენი მიდგომა</strong><a href="#approach">რატომ Axiom?</a><a href="#students">სწავლა შენს ტემპში</a><a href="#tutors">მასწავლებლის ხელსაწყოები</a></div><div><strong>პოლიტიკები</strong><PolicyLinks className="al-policy-links" /></div></div><div className="al-container al-footer-bottom"><span>© {new Date().getFullYear()} Axiom Academy</span><span>შექმნილია ცნობისმოყვარე გონებისთვის ✳</span></div></footer>
  </div>;
}
