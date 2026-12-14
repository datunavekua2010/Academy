import practiceImage from '../../assets/landing/practice.png';
import { PathSteps } from '../Interactive';

/** Four moments of one real exercise, shown with the live product screen. */
const PRODUCT_STEPS = [
  ['01', 'აირჩიე ადგილი', 'კლასი, თემა და ქვეთემა აწყობს სავარჯიშოების თანმიმდევრობას.'],
  ['02', 'იმუშავე კითხვაზე', 'პასუხის ვარიანტები ან პასუხის ველი — როგორც კონკრეტული სავარჯიშო მოითხოვს.'],
  ['03', 'მიიღე უკუკავშირი', 'პასუხის შემდეგ ჩანს შედეგი, ხოლო რთულ ადგილას — მინიშნება.'],
  ['04', 'გააგრძელე', 'დაბრუნდი თემაზე, გაიმეორე და ნახე, რა უკვე გაიარე.'],
] as const;

export function LandingProduct() {
  return <section className="alx-section alx-product" id="platform" aria-labelledby="product-title">
    <div className="alx-container">
      <div className="alx-section-head alx-reveal">
        <p className="alx-eyebrow">შიგნიდან</p>
        <h2 id="product-title">როგორ გამოიყურება<br />ერთი სავარჯიშო<span className="alx-dot">.</span></h2>
        <p className="alx-lead">Axiom არის სამუშაო სივრცე, სადაც ბავშვი კითხვას კითხვაზე გადადის, მყისიერ პასუხს იღებს და თემას თავად აგრძელებს.</p>
      </div>
      <div className="alx-product-grid alx-reveal">
        <figure className="alx-shot">
          <img src={practiceImage} alt="მათემატიკის სავარჯიშოს ინტერფეისი გამრავლების თემაზე" loading="lazy" />
          <figcaption>პლატფორმის სავარჯიშო ეკრანი · III კლასი, გამრავლება</figcaption>
        </figure>
        <ol className="alx-product-steps">
          {PRODUCT_STEPS.map(([number, title, text]) => <li key={number}>
            <span aria-hidden="true">{number}</span>
            <div><h3>{title}</h3><p>{text}</p></div>
          </li>)}
        </ol>
      </div>
      <p className="alx-product-cta alx-reveal"><a className="alx-text-link" href="#/preview/student/practice">სცადე სავარჯიშო ანგარიშის გარეშე <span aria-hidden="true">↗</span></a></p>
    </div>
  </section>;
}

/** The learning path is an illustration of the product's topic-first order. */
const STAGES = [
  ['01', 'გაიცანი ცნება', 'თემა იწყება მოკლე ახსნით და ერთი ნათელი მაგალითით.'],
  ['02', 'ივარჯიშე', 'სავარჯიშოები თანმიმდევრულად მიდის მარტივიდან უფრო რთულისკენ.'],
  ['03', 'გაიაზრე უკუკავშირი', 'პასუხის შემდეგ ჩანს, რა იყო სწორი და რატომ.'],
  ['04', 'განამტკიცე', 'გაიმეორე თემა და დაუბრუნდი იმას, რაც ჯერ არ არის მყარი.'],
  ['05', 'გააგრძელე', 'თემების მიხედვით დალაგებული გზა გიჩვენებს შემდეგ ნაბიჯს.'],
] as const;

export function LandingPathSection() {
  return <section className="alx-section alx-path" id="path" aria-labelledby="path-title">
    <div className="alx-container">
      <div className="alx-path-head alx-reveal">
        <div>
          <p className="alx-eyebrow">სასწავლო გზა</p>
          <h2 id="path-title">არა მხოლოდ სავარჯიშოები —<br />გზა წინსვლისკენ<span className="alx-dot">.</span></h2>
        </div>
        <p className="alx-lead">თემები ერთმანეთს ეყრდნობა. ბავშვი ჯერ იცნობს ცნებას, შემდეგ ვარჯიშობ და მხოლოდ ამის შემდეგ გადადის შემდეგ თემაზე.</p>
      </div>
      <ol className="alx-stages alx-reveal">
        {STAGES.map(([number, title, text], index) => <li key={number} className={index === 1 ? 'is-accent' : index === 3 ? 'is-green' : undefined}>
          <span className="alx-stage-number" aria-hidden="true">{number}</span>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>)}
      </ol>
      <div className="alx-path-demo alx-reveal">
        <div className="alx-path-demo-copy">
          <p className="alx-eyebrow">როგორ იწყება</p>
          <h3>გაკვეთილიდან სავარჯიშომდე</h3>
          <p>სანიმუშო გზა აჩვენებს, როგორ მიჰყვება ერთი ნაბიჯი მეორეს: კლასი, თემა, გაკვეთილი და ვარჯიში.</p>
          <p className="alx-fineprint">გზა საილუსტრაციოა: ის აჩვენებს სწავლის თანმიმდევრობას და არა კონკრეტული მოსწავლის პროგრესს.</p>
          <a className="alx-text-link" href="#/preview/student/lessons">გაკვეთილების დათვალიერება <span aria-hidden="true">↗</span></a>
        </div>
        <div className="alx-path-paper"><PathSteps /></div>
      </div>
    </div>
  </section>;
}
