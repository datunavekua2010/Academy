/* Edit these values before publishing. Keep URLs as # until confirmed. */
const CONFIG = {
  SIGNUP_URL: '#',
  LOGIN_URL: '#',
  // Works when this folder is served beside the Axiom app; edit for other hosts.
  PRACTICE_URL: '../index.html#/preview/student/practice',
  EXERCISE_COUNT: '35,000+',
  PRICES: { solo: '19.99', duo: '24.99', trio: '29.99' },
  BILLING_PERIOD: { ka: '[ბილინგის პერიოდი?]', en: '[billing period?]' }
};

/* All customer-facing copy lives here for proofreading and translation. */
const I18N = {
  ka: {
    skip:'მთავარ შიგთავსზე გადასვლა', menu:'მენიუს გახსნა', menuClose:'მენიუს დახურვა', navLabel:'მთავარი ნავიგაცია',
    navHow:'როგორ მუშაობს', navGrades:'კლასები', navParents:'მშობლებს', navTeachers:'მასწავლებლებს', navPricing:'ფასები', navFaq:'კითხვები', navPractice:'სავარჯიშოები', practiceCta:'სავარჯიშოების ცდა', practiceNote:'სანიმუშო პროფილი: შედეგები ამ ბრაუზერში ინახება და ნამდვილ ანგარიშს არ ეკუთვნის.', login:'შესვლა', start:'დაიწყე უფასოდ',
    heroEyebrow:'მათემატიკა, რომელიც მეგობრულად გხვდება', heroTitle:'დიდი აღმოჩენები პატარა ნაბიჯებით', heroLead:'მათემატიკის ვარჯიში I–VIII კლასელებისთვის, ქართულ სასკოლო პროგრამასთან ერთად.', heroCta:'დაიწყე უფასო თვე', seeHow:'ნახე, როგორ მუშაობს', parentSignup:'რეგისტრაციას მშობელი იწყებს. [რეგისტრაციისა და შესვლის ბმულები შესავსებია.]',
    demoTag:'პატარა ცდა', demoPrompt:'აბა, ერთად ვცადოთ!', answersLabel:'პასუხის ვარიანტები', demoHint:'აირჩიე პასუხი', demoCorrect:'ყოჩაღ, სცადე და გამოგივიდა!', demoWrong:'ცოტაღა დარჩა! კიდევ ერთხელ სცადე.', newQuestion:'ახალი კითხვა ↻',
    trustGrades:'I–VIII კლასები', trustCurriculum:'ქართული სასკოლო პროგრამა', trustExercises:'{count} დაგეგმილი სავარჯიშო', trustTrial:'პირველი თვე უფასოა',
    howEyebrow:'მარტივი დასაწყისი', howTitle:'ერთი, ორი, სამი... წინ!', howIntro:'პატარა ნაბიჯები დიდ გზას ქმნის.',
    step1Title:'აირჩიეთ თემა', step1Text:'მშობელი ან მასწავლებელი სასწავლო პროგრამიდან ირჩევს თემას.', step2Title:'ვივარჯიშოთ', step2Text:'ბავშვი მოკლე, მეგობრულ სავარჯიშოებს ასრულებს.', step3Title:'გავიზარდოთ ერთად', step3Text:'ვარსკვლავები, ნიშნები და პატარა მეგობარი ძალისხმევას აღნიშნავენ.', step4Title:'დავინახოთ გზა', step4Text:'მშობელი და მასწავლებელი პროგრესს აკვირდებიან.',
    gradesEyebrow:'ყველა ნაბიჯს თავისი გზა აქვს', gradesTitle:'შენი კლასის ბილიკი', gradesIntro:'აირჩიე ბარათი და ნახე თემების მაგალითები.', topicsNote:'თემების მაგალითები შესაცვლელია და საბოლოო პროგრამას არ წარმოადგენს.', grade:'კლასი {number}',
    topic1:'მაგალითები: თვლა, შეკრება, ფორმები.', topic2:'მაგალითები: შეკრება, გამოკლება, გაზომვა.', topic3:'მაგალითები: გამრავლება, გაყოფა, ფორმები.', topic4:'მაგალითები: მრავალნიშნა რიცხვები, წილადები.', topic5:'მაგალითები: წილადები, ათწილადები, გეომეტრია.', topic6:'მაგალითები: შეფარდებები, გამოსახულებები, გეომეტრია.', topic7:'მაგალითები: განტოლებები, რიცხვები, გეომეტრია.', topic8:'მაგალითები: წრფივი განტოლებები, ფუნქციები, გეომეტრია.',
    kindEyebrow:'სიხარული ყოველ ცდაში', kindTitle:'ვარჯიში, რომელიც გამხნევებს', kindIntro:'შენი ერთადერთი მეტოქე გუშინდელი შენ ხარ — აქ ერთმანეთის შედარება არ გვჭირდება.',
    streakTitle:'პატარა ჩვევები', streakText:'დააჭირე დღეებს და აანთე კვირის ნიშნები. ეს მხოლოდ თამაშია.', weekLabel:'კვირის ნიშნების ცდა', localDemo:'ამ გვერდზე ცდა არ ინახება.', day1:'ორ', day2:'სა', day3:'ოთ', day4:'ხუ', day5:'პა', day6:'შა', day7:'კვ', dayName1:'ორშაბათი', dayName2:'სამშაბათი', dayName3:'ოთხშაბათი', dayName4:'ხუთშაბათი', dayName5:'პარასკევი', dayName6:'შაბათი', dayName7:'კვირა',
    badgeTitle:'სიხარულის ნიშნები', badgeText:'ყველა ცდას თავისი ამბავი აქვს.', badge1:'ცნობისმოყვარე', badge2:'მცდელობების მეგობარი', badge3:'პატარა აღმომჩენი', badgeDemo:'ეს ნიშნის მაგალითია — აქ არაფერი ინახება.',
    petTitle:'გაიცანი მეგობარი', petText:'აირჩიე მეგობარი და აჩუქე ვარსკვლავი!', petLabel:'მეგობრის არჩევა', petFox:'მელა', petOwl:'ბუ', petDino:'დინოზავრი', petCat:'კატა', baby:'პატარა', grown:'გაზრდილი', feed:'აჩუქე ვარსკვლავი ✦', petDemo:'ეს მხოლოდ სახალისო ცდაა.', petThanks:'შენს მეგობარს გაუხარდა!', petGrown:'შენი მეგობარი გაიზარდა! ეს გვერდის ცდაა.',
    parentsEyebrow:'მშობლებისთვის', parentsTitle:'მშვიდად, ნაბიჯ-ნაბიჯ', parentsIntro:'დაინახეთ ბავშვის გზა და დაეხმარეთ იქ, სადაც მხარდაჭერა სჭირდება.', parent1:'პროგრესი თვალსაჩინოდ', parent1Text:'ანგარიშები გეხმარებათ ვარჯიშის გზის დანახვაში.', parent2:'სასკოლო პროგრამასთან ერთად', parent2Text:'თემები ქართულ სასკოლო პროგრამას შეესაბამება.', parent3:'შედარებისა და ზეწოლის გარეშე', parent3Text:'მთავარია თითოეული ბავშვის საკუთარი გზა.', parent4:'მოკლე ვარჯიში', parent4Text:'პატარა ნაბიჯები ყოველდღიურობაში მარტივად ეტევა.', parent5:'უსაფრთხოების დეტალები', parent5Text:'[შესავსებია: რეკლამისა და უცნობებთან მიმოწერის პოლიტიკა.]',
    teacherEyebrow:'მასწავლებლებსა და რეპეტიტორებს', teacherTitle:'ნაკლები ორგანიზება, მეტი მხარდაჭერა', teacherIntro:'აირჩიეთ სასწავლო პროგრამის თემები, მიეცით დავალება და ნახეთ შედეგები.', teacher1:'აირჩიეთ თემები', teacher2:'მიეცით დავალება', teacher3:'ნახეთ შედეგები', teacherNote:'ასევე: ტესტები და პროგრესის ანგარიშები.',
    pricingEyebrow:'ოჯახისთვის მოსახერხებლად', pricingTitle:'აირჩიეთ თქვენი გეგმა', trialBanner:'☀ პირველი თვე უფასოა', billingNotice:'[ბილინგის პერიოდი და უფასო თვის პირობები დასადასტურებელია.]', solo:'Solo · ერთი ბავშვი', duo:'Plus · 15 AI შეტყობინება დღეში', trio:'Max · 45 AI შეტყობინება დღეში', priceButton:'უფასო თვის დაწყება', gel:'₾',
    faqEyebrow:'კარგი კითხვებია', faqTitle:'ხშირად დასმული კითხვები', q1:'რომელი კლასებისთვისაა Axiom?', a1:'ქართული სასკოლო პროგრამის მიხედვით, I–VIII კლასელებისთვის.', q2:'როგორ მუშაობს უფასო თვე?', a2:'პირველი თვე უფასოა. [დამატებითი პირობები შესავსებია.]', q3:'არის შეჯიბრი ან რეიტინგი?', a3:'არა. ყურადღება ბავშვის საკუთარ პროგრესზეა და არა სხვებთან შედარებაზე.', q4:'ბავშვს საკუთარი ანგარიში სჭირდება?', a4:'[ბავშვის ანგარიშის პირობები შესავსებია.] რეგისტრაციას მშობელი იწყებს.', q5:'შეუძლიათ მასწავლებლებს გამოყენება?', a5:'დიახ. მათ შეუძლიათ თემების არჩევა, დავალებების მიცემა, ტესტებისა და პროგრესის ანგარიშების გამოყენება.', q6:'რომელ ენაზეა პლატფორმა?', a6:'პლატფორმა განკუთვნილია ქართულენოვანი მოსწავლეებისთვის.', q7:'რომელ მოწყობილობებზე მუშაობს?', a7:'[მხარდაჭერილი მოწყობილობები და ბრაუზერები შესავსებია.]',
    finalTitle:'მზად ხარ პატარა აღმოჩენებისთვის?', finalText:'ერთი ნაბიჯით დავიწყოთ.', footerIntro:'მათემატიკა პატარა ნაბიჯებით.', footerExplore:'გაიცანით Axiom', footerHelp:'დახმარება', contactPlaceholder:'[საკონტაქტო ინფორმაცია შესავსებია]', legalPlaceholder:'[კონფიდენციალურობა და პირობები შესავსებია]', footerLanguage:'ენა', footerNote:'სიყვარულით, ცნობისმოყვარე გონებებისთვის.', comingSoon:'მალე'
  },
  en: {
    skip:'Skip to main content', menu:'Open menu', menuClose:'Close menu', navLabel:'Main navigation',
    navHow:'How it works', navGrades:'Grades', navParents:'Parents', navTeachers:'Teachers', navPricing:'Pricing', navFaq:'FAQ', navPractice:'Exercises', practiceCta:'Try exercises', practiceNote:'Sample profile: results are stored in this browser and do not belong to a real account.', login:'Log in', start:'Start free month',
    heroEyebrow:'Math practice with a friendly hello', heroTitle:'Big discoveries, little steps', heroLead:'Math practice for grades 1–8, aligned with the Georgian school curriculum.', heroCta:'Start your free month', seeHow:'See how it works', parentSignup:'A parent starts registration. [Add registration and login links.]',
    demoTag:'Try a little question', demoPrompt:'Let’s try one together!', answersLabel:'Answer choices', demoHint:'Choose an answer', demoCorrect:'Great try — you did it!', demoWrong:'Almost! Try once more.', newQuestion:'New question ↻',
    trustGrades:'Grades 1–8', trustCurriculum:'Georgian curriculum', trustExercises:'{count} planned exercises', trustTrial:'First month free',
    howEyebrow:'A simple start', howTitle:'One, two, three... let’s go!', howIntro:'Little steps make a big journey.',
    step1Title:'Pick a topic', step1Text:'A parent or teacher chooses a topic from the syllabus.', step2Title:'Practise', step2Text:'Children try short, friendly exercises.', step3Title:'Grow together', step3Text:'Stars, badges and a little companion celebrate effort.', step4Title:'See the journey', step4Text:'Parents and teachers can follow progress.',
    gradesEyebrow:'Every step has its own path', gradesTitle:'Your grade adventure trail', gradesIntro:'Open a card to see example topics.', topicsNote:'Topic examples are editable placeholders, not a final syllabus.', grade:'Grade {number}',
    topic1:'Examples: counting, addition, shapes.', topic2:'Examples: addition, subtraction, measuring.', topic3:'Examples: multiplication, division, shapes.', topic4:'Examples: larger numbers, fractions.', topic5:'Examples: fractions, decimals, geometry.', topic6:'Examples: ratios, expressions, geometry.', topic7:'Examples: equations, numbers, geometry.', topic8:'Examples: linear equations, functions, geometry.',
    kindEyebrow:'A little joy in every try', kindTitle:'Practice that feels kind', kindIntro:'You only compete with yesterday’s you — there’s no need to compare with anyone else.',
    streakTitle:'Little habits', streakText:'Tap the days to light up the week. This is just a demo.', weekLabel:'Try the week stickers', localDemo:'This demo is not saved.', day1:'M', day2:'T', day3:'W', day4:'T', day5:'F', day6:'S', day7:'S', dayName1:'Monday', dayName2:'Tuesday', dayName3:'Wednesday', dayName4:'Thursday', dayName5:'Friday', dayName6:'Saturday', dayName7:'Sunday',
    badgeTitle:'Joyful badges', badgeText:'Every try has a story.', badge1:'Curious mind', badge2:'Brave trier', badge3:'Little explorer', badgeDemo:'This is a sample badge — nothing is saved.',
    petTitle:'Meet a friend', petText:'Choose a friend and give them a star!', petLabel:'Choose a companion', petFox:'Fox', petOwl:'Owl', petDino:'Dinosaur', petCat:'Cat', baby:'Baby', grown:'Grown', feed:'Give a star ✦', petDemo:'This is just a playful demo.', petThanks:'Your friend is delighted!', petGrown:'Your friend has grown! This is a page demo.',
    parentsEyebrow:'For parents', parentsTitle:'Peace of mind, one step at a time', parentsIntro:'See your child’s journey and support them where they need it.', parent1:'Progress you can see', parent1Text:'Reports help you follow the practice journey.', parent2:'Alongside school', parent2Text:'Topics align with the Georgian school curriculum.', parent3:'No comparisons or pressure', parent3Text:'Every child follows their own path.', parent4:'Short practice', parent4Text:'Little steps fit into everyday life.', parent5:'Safety details', parent5Text:'[Add the policy on advertising and chat with strangers.]',
    teacherEyebrow:'For teachers and tutors', teacherTitle:'Less organising, more supporting', teacherIntro:'Choose syllabus topics, assign homework and see the results.', teacher1:'Choose topics', teacher2:'Assign homework', teacher3:'See results', teacherNote:'Also: tests and progress reports.',
    pricingEyebrow:'Made for families', pricingTitle:'Choose your plan', trialBanner:'☀ First month free', billingNotice:'[Billing period and free-month terms need confirmation.]', solo:'Solo · one child', duo:'Plus · 15 AI messages a day', trio:'Max · 45 AI messages a day', priceButton:'Start free month', gel:'GEL',
    faqEyebrow:'Good questions', faqTitle:'Frequently asked questions', q1:'Which grades is Axiom for?', a1:'Grades 1–8, aligned with the Georgian school curriculum.', q2:'How does the free month work?', a2:'The first month is free. [Add the remaining terms.]', q3:'Is there competition or a ranking?', a3:'No. The focus is on each child’s progress, not comparison with others.', q4:'Does a child need their own account?', a4:'[Add child account details.] A parent starts registration.', q5:'Can teachers use it?', a5:'Yes. Teachers and tutors can select topics, assign homework and use tests and progress reports.', q6:'What language is the platform in?', a6:'The platform is for Georgian-speaking students.', q7:'What devices does it work on?', a7:'[Add supported devices and browsers.]',
    finalTitle:'Ready for little discoveries?', finalText:'Let’s start with one small step.', footerIntro:'Math, one little step at a time.', footerExplore:'Explore Axiom', footerHelp:'Help', contactPlaceholder:'[Add contact details]', legalPlaceholder:'[Add privacy and terms]', footerLanguage:'Language', footerNote:'Made with care for curious minds.', comingSoon:'Coming soon'
  }
};

