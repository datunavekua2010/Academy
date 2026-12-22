import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CURRICULUM } from './practice/curriculum';
import practiceImage from './assets/landing/practice.png';
import testMakerImage from './assets/landing/test-maker.png';
import studentStudyImage from './assets/landing/student-study.webp';
import teacherImage from './assets/landing/teacher-session.webp';
import './academy-landing.css';
import { PolicyLinks } from './legal/PolicyLinks';
import { FAMILY_PLANS } from './legal/plans';
import { useRawHashRoute } from './router';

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

type IconName = 'spark' | 'file';
function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    spark: <path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z" />,
    file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h4M9 12h6M9 16h6" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
function PriceRows({ items }: { items: string[][] }) {
  return <div className="al-price-rows">{items.map(([name, price, detail]) => <div key={name}><span><strong>{name}</strong>{detail && <small>{detail}</small>}</span><b>{price} ₾</b></div>)}</div>;
}

/** Small tutor badge. Axiom's own mark — no borrowed mascot character. */
function TutorBadge() {
  return <span className="al-tutor-badge" aria-hidden="true"><span>A</span></span>;
}

function SiteHeader({ menuOpen, onToggleMenu, onNavigate }: { menuOpen: boolean; onToggleMenu: () => void; onNavigate: () => void }) {
  return <header className="al-header"><div className="al-container">
    <div className="al-header-pill">
      <a className="al-brand" href="#home" aria-label="Axiom Academy — მთავარი"><span>Axiom<strong> Academy</strong></span></a>
      <nav id="landing-navigation" aria-label="მთავარი ნავიგაცია" className={menuOpen ? 'al-nav-links is-open' : 'al-nav-links'}>{navigation.map(([href, label]) => <a key={href} href={href} onClick={onNavigate}>{label}</a>)}</nav>
      <div className="al-header-actions">
        <a className="al-login" href="#/account/login">შესვლა</a>
        <a className="al-get-started" href="#/preview/student">დაიწყე</a>
        <button type="button" className="al-menu" aria-label={menuOpen ? 'მენიუს დახურვა' : 'მენიუს გახსნა'} aria-expanded={menuOpen} aria-controls="landing-navigation" onClick={onToggleMenu}><span /><span /><span /></button>
      </div>
    </div>
  </div></header>;
}

function LandingFooter() {
  return <footer className="al-footer"><div className="al-container">
    <div className="al-footer-grid">
      <div><strong>პლატფორმა</strong><a href="#platform">როგორ მუშაობს</a><a href="#program">სასწავლო გეგმა</a><a href="#pricing">პაკეტები</a><a href="#faq">ხშირი კითხვები</a></div>
      <div><strong>სივრცეები</strong><a href="#/preview/student">მოსწავლეებისთვის</a><a href="#/preview/teacher">მასწავლებლებისთვის</a><a href="#/spaces">სივრცის არჩევა</a><a href="#/account/login">შესვლა</a></div>
      <div><strong>ჩვენი მიდგომა</strong><a href="#approach">რატომ Axiom?</a><a href="#students">სწავლა შენს ტემპში</a><a href="#tutors">მასწავლებლის ხელსაწყოები</a></div>
      <div><strong>პოლიტიკები</strong><PolicyLinks className="al-policy-links" /></div>
    </div>
    <p className="al-footer-legal">სწავლა, პრაქტიკა და აღმოჩენები ერთ სივრცეში. მოვაჭრის იურიდიული სახელი, მისამართი, ტელეფონი და გადახდის მხარდაჭერის ელფოსტა: დაუდასტურებელია.</p>
    <div className="al-footer-word" aria-hidden="true">Axiom Academy</div>
    <div className="al-footer-bottom"><span>© {new Date().getFullYear()} Axiom Academy</span><span>შექმნილია ცნობისმოყვარე გონებისთვის ✳</span></div>
  </div></footer>;
}

/**
 * Separate placeholder sections behind the two blue links in the widgets
 * below. The owner will supply the real text for these pages later; the
 * headings and empty content area are ready for it.
 */
const PLACEHOLDER_PAGES: Record<string, { eyebrow: string; title: string; intro: string }> = {
  '/mastery-assessments': {
    eyebrow: 'Axiom Academy',
    title: 'ათვისების შეფასებები',
    intro: 'აქ მალე გამოქვეყნდება ინფორმაცია იმაზე, თუ როგორ მუშაობს ათვისების შეფასებები Axiom Academy-ში.',
  },
  '/try-it-out': {
    eyebrow: 'Axiom Academy',
    title: 'სცადე',
    intro: 'აქ მალე გამოქვეყნდება ინფორმაცია იმაზე, თუ როგორ შეგიძლია Axi-სთან ერთად სცადო.',
  },
};

