import testMakerImage from '../../assets/landing/test-maker.png';
import studentStudyImage from '../../assets/landing/student-study.webp';

export function LandingFeatures() {
  return <section className="alx-section alx-features" aria-labelledby="features-title">
    <div className="alx-container">
      <div className="alx-section-head alx-reveal">
        <p className="alx-eyebrow">რას აკეთებს Axiom</p>
        <h2 id="features-title">სამი რამ, რაც ყოველდღიურ ვარჯიშს ცვლის<span className="alx-dot">.</span></h2>
      </div>
      <div className="alx-feature-grid alx-reveal">
        <article className="alx-feature alx-feature-orange">
          <p className="alx-feature-label">დამოუკიდებელი ვარჯიში</p>
          <h3>ივარჯიშე. გაიაზრე. გააგრძელე.</h3>
          <p>ბავშვი კითხვებს თავად ამუშავებს და პასუხს მაშინ იღებს, როცა მზადაა. არავინ ელოდება და არავინ ჩქარობს.</p>
          <div className="alx-fraction" aria-hidden="true">
            <span className="alx-fraction-q">3/4 + 1/4 = ?</span>
            <div className="alx-fraction-answers"><span>1/2</span><span className="is-correct">1</span><span>2</span></div>
            <small>✓ სწორია — 4/4 იგივეა, რაც 1.</small>
          </div>
          <a className="alx-feature-link" href="#/preview/student/practice">სავარჯიშოების ნახვა <span aria-hidden="true">↗</span></a>
        </article>
        <article className="alx-feature alx-feature-green">
          <p className="alx-feature-label">უფრო ნათელი გზა</p>
          <h3>ნახე, რა არის შემდეგი.</h3>
          <p>თემები კლასების მიხედვით არის დალაგებული. ბავშვი ხედავს, რა უკვე გაიარა და საიდან გააგრძელოს.</p>
          <div className="alx-mini-path" aria-hidden="true">
            <span className="is-done">თემა I</span><i /><span className="is-current">თემა II</span><i /><span>თემა III</span>
          </div>
          <a className="alx-feature-link" href="#path">სასწავლო გზა <span aria-hidden="true">↗</span></a>
        </article>
        <article className="alx-feature alx-feature-sky">
          <div className="alx-feature-sky-copy">
            <p className="alx-feature-label">რეპეტიტორებისთვის</p>
            <h3>ნაკლები დრო მომზადებაზე.</h3>
            <p>აირჩიე სავარჯიშოები ბიბლიოთეკიდან, შექმენი ტესტი პასუხების ფურცლით და დაუნიშნე საშინაო დავალება — ერთ სივრცეში.</p>
            <a className="alx-feature-link" href="#tutors">მასწავლებლის ხელსაწყოები <span aria-hidden="true">↗</span></a>
          </div>
          <figure className="alx-feature-shot">
            <img src={testMakerImage} alt="ტესტის შემქმნელში არჩეული კლასი, თემა და სავარჯიშოს ტიპი" loading="lazy" />
          </figure>
        </article>
      </div>
    </div>
  </section>;
}

const PARENT_POINTS = [
  ['დამოუკიდებელი ვარჯიში', 'ბავშვი სავარჯიშოებს თავად ასრულებს — ზრდასრულის მუდმივი ყურადღება არ სჭირდება.'],
  ['მოწესრიგებული თემები', 'მასალა კლასებისა და თემების მიხედვით არის დალაგებული, არა შემთხვევითი კითხვების ნაკრებად.'],
  ['პროგრესი მოსწავლის სივრცეში', 'მოსწავლის სივრცეში ჩანს, რომელი თემები და სავარჯიშოებია გავლილი.'],
] as const;

