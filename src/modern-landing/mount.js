import { companionHidden, setCompanionHidden, onCompanionChange } from '../design/companion';
// Adapted from the standalone landing; scoped to this mounted React view.
export function mountModernLanding(root) {
const byId = id => root.querySelector('#' + id);
/* Edit these before publishing. No account or payment is activated by this page. */
const CONFIG = {
  SIGNUP_URL: '#',
  LOGIN_URL: '#/account/login',
  // This preview route works when the landing folder is hosted beside the app.
  PRACTICE_URL: '#/preview/student/practice',
  EXERCISE_COUNT: '35,000+',
  PRICES: { single: '14.99', duo: '22.99', family: '32.99' },
  BILLING_PERIOD: { ka: 'ბილინგის პერიოდი დასადასტურებელია.', en: 'Billing period to be confirmed.' }
};

/* Georgian and English copy is deliberately kept together for review. */
const I18N = {
  ka: {
    skip:'მთავარ შიგთავსზე გადასვლა', menu:'მენიუს გახსნა', menuClose:'მენიუს დახურვა', navLabel:'მთავარი ნავიგაცია',
    navHow:'როგორ მუშაობს', navGrades:'კლასები', navParents:'მშობლებს', navTeachers:'მასწავლებლებს', navPricing:'ფასები', navFaq:'კითხვები', login:'შესვლა', start:'უფასო თვის დაწყება',
    heroEyebrow:'მათემატიკის პრაქტიკა I–VII კლასებისთვის', heroTitle:'პატარა ნაბიჯებით', heroHighlight:'დიდი წინსვლა', heroText:'მეგობრული სავარჯიშოები, რომლებიც ქართულ სასკოლო პროგრამას მიჰყვება.', heroCta:'დაიწყეთ უფასო თვე', seeHow:'როგორ მუშაობს', practiceLink:'სავარჯიშოების სანიმუშო სივრცე →', practiceAvailable:'სანიმუშო პროფილი: შედეგები ამ ბრაუზერში ინახება. ბმულისთვის მთავარი აპი იმავე საიტზე უნდა იყოს.', practiceUnavailable:'[სავარჯიშოების ბმული ხელმისაწვდომია საიტის მთავარ აპთან ერთად გაშვებისას.]', trialNote:'[უფასო თვის პირობები და რეგისტრაციის ბმული შესავსებია.] რეგისტრაციას მშობელი იწყებს.',
    sampleView:'სანიმუშო ხედვა', demoPrompt:'ერთად ვცადოთ', answersLabel:'პასუხის ვარიანტები', demoHint:'აირჩიე პასუხი', demoCorrect:'ყოჩაღ, სცადე და გამოგივიდა.', demoWrong:'ცოტაღა დარჩა. კიდევ ერთხელ სცადე.', newQuestion:'ახალი კითხვა →',
    trustGrades:'I–VII კლასები', trustCurriculum:'ქართული სასკოლო პროგრამა', trustExercises:'{count} დაგეგმილი სავარჯიშო', trustTrial:'პირველი თვე უფასოა',
    howEyebrow:'მარტივი გზა', howTitle:'ოთხი ნაბიჯი პრაქტიკისკენ', howIntro:'აირჩიეთ თემა და დანარჩენი ნაბიჯ-ნაბიჯ მიჰყევით.', step1Title:'აირჩიეთ თემა', step1Text:'მშობელი ან მასწავლებელი პროგრამიდან ირჩევს თემას.', step2Title:'ვივარჯიშოთ', step2Text:'ბავშვი მოკლე, გასაგებ სავარჯიშოებს ასრულებს.', step3Title:'აღვნიშნოთ ცდა', step3Text:'ვარსკვლავები, ნიშნები და მეგობარი ძალისხმევას აღნიშნავენ.', step4Title:'დავინახოთ გზა', step4Text:'მშობელი და მასწავლებელი პროგრესს აკვირდებიან.',
    gradesEyebrow:'სასკოლო პროგრამის მიხედვით', gradesTitle:'თითოეულ კლასს თავისი გზა აქვს', gradesIntro:'გახსენით კლასი და ნახეთ თემების მაგალითები.', topicsNote:'თემების მაგალითები შესაცვლელია და საბოლოო პროგრამას არ წარმოადგენს.', grade:'{number} კლასი',
    topic1:'თვლა · შეკრება · გამოკლება · ფორმები', topic2:'შეკრება · გამოკლება · გაზომვა · ფიგურები', topic3:'გამრავლება · გაყოფა · თვლა · ფორმები', topic4:'მრავალნიშნა რიცხვები · წილადები · გაზომვა', topic5:'წილადები · ათწილადები · გეომეტრია', topic6:'შეფარდებები · გამოსახულებები · გეომეტრია', topic7:'განტოლებები · რიცხვები · გეომეტრია',
    rewardsEyebrow:'ყოველი ცდა მნიშვნელოვანია', rewardsTitle:'ვარჯიში, რომელიც გამხნევებს', rewardsIntro:'შენი ერთადერთი მეტოქე გუშინდელი შენ ხარ — სხვებთან შედარება საჭირო არ არის.',
    streakTitle:'მცირე ჩვევები', streakText:'მონიშნე დღეები და აანთე კვირის ნიშნები.', weekLabel:'კვირის ნიშნების ცდა', demoOnly:'ეს ცდა არ ინახება.', day1:'ორ', day2:'სა', day3:'ოთ', day4:'ხუ', day5:'პა', day6:'შა', day7:'კვ', dayName1:'ორშაბათი', dayName2:'სამშაბათი', dayName3:'ოთხშაბათი', dayName4:'ხუთშაბათი', dayName5:'პარასკევი', dayName6:'შაბათი', dayName7:'კვირა',
    badgeTitle:'ნიშნები ცნობისმოყვარეობისთვის', badgeText:'აირჩიე ნიშანი და გაიცანი კოლექცია.', badgeLabel:'ნიშნების არჩევა', badge1:'მკვლევარი', badge2:'მცდელობების მეგობარი', badge3:'აღმომჩენი', badgeDemo:'ეს ნიშნის მაგალითია; არაფერი ინახება.',
    petTitle:'პატარა მეგობარი', petText:'აირჩიე მეგობარი და აჩუქე ვარსკვლავი.', petLabel:'მეგობრის არჩევა', petFox:'მელა', petOwl:'ბუ', petDino:'დინოზავრი', petCat:'კატა', baby:'პატარა', grown:'გაზრდილი', feed:'აჩუქე ვარსკვლავი', petDemo:'ეს მხოლოდ სახალისო ცდაა.', petThanks:'შენს მეგობარს გაუხარდა.', petGrown:'შენი მეგობარი გაიზარდა. ეს მხოლოდ ცდაა.',
    showcaseEyebrow:'ერთი სივრცე, სხვადასხვა ხედვა', showcaseTitle:'შექმნილია მთელი გუნდისთვის', showcaseIntro:'ქვემოთ მოცემული მონაცემები მხოლოდ საილუსტრაციო მაგალითებია.', studentView:'მოსწავლის სავარჯიშო', studentBenefit:'კითხვა, პასუხი და გამხნევება ერთ ეკრანზე.', parentView:'მშობლის მიმოხილვა', parentBenefit:'თემები და ვარჯიშის რიტმი თვალსაჩინოდ.', teacherView:'მასწავლებლის სივრცე', teacherBenefit:'პროგრამიდან დავალებამდე რამდენიმე ნაბიჯში.',
    sampleStreak:'სერია: 3 დღე', sampleWeek:'ეს კვირა', sampleQuestion:'რამდენია 7 + 5?', sampleEncourage:'კარგი მცდელობა!', samplePractice:'ვარჯიშის დღეები', sampleTopics:'ათვისებული თემები', sampleTopicCount:'4 თემა', sampleCurrentStreak:'მიმდინარე სერია', sampleGroup:'სანიმუშო ჯგუფი', sampleSelect:'თემების არჩევა', sampleTopic1:'✓ შეკრება და გამოკლება', sampleTopic2:'✓ ფორმები და ფიგურები', sampleAssign:'დავალების მიცემა',
    parentsEyebrow:'მშობლებისთვის', parentsTitle:'მშვიდი სურათი ბავშვის გზაზე', parentsIntro:'თემები, ვარჯიში და პროგრესი გასაგებ ფორმატში.', parent1:'პროგრესი თვალსაჩინოდ', parent1Text:'ანგარიშები გეხმარებათ ვარჯიშის გზის დანახვაში.', parent2:'სასკოლო პროგრამასთან ერთად', parent2Text:'თემები ქართულ სასკოლო პროგრამას შეესაბამება.', parent3:'შედარებისა და ზეწოლის გარეშე', parent3Text:'ყურადღება ბავშვის საკუთარ გზაზეა.', parent4:'მოკლე ვარჯიში', parent4Text:'პატარა ნაბიჯები ყოველდღიურობაში მარტივად ეტევა.', parent5:'უსაფრთხოების დეტალები', parent5Text:'[შესავსებია: რეკლამისა და უცნობებთან მიმოწერის პოლიტიკა.]',
    teacherEyebrow:'მასწავლებლებსა და რეპეტიტორებს', teacherTitle:'ნაკლები ორგანიზება, მეტი მხარდაჭერა', teacherIntro:'თემის არჩევიდან შედეგების ნახვამდე — ერთი გასაგები გზა.', teacher1:'აირჩიეთ თემები', teacher1Text:'შეარჩიეთ თემები სასწავლო პროგრამიდან.', teacher2:'მიეცით დავალება', teacher2Text:'მოამზადეთ საშინაო დავალებები და ტესტები.', teacher3:'ნახეთ პროგრესი', teacher3Text:'გამოიყენეთ შედეგები და პროგრესის ანგარიშები.',
    pricingEyebrow:'ოჯახისთვის', pricingTitle:'აირჩიეთ თქვენთვის შესაფერისი გეგმა', trialBanner:'პირველი თვე უფასოა', billingNotice:'[ბილინგის პერიოდი და უფასო თვის პირობები დასადასტურებელია.]', single:'ერთი ბავშვი', duo:'Duo · ორი ბავშვი', family:'ოთხი ბავშვი', gel:'₾', priceButton:'უფასო თვის დაწყება',
    faqEyebrow:'კარგი კითხვებია', faqTitle:'ხშირად დასმული კითხვები', q1:'რომელი კლასებისთვისაა Axiom?', a1:'ქართული სასკოლო პროგრამის მიხედვით, I–VII კლასელებისთვის.', q2:'როგორ მუშაობს უფასო თვე?', a2:'პირველი თვე უფასოა. [დამატებითი პირობები შესავსებია.]', q3:'არის შეჯიბრი ან რეიტინგი?', a3:'არა. ყურადღება ბავშვის საკუთარ პროგრესზეა და არა სხვებთან შედარებაზე.', q4:'ბავშვს საკუთარი ანგარიში სჭირდება?', a4:'[ბავშვის ანგარიშის პირობები შესავსებია.] რეგისტრაციას მშობელი იწყებს.', q5:'შეუძლიათ მასწავლებლებს გამოყენება?', a5:'მასწავლებლებსა და რეპეტიტორებს შეუძლიათ თემების არჩევა, დავალებების მიცემა, ტესტებისა და პროგრესის ანგარიშების გამოყენება.', q6:'რომელ ენაზეა პლატფორმა?', a6:'პლატფორმა განკუთვნილია ქართულენოვანი მოსწავლეებისთვის.', q7:'რომელ მოწყობილობებზე მუშაობს?', a7:'[მხარდაჭერილი მოწყობილობები და ბრაუზერები შესავსებია.]',
    finalTitle:'ერთი პატარა ნაბიჯით დავიწყოთ', finalText:'მათემატიკის პრაქტიკა, რომელიც წინ მიგვიყვანს.', footerIntro:'მათემატიკა, ნაბიჯ-ნაბიჯ.', footerExplore:'გაიცანით Axiom', footerHelp:'დახმარება', contactPlaceholder:'[საკონტაქტო ინფორმაცია შესავსებია]', legalPlaceholder:'[კონფიდენციალურობა და პირობები შესავსებია]', footerLanguage:'ენა', footerNote:'ცნობისმოყვარე გონებებისთვის.', comingSoon:'მალე'
  },
  en: {
    skip:'Skip to main content', menu:'Open menu', menuClose:'Close menu', navLabel:'Main navigation',
    navHow:'How it works', navGrades:'Grades', navParents:'Parents', navTeachers:'Teachers', navPricing:'Pricing', navFaq:'FAQ', login:'Log in', start:'Start free month',
    heroEyebrow:'Math practice for grades 1–7', heroTitle:'Small steps.', heroHighlight:'Meaningful progress.', heroText:'Friendly math practice aligned with the Georgian school curriculum.', heroCta:'Start your free month', seeHow:'See how it works', practiceLink:'Open the sample practice area →', practiceAvailable:'Sample profile: results stay in this browser. The main app must be hosted alongside this page.', practiceUnavailable:'[The practice link is available when hosted alongside the main app.]', trialNote:'[Add free-month terms and registration link.] A parent starts registration.',
    sampleView:'Sample view', demoPrompt:'Let’s try one together', answersLabel:'Answer choices', demoHint:'Choose an answer', demoCorrect:'Great try — you did it.', demoWrong:'Almost. Try once more.', newQuestion:'New question →',
    trustGrades:'Grades 1–7', trustCurriculum:'Georgian curriculum', trustExercises:'{count} planned exercises', trustTrial:'First month free',
    howEyebrow:'A straightforward start', howTitle:'Four steps into practice', howIntro:'Choose a topic and take the next step together.', step1Title:'Choose a topic', step1Text:'A parent or teacher selects a topic from the syllabus.', step2Title:'Practise', step2Text:'Children work through short, friendly exercises.', step3Title:'Celebrate effort', step3Text:'Stars, badges and a companion recognise each try.', step4Title:'See the journey', step4Text:'Parents and teachers can follow progress.',
    gradesEyebrow:'Alongside the school curriculum', gradesTitle:'A path for every grade', gradesIntro:'Open a grade to see example topics.', topicsNote:'Topic examples are editable placeholders, not a final syllabus.', grade:'Grade {number}',
    topic1:'Counting · addition · subtraction · shapes', topic2:'Addition · subtraction · measuring · shapes', topic3:'Multiplication · division · counting · shapes', topic4:'Larger numbers · fractions · measuring', topic5:'Fractions · decimals · geometry', topic6:'Ratios · expressions · geometry', topic7:'Equations · numbers · geometry',
    rewardsEyebrow:'Every try matters', rewardsTitle:'Practice that feels kind', rewardsIntro:'You only compete with yesterday’s you — there is no need to compare with anyone else.',
    streakTitle:'Little habits', streakText:'Tap the days to light up the week.', weekLabel:'Try the week markers', demoOnly:'This demo is not saved.', day1:'M', day2:'T', day3:'W', day4:'T', day5:'F', day6:'S', day7:'S', dayName1:'Monday', dayName2:'Tuesday', dayName3:'Wednesday', dayName4:'Thursday', dayName5:'Friday', dayName6:'Saturday', dayName7:'Sunday',
    badgeTitle:'Badges for curious minds', badgeText:'Choose a badge and explore the collection.', badgeLabel:'Choose a badge', badge1:'Explorer', badge2:'Brave trier', badge3:'Discoverer', badgeDemo:'This is a sample badge; nothing is saved.',
    petTitle:'A little companion', petText:'Choose a friend and give them a star.', petLabel:'Choose a companion', petFox:'Fox', petOwl:'Owl', petDino:'Dinosaur', petCat:'Cat', baby:'Baby', grown:'Grown', feed:'Give a star', petDemo:'This is just a playful demo.', petThanks:'Your friend is delighted.', petGrown:'Your friend has grown. This is just a demo.',
    showcaseEyebrow:'One space, different views', showcaseTitle:'Made for the whole team', showcaseIntro:'The information below is illustrative sample data only.', studentView:'Student practice', studentBenefit:'A question, answers and encouragement in one place.', parentView:'Parent overview', parentBenefit:'Topics and practice habits made visible.', teacherView:'Teacher workspace', teacherBenefit:'From syllabus to homework in a few steps.',
    sampleStreak:'Streak: 3 days', sampleWeek:'This week', sampleQuestion:'What is 7 + 5?', sampleEncourage:'Great effort!', samplePractice:'Practice days', sampleTopics:'Topics mastered', sampleTopicCount:'4 topics', sampleCurrentStreak:'Current streak', sampleGroup:'Sample group', sampleSelect:'Choose topics', sampleTopic1:'✓ Addition and subtraction', sampleTopic2:'✓ Shapes and figures', sampleAssign:'Assign homework',
    parentsEyebrow:'For parents', parentsTitle:'A clear view of your child’s journey', parentsIntro:'Topics, practice and progress in an easy-to-follow format.', parent1:'Progress you can see', parent1Text:'Reports help you follow the practice journey.', parent2:'Alongside school', parent2Text:'Topics align with the Georgian school curriculum.', parent3:'No comparisons or pressure', parent3Text:'The focus is on each child’s own journey.', parent4:'Short practice', parent4Text:'Little steps fit into everyday life.', parent5:'Safety details', parent5Text:'[Add the policy on advertising and chat with strangers.]',
    teacherEyebrow:'For teachers and tutors', teacherTitle:'Less organising, more supporting', teacherIntro:'A clear path from choosing topics to seeing results.', teacher1:'Choose topics', teacher1Text:'Select topics from the syllabus.', teacher2:'Assign homework', teacher2Text:'Prepare homework and tests.', teacher3:'See progress', teacher3Text:'Use results and progress reports.',
    pricingEyebrow:'For families', pricingTitle:'Choose the plan that fits', trialBanner:'First month free', billingNotice:'[Billing period and free-month terms need confirmation.]', single:'Single child', duo:'Duo · two children', family:'Family of four', gel:'GEL', priceButton:'Start free month',
    faqEyebrow:'Good questions', faqTitle:'Frequently asked questions', q1:'Which grades is Axiom for?', a1:'Grades 1–7, aligned with the Georgian school curriculum.', q2:'How does the free month work?', a2:'The first month is free. [Add the remaining terms.]', q3:'Is there competition or a ranking?', a3:'No. The focus is on each child’s progress, not comparison with others.', q4:'Does a child need their own account?', a4:'[Add child account details.] A parent starts registration.', q5:'Can teachers use it?', a5:'Teachers and tutors can select topics, assign homework, and use tests and progress reports.', q6:'What language is the platform in?', a6:'The platform is for Georgian-speaking students.', q7:'What devices does it work on?', a7:'[Add supported devices and browsers.]',
    finalTitle:'Let’s start with one small step', finalText:'Math practice that moves children forward.', footerIntro:'Math, one step at a time.', footerExplore:'Explore Axiom', footerHelp:'Help', contactPlaceholder:'[Add contact details]', legalPlaceholder:'[Add privacy and terms]', footerLanguage:'Language', footerNote:'For curious minds.', comingSoon:'Coming soon'
  }
};

// These figures and trial terms need confirmation before publishing.
Object.assign(I18N.ka, { moreNav:'დამატებითი ნავიგაცია', spacesLink:'სივრცის არჩევა', contactPlaceholder:'საკონტაქტო ინფორმაცია მოგვიანებით დაემატება.', parent5Text:'რეკლამისა და მიმოწერის წესები ჯერ არ არის დადასტურებული.', a4:'ბავშვის ანგარიშის პირობები ჯერ დასადასტურებელია.', a7:'მხარდაჭერილი ბრაუზერებისა და მოწყობილობების სია ჯერ დასადასტურებელია.', start:'რეგისტრაცია (მალე)', heroCta:'რეგისტრაცია (მალე)', priceButton:'რეგისტრაცია (მალე)', trustTrial:'პირობები დასადასტურებელია', trialBanner:'პირობები დასადასტურებელია', trialNote:'რეგისტრაცია და საცდელი პერიოდის პირობები ჯერ დასადასტურებელია.', billingNotice:'ფასები, ბილინგის პერიოდი და პირობები ჯერ დასადასტურებელია.', a2:'საცდელი პერიოდის პირობები ჯერ დასადასტურებელია.', practiceAvailable:'სანიმუშო პროფილი: შედეგები ამ ბრაუზერში ინახება.', q2:'როგორია საცდელი პერიოდის პირობები?', billingLabel:'სანიმუშო ფასი — დასადასტურებელია' });
Object.assign(I18N.en, { moreNav:'More navigation', spacesLink:'Choose a space', contactPlaceholder:'Contact details will be added later.', parent5Text:'Advertising and messaging policies are not yet confirmed.', a4:'Child account requirements are still to be confirmed.', a7:'Supported browsers and devices are still to be confirmed.', start:'Registration (coming soon)', heroCta:'Registration (coming soon)', priceButton:'Registration (coming soon)', trustTrial:'Terms to be confirmed', trialBanner:'Terms to be confirmed', trialNote:'Registration and trial terms are still to be confirmed.', billingNotice:'Prices, billing period and terms are still to be confirmed.', a2:'Trial terms are still to be confirmed.', practiceAvailable:'Sample profile: results are stored in this browser.', q2:'What are the trial terms?', billingLabel:'Illustrative price — to be confirmed' });
Object.assign(I18N.ka, { assessmentPending:'შეფასების დაჯავშნა (მალე)', hideCompanion:'მეგობრის დამალვა', showCompanion:'მეგობრის გამოჩენა', showcaseTabs:'სანიმუშო სივრცეები', studentTab:'მოსწავლე', parentTab:'მშობელი', teacherTab:'მასწავლებელი', rewardsIntro:'ვარჯიში საკუთარი ტემპით — რეიტინგისა და შეჯიბრის გარეშე.' });
Object.assign(I18N.en, { assessmentPending:'Book assessment (coming soon)', hideCompanion:'Hide companion', showCompanion:'Show companion', showcaseTabs:'Example views', studentTab:'Student', parentTab:'Parent', teacherTab:'Teacher', rewardsIntro:'Practice at your own pace — no rankings or competition.' });
/* Demonstrations are local and temporary: no storage, analytics or child data. */
let language = 'ka', questionIndex = 0, demoState = 'hint', selectedPet = 'fox', feedCount = 0;
const weekState = Array(7).fill(false);
const questions = [
  { text:'7 + 5 = ?', choices:[10,12,13], answer:12 },
  { text:'3 + 4 = ?', choices:[6,7,8], answer:7 },
  { text:'9 − 2 = ?', choices:[7,6,8], answer:7 }
];
const gradeTints = ['#EAF0FF','#E6EDFF','#EDF1FF','#E8F1F8','#E8EEF9','#E7F2F2','#EFF1FA'];
const pets = ['fox','owl','dino','cat'];
const t = key => I18N[language][key] || key;
const format = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Available for future use, but deliberately not attached to any feature. */
function createComingSoonTag() {
  const tag = document.createElement('span');
  tag.className = 'coming-soon';
  tag.dataset.i18n = 'comingSoon';
  tag.textContent = t('comingSoon');
  return tag;
}


function renderGrades() {
  const list = byId('grades-list');
  const open = Array.from(list.querySelectorAll('details'), el => el.open);
  list.innerHTML = gradeTints.map((color,i) => `<details class="grade" style="--grade:${color}" ${open[i] ? 'open' : ''}><summary><span class="grade-number">${i+1}</span><span data-i18n="grade">${esc(format(t('grade'), {number:i+1}))}</span></summary><p data-i18n="topic${i+1}">${esc(t('topic'+(i+1)))}</p></details>`).join('');
}
function renderWeek() {
  byId('week').innerHTML = weekState.map((on,i) => `<button type="button" data-day="${i}" aria-pressed="${on}" aria-label="${esc(t('dayName'+(i+1)))}">${esc(t('day'+(i+1)))}<span aria-hidden="true"></span></button>`).join('');
}
function renderBadges() {
  const list = byId('badges');
  const active = list.querySelector('[aria-pressed="true"]')?.dataset.badge || '';
  list.innerHTML = ['✦','◇','○'].map((symbol,i) => `<button type="button" data-badge="${i+1}" aria-pressed="${active === String(i+1)}"><b aria-hidden="true">${symbol}</b><span data-i18n="badge${i+1}">${esc(t('badge'+(i+1)))}</span></button>`).join('');
  byId('badge-status').textContent = active ? t('badgeDemo') : '';
}
function renderPets() {
  byId('pets').innerHTML = pets.map(pet => `<button type="button" data-pet="${pet}" aria-pressed="${pet===selectedPet}" aria-label="${esc(t('pet'+pet[0].toUpperCase()+pet.slice(1)))}"><svg aria-hidden="true"><use href="#pet-${pet}"></use></svg></button>`).join('');
  root.querySelectorAll('.pet-use').forEach(use => use.setAttribute('href','#pet-'+selectedPet));
  byId('pet-grown').classList.toggle('fed', feedCount>=2);
  byId('pet-status').textContent = t(feedCount>=2 ? 'petGrown' : feedCount ? 'petThanks' : 'petDemo');
}
function renderPrices() {
  byId('prices').innerHTML = ['single','duo','family'].map((plan,i) => `<article class="card price-card ${i===1 ? 'featured' : ''}"><h3 data-i18n="${plan}">${esc(t(plan))}</h3><p class="price">${esc(CONFIG.PRICES[plan])} <span>${esc(t('gel'))}</span></p><p class="note">${esc(t('billingLabel'))} ${esc(CONFIG.BILLING_PERIOD[language])}</p><a class="button signup-link" href="${esc(CONFIG.SIGNUP_URL)}" data-i18n="priceButton">${esc(t('priceButton'))}</a></article>`).join('');
}
function renderFaq() {
  const list = byId('faq-list');
  const open = Array.from(list.querySelectorAll('details'), el => el.open);
  list.innerHTML = Array.from({length:7},(_,i) => `<details ${open[i] ? 'open' : ''}><summary data-i18n="q${i+1}">${esc(t('q'+(i+1)))}</summary><p data-i18n="a${i+1}">${esc(t('a'+(i+1)))}</p></details>`).join('');
}
function renderQuestion() {
  const q = questions[questionIndex];
  byId('question').textContent = q.text;
  byId('answers').innerHTML = q.choices.map(value => `<button type="button" data-answer="${value}" ${demoState==='correct' ? 'disabled' : ''}>${value}</button>`).join('');
  byId('demo-status').textContent = t(demoState==='correct' ? 'demoCorrect' : demoState==='wrong' ? 'demoWrong' : 'demoHint');
  byId('demo-mood').setAttribute('href','#mascot-'+(demoState==='correct' ? 'cheer' : demoState==='wrong' ? 'think' : 'happy'));
  root.querySelector('.demo-mascot').classList.toggle('thinking',demoState==='wrong');
}
function updateLinks() {
  const practice = root.querySelector('.practice-link');
  const available = location.protocol !== 'file:' && CONFIG.PRACTICE_URL && CONFIG.PRACTICE_URL !== '#';
  practice.setAttribute('href', available ? CONFIG.PRACTICE_URL : '#');
  if (available) practice.removeAttribute('aria-disabled'); else practice.setAttribute('aria-disabled','true');
  byId('practice-note').textContent = t(available ? 'practiceAvailable' : 'practiceUnavailable');
  root.querySelectorAll('.signup-link,.login-link').forEach(link => {
    const url = link.classList.contains('signup-link') ? CONFIG.SIGNUP_URL : CONFIG.LOGIN_URL;
    link.setAttribute('href',url || '#');
    if (!url || url==='#') link.setAttribute('aria-disabled','true');
    else link.removeAttribute('aria-disabled');
  });
}
function setLanguage(next) {
  language = next; document.documentElement.lang = next;
  root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = format(t(el.dataset.i18n),{count:CONFIG.EXERCISE_COUNT}); });
  root.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label',t(el.dataset.i18nAria)));
  root.querySelectorAll('[data-lang]').forEach(el => el.setAttribute('aria-pressed',String(el.dataset.lang===next)));
  menuButton.setAttribute('aria-label',t(menuButton.getAttribute('aria-expanded')==='true' ? 'menuClose' : 'menu'));
  document.title = next==='ka' ? 'Axiom — მათემატიკა, რომელიც წინ მიგვიყვანს' : 'Axiom — Small steps, meaningful progress';
  renderGrades(); renderWeek(); renderBadges(); renderPets(); renderPrices(); renderFaq(); renderQuestion(); updateLinks(); updateCompanion();
}
function burst() {
  const holder = byId('confetti'); holder.textContent = '✦';
  window.setTimeout(() => { holder.textContent = ''; }, 500);
}
function updateCompanion() {
  const hidden=companionHidden(), button=root.querySelector('.companion-toggle');
  root.closest('.premium-landing')?.setAttribute('data-hide-companion',String(hidden));
  button.setAttribute('aria-pressed',String(hidden)); button.textContent=t(hidden?'showCompanion':'hideCompanion');
}
const removeCompanionListener=onCompanionChange(updateCompanion);
root.querySelector('.companion-toggle').addEventListener('click',()=>setCompanionHidden(!companionHidden()));
function selectShowcase(index, focus=false) {
  root.querySelectorAll('[data-showcase]').forEach((button,i)=>{button.setAttribute('aria-selected',String(i===index));button.tabIndex=i===index?0:-1;byId('showcase-panel-'+i).hidden=i!==index;if(focus&&i===index)button.focus();});
}
const tabs=root.querySelector('.showcase-tabs');
tabs.addEventListener('click',event=>{const tab=event.target.closest('[data-showcase]');if(tab)selectShowcase(Number(tab.dataset.showcase));});
tabs.addEventListener('keydown',event=>{const tab=event.target.closest('[data-showcase]');if(!tab)return;const index=Number(tab.dataset.showcase);const next=event.key==='ArrowRight'?(index+1)%3:event.key==='ArrowLeft'?(index+2)%3:event.key==='Home'?0:event.key==='End'?2:-1;if(next!==-1){event.preventDefault();selectShowcase(next,true);}});

