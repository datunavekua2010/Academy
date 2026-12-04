import type { Activity, ExplainBlock, ExploreTool, Lesson, QuestionActivity, ResponseSpec, Stage, VisualSpec } from '../types';
import type { FoundationSkill } from '../grade1Foundations';

export function welcome(title: string, objective: string): Activity {
  return { id: 'welcome', kind: 'explain', stage: 'challenge', title, prompt: `გამარჯობა! ${objective}`, blocks: [{ type: 'text', text: 'მოდი, ერთად ვცადოთ!' }] };
}
export function explain(id: string, title: string, prompt: string, blocks: ExplainBlock[]): Activity {
  return { id, kind: 'explain', stage: 'understand', title, prompt, blocks };
}
export function explore(id: string, title: string, prompt: string, tool: ExploreTool): Activity {
  return { id, kind: 'explore', stage: 'explore', title, prompt, tool, hints: [] };
}
const feedback: Partial<Record<FoundationSkill, string>> = {
  sortAttributes:'დააკვირდი ფერსა და ფორმას და შეამოწმე ორივე პირობა.', pictureCharts:'თითოეული ნიშანი ერთხელ დაითვალე და მწკრივები შეადარე.',
  geometrySides: 'შეადარე ფიგურების გვერდები და კუთხეები.', geometryCount: 'თითოეული გვერდი ან კუთხე ერთხელ დაითვალე.', geometryOpen: 'შეხვდა თუ არა ხაზის ბოლოები ერთმანეთს?',
  geometrySimilar: 'ფორმა შეადარე, ზომა და მობრუნება შეიძლება განსხვავდებოდეს.', geometryDaily: 'საგნის საზღვარს და ფორმას შეხედე.', geometryDescribe: 'ფორმის თითოეული ნიშანი შეამოწმე.', geometrySymmetry: 'შეადარე ხაზის ორივე მხარე სარკესავით.',
  timeClock: 'ჯერ მოკლე ისარს შეხედე, შემდეგ — გრძელს.', timeWeek: 'კვირის დღეები რიგით გაიხსენე.', timeSeason: 'გაიხსენე თვეებისა და სეზონების რიგი.', timeProblems: 'დასაწყისს დაუმატე ან შეადარე გასული დრო.', timeOther: 'დროის ღერძზე ნაბიჯები ყურადღებით დაითვალე.',
  moneyFewest: 'დაითვალე მონეტები თითოეულ ვარიანტში და შეადარე.', moneyEnough: 'შეადარე არსებული თანხა ფასს.', sharing: 'დაურიგე თითო-თითოდ და შეადარე ჯგუფები.', equalParts: 'შეადარე ნაწილების ზომა.',
  moneyCoins: 'თითოეული მონეტის ღირებულება წაიკითხე და შეკრიბე.', moneyEquivalent: 'შეადარე მონეტების ჯამები.', logicColors: 'იპოვე ფერების განმეორებადი ნაწილი.', logicEliminate: 'შეამოწმე თითოეული მინიშნება და გამორიცხე შეუსაბამო.', logicBalance: 'შეადარე სასწორის ორივე მხარე.', logicNumber: 'სცადე რიცხვი და შეამოწმე მოქმედება.',

  mixedProperties: 'შეამოწმე ორივე მოქმედება და შეადარე შედეგები.', mixedOperation: 'გაიხსენე, რაოდენობას ამატებენ თუ აკლებენ.',
  mixed20: 'გამოთვალე ნაბიჯ-ნაბიჯ.', mixedSteps: 'ჯერ პირველი მოქმედება შეასრულე, შემდეგ კი მეორე.',
  mixedEquality: 'გამოთვალე ორივე მხარე და შეადარე.', mixedTerms: 'დააკვირდი მოქმედების ნიშნებსა და შედეგს.',
  mixedCompare: 'ჯერ ორივე შედეგი ცალ-ცალკე გამოთვალე.', mixedPuzzle: 'შეამოწმე, რომელი რიცხვი ავსებს ცარიელ ადგილს.',
  modelTens: 'ჯერ ათეულები დაითვალე, მერე — ერთეულები.', modelRead: 'ერთი ათეული ათია; დარჩენილი ერთეულებიც დაითვალე.',
  modelBuild: 'შეადარე ათეულებისა და ერთეულების რაოდენობა რიცხვს.', modelExchange: 'ერთი ათეული ათი ერთეულის ტოლია.',
  modelQuantity: 'შეადარე მოცემული და საჭირო რაოდენობა.', patternRepeat: 'იპოვე, რომელი ნაწილი მეორდება.',
  patternGrow: 'შეადარე მეზობელი წევრები.', patternRule: 'ყოველ ნაბიჯზე რა იცვლება?', patternNumbers: 'შეამოწმე მეზობელ რიცხვებს შორის ნაბიჯი.',
  geometryFlat: 'დააკვირდი ფორმას, გვერდებსა და კუთხეებს.', geometrySolid: 'შეადარე საგნის ფორმა ფიგურას.',

  subMeaning: 'დაითვალე გამოტანილი და დარჩენილი საგნები.', subPictures: 'თითოეული დარჩენილი საგანი ერთხელ დაითვალე.',
  subStories: 'გაიხსენე საწყისი რაოდენობა და რამდენი წავიდა.', subLine: 'უკან გადაადგილებისას თითო ნაბიჯზე ერთით ვამცირებთ.',
  subZeroHalf: 'ნულის გამოკლება რიცხვს არ ცვლის; განახევრებისას ჯგუფები ტოლია.', sub20: 'დაიწყე საწყისი რიცხვიდან და დათვალე უკან.',
  subMissing: 'შეამოწმე საწყისი რაოდენობა, გამოტანილი და დარჩენილი.', subTruth: 'გამოაკელი და შეადარე მიღებული სხვაობა.',
  subWays: 'საწყის რაოდენობას მოაკელი და შეამოწმე მიზანი.', subFewer: 'დააწყვილე ჯგუფები და დაითვალე დაუწყვილებელი საგნები.',
  subChoose: 'დააკვირდი, რომელი რიცხვი გვაკლდება და რომელს ვაკლებთ.', subTable: 'მწკრივის რიცხვს სვეტის რიცხვი გამოაკელი.',
  tensAdd: 'ათეულების ჯგუფები გააერთიანე.', tensSubtract: 'ათეულების ჯგუფები ამოიღე და დარჩენილი დაითვალე.',
  addOnes: 'ერთეულები დაამატე და ათეულებსაც შეხედე.', addRegroup: 'ათი ერთეული ერთ ათეულად გადააჯგუფე.',
  subOnes: 'ჯერ ერთეულებს შეხედე; საჭიროებისას ათეული დაშალე.', subDigit: 'რამდენი ერთეული უნდა ამოიღო?',
  tens100: 'ათეულების რაოდენობა შეცვალე, ერთეულები უცვლელია.', compareTen: 'ჯერ გამოთვალე შედეგი და შემდეგ შეადარე ათს.',
  addStories: 'გაიხსენე: შეკრებისას ჯგუფებს ვაერთიანებთ. ჯერ არსებული საგნები დაითვალე, შემდეგ დამატებულები.',
  addLine: 'დაიწყე პირველი რიცხვიდან და მეორე რიცხვის შესაბამისი ნაბიჯები მარჯვნივ დაითვალე.',
  addMeaning: 'დაითვალე თითოეული ჯგუფი და შემდეგ გააერთიანე.', addPictures: 'თითოეული საგანი ერთხელ დაითვალე.',
  addZeroDoubles: 'ნულის დამატება რიცხვს არ ცვლის; ორმაგისთვის ტოლი ჯგუფები გააერთიანე.',
  add20: 'დაიწყე პირველი შესაკრებიდან და მეორე იმდენი ნაბიჯი დაამატე.', addMissing: 'რამდენი აკლია ცნობილ რაოდენობას სამიზნემდე?',
  addTruth: 'დაითვალე მარცხენა მხარის ჯამი და შეადარე მარჯვენას.', addWays: 'ორივე ჯგუფი შეკრიბე და სამიზნეს შეადარე.',
  addMulti: 'ჯერ პირველი ორი შეკრიბე, შემდეგ დარჩენილი დაამატე.', addChoose: 'თითოეული წყვილის ჯამი შეამოწმე.', addTable: 'მწკრივისა და სვეტის რიცხვები შეკრიბე.',
  objectsU03: 'თითოეულ საგანს ერთხელ შეეხე და ბოლოს ნათქვამი რიცხვი გაიხსენე.',
  forwardBackU03: 'წინ თვლისას ერთს ვამატებთ, უკან თვლისას ერთს ვაკლებთ.',
  count100: 'ყურადღებით დაითვალე მეზობელი რიცხვები 100-მდე.', skipTens: 'ყოველ ნაბიჯზე ერთი ათეული, ანუ ათი ემატება.',
  targetCount: 'შეადარე რაც უკვე გაქვს სამიზნეს და დაითვალე, რამდენი აკლია.', selectCount: 'მონიშნული საგნები სათითაოდ დაითვალე.',
  hundredChart: 'ასეულის ცხრილში მარჯვნივ ერთით მეტი, ქვემოთ კი ათით მეტია.', place100: 'ჯერ ათეულები დაითვალე, შემდეგ დარჩენილი ერთეულები.',
  words100: 'დააკვირდი რიცხვის სახელის თითოეულ ნაწილს და შეუდარე ციფრებს.', line100: 'ღერძზე ნაბიჯები სათითაოდ დაითვალე; მარჯვნივ რიცხვები იზრდება.',
  neighbors100: 'წინა რიცხვი ერთით ნაკლებია, შემდეგი ერთით მეტი.', roman100: 'გაიხსენე: I არის 1, V — 5, X — 10, L — 50.',
  sortParity: 'ლუწი რაოდენობა წყვილდება; კენტის დაწყვილებისას ერთი რჩება.', sortSymbols: 'ციფრები 0-დან 9-მდეა; ასოები სიტყვების დასაწერად გამოიყენება.',
  moreLess: 'შეადარე საგნები წყვილებად: სად დარჩა ზედმეტი?', compare10: 'რიცხვების რიგში უფრო დიდი მოგვიანებით მოდის.',
  compare100: 'ჯერ ათეულები შეადარე; თუ ტოლია, ერთეულებს შეხედე.', roundTens: 'შეადარე მანძილი ორივე ათეულამდე; შუაში მდგომი რიცხვი მაღლა მრგვალდება.',
  position: 'რიგს მარცხნიდან შეხედე: შუაში მდგომს ორივე მხარეს მეზობელი ჰყავს.',
  relations: 'ყურადღებით დააკვირდი, რომელი საგანი რომელთან სად არის.',
  pictureCounting: 'თითოეული საგანი ერთხელ დაითვალე; ბოლოს ნათქვამი რიცხვი სულ რაოდენობაა.',
  length: 'საერთო დასაწყისიდან შეადარე საგნების ბოლოები.', height: 'საერთო იატაკიდან შეადარე კოშკების წვერები.',
  weight: 'სასწორზე მძიმე მხარე დაბლა იწევს.', width: 'საერთო ხაზიდან შეადარე სიგანეები.',
  allSome: 'შეამოწმე ჯგუფის თითოეული საგანი: აქვს თუ არა ყველას ეს თვისება?',
  counting: 'თითოეული საგანი ერთხელ დაითვალე და რიცხვის სახელს დაუკავშირე.',
  tens: 'ათეული ათი ერთეულია; დარჩენილი ერთეულებიც გაითვალისწინე.',
  ordinal: 'დაიწყე მარცხნიდან და ადგილები სათითაოდ დაითვალე.',
  beforeAfter: 'რიცხვების რიგში ერთი ნაბიჯი მარცხნივ წინაა, მარჯვნივ — შემდეგი.',
  comparison: 'შეადარე რიცხვები: თვლისას პატარა უფრო ადრე გვხვდება.', line: 'ღერძზე ნაბიჯები სათითაოდ დათვალე; მარჯვნივ რიცხვები იზრდება.',
  parity: 'დააწყვილე საგნები: თუ ერთი რჩება, რაოდენობა კენტია.', parityVisual: 'ორი-ორი საგანი დააწყვილე და ნახე, დარჩა თუ არა ერთი.', parityNumeral: 'წარმოიდგინე საგნები წყვილებად: თუ ერთი რჩება, რაოდენობა კენტია.',
};
export function q(id: string, stage: Extract<Stage, 'practice' | 'check' | 'explore'>, prompt: string, response: ResponseSpec, explanation: string, hints: string[], skill?: FoundationSkill, visual?: VisualSpec): QuestionActivity {
  return { id, kind: 'question', stage, prompt, response, explanation, hints: stage === 'check' ? [] : hints, fallbackFeedback: (skill && feedback[skill]) || 'კიდევ ერთხელ დააკვირდი და სცადე.', ...(visual ? { visual } : {}), ...(skill ? { skill } : {}) };
}
export function choice(id: string, stage: 'practice' | 'check' | 'explore', prompt: string, options: string[], right: number, explanation: string, hints: string[], skill?: FoundationSkill, visual?: VisualSpec): QuestionActivity {
  return q(id, stage, prompt, { type: 'choice', options: options.map((text, i) => ({ id: String(i), text })), answer: String(right) }, explanation, hints, skill, visual);
}
export function numeric(id: string, stage: 'practice' | 'check' | 'explore', prompt: string, answer: number, explanation: string, hints: string[], skill?: FoundationSkill, visual?: VisualSpec): QuestionActivity {
  return q(id, stage, prompt, { type: 'numeric', answer }, explanation, hints, skill, visual);
}
export const objects = (count: number, glyph: 'apple' | 'ball' | 'star' | 'fish', seed = 1): VisualSpec => ({ type: 'objects', count, glyph, layout: 'scatter', seed, markable: true });
export function lesson(id: string, objective: string, activities: Activity[], minimum: number, concepts: string[]): Lesson {
  return { id, status: 'draft', objective, prerequisites: [], minutes: 15, concepts, completion: { minCheckCorrect: minimum }, mascot: { complete: 'კარგი მუშაობაა! ახლა შეგიძლია სავარჯიშოებიც სცადო.', retry: 'კიდევ ერთხელ ვცადოთ. შეცდომა სწავლის ნაწილია.' }, activities };
}