/* Page state is local and temporary: no analytics, storage, or child data. */
let language = 'ka';
let questionIndex = 0;
let demoState = 'hint';
let selectedPet = 'fox';
let feedCount = 0;
const weekState = Array(7).fill(false);
const questions = [
  { text:'7 + 5 = ?', choices:[10,12,13], answer:12 },
  { text:'3 + 4 = ?', choices:[6,7,8], answer:7 },
  { text:'9 − 2 = ?', choices:[7,6,8], answer:7 }
];
const gradeColors = ['#FFE1B3','#CDEBFF','#D3F2DE','#FFDAD2','#E5DCFF','#FFF0AE','#CFEFEF','#F9D7E9'];
const pets = ['fox','owl','dino','cat'];
const t = key => I18N[language][key] || key;
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Reusable, intentionally unused until a feature is explicitly marked. */
function createComingSoonTag() {
  const tag = document.createElement('span');
  tag.className = 'coming-soon';
  tag.dataset.i18n = 'comingSoon';
  tag.textContent = t('comingSoon');
  return tag;
}
window.createComingSoonTag = createComingSoonTag;

function renderGrades() {
  const trail = document.getElementById('grade-trail');
  const open = Array.from(trail.querySelectorAll('details'), item => item.open);
  trail.innerHTML = gradeColors.map((color, i) => `<details class="grade-card" style="--grade:${color}" ${open[i] ? 'open' : ''}><summary><span class="grade-number">${i + 1}</span><span>${escapeHTML(fill(t('grade'), {number:i + 1}))}</span></summary><p>${escapeHTML(t('topic' + (i + 1)))}</p></details>`).join('');
}
function renderWeek() {
  document.getElementById('week').innerHTML = weekState.map((on,i) => `<button type="button" data-day="${i}" aria-pressed="${on}" aria-label="${escapeHTML(t('dayName' + (i + 1)))}">${escapeHTML(t('day' + (i + 1)))}<span aria-hidden="true"></span></button>`).join('');
}
function renderPets() {
  document.getElementById('pet-choices').innerHTML = pets.map(pet => `<button type="button" data-pet="${pet}" aria-pressed="${pet === selectedPet}" aria-label="${escapeHTML(t('pet' + pet[0].toUpperCase() + pet.slice(1)))}"><svg aria-hidden="true"><use href="#pet-${pet}"></use></svg></button>`).join('');
  document.querySelectorAll('.pet-use').forEach(use => use.setAttribute('href', '#pet-' + selectedPet));
  document.getElementById('pet-large').classList.toggle('fed', feedCount >= 2);
  document.getElementById('pet-feedback').textContent = t(feedCount >= 2 ? 'petGrown' : feedCount ? 'petThanks' : 'petDemo');
}
function renderPrices() {
  document.getElementById('pricing-cards').innerHTML = ['solo','duo','trio'].map((plan,i) => `<article class="sticker price-card ${i === 1 ? 'featured' : ''}"><h3>${escapeHTML(t(plan))}</h3><p class="price">${escapeHTML(CONFIG.PRICES[plan])} <span>${escapeHTML(t('gel'))}</span></p><p class="placeholder-note">${escapeHTML(CONFIG.BILLING_PERIOD[language])}</p><a class="button signup-link" href="${escapeHTML(CONFIG.SIGNUP_URL)}">${escapeHTML(t('priceButton'))}</a></article>`).join('');
}
function renderFaq() {
  const list = document.getElementById('faq-list');
  const open = Array.from(list.querySelectorAll('details'), item => item.open);
  list.innerHTML = Array.from({length:7}, (_,i) => `<details ${open[i] ? 'open' : ''}><summary>${escapeHTML(t('q' + (i + 1)))}</summary><p>${escapeHTML(t('a' + (i + 1)))}</p></details>`).join('');
}
function renderQuestion() {
  const question = questions[questionIndex];
  document.getElementById('question').textContent = question.text;
  document.getElementById('answers').innerHTML = question.choices.map(value => `<button type="button" data-answer="${value}" ${demoState === 'correct' ? 'disabled' : ''}>${value}</button>`).join('');
  document.getElementById('demo-feedback').textContent = t(demoState === 'correct' ? 'demoCorrect' : demoState === 'wrong' ? 'demoWrong' : 'demoHint');
  document.getElementById('hero-mood').setAttribute('href', '#mascot-' + (demoState === 'correct' ? 'cheer' : demoState === 'wrong' ? 'think' : 'wave'));
  document.querySelector('.hero-mascot').classList.toggle('is-thinking', demoState === 'wrong');
}
function updateLinks() {
  document.querySelectorAll('.practice-link').forEach(link => link.setAttribute('href', CONFIG.PRACTICE_URL));
  document.querySelectorAll('.signup-link, .login-link').forEach(link => {
    const url = link.classList.contains('signup-link') ? CONFIG.SIGNUP_URL : CONFIG.LOGIN_URL;
    link.setAttribute('href', url);
    if (!url || url === '#') link.setAttribute('aria-disabled','true');
    else link.removeAttribute('aria-disabled');
  });
}
function setLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = fill(t(el.dataset.i18n), {count:CONFIG.EXERCISE_COUNT}); });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  document.querySelectorAll('[data-language]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === next)));
  const menu = document.querySelector('.menu-toggle');
  menu.setAttribute('aria-label', t(menu.getAttribute('aria-expanded') === 'true' ? 'menuClose' : 'menu'));
  document.title = next === 'ka' ? 'Axiom — მათემატიკა პატარა ნაბიჯებით' : 'Axiom — Big discoveries, little steps';
  renderGrades(); renderWeek(); renderPets(); renderPrices(); renderFaq(); renderQuestion(); updateLinks();
  if (document.querySelector('#badge-shelf button[aria-pressed="true"]')) document.getElementById('badge-feedback').textContent = t('badgeDemo');
}
function burst() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const holder = document.getElementById('confetti');
  holder.replaceChildren();
  const colors = ['#FF6B6B','#FFC93C','#4DA6FF','#3DCB9A','#8C6BFF'];
  for (let i=0; i<12; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty('--x', `${Math.round(Math.cos(i * Math.PI / 6) * 105)}px`);
    piece.style.setProperty('--y', `${Math.round(Math.sin(i * Math.PI / 6) * 75)}px`);
    piece.style.setProperty('--r', `${i * 50}deg`);
    holder.append(piece);
  }
  window.setTimeout(() => holder.replaceChildren(), 900);
}

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.getElementById('navigation');
function closeMenu() {
  navigation.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded','false');
  menuButton.setAttribute('aria-label',t('menu'));
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  navigation.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', t(open ? 'menuClose' : 'menu'));
});
navigation.addEventListener('click', event => { if (event.target.closest('a') && event.target.getAttribute('href') !== '#') closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') { closeMenu(); menuButton.focus(); } });
document.addEventListener('click', event => {
  const languageButton = event.target.closest('[data-language]');
  if (languageButton) setLanguage(languageButton.dataset.language);
  const link = event.target.closest('.signup-link, .login-link');
  if (link && link.getAttribute('aria-disabled') === 'true') event.preventDefault();
});
document.getElementById('answers').addEventListener('click', event => {
  const button = event.target.closest('[data-answer]');
  if (!button || demoState === 'correct') return;
  demoState = Number(button.dataset.answer) === questions[questionIndex].answer ? 'correct' : 'wrong';
  renderQuestion();
  if (demoState === 'correct') { burst(); document.getElementById('new-question').focus(); }
  else document.querySelector(`[data-answer="${button.dataset.answer}"]`).focus();
});
document.getElementById('new-question').addEventListener('click', () => { questionIndex = (questionIndex + 1) % questions.length; demoState = 'hint'; renderQuestion(); });
document.getElementById('week').addEventListener('click', event => {
  const button = event.target.closest('[data-day]'); if (!button) return;
  const day = Number(button.dataset.day); weekState[day] = !weekState[day];
  button.setAttribute('aria-pressed', String(weekState[day]));
  // The CSS flame follows aria-pressed; the day remains focused.
});
document.getElementById('badge-shelf').addEventListener('click', event => {
  const button = event.target.closest('button'); if (!button) return;
  document.querySelectorAll('#badge-shelf button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  document.getElementById('badge-feedback').textContent = t('badgeDemo');
});
document.getElementById('pet-choices').addEventListener('click', event => {
  const button = event.target.closest('[data-pet]'); if (!button) return;
  selectedPet = button.dataset.pet; feedCount = 0; renderPets();
  document.querySelector(`[data-pet="${selectedPet}"]`).focus();
});
document.getElementById('feed').addEventListener('click', () => { feedCount = Math.min(feedCount + 1, 2); renderPets(); });
document.getElementById('year').textContent = new Date().getFullYear();
setLanguage('ka');

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const items = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), {threshold:.08});
  document.documentElement.classList.add('js');
  items.forEach(item => observer.observe(item));
}