const menuButton = root.querySelector('.menu-button');
const nav = byId('nav');
function closeMenu() { nav.hidden = true; menuButton.setAttribute('aria-expanded','false'); menuButton.setAttribute('aria-label',t('menu')); }
menuButton.addEventListener('click',()=>{
  const open=menuButton.getAttribute('aria-expanded')!=='true'; nav.hidden = !open;
  menuButton.setAttribute('aria-expanded',String(open)); menuButton.setAttribute('aria-label',t(open?'menuClose':'menu'));
});
nav.addEventListener('click',event=>{const link=event.target.closest('a');if(link && link.getAttribute('href')!=='#') closeMenu();});
const onKeyDown = event=>{if(event.key==='Escape' && menuButton.getAttribute('aria-expanded')==='true'){closeMenu();menuButton.focus();}};
const onClick = event=>{
  const langButton=event.target.closest('[data-lang]'); if(langButton) setLanguage(langButton.dataset.lang);
  if (!event.target.closest('.menu-wrap') && !nav.hidden) closeMenu();
  const link=event.target.closest('.signup-link,.login-link,.practice-link'); if(link && link.getAttribute('aria-disabled')==='true') event.preventDefault();
};
root.addEventListener('keydown', onKeyDown);
root.addEventListener('click', onClick);
byId('answers').addEventListener('click',event=>{
  const button=event.target.closest('[data-answer]'); if(!button || demoState==='correct') return;
  const selected=button.dataset.answer;
  demoState=Number(selected)===questions[questionIndex].answer ? 'correct' : 'wrong'; renderQuestion();
  if(demoState==='correct'){burst();byId('new-question').focus();}
  else root.querySelector(`[data-answer="${selected}"]`).focus();
});
byId('new-question').addEventListener('click',()=>{questionIndex=(questionIndex+1)%questions.length;demoState='hint';renderQuestion();});
byId('week').addEventListener('click',event=>{
  const button=event.target.closest('[data-day]'); if(!button)return;
  const day=Number(button.dataset.day); weekState[day]=!weekState[day]; button.setAttribute('aria-pressed',String(weekState[day]));
});
byId('badges').addEventListener('click',event=>{
  const button=event.target.closest('[data-badge]');if(!button)return;
  root.querySelectorAll('[data-badge]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
  byId('badge-status').textContent=t('badgeDemo');
});
byId('pets').addEventListener('click',event=>{
  const button=event.target.closest('[data-pet]');if(!button)return;
  selectedPet=button.dataset.pet;feedCount=0;renderPets();root.querySelector(`[data-pet="${selectedPet}"]`).focus();
});
byId('feed').addEventListener('click',()=>{feedCount=Math.min(feedCount+1,2);renderPets();});
byId('year').textContent=new Date().getFullYear();
setLanguage('ka');
let observer;
if('IntersectionObserver' in window && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
  observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.08});
  root.classList.add('js'); root.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
}

return () => { removeCompanionListener(); observer?.disconnect(); root.removeEventListener('keydown', onKeyDown); root.removeEventListener('click', onClick); root.replaceChildren(); root.classList.remove('js'); document.documentElement.lang = 'ka'; };
}