function PlaceholderPage({ page }: { page: { eyebrow: string; title: string; intro: string } }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { window.scrollTo?.({ top: 0 }); document.title = `${page.title} — Axiom Academy`; }, [page.title]);
  return <div className="axiom-landing al-placeholder-page">
    <SiteHeader menuOpen={menuOpen} onToggleMenu={() => setMenuOpen(open => !open)} onNavigate={() => setMenuOpen(false)} />
    <main className="al-container al-placeholder-main">
      <a className="al-back-link" href="#home">← მთავარ გვერდზე</a>
      <p className="al-eyebrow">{page.eyebrow}</p>
      <h1>{page.title}</h1>
      <p className="al-placeholder-intro">{page.intro}</p>
      {/* Owner-supplied text for this section goes here. */}
      <div className="al-placeholder-body" aria-hidden="true"><span /></div>
    </main>
    <LandingFooter />
  </div>;
}

const EXPANSION_CHIPS = ['2x', '4x', '8x', '2', '4', '8'];
const LOGIC_CHIPS = ['18', '19', '20', '21', '22'];
const PROFILES = [
  { name: 'ანა', accuracy: '94.5%', delta: '▲ 2.3%', bars: [52, 74, 66, 92, 80, 58, 26] },
  { name: 'გიორგი', accuracy: '88.1%', delta: '▲ 4.0%', bars: [40, 58, 84, 70, 62, 44, 34] },
  { name: 'ნინო', accuracy: '91.7%', delta: '▲ 1.2%', bars: [64, 70, 58, 86, 94, 68, 42] },
];
const WEEKDAYS = ['ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ', 'კვ'];

function GradeVisual({ grade }: { grade: number }) {
  if (grade === 9) return <div className="al-area-model" aria-hidden="true">
    <span className="al-area-side">y</span><span className="al-area-top">4</span>
    <div className="al-area-grid"><span className="is-main">y²</span><span>4y</span><span>2y</span><span className="is-dim">8</span></div><strong>(y + 2)(y + 4)</strong>
  </div>;
  if (grade === 3) return <div className="al-fraction-visual" aria-hidden="true">
    <div className="al-fraction-row"><span className="is-on" /><span className="is-on" /><span className="is-on" /><span /></div>
    <strong>3/4 + 1/4 = 1</strong>
  </div>;
  return <div className="al-grade-symbols" aria-hidden="true"><span>×</span><span>+</span><span>÷</span><span>√</span><span>π</span><span>=</span></div>;
}

