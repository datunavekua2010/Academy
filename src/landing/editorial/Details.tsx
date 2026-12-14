import { useEffect, useRef, useState } from 'react';
import { CURRICULUM } from '../../practice/curriculum';
import { FAMILY_PLANS } from '../../legal/plans';
import { PolicyLinks } from '../../legal/PolicyLinks';

/** Grades with a local, tab-only placement preview. */
const PREVIEW_GRADES = [1, 2, 3, 4];
const GRADES = CURRICULUM.filter(grade => grade.grade <= 7);

export function LandingGrades() {
  return <section className="alx-section alx-grades" id="grades" aria-labelledby="grades-title">
    <div className="alx-container">
      <div className="alx-section-head alx-section-head-row alx-reveal">
        <div>
          <p className="alx-eyebrow">კლასები I–VII</p>
          <h2 id="grades-title">იპოვე სწორი<br />საწყისი წერტილი<span className="alx-dot">.</span></h2>
        </div>
        <p className="alx-lead">სასწავლო გეგმა აგებულია კლასებისა და თემების მიხედვით. აირჩიე კლასი და ნახე, რა თემებია გათვალისწინებული.</p>
      </div>
      <ul className="alx-grade-grid alx-reveal">
        {GRADES.map((grade, index) => <li key={grade.grade}>
          <a className="alx-grade" href="#/preview/student/practice" aria-label={`${grade.roman} კლასი — სავარჯიშოების ნახვა`}>
            <span className="alx-grade-shape" aria-hidden="true" data-shape={index % 3} />
            <span className="alx-grade-roman">{grade.roman}</span>
            <strong>{grade.topics.length} თემა · {grade.label}</strong>
            <small>{grade.ageHint}</small>
            <span className="alx-grade-topics">{grade.topics.slice(0, 2).map(topic => topic.title).join(' · ')}</span>
          </a>
        </li>)}
      </ul>
      <div className="alx-grade-foot alx-reveal">
        <p className="alx-fineprint">ყველა დაგეგმილი გაკვეთილი ჯერ გამოქვეყნებული არ არის; ხელმისაწვდომობა თემისა და ანგარიშის რეჟიმის მიხედვით განსხვავდება.</p>
        <a className="alx-text-link" href="#/preview/student/practice">სავარჯიშოების ბიბლიოთეკა <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>;
}

const STEPS = [
  ['01', 'აირჩიე, საიდან იწყებ', 'აირჩიე კლასი და თემა — ან გახსენი სანიმუშო სივრცე ანგარიშის გარეშე.'],
  ['02', 'ივარჯიშე ინტერაქტიულად', 'სავარჯიშოები მოითხოვს პასუხის არჩევას, ჩაწერას ან ვიზუალურ მოქმედებას.'],
  ['03', 'მიიღე უკუკავშირი', 'პასუხის შემდეგ ჩანს შედეგი, ხოლო რთულ ადგილას — მინიშნება.'],
  ['04', 'გააგრძელე შენს ტემპში', 'დაბრუნდი თემაზე, გაიმეორე და ნახე, რამდენად წინ წახვედი.'],
] as const;