export function LandingParents() {
  return <section className="alx-section alx-parents" id="parents" aria-labelledby="parents-title">
    <div className="alx-container alx-split alx-reveal">
      <div className="alx-photo">
        <span className="alx-photo-shape" aria-hidden="true" />
        <figure>
          <img src={studentStudyImage} alt="ბავშვი სახლში მათემატიკის სავარჯიშოს ასრულებს ლეპტოპზე" loading="lazy" />
        </figure>
        <span className="alx-photo-tag">სწავლა სახლში</span>
      </div>
      <div className="alx-split-copy">
        <p className="alx-eyebrow">მშობლებისთვის</p>
        <h2 id="parents-title">დაეხმარე შვილს მათემატიკაში თავდაჯერებულობის განვითარებაში<span className="alx-dot">.</span></h2>
        <p className="alx-lead">Axiom არ არის გაკვეთილების განრიგი. ეს არის სავარჯიშო სივრცე, სადაც ბავშვი რეგულარულად მუშაობს და ნაბიჯ-ნაბიჯ აძლიერებს იმას, რაც უკვე იცის.</p>
        <ul className="alx-points">
          {PARENT_POINTS.map(([title, text]) => <li key={title}><span aria-hidden="true">✓</span><div><strong>{title}</strong><p>{text}</p></div></li>)}
        </ul>
        <p className="alx-fineprint">Axiom ავსებს რეპეტიტორისა და სკოლის მუშაობას და არ ცვლის მათ. პროგრამა არ გვპირდება შეფასების გარანტიას.</p>
        <a className="alx-text-link" href="#/preview/student">მოსწავლის სივრცის ნახვა <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>;
}

const TUTOR_TOOLS = [
  'არსებული გენერირებული სავარჯიშოების დათვალიერება კლასისა და თემის მიხედვით',
  'ტესტის შედგენა და პასუხების ფურცლის PDF-ად ჩამოტვირთვა',
  'საშინაო დავალების დანიშვნა და სავარჯიშოების მართვა',
  'მოსწავლეების შედეგები და პროგრესის ანგარიში ერთ სივრცეში',
] as const;

const TUTOR_LOOP = [
  ['რეპეტიტორი', 'აძლევს დავალებას'],
  ['მოსწავლე', 'ვარჯიშობს სავარჯიშოზე'],
  ['შედეგი', 'ჩანს ერთ სივრცეში'],
] as const;

export function LandingTutors() {
  return <section className="alx-section alx-tutors" id="tutors" aria-labelledby="tutors-title">
    <div className="alx-container">
      <div className="alx-tutors-panel alx-reveal">
        <div className="alx-tutors-copy">
          <p className="alx-eyebrow alx-eyebrow-light">რეპეტიტორებისთვის · უფასო</p>
          <h2 id="tutors-title">ინსტრუმენტები, რომლებიც რეპეტიტორს საქმეს უმარტივებს<span className="alx-dot">.</span></h2>
          <p>ბიბლიოთეკა, ტესტის შემქმნელი და საშინაო დავალება — ისე, რომ მზადებაზე ნაკლები დრო დაიხარჯოს და მეტი დარჩეს სწავლებაზე.</p>
          <ul className="alx-list alx-list-light">
            {TUTOR_TOOLS.map(tool => <li key={tool}><span aria-hidden="true">✓</span>{tool}</li>)}
          </ul>
          <div className="alx-tutor-actions">
            <a className="alx-button alx-button-yellow" href="#/preview/teacher/interventions">მასწავლებლის ხელსაწყოები <span aria-hidden="true">↗</span></a>
            <a className="alx-text-link alx-text-link-light" href="#/preview/teacher">მასწავლებლის სივრცე</a>
          </div>
          <p className="alx-fineprint alx-fineprint-light">რეპეტიტორებისთვის პროგრამა უფასოა. სანიმუშო სივრცეში შედეგები და დავალებები ბრაუზერის ერთ სანიმუშო პროფილს უკავშირდება და სერვერზე არ მოწმდება.</p>
        </div>
        <div className="alx-tutors-aside">
          <figure className="alx-tutor-shot">
            <img src={testMakerImage} alt="ტესტის შემქმნელში არჩეული სავარჯიშოს ტიპი და რაოდენობა" loading="lazy" />
          </figure>
          <ol className="alx-loop" aria-label="დავალებიდან ვარჯიშამდე">
            {TUTOR_LOOP.map(([title, text], index) => <li key={title}>
              <span className="alx-loop-index" aria-hidden="true">{index + 1}</span>
              <strong>{title}</strong>
              <small>{text}</small>
              {index < TUTOR_LOOP.length - 1 && <i aria-hidden="true">→</i>}
            </li>)}
          </ol>
        </div>
      </div>
    </div>
  </section>;
}