export default function App() {
  const landingRef = useRef<HTMLDivElement>(null);
  const rawPath = useRawHashRoute();
  const placeholder = PLACEHOLDER_PAGES[rawPath];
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
  }, [placeholder]);
  const [selectedGrade, setSelectedGrade] = useState(3);
  const [exampleAnswer, setExampleAnswer] = useState<string | null>(null);
  const [tutorTab, setTutorTab] = useState<'math' | 'logic'>('math');
  const [expansionPicks, setExpansionPicks] = useState<string[]>([]);
  const [logicPick, setLogicPick] = useState<string | null>(null);
  const [days, setDays] = useState(3);
  const [homeworkReply, setHomeworkReply] = useState<string | null>(null);
  const [profileIndex, setProfileIndex] = useState(0);
  const selectedTopics = selectedGrade === 3 ? topics : CURRICULUM.find(grade => grade.grade === selectedGrade)!.topics.slice(0, 6);
  const selectedGradeData = CURRICULUM.find(grade => grade.grade === selectedGrade)!;
  const additionalTopics = selectedGradeData.topics.length - selectedTopics.length;
  const expansionDone = expansionPicks.length === 3 && ['2x', '4x', '8'].every(chip => expansionPicks.includes(chip));
  const profile = PROFILES[profileIndex];
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  if (placeholder) return <PlaceholderPage page={placeholder} />;
  return <div className="axiom-landing" ref={landingRef}>
    <a className="al-skip" href="#main-content">მთავარ შიგთავსზე გადასვლა</a>
    <SiteHeader menuOpen={menuOpen} onToggleMenu={() => setMenuOpen(!menuOpen)} onNavigate={() => setMenuOpen(false)} />
    <main id="main-content">
      <section className="al-hero" id="home"><div className="al-container">
        <div className="al-hero-cards">
          <div className="al-hero-card al-hero-card-a">
            <span className="al-hero-card-label">გამოთქმის შევსება</span>
            <div className="al-area-model al-area-model-small">
              <span className="al-area-side">z</span><span className="al-area-top">2</span>
              <div className="al-area-grid"><span className="is-main">z²</span><span>2z</span><span>z</span><span className="is-dim">2</span></div>
            </div>
            <p>(z + 2)(z + 1) = z² + <b>□</b> + 2</p>
          </div>
          <div className="al-hero-card al-hero-card-b">
            <span className="al-hero-card-label">სცადე თავად</span>
            <p>რამდენია <strong>3/4 + 1/4</strong> ?</p>
            <div className="al-answer-grid" role="group" aria-label="მაგალითის პასუხები">{['1/2', '1', '4/8', '2'].map(answer => <button key={answer} type="button" aria-pressed={exampleAnswer === answer} className={exampleAnswer === answer ? (answer === '1' ? 'is-answer' : 'is-incorrect') : undefined} onClick={() => setExampleAnswer(answer)}>{answer}</button>)}</div>
            <small aria-live="polite">{exampleAnswer ? exampleAnswer === '1' ? 'სწორია! 3/4 + 1/4 = 4/4 = 1.' : 'კიდევ სცადე — შეკრიბე მრიცხველები.' : 'იფიქრე, სანამ პასუხს აირჩევ'}</small>
          </div>
          <div className="al-hero-card al-hero-card-c">
            <span className="al-hero-card-label">შექმენი გრაფიკი</span>
            <svg viewBox="0 0 220 130" aria-hidden="true"><path d="M18 112h190M28 108V14" stroke="#111" strokeWidth="2" /><path d="M28 92 74 66 120 44 196 18" fill="none" stroke="#7c5cd6" strokeWidth="3" /><g fill="#7c5cd6"><circle cx="74" cy="66" r="5" /><circle cx="120" cy="44" r="5" /><circle cx="196" cy="18" r="5" /></g></svg>
            <p>B = 100 − 10D</p>
          </div>
          <div className="al-hero-card al-hero-card-d">
            <span className="al-hero-card-label">გრაფიკული უტოლობა</span>
            <svg viewBox="0 0 220 130" aria-hidden="true"><path d="M14 66h194M110 10v112" stroke="#111" strokeWidth="2" /><path d="M30 26 190 96" stroke="#e8a33d" strokeWidth="3" /><circle cx="88" cy="52" r="6" fill="#e8a33d" /><circle cx="150" cy="76" r="6" fill="#fff" stroke="#e8a33d" strokeWidth="3" /></svg>
            <p>y ≥ −x + 4</p>
          </div>
        </div>
        <div className="al-hero-copy">
          <h1>შენი პირადი დამრიგებელი <em>მათემატიკასა და ლოგიკაში</em></h1>
          <p className="al-hero-intro">დაიწყე ნულიდან, იმუშავე საშინაო დავალებებზე და მოემზადე გამოცდებისთვის Axi-სთან ერთად — შენს ვიზუალურ, ინტერაქციულ დამრიგებელთან.</p>
          <div className="al-actions">
            <button type="button" ref={diagnosticButton} className="al-button al-button-green" aria-expanded={diagnosticOpen} aria-controls="landing-diagnostic" onClick={() => setDiagnosticOpen(open => !open)}>მე მოსწავლე ვარ</button>
            <a className="al-button al-button-white" href="#pricing">მე მშობელი ან მასწავლებელი ვარ</a>
          </div>
          <div className="al-diagnostic-entry">
            {diagnosticOpen && <div id="landing-diagnostic" className="al-diagnostic-panel" ref={diagnosticPanel} tabIndex={-1} onKeyDown={event => { if (event.key === 'Escape') { setDiagnosticOpen(false); diagnosticButton.current?.focus(); } }}>
              <h2>აირჩიეთ კლასი</h2><p>ეს არჩევანი ეხება მოსწავლის საწყის შეფასებას და არა მასწავლებლის ტესტის შემქმნელს. მასწავლებლის სივრცეში ტესტის შექმნა და პასუხების PDF ჩამოტვირთვა ხელმისაწვდომია.</p>
              <fieldset className="al-diagnostic-grades"><legend>ბავშვის კლასი</legend>{CURRICULUM.map(grade => <label key={grade.grade}><input type="radio" name="diagnostic-grade" value={grade.grade} checked={diagnosticGrade === grade.grade} onChange={() => setDiagnosticGrade(grade.grade)} /><span>{grade.roman} კლასი</span></label>)}</fieldset>
              {diagnosticGrade !== null && <div className="al-diagnostic-status" role="status">{diagnosticGrade <= 8 ? <p>{PLACEMENT_PREVIEW_GRADES.includes(diagnosticGrade as 1 | 2 | 3 | 4) ? `${['', 'პირველი', 'მეორე', 'მესამე', 'მეოთხე'][diagnosticGrade]} კლასის სანიმუშო ტესტი შეგიძლიათ დაათვალიეროთ;` : ''} ანგარიშზე მიბმული საწყისი შეფასება ხელმისაწვდომია I–VIII კლასის მოსწავლეებისთვის შესვლის შემდეგ. შედეგები ანგარიშზე ინახება.</p> : <p>IX კლასის ანგარიშზე მიბმული საწყისი შეფასება ჯერ ხელმისაწვდომი არ არის; ეს არ ეხება მასწავლებლის ტესტის შექმნას.</p>}</div>}
              {diagnosticGrade !== null && diagnosticGrade <= 8 && <a className="al-button al-button-green" href="#/account/login">შესვლა</a>}
              <button type="button" className="al-diagnostic-close" onClick={() => { setDiagnosticOpen(false); diagnosticButton.current?.focus(); }}>დახურვა</button>
            </div>}
          </div>
          <p className="al-hero-caption">სანიმუშო სივრცეების დათვალიერება ანგარიშის გარეშე</p>
        </div>
        <div className="al-proof" aria-label="პლატფორმის შესაძლებლობები">
          <div><span className="al-proof-icon">I–IX</span><strong>კლასების მიხედვით</strong><small>თემები დალაგებულია სასწავლო გზად</small></div>
          <div><span className="al-proof-icon">500+</span><strong>ინტერაქტიული შაბლონი</strong><small>სხვადასხვა ტიპის მათემატიკური სავარჯიშო</small></div>
          <div><span className="al-proof-icon">PDF</span><strong>ტესტი და პასუხები</strong><small>მასწავლებლის ტესტის შემქმნელიდან</small></div>
        </div>
      </div></section>

      <section className="al-section" id="platform"><div className="al-container al-narrow">
        <div className="al-meet al-reveal">
          <TutorBadge />
          <h2>გაიცანი Axi, შენი პირადი დამრიგებელი</h2>
          <div className="al-tab-toggle" role="group" aria-label="საგნის არჩევა">
            <button type="button" aria-pressed={tutorTab === 'math'} className={tutorTab === 'math' ? 'is-active' : undefined} onClick={() => setTutorTab('math')}>მათემატიკა</button>
            <button type="button" aria-pressed={tutorTab === 'logic'} className={tutorTab === 'logic' ? 'is-active' : undefined} onClick={() => setTutorTab('logic')}>ლოგიკა</button>
          </div>
          <div className="al-exercise-card">
            {tutorTab === 'math' ? <>
              <p className="al-exercise-question">(x + 4)(x + 2) = ?</p>
              <p className="al-exercise-line">(x + 4)(x + 2) = x² + {[0, 1, 2].map(slot => <span key={slot} className={`al-blank${expansionPicks[slot] ? ' is-filled' : ''}`}>{expansionPicks[slot] ?? ''}{slot < 2 ? ' +' : ''}</span>)}</p>
              <div className="al-chip-row" role="group" aria-label="გაფართოების ნაწილები">{EXPANSION_CHIPS.map(chip => <button key={chip} type="button" disabled={expansionPicks.includes(chip)} aria-pressed={expansionPicks.includes(chip)} onClick={() => setExpansionPicks(picks => [...picks, chip])}>{chip}</button>)}</div>
              <p className="al-exercise-feedback" role="status">{expansionDone ? 'სწორია! (x + 4)(x + 2) = x² + 6x + 8' : expansionPicks.length === 3 ? 'ჯერ არა — სცადე თავიდან და თითოეული ნაწილი ერთად შეიკრიბე.' : 'დააწკაპუნე ნაწილებზე და შევსებული ადგილები ამოავსე.'}</p>
              {expansionPicks.length > 0 && <button type="button" className="al-chip-reset" onClick={() => setExpansionPicks([])}>თავიდან</button>}
            </> : <>
              <p className="al-exercise-question">რა რიცხვია შემდეგ? 3, 7, 11, 15, □</p>
              <p className="al-exercise-line">3,&nbsp; 7,&nbsp; 11,&nbsp; 15,&nbsp; <span className={`al-blank${logicPick ? ' is-filled' : ''}`}>{logicPick ?? ''}</span></p>
              <div className="al-chip-row" role="group" aria-label="შემდეგი რიცხვი">{LOGIC_CHIPS.map(chip => <button key={chip} type="button" aria-pressed={logicPick === chip} className={logicPick === chip ? (chip === '19' ? 'is-answer' : 'is-incorrect') : undefined} onClick={() => setLogicPick(chip)}>{chip}</button>)}</div>
              <p className="al-exercise-feedback" role="status">{logicPick ? logicPick === '19' ? 'სწორია! ყოველ ჯერზე +4 ემატება.' : 'კიდევ სცადე — რიცხვებს შორის სხვაობა იპოვე.' : 'იპოვე კანონზომიერება და აირჩიე შემდეგი რიცხვი.'}</p>
            </>}
          </div>
        </div>
        <div className="al-copy-block al-reveal">
          <h3>ვიზუალური, ინტერაქციული დამრიგებელი და არა მოტყუების მანქანა</h3>
          <p>ისწავლე Axi-სთან ერთად ერთობლივ ინტერაქციულ კანვასზე. ის გისვამს დამხმარე კითხვებს, ხატავს შენს ეკრანზე და გეხმარება თითოეული ნაბიჯის გავლაში. ის გიყვანს პასუხამდე ისე, რომ პასუხს არ გაძლევს.</p>
        </div>
      </div></section>

      <section className="al-section al-widget-section"><div className="al-container al-narrow">
        <div className="al-widget-card al-reveal">
          <div className="al-widget-inner">
            <svg viewBox="0 0 320 190" className="al-widget-graph" aria-hidden="true"><path d="M36 160h268M52 160V16" stroke="#111" strokeWidth="2" /><path d="M40 160V12M40 160H308" stroke="#111" strokeWidth="2" /><path d="M52 34 300 138" stroke="#e8a33d" strokeWidth="3" /><g fill="#8c8578"><circle cx="92" cy="58" r="4" /><circle cx="140" cy="82" r="4" /><circle cx="188" cy="104" r="4" /></g><text x="282" y="172" fontSize="13" fill="#555">დღეები</text></svg>
            <div className="al-formula-box"><span>B =</span><strong>{100 - days * 10}</strong><span>− 10D</span></div>
            <label className="al-slider-row"><span>დღეები: {days}</span><input type="range" min={0} max={10} step={1} value={days} aria-label="დღეების რაოდენობა" onChange={event => setDays(Number(event.target.value))} /></label>
            <div className="al-chat">
              <p className="al-bubble al-bubble-student">ეს ძალიან რთულია</p>
              <div className="al-bubble-row"><TutorBadge /><p className="al-bubble al-bubble-tutor">სანამ ხელახლა სცადო, გავიმაგროთ რამდენიმე უნარი!</p></div>
            </div>
          </div>
        </div>
        <div className="al-copy-block al-reveal">
          <h3>დაიწყე სწორი დონით, გეგმით, რომელიც ერგება</h3>
          <p>Axi ამოწმებს, რა იცი და სად გჭირდება დახმარება. ის აგებს სასწავლო გეგმას შენი ამჟამინდელი დონის გარშემო. სწავლისას რეგულარული შეფასებები არეგულირებს გეგმას ხარვეზების დასაფარად და იმისთვის, რომ წინსვლა გააგრძელო.</p>
          <a className="al-blue-link" href="#/mastery-assessments">იხილე, როგორ მუშაობს ათვისების შეფასებები <span aria-hidden="true">→</span></a>
        </div>
      </div></section>

      <section className="al-section al-widget-section"><div className="al-container al-narrow">
        <div className="al-widget-card al-widget-card-blue al-reveal">
          <div className="al-widget-inner">
            <div className="al-homework-thumbs">
              <img src={practiceImage} alt="" loading="lazy" />
              <img src={testMakerImage} alt="" loading="lazy" />
              <img src={practiceImage} alt="მათემატიკის სავარჯიშოს ინტერფეისი გამრავლების თემაზე" loading="lazy" />
            </div>
            <div className="al-chat">
              <p className="al-bubble al-bubble-student">შეგიძლია ჩემი საშინაო დავალება გადაამოწმო?</p>
              <div className="al-bubble-row"><TutorBadge /><p className="al-bubble al-bubble-tutor">რა თქმა უნდა! უმეტესობა სწორია, მაგრამ გრაფიკებთან დაკავშირებულ ამოცანებში ხარვეზებს ვხედავ.</p></div>
              <div className="al-bubble-row"><TutorBadge /><p className="al-bubble al-bubble-tutor">რისი გაკეთება გინდა?</p></div>
              <div className="al-homework-actions">
                <button type="button" onClick={() => setHomeworkReply('კარგი, დავიწყოთ გრაფიკულად უტოლობების აგებით.')}>გადახედე, როგორ ავაგოთ გრაფიკულად უტოლობები</button>
                <button type="button" onClick={() => setHomeworkReply('კარგი, ვიმუშაოთ ამოცანაზე, რომელიც გამოვტოვე — ნაბიჯ-ნაბიჯ.')}>ვიმუშაოთ ამოცანაზე, რომელიც გამოვტოვე</button>
              </div>
              {homeworkReply && <p className="al-homework-reply" role="status">{homeworkReply}</p>}
            </div>
          </div>
          <p className="al-illustrative-note">საილუსტრაციო მაგალითი</p>
        </div>
        <div className="al-copy-block al-reveal">
          <h3>მიიღე დახმარება მოთხოვნისთანავე</h3>
          <p>ატვირთე შენი საშინაო დავალება, თქვი, რა იქნება ტესტზე, ან უბრალოდ ჰკითხე კონცეფციაზე. Axi ყველაფერს გადაამოწმებს, იმუშავებს შენთან ერთად ნებისმიერ ამოცანაზე და გაგამზადებს.</p>
          <a className="al-blue-link" href="#/try-it-out">სცადე <span aria-hidden="true">→</span></a>
        </div>
      </div></section>

      <section className="al-section"><div className="al-container al-narrow">
        <div className="al-copy-block al-reveal">
          <h3>დააკვირდი შენს პროგრესს და იცოდე, შემდეგ რა ივარჯიშო</h3>
          <p>ნახე, რა აითვისე და რა საჭიროებს მუშაობას. Axi მიზანმიმართულად არჩევს პრაქტიკას იმის მიხედვით, სადაც დახმარება დაგჭირდა, და პერსონალიზებს განმეორებით სესიებს შენი სწავლის ოპტიმიზაციისთვის.</p>
        </div>
        <div className="al-dashboard-card al-reveal">
          <div className="al-profile-tabs" role="group" aria-label="მოსწავლის პროფილი">{PROFILES.map((item, index) => <button key={item.name} type="button" aria-pressed={profileIndex === index} className={profileIndex === index ? 'is-active' : undefined} onClick={() => setProfileIndex(index)}>{item.name}</button>)}</div>
          <div className="al-accuracy-row"><span>მთლიანი სიზუსტე</span><strong>{profile.accuracy}</strong><small>{profile.delta} გასულ კვირასთან შედარებით</small></div>
          <div className="al-bars-card">
            <span className="al-bars-title">გადაჭრილი ამოცანები</span>
            <div className="al-bars" aria-hidden="true">{profile.bars.map((height, index) => <span key={index} className="al-bar-wrap"><i className="al-bar" style={{ height: `${height}%` }} /><small>{WEEKDAYS[index]}</small></span>)}</div>
            <span className="al-illustrative-note">საილუსტრაციო მაგალითი</span>
          </div>
        </div>
      </div></section>

      <section className="al-section al-grades-section" id="program"><div className="al-container al-narrow">
        <div className="al-copy-block al-copy-center al-reveal">
          <h2>I კლასიდან IX კლასამდე და შემდეგ</h2>
          <p>ააგე მყარი კონცეპტუალური საფუძვლები ხელმძღვანელობით სწავლით, წილადებიდან განტოლებებსა და ფუნქციებამდე. შემდეგ განივითარე სითხე მიზანმიმართული პრაქტიკით, შეფასებებითა და განმეორებებით.</p>
        </div>
        <div className="al-grade-tabs al-reveal" role="group" aria-label="კლასის არჩევა">{CURRICULUM.map(grade => <button key={grade.grade} type="button" aria-pressed={selectedGrade === grade.grade} className={selectedGrade === grade.grade ? 'is-active' : undefined} onClick={() => setSelectedGrade(grade.grade)}>{grade.roman} კლასი</button>)}</div>
        <div className="al-grade-visual-card al-reveal">
          <GradeVisual grade={selectedGrade} />
          <span>{selectedGradeData.roman} კლასი</span>
        </div>
        <div className="al-covered al-reveal">
          <h3>დაფარული თემები</h3>
          <div className="al-topic-grid">{selectedTopics.map(topic => <article key={topic.id}><h4>{topic.title}</h4></article>)}</div>
          {additionalTopics > 0 && <p className="al-covered-more">კიდევ {additionalTopics} თემა</p>}
          <a className="al-text-link" href="#/preview/student/practice">ყველა თემის ნახვა <span aria-hidden="true">↗</span></a>
        </div>
      </div></section>

      <section className="al-student-benefits al-section" id="students"><div className="al-container">
        <div className="al-benefits-head al-reveal">
          <p className="al-eyebrow">მოსწავლეებისთვის</p>
          <h2>პატარა ნაბიჯები.<br />მეტი აღმოჩენა.</h2>
          <p>მათემატიკის სწავლას თავისი რიტმი აქვს. აირჩიე, რას დაუთმობ დროს დღეს, და დაუბრუნდი თემას მაშინ, როცა დაგჭირდება.</p>
        </div>
        <div className="al-student-benefit-grid al-reveal">
          <article className="al-student-benefit al-benefit-lilac"><span className="al-benefit-mark" aria-hidden="true">✳</span><h3>დაიწყე ნაცნობი თემით</h3><p>დაათვალიერე კლასები და თემები, შემდეგ აირჩიე, რისი შესწავლა ან გამეორება გინდა.</p><a href="#/preview/student/practice">თემების დათვალიერება <span aria-hidden="true">↗</span></a></article>
          <article className="al-student-benefit al-benefit-peach"><span className="al-benefit-mark" aria-hidden="true">+</span><h3>იფიქრე სხვადასხვა გზით</h3><p>სურათები, მაგალითები და სხვადასხვა ტიპის კითხვები იდეის დანახვაში დაგეხმარება.</p><a href="#/preview/student/lessons">გაკვეთილების დათვალიერება <span aria-hidden="true">↗</span></a></article>
          <article className="al-student-benefit al-benefit-green"><span className="al-benefit-mark" aria-hidden="true">↗</span><h3>გააგრძელე შენს ტემპში</h3><p>დაუთმე დრო რთულ საკითხს, სცადე კიდევ ერთხელ და ნაბიჯ-ნაბიჯ განამტკიცე ნასწავლი.</p><a href="#/preview/student">მოსწავლის სივრცის ნახვა <span aria-hidden="true">↗</span></a></article>
        </div>
        <div className="al-journey-strip al-reveal">
          <h3>გაიგე, სცადე და ისევ აღმოაჩინე</h3>
          <p>ახალი იდეის გაგებას დრო სჭირდება. შეგიძლია ჯერ მაგალითს დააკვირდე, შემდეგ სავარჯიშოები დაათვალიერო და ნასწავლს ისევ დაუბრუნდე.</p>
          <a className="al-blue-link" href="#/preview/student/practice">ნახე სავარჯიშოები <span aria-hidden="true">→</span></a>
        </div>
        <p className="al-student-benefits-note">სანიმუშო სივრცეში ხელმისაწვდომობა თემისა და ანგარიშის რეჟიმის მიხედვით განსხვავდება.</p>
      </div></section>

      <section className="al-real-life al-section" id="approach"><div className="al-container al-real-list">
        <span id="benefits" className="al-anchor" /><span id="testimonials" className="al-anchor" />
        <article className="al-real-row al-reveal">
          <img src={studentStudyImage} alt="მოსწავლე მათემატიკას სწავლობს სამუშაო მაგიდასთან" loading="lazy" />
          <div><p className="al-eyebrow">სწავლა შენს რიტმში</p><h2>მეტი, ვიდრე უბრალოდ სავარჯიშოები.</h2><p>შეისწავლე ახალი ცნებები და იმუშავე დამოუკიდებლად, მაშინ, როცა შენთვის მოსახერხებელია. შენ ირჩევ, საიდან დაიწყო.</p><a className="al-blue-link" href="#/preview/student">გაიცანი მოსწავლის სივრცე <span aria-hidden="true">↗</span></a></div>
        </article>
        <article className="al-real-row al-real-reverse al-reveal" id="tutors">
          <img src={teacherImage} alt="მასწავლებელი და მოსწავლე ერთად მუშაობენ სავარჯიშოზე" loading="lazy" />
          <div><p className="al-eyebrow">მასწავლებლებისთვის</p><h2>ნაკლები დრო სავარჯიშოების მომზადებაზე.</h2><p>შეარჩიე თემები, შექმენი ტესტი და ჩამოტვირთე პასუხების ფურცელი — მეტი დრო დაუთმე სწავლების პროცესს.</p><a className="al-blue-link" href="#/preview/teacher/interventions">ნახე ტესტის შემქმნელი <span aria-hidden="true">↗</span></a></div>
        </article>
        <div className="al-teacher-demo al-reveal">
          <div><h3>რამდენიმე თემა.<br />ერთი ტესტი.</h3><p>აირჩიე სავარჯიშოების ტიპები და შექმენი ტესტი პასუხების ფურცლით.</p><small>საილუსტრაციო მაგალითი; შაბლონების ხელმისაწვდომობა და ვარიანტების რაოდენობა განსხვავდება.</small></div>
          <img src={testMakerImage} alt="ტესტის შემქმნელში არჩეული სავარჯიშოს ტიპი და რაოდენობა" loading="lazy" />
        </div>
      </div></section>

      <section className="al-section al-pricing" id="pricing"><div className="al-container">
        <div className="al-section-head al-center al-reveal"><p className="al-eyebrow">პაკეტები</p><h2>შეარჩიე შენთვის შესაფერისი პაკეტი</h2><p>აირჩიე, როგორ გსურს Axiom Academy-ის გამოყენება.</p></div>
        <p className="al-pricing-notice">მასწავლებლებისთვის პროგრამა უფასოა; მშობლებისთვის განკუთვნილია ქვემოთ მოცემული ფასიანი საოჯახო პაკეტები. რეგისტრაცია და ონლაინ შეძენა ამჟამად მიუწვდომელია; ბილინგის პერიოდი, საგადასახადო რეჟიმი და საბოლოო პირობები დასაზუსტებელია. ბმულები პლატფორმის დათვალიერებაზე გადადის.</p>
        <div className="al-pricing-grid al-reveal">
          <article className="al-price-card" id="student-plan">
            <span className="al-price-eyebrow"><Icon name="spark" /> მშობლებისა და ოჯახებისთვის</span><h3>საოჯახო პაკეტები</h3><p>ფასიანი პაკეტები ბავშვების მათემატიკის პრაქტიკისა და არსებული სასწავლო მასალისთვის.</p>
            <PriceRows items={familyPlans} />
            <p>პაკეტების პირობები და ბილინგის პერიოდი დასადასტურებელია. გამოწერა და ონლაინ გადახდა ჯერ არ მუშაობს.</p>
            <p>გეგმური პირობები: წვდომა 30 დღით და ავტომატური განახლება ყოველ 30 დღეში — საბოლოო პირობები დასაზუსტებელია.</p>
            <p className="al-benefits-note">ქვემოთ მოცემულია პლატფორმის შესაძლებლობები; ფასიან პაკეტებში მათი ზუსტი შემადგენლობა ჯერ დადასტურებული არ არის.</p>
            <ul className="al-check-list">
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
            </ul>
            <a href="#/preview/student" className="al-button al-button-outline">ნახე მოსწავლის სივრცე <span aria-hidden="true">↗</span></a>
          </article>
          <article className="al-price-card al-price-tutor" id="tutor-plan">
            <span className="al-price-eyebrow"><Icon name="file" /> მასწავლებლებისთვის</span><h3>მასწავლებლის სივრცე</h3><p>სავარჯიშოები და ტესტის შექმნის ხელსაწყო.</p>
            <div className="al-free-price"><strong>უფასო</strong><span>მასწავლებლებისთვის</span></div>
            <ul className="al-check-list">
              <li>არსებული გენერირებული სავარჯიშოების დათვალიერება</li>
              <li>მოსწავლეების შედეგების ერთ სივრცეში ნახვა.</li>
              <li>სავარჯიშოებისა და საშინაო დავალებების მართვა.</li>
              <li>ტესტების შედგენა არსებული სავარჯიშოებიდან.</li>
              <li>მშობლისთვის გასაზიარებელი პროგრესის ანგარიშების მომზადება.</li>
              <li>გაკვეთილის ჩანაწერებისა და უკუკავშირის ორგანიზება.</li>
              <li>ტესტის ავტომატური შედგენა და პასუხების PDF</li>
              <li>საკლასო ოთახების ნიმუში</li>
              <li>პროგრესის ანგარიშის ავტომატური მომზადება ბრაუზერში შენახული მონაცემებით</li>
              <li className="al-benefit-unavailable">ტესტის ავტომატური შეფასება — სამომავლო მიზანი</li>
            </ul>
            <p className="al-benefits-note">მოსწავლის შედეგები და დავალებები ამ ბრაუზერის ერთ სანიმუშო პროფილს უკავშირდება. გაკვეთილის ჩანაწერები დროებითია და პირადი არ არის. ანგარიშის გაზიარებას მასწავლებელი თავად იწყებს; შედეგები სერვერზე არ მოწმდება.</p>
            <a href="#/preview/teacher/interventions" className="al-button al-button-black">ნახე მასწავლებლის სივრცე <span aria-hidden="true">↗</span></a>
          </article>
        </div>
      </div></section>

      <section className="al-section al-faq-section" id="faq"><div className="al-container al-faq-grid">
        <div><p className="al-eyebrow">ხშირი კითხვები</p><h2>კითხვები?<br />მოვძებნოთ პასუხები.</h2><p className="al-body">რაც უნდა იცოდე პლატფორმის, რესურსებისა და წვდომის შესახებ.</p></div>
        <div className="al-faq-list">{faq.map(([q, a]) => <details key={q}><summary>{q}<span aria-hidden="true" /></summary><p>{a}</p></details>)}</div>
      </div></section>

      <section className="al-container"><div className="al-final al-reveal" style={{ backgroundImage: `linear-gradient(90deg, rgba(12,14,12,.72), rgba(12,14,12,.35)), url(${studentStudyImage})` }}>
        <h2>საუკეთესო დამრიგებელი, რომელიც ოდესმე გყოლია, უკვე აქ არის</h2>
        <a className="al-button al-button-white al-final-button" href="#/preview/student">დაიწყე</a>
        <div className="al-final-links">
          <a href="#/preview/student">მოსწავლის სივრცე</a>
          <a href="#/preview/teacher">მასწავლებლის სივრცე</a>
        </div>
      </div></section>
    </main>
    <LandingFooter />
  </div>;
}