function DiagnosticPicker() {
  const [open, setOpen] = useState(false);
  const [grade, setGrade] = useState<number | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) panel.current?.focus();
  }, [open]);

  const close = () => { setOpen(false); button.current?.focus(); };

  return <div className="alx-diagnostic">
    <button
      type="button"
      ref={button}
      className="alx-button alx-button-ghost"
      aria-expanded={open}
      aria-controls="landing-diagnostic"
      onClick={() => setOpen(value => !value)}
    >
      სადიაგნოსტიკო ტესტი <span aria-hidden="true">↗</span>
    </button>
    {open && <div
      id="landing-diagnostic"
      className="alx-diagnostic-panel"
      ref={panel}
      tabIndex={-1}
      onKeyDown={event => { if (event.key === 'Escape') close(); }}
    >
      <h3>აირჩიე ბავშვის კლასი</h3>
      <p>საწყისი შეფასება უფასოდ არის დაგეგმილი. შეფასების სანიმუშო ვერსია ჯერ პირველი ოთხი კლასისთვის არის მზად.</p>
      <fieldset className="alx-diagnostic-grades">
        <legend>ბავშვის კლასი</legend>
        {CURRICULUM.map(item => <label key={item.grade}>
          <input
            type="radio"
            name="diagnostic-grade"
            value={item.grade}
            checked={grade === item.grade}
            onChange={() => setGrade(item.grade)}
          />
          <span>{item.roman} კლასი</span>
        </label>)}
      </fieldset>
      {grade !== null && <div className="alx-diagnostic-status" role="status">
        {PREVIEW_GRADES.includes(grade)
          ? <p>{['', 'პირველი', 'მეორე', 'მესამე', 'მეოთხე'][grade]} კლასის შეფასების სანიმუშო ვერსია მზადაა. მშობლის ანგარიშით ბავშვის შექმნა და ტესტის ანგარიშით გავლა ჯერ მიუწვდომელია.</p>
          : <p>ამ კლასის საწყისი შეფასება ჯერ არ არის ხელმისაწვდომი.</p>}
      </div>}
      {grade !== null && PREVIEW_GRADES.includes(grade) && <a className="alx-button alx-button-primary" href="#/account/register/parent">მშობლის რეგისტრაცია <span aria-hidden="true">↗</span></a>}
      <button type="button" className="alx-diagnostic-close" onClick={close}>დახურვა</button>
    </div>}
  </div>;
}

export function LandingHow() {
  return <section className="alx-section alx-how" id="how" aria-labelledby="how-title">
    <div className="alx-container">
      <div className="alx-section-head alx-section-head-row alx-reveal">
        <div>
          <p className="alx-eyebrow">როგორ მუშაობს</p>
          <h2 id="how-title">ოთხი ნაბიჯი<br />დასაწყისისთვის<span className="alx-dot">.</span></h2>
        </div>
        <p className="alx-lead">არავითარი რთული გამართვა. გახსენი, აირჩიე თემა და დაიწყე ვარჯიში.</p>
      </div>
      <ol className="alx-how-grid alx-reveal">
        {STEPS.map(([number, title, text]) => <li key={number}>
          <span className="alx-how-number" aria-hidden="true">{number}</span>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>)}
      </ol>
      <div className="alx-how-start alx-reveal">
        <div>
          <h3>არ იცი, საიდან დაიწყოს ბავშვმა?</h3>
          <p>აირჩიე კლასი და ნახე, ხელმისაწვდომია თუ არა საწყისი შეფასება.</p>
        </div>
        <div className="alx-how-start-actions">
          <DiagnosticPicker />
          <a className="alx-text-link" href="#/preview/student">სანიმუშო სივრცე <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>
  </section>;
}

const FAQ = [
  ['რა არის Axiom Academy?', 'Axiom Academy მათემატიკის ციფრული პლატფორმაა: თემების მიხედვით დალაგებული მასალა, ინტერაქტიული სავარჯიშოები და ტესტის შექმნის ხელსაწყო.'],
  ['ვისთვის არის პლატფორმა?', 'პლატფორმა განკუთვნილია მოსწავლეებისთვის, ოჯახებისთვის და მასწავლებლებისთვის, რომლებსაც მათემატიკის პრაქტიკა და სასწავლო რესურსები სჭირდებათ.'],
  ['რას მოიცავს საოჯახო პაკეტი?', 'საოჯახო პაკეტი აერთიანებს არსებულ სასწავლო მასალას, ინტერაქტიულ ვარჯიშს და მოსწავლის სივრცეში პროგრესის ნახვას. პაკეტის საბოლოო პირობები და ონლაინ შეძენა ჯერ არ არის ხელმისაწვდომი — ბეტას მონაწილეებს ინვოისი ეგზავნებათ ცალკე.'],
  ['არსებობს უფასო პაკეტი?', 'მასწავლებლებისთვის პროგრამა უფასოა. მშობლებისთვის განკუთვნილია ფასიანი საოჯახო პაკეტი.'],
  ['როგორ დავიწყო?', 'შექმენი მშობლის ანგარიში ან გახსენი სანიმუშო სივრცე ანგარიშის გარეშე. ბავშვის ანგარიშის დაკავშირება და პაკეტის ონლაინ შეძენა ამჟამად ხელმისაწვდომი არ არის.'],
] as const;

const PLAN_FEATURES = [
  ['35,000-ზე მეტი გენერირებული მათემატიკის სავარჯიშოს ვარიანტი', true],
  ['შესაბამისი დონის სავარჯიშოები', true],
  ['მყისიერი უკუკავშირი პასუხებზე', true],
  ['კლასებისა და თემების მიხედვით დალაგებული სასწავლო გზა', true],
  ['პროგრესის ნახვა მოსწავლის სივრცეში', true],
  ['500-ზე მეტი ინტერაქტიული გაკვეთილი — სამომავლო მიზანი', false],
  ['ონლაინ გადახდა — ჯერ არ მუშაობს', false],
] as const;

const TUTOR_FEATURES = [
  ['არსებული გენერირებული სავარჯიშოების დათვალიერება', true],
  ['ტესტის შედგენა და პასუხების PDF', true],
  ['საშინაო დავალების დანიშვნა და მართვა', true],
  ['მოსწავლეების შედეგები ერთ სივრცეში', true],
  ['ტესტის ავტომატური შეფასება — სამომავლო მიზანი', false],
] as const;

export function LandingPricing() {
  const plan = FAMILY_PLANS[0];
  return <section className="alx-section alx-pricing" id="pricing" aria-labelledby="pricing-title">
    <div className="alx-container">
      <div className="alx-section-head alx-section-head-row alx-reveal">
        <div>
          <p className="alx-eyebrow">ფასები</p>
          <h2 id="pricing-title">ერთი მარტივი პაკეტი<br />ბეტას პერიოდში<span className="alx-dot">.</span></h2>
        </div>
        <p className="alx-lead">მასწავლებლებისთვის პროგრამა უფასოა. ოჯახისთვის ბეტაში ხელმისაწვდომია ერთი პაკეტი — ერთი ბავშვი, ინვოისით გადახდა.</p>
      </div>
      <div className="alx-plans alx-reveal">
        <article className="alx-plan alx-plan-family" id="student-plan">
          <p className="alx-plan-tag">მშობლებისა და ოჯახებისთვის</p>
          <h3>ბეტა · {plan.name}</h3>
          <p className="alx-plan-price"><strong>{plan.price} ₾</strong><span>/ 30 დღე · {plan.students} ბავშვი</span></p>
          <p>ბეტაში ხელმისაწვდომია ერთი ბავშვის პაკეტი.</p>
          <ul className="alx-plan-list">
            {PLAN_FEATURES.map(([feature, available]) => <li key={feature} className={available ? undefined : 'is-muted'}>
              <span aria-hidden="true">{available ? '✓' : '○'}</span>{feature}
            </li>)}
          </ul>
          <p className="alx-fineprint">ბეტას პირობები: ერთი ბავშვი ოჯახზე, 19.99 ₾ ყოველ 30 დღეში, გადახდა ინვოისით. ონლაინ გადახდა ჯერ არ მუშაობს. მეორე ბავშვის დამატება ბეტას დროს არ არის ხელმისაწვდომი; მრავალშვილიანი პაკეტები საჯარო გაშვების შემდეგ დაემატება. <a href="#/policies/refund-cancellation">გამოწერისა და გაუქმების პირობები ↗</a></p>
          <a className="alx-button alx-button-primary" href="#/preview/student">მოსწავლის სივრცის ნახვა <span aria-hidden="true">↗</span></a>
        </article>
        <article className="alx-plan alx-plan-tutor" id="tutor-plan">
          <p className="alx-plan-tag">მასწავლებლებისთვის</p>
          <h3>მასწავლებლის სივრცე</h3>
          <p className="alx-plan-price"><strong>უფასო</strong><span>რეპეტიტორებისთვის</span></p>
          <p>სავარჯიშოების ბიბლიოთეკა და ტესტის შექმნის ხელსაწყო.</p>
          <ul className="alx-plan-list">
            {TUTOR_FEATURES.map(([feature, available]) => <li key={feature} className={available ? undefined : 'is-muted'}>
              <span aria-hidden="true">{available ? '✓' : '○'}</span>{feature}
            </li>)}
          </ul>
          <p className="alx-fineprint">ანგარიშის რეგისტრაცია ჯერ არ არის ხელმისაწვდომი; სანიმუშო სივრცე იხსნება ანგარიშის გარეშე.</p>
          <a className="alx-button alx-button-dark" href="#/preview/teacher/interventions">ტესტის შემქმნელი <span aria-hidden="true">↗</span></a>
        </article>
      </div>
      <div className="alx-faq alx-reveal">
        <div className="alx-faq-intro">
          <p className="alx-eyebrow">ხშირი კითხვები</p>
          <h2>კითხვები, სანამ დაიწყებ</h2>
          <p>თუ რამე გაუგებარია, დაგვიწერე: <a href="mailto:axieduhelp@gmail.com">axieduhelp@gmail.com</a></p>
        </div>
        <div className="alx-faq-list">
          {FAQ.map(([question, answer]) => <details key={question}>
            <summary>{question}<span aria-hidden="true" /></summary>
            <p>{answer}</p>
          </details>)}
        </div>
      </div>
    </div>
  </section>;
}

export function LandingClosing() {
  return <section className="alx-closing" aria-labelledby="closing-title">
    <div className="alx-container">
      <div className="alx-closing-panel alx-reveal">
        <span className="alx-closing-circle" aria-hidden="true" />
        <span className="alx-closing-glyph" aria-hidden="true">1 + 1</span>
        <div className="alx-closing-copy">
          <p className="alx-eyebrow">ერთი ნაბიჯი ერთ დროს</p>
          <h2 id="closing-title">შენი შვილის შემდეგი ნაბიჯი აქ იწყება<span className="alx-dot">.</span></h2>
          <p>თემებად დალაგებული ვარჯიში, მყისიერი უკუკავშირი და საკუთარი ტემპი — ერთ სივრცეში.</p>
          <div className="alx-closing-actions">
            <a className="alx-button alx-button-primary" href="#/account/register/parent">მშობლის ანგარიშის შექმნა <span aria-hidden="true">↗</span></a>
            <a className="alx-text-link" href="#/preview/student">ჯერ ვნახო სანიმუშო სივრცე</a>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

export function LandingFooter() {
  return <footer className="alx-footer">
    <div className="alx-container alx-footer-grid">
      <div className="alx-footer-brand">
        <a className="alx-brand alx-brand-light" href="#home" aria-label="Axiom Academy — მთავარი">
          <span className="alx-brand-mark" aria-hidden="true">✦</span>
          <span>Axiom<strong> Academy</strong></span>
        </a>
        <p>მათემატიკის ციფრული სასწავლო პლატფორმა მოსწავლეებისთვის, ოჯახებისა და რეპეტიტორებისთვის.</p>
      </div>
      <div>
        <strong>სწავლა</strong>
        <a href="#path">სასწავლო გზა</a>
        <a href="#grades">კლასები I–VII</a>
        <a href="#how">როგორ მუშაობს</a>
      </div>
      <div>
        <strong>ოჯახებისთვის</strong>
        <a href="#pricing">ფასები</a>
        <a href="#parents">მშობლებისთვის</a>
        <a href="#/account/login">შესვლა ანგარიშში</a>
        <a href="#/account/register/parent">რეგისტრაცია</a>
      </div>
      <div>
        <strong>რეპეტიტორებისთვის</strong>
        <a href="#tutors">ხელსაწყოები</a>
        <a href="#/preview/teacher">მასწავლებლის სივრცე</a>
        <a href="#/preview/teacher/interventions">ტესტის შემქმნელი</a>
      </div>
      <div>
        <strong>მხარდაჭერა და პირობები</strong>
        <a href="mailto:axieduhelp@gmail.com">axieduhelp@gmail.com</a>
        <PolicyLinks className="alx-policy-links" />
      </div>
    </div>
    <div className="alx-container alx-footer-bottom">
      <span>© {new Date().getFullYear()} Axiom Academy</span>
      <span>შექმნილია ცნობისმოყვარე გონებისთვის ✳</span>
    </div>
  </footer>;
}
