import { REDESIGNED_G7_IDS, G7_SHORT_REVIEWS } from './content/g7-first-redesign';
import { redesignGrade6Catchup, freshGrade6Question, G6_SHORT_REVIEWS } from './content/g6-redesign-next';
import { REDESIGNED_G6_IDS } from './content/g6-redesign';
import { REDESIGNED_G5_IDS } from './content/g5-redesign';
import { REDESIGNED_G4_IDS } from './content/g4-redesign';
import { ALL_REDESIGNED_G3_IDS } from './content/g3-redesign';
import { REDESIGNED_G2_IDS } from './content/g2-redesign';
import { REDESIGNED_G1_NUMBER_IDS } from './content/g1-number-redesign';
import {ADDITIONAL_LESSONS,GRADE7_COMPLETION_LESSONS} from './additionalLessonPlan';
import {Grade7Term2Progress,Grade7Term2Game} from './exercises/Grade7Term2Tools';
import {term2Activities,TERM2_SKILLS,selectTerm2} from './grade7Term2';
import type {Grade7Snapshot} from './grade7Catchup';
import {Grade7CatchupProgress} from './exercises/Grade7CatchupProgress';
import {grade7CatchupActivities,selectGrade7Catchup} from './grade7Catchup';
import {GRADE7_TERM1_SKILLS,GRADE7_PRACTICE} from './grade7Foundations';
import {Grade7Review} from './exercises/Grade7Review';
import {GRADE7_REVIEW_SETS,type Grade7Skill} from './grade7Foundations';
import {bank7} from './content/g7-bank';
import {Grade6YearSummary} from './exercises/Grade6YearSummary';
import {Grade6RevisionStarter} from './exercises/Grade6RevisionStarter';
import type {Grade6Skill} from './grade6Foundations';
import {Grade6CatchupProgress} from './exercises/Grade6CatchupProgress';
import {grade6CatchupActivities} from './grade6Catchup';
import {GRADE6_TERM1_SKILLS, GRADE6_PRACTICE} from './grade6Foundations';
import {usePractice} from '../practice/PracticeProvider';
import {GRADE6_REVIEW_SETS} from './grade6Foundations';
import {Grade6Review,Grade6ShortRemediation} from './exercises/Grade6Review';
import {Grade5YearSummary} from './exercises/Grade5YearSummary';
import {Grade5CatchUp} from './exercises/Grade5CatchUp';
import {Grade5Review} from './exercises/Grade5Review';
import {GRADE5_REVIEW_SETS} from './grade5Foundations';
import {grade5WeakestReflection} from './content/g5-first-lessons';
import { GRADE4_REVIEW_SETS } from './grade4Foundations';
import { GRADE2_REVIEW_SETS } from './grade2Foundations';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ProgressTrack } from '../ui/ProgressTrack';
import { learningStage } from '../ui/learningStage';
import { PreviewAnswerGuard } from '../components/PreviewAnswerGuard';
import { Link } from '../router';
import { allUnits, getUnit, getLessonEntry, nextLessonInUnit, previousLessonInUnit } from './catalog';
import { lessonHref } from './routes';
import { clearFeedback, initialAttempt, showNextHint, submitAnswer, type AttemptState } from './attempt';
import { discoveryLine, introLine, reactionLine, tapLine } from './dialogue';
import { Feedback } from './exercises/Feedback';
import { ResponseInput } from './exercises/ResponseInput';
import { ExploreToolView } from './exercises/ExploreTools';
import { TilesBoard } from './exercises/TilesBoard';
import { BondDemo } from './exercises/BondTools';
import { DoublesDemo } from './exercises/DoublesTools';
import { JumpDemo } from './exercises/JumpTools';
import { TenDemo } from './exercises/MakeTenTools';
import { StoryDemo } from './exercises/StoryTools';
import { ChainDemo, CompareBlock, ComposeDemo, CountDemo, HopDemo, OrderDemo, QuantitiesBlock, ShapeDemo, VisualView } from './exercises/Visuals';
import { MeasureDemo } from './exercises/MeasureTools';
import { ObjectRow } from './exercises/LengthBoard';
import { ClockDemo, Shape2DDemo } from './exercises/TimeShapeTools';
import { BalanceDemo } from './exercises/BalanceTools';
import { ChartDemo, SortDemo } from './exercises/SortTools';
import { ExpandedDemo, PlaceDemo } from './exercises/PlaceValueTools';
import { GroupCount, SequencePicture, SkipLine } from './exercises/PatternBoard';
import { SkipDemo } from './exercises/PatternTools';
import { AnswerColumns, StoryPicture } from './exercises/AddSubBoard';
import { DifferenceDemo, SumDemo, SumStoryDemo } from './exercises/AddSubTools';
import { ArrayBoard, EqualGroups, RepeatedLine, UnevenGroups } from './exercises/GroupsBoard';
import { ArrayDemo, FourWaysDemo, GroupsDemo } from './exercises/GroupsTools';
import { CountByDemo, DoubleDemo, TableDemo } from './exercises/TimesTools';
import { ShareDemo } from './exercises/ShareTools';
import { FractionDemo } from './exercises/FractionTools';
import { CalendarDemo, ElapsedDemo } from './exercises/CalendarTools';
import { MoneyDemo } from './exercises/MoneyTools';
import { SymmetryDemo } from './exercises/SymmetryTools';
import { SentenceDemo, InverseDemo, ChainDemo as PuzzleChainDemo } from './exercises/PuzzleTools';
import { RoundingDemo } from './exercises/RoundingTools';
import { ThreeDigitDemo } from './exercises/ThreeDigitTools';
import { BarModelDemo } from './exercises/BarModelTools';
import { TimesGroups } from './exercises/TimesBoard';
import { ExpandedLine, PlaceCards } from './exercises/PlaceValueBoard';
import { ClockFace } from './exercises/ClockBoard';
import { Shape2DRow } from './exercises/Shape2DBoard';
import { getLessonProgress, markCompleted, markStarted, recordLessonReview, useLessonProgress } from './progress';
import { supabaseConfiguration } from '../lib/supabase';
import { LessonFollowup } from './LessonFollowup';
import { FoundationPractice } from './FoundationPractice';
import { geometryReviewActivities } from './geometryReview';
import { REVIEW_100_SKILLS, REVIEW_COMPARE_SKILLS, REVIEW_ADDITION_SKILLS } from './grade1Foundations';
import { PRACTICE_LABELS, type LessonSkill } from './foundationSkills';
import { RichText, plainText } from './RichText';
import { getLessonContent, showDevLabels } from './content';
import type { Activity, AnswerInput, ExplainActivity, ExplainBlock, Lesson, LessonEntry, Question, QuestionActivity, Stage, TilesActivity } from './types';

/**
 * The lesson player. It knows nothing about any particular lesson: everything
 * it shows comes from the `Lesson` data and the catalog entry.
 */

const STAGE_LABEL: Record<Stage, string> = {
  challenge: 'გამოწვევა',
  explore: 'გამოკვლევა',
  understand: 'გააზრება',
  practice: 'პრაქტიკა',
  check: 'შემოწმება',
};

interface Props {
  entry: LessonEntry;
  lesson: Lesson;
  /** Where "back" goes: the unit's lesson list. */
  backTo: string;
  preview?: boolean;
  term2?: { snapshot:Grade7Snapshot; focus?:Grade7Skill; onFocus:(s:Grade7Skill)=>void };
}

interface Coach {
  kind: 'intro' | 'hint' | 'reaction' | 'discovery';
  text: string;
  label?: string;
}

const isQuestionLike = (a: Activity): a is QuestionActivity | TilesActivity => a.kind === 'question' || a.kind === 'tiles';

function ExplainView({ activity }: { activity: ExplainActivity }) {
  return (
    <div className="lp-explain">
      <RichText text={activity.prompt} className="lp-lead" />
      {activity.blocks.map((block: ExplainBlock, i) => {
        switch (block.type) {
          case 'text':
            return (
              <p className="lp-text" key={i}>
                <RichText text={block.text} />
              </p>
            );
          case 'equation':
            return (
              <figure className="lp-equation" key={i}>
                <div className="lp-equation-lines">
                  {block.lines.map((line, k) => (
                    <div key={k} className="lp-equation-line" style={{ animationDelay: `${k * 0.18}s` }}>
                      <RichText text={`$${line}$`} />
                    </div>
                  ))}
                </div>
                {block.caption && <figcaption>{block.caption}</figcaption>}
              </figure>
            );
          case 'worked':
            return (
              <section className="lp-worked" key={i} aria-label="ამოხსნილი მაგალითი">
                <h3>
                  <RichText text={block.title} />
                </h3>
                <ol>
                  {block.steps.map((step, k) => (
                    <li key={k}>
                      <RichText text={step.text} />
                      {step.math && (
                        <div className="lp-step-math">
                          <RichText text={`$${step.math}$`} />
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            );
          case 'chain':
            return <ChainDemo key={i} block={block} />;
          case 'hops':
            return <HopDemo key={i} block={block} />;
          case 'quantities':
            return <QuantitiesBlock key={i} block={block} />;
          case 'count-demo':
            return <CountDemo key={i} block={block} />;
          case 'compare':
            return <CompareBlock key={i} block={block} />;
          case 'order-demo':
            return <OrderDemo key={i} block={block} />;
          case 'compose':
            return <ComposeDemo key={i} block={block} />;
          case 'bond-demo':
            return <BondDemo key={i} block={block} />;
          case 'jump-demo':
            return <JumpDemo key={i} block={block} />;
          case 'ten-demo':
            return <TenDemo key={i} block={block} />;
          case 'doubles-demo':
            return <DoublesDemo key={i} block={block} />;
          case 'story-demo':
            return <StoryDemo key={i} block={block} />;
          case 'shape-demo':
            return <ShapeDemo key={i} block={block} />;
          case 'measure-demo':
            return <MeasureDemo key={i} block={block} />;
          case 'length':
            return <ObjectRow key={i} objects={block.objects} align={block.align} showCm={block.showCm} />;
          case 'clock':
            return <ClockFace key={i} time={block.time} showHands={block.showHands !== false} size={140} label="საათი" />;
          case 'flat':
            return <Shape2DRow key={i} shapes={block.shapes} showSides={block.showSides} />;
          case 'clock-demo':
            return <ClockDemo key={i} block={block} />;
          case 'shape2d-demo':
            return <Shape2DDemo key={i} block={block} />;
          case 'balance-demo':
            return <BalanceDemo key={i} block={block} />;
          case 'sort-demo':
            return <SortDemo key={i} block={block} />;
          case 'chart-demo':
            return <ChartDemo key={i} block={block} />;
          case 'place-demo':
            return <PlaceDemo key={i} block={block} />;
          case 'place-blocks':
            return <ExpandedDemo key={i} block={block} />;
          case 'place-cards':
            return <PlaceCards key={i} value={block.value} hide={block.hide} label="რიცხვის ციფრები" />;
          case 'expanded':
            return <ExpandedLine key={i} value={block.value} hide={block.hide} />;
          case 'sequence':
            return <SequencePicture key={i} items={block.items} arrows={block.arrows} caption={block.caption} />;
          case 'skip-line':
            return <SkipLine key={i} spec={{ start: block.start, step: block.step, count: block.count, hideLandings: block.hideLandings, walker: block.walker }} />;
          case 'group-count':
            return <GroupCount key={i} size={block.size} groups={block.groups} noun={block.noun} />;
          case 'skip-demo':
            return <SkipDemo key={i} block={block} />;
          case 'columns':
            return <AnswerColumns key={i} a={block.a} b={block.b} op={block.op} />;
          case 'story-model':
            return <StoryPicture key={i} a={block.a} b={block.b} kind={block.kind} unit={block.unit} />;
          case 'sum-demo':
            return <SumDemo key={i} block={block} />;
          case 'difference-demo':
            return <DifferenceDemo key={i} block={block} />;
          case 'story-demo2':
            return <SumStoryDemo key={i} block={block} />;
          case 'groups-equal':
            return <EqualGroups key={i} groups={block.groups} each={block.each} />;
          case 'groups-uneven':
            return <UnevenGroups key={i} sizes={block.sizes} />;
          case 'array':
            return <ArrayBoard key={i} spec={{ rows: block.rows, cols: block.cols }} />;
          case 'repeated':
            return <RepeatedLine key={i} groups={block.groups} each={block.each} />;
          case 'groups-demo':
            return <GroupsDemo key={i} block={block} />;
          case 'array-demo':
            return <ArrayDemo key={i} block={block} />;
          case 'four-ways':
            return <FourWaysDemo key={i} block={block} />;
          case 'table-demo':
            return <TableDemo key={i} block={block} />;
          case 'double-demo':
            return <DoubleDemo key={i} block={block} />;
          case 'count-by-demo':
            return <CountByDemo key={i} block={block} />;
          case 'share-demo':
            return <ShareDemo key={i} block={block} />;
          case 'fraction-demo':
            return <FractionDemo key={i} block={block} />;
          case 'calendar-demo':
            return <CalendarDemo key={i} block={block} />;
          case 'elapsed-demo':
            return <ElapsedDemo key={i} block={block} />;
          case 'money-demo':
            return <MoneyDemo key={i} block={block} />;
          case 'sentence-demo': return <SentenceDemo key={i} block={block} />;
          case 'inverse-demo': return <InverseDemo key={i} block={block} />;
          case 'chain-demo': return <PuzzleChainDemo key={i} block={block} />;
          case 'rounding-demo': return <RoundingDemo key={i} block={block} />;
          case 'three-digit-demo': return <ThreeDigitDemo key={i} block={block} />;
          case 'bar-model-demo': return <BarModelDemo key={i} block={block} />;
          case 'symmetry-demo':
            return <SymmetryDemo key={i} block={block} />;
          case 'share': {
            const per = Math.floor(block.total / block.people);
            const left = block.total % block.people;
            return (
              <div className="demo demo-share-static" key={i}>
                <TimesGroups key={0} table={per} factor={block.people} glyph={block.glyph ?? 'apple'} caption={left === 0 ? `${block.total} ÷ ${block.people} = ${per}` : `${block.total} ÷ ${block.people} = ${per}, ნაშთი ${left}`} />
              </div>
            );
          }
          case 'callout':
            return (
              <p className={`lp-callout is-${block.tone}`} key={i}>
                <strong>{block.tone === 'warning' ? 'ფრთხილად: ' : 'რჩევა: '}</strong>
                <RichText text={block.text} />
              </p>
            );
        }
      })}
    </div>
  );
}

export function LessonPlayer(props: Props) {
  return /^g7-u20-l(?:44|45|46)$/.test(props.lesson.id) ? <Term2Player {...props}/> : /^g7-u20-l(?:23|25|26)$/.test(props.lesson.id) ? <AdaptiveGrade7Player {...props}/> : /^g6-u20-l(?:23|24|25|26)$/.test(props.lesson.id) ? <AdaptiveGrade6Player {...props}/> : <LessonPlayerCore {...props}/>;
}
function Term2Player(props:Props){
 const {progressFor,progressForAssignment,assignments}=usePractice();const history=useLessonProgress(props.preview);
 const [snapshot]=useState<Grade7Snapshot>(()=>({scores:props.preview?{}:Object.fromEntries(TERM2_SKILLS.map(s=>[s,progressFor(GRADE7_PRACTICE[s])])),progress:props.preview?{}:history,assigned:props.preview?[]:(assignments??[]).filter(a=>a.ref.grade===7&&!progressForAssignment(a).completed).map(a=>a.ref)}));
 const selected=selectTerm2(snapshot);const [focus,setFocus]=useState<Grade7Skill|undefined>(selected.priorities[0]??selected.leastSecure);
 const n=Number(props.lesson.id.split('-l')[1]) as 44|45|46;
 const nextLesson=useMemo(()=>({...props.lesson,activities:term2Activities(n,snapshot,focus)}),[props.lesson,n,snapshot,focus]);
 return <LessonPlayerCore {...props} lesson={nextLesson} term2={{snapshot,focus,onFocus:setFocus}}/>;
}
function AdaptiveGrade7Player(props: Props) {
  const {progressFor,progressForAssignment,assignments}=usePractice();
  const history=useLessonProgress(props.preview);
  const [selectedLesson]=useState(()=>{
    const scores=props.preview?{}:Object.fromEntries(GRADE7_TERM1_SKILLS.map(s=>[s,progressFor(GRADE7_PRACTICE[s])]));
    const assigned=props.preview?[]:(assignments??[]).filter(a=>a.ref.grade===7&&!progressForAssignment(a).completed).map(a=>a.ref);
    const snapshot={scores,progress:history,assigned};const n=Number(props.lesson.id.split('-l')[1]);
    if(n===23){const focus=selectGrade7Catchup(snapshot).priorities.find(s=>s.startsWith('g7U07_'))??'g7U07_1';return {...props.lesson,activities:props.lesson.activities.map(a=>a.id==='adaptive-check'?{...bank7(focus,2339,'check',a.id),screen:a.screen}:a)};}
    return {...props.lesson,activities:grade7CatchupActivities(n as 25|26,snapshot)};
  });
  return <LessonPlayerCore {...props} lesson={selectedLesson}/>;
}
function AdaptiveGrade6Player(props: Props) {
  const {progressFor, progressForAssignment, assignments} = usePractice();
  const history = useLessonProgress(props.preview);
  const [selectedLesson] = useState(() => {
    const scores = props.preview ? {} : Object.fromEntries(GRADE6_TERM1_SKILLS.map(skill=>[skill, progressFor(GRADE6_PRACTICE[skill])]));
    const assigned = props.preview ? [] : (assignments ?? []).filter(a=>a.ref.grade===6 && !progressForAssignment(a).completed).map(a=>a.ref);
    return redesignGrade6Catchup({...props.lesson,activities:grade6CatchupActivities(Number(props.lesson.id.split('-l')[1]),{scores,progress:history,assigned})});
  });
  return <LessonPlayerCore {...props} lesson={selectedLesson}/>;
}
function LessonPlayerCore({ entry, lesson, backTo, preview = false, term2 }: Props) {
  const progress = useLessonProgress();
  // Freeze the selection at the beginning of this run, even as progress changes.
  const [frozenActivities] = useState(() => lesson.id === 'g1-u21-l4' ? geometryReviewActivities(lesson.activities, preview ? {} : progress) : lesson.activities);
  const initialActivities=term2?lesson.activities:frozenActivities;
  const [adaptiveSecond, setAdaptiveSecond] = useState<Grade6Skill | null>(null);
  const activities = useMemo(() => {
    const n=Number(lesson.id.split('-l')[1]);
    const firstCheck=initialActivities.find((a):a is QuestionActivity=>a.id==='check-a'&&a.kind==='question');
    const earlier=initialActivities.filter(a=>a.kind!=='question'||a.stage!=='check').map(a=>a.prompt);
    const practice=adaptiveSecond ? [5,6].map((offset)=>freshGrade6Question(adaptiveSecond,n*1000+offset,'practice',offset===5?'second-a':'transfer-a',firstCheck?[firstCheck.prompt]:[])) : [];
    const check=adaptiveSecond ? freshGrade6Question(adaptiveSecond,n*1000+8,'check','check-b',[...earlier,...practice.map(q=>q.prompt),...(firstCheck?[firstCheck.prompt]:[])]) : undefined;
    const adjusted = adaptiveSecond ? initialActivities.map(item => {
      if (item.kind === 'explain' && (item.id === 'second-title' || (item.id === 'axi-explain-4' && ['g6-u20-l23','g6-u20-l24'].includes(lesson.id)))) {
        const avoid=[...initialActivities.map(a=>a.prompt),...practice.map(q=>q.prompt),...(check?[check.prompt]:[])];
        const q=freshGrade6Question(adaptiveSecond,n*1000+(item.id==='second-title'?102:103),'practice','adaptive-worked',avoid);
        const prompt=avoid.some(text=>text.includes(q.prompt))?'ჯერ პირობა წაიკითხე, მოცემული მონაცემები გამოყავი და მოქმედების არჩევანი დაასაბუთე. ერთი პასუხი ცოდნის სრულ შეფასებას ვერ იძლევა.':`მაგალითი: ${q.prompt} ${q.explanation} შეადარე მაგალითის ნაბიჯები და თავადაც სცადე.`;
        return {...item,title:item.id==='second-title'?'პირველი თემის დამატებითი ვარჯიში':item.title,prompt};
      }
      if (item.kind !== 'question') return item;
      const replacement=item.id==='second-a'?practice[0]:item.id==='transfer-a'?practice[1]:item.id==='check-b'?check:undefined;
      return replacement?{...replacement,screen:item.screen}:item;
    }) : initialActivities;
    if (!lesson.shufflePractice) return adjusted;
    const output = [...adjusted];
    let i = 0;
    while (i < output.length) {
      if (output[i].kind !== 'question' || output[i].stage !== 'practice') { i++; continue; }
      const start = i;
      while (i < output.length && output[i].kind === 'question' && output[i].stage === 'practice') i++;
      for (let end = i - 1; end > start; end--) {
        const pick = start + Math.floor(Math.random() * (end - start + 1));
        [output[end], output[pick]] = [output[pick], output[end]];
      }
    }
    return output;
  }, [lesson, initialActivities, adaptiveSecond]);
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const completionRecordedRef = useRef(false);
  useEffect(() => { completionRecordedRef.current = false; }, [lesson.id]);
  useEffect(() => {
    if (!finished || preview || completionRecordedRef.current) return;
    completionRecordedRef.current = true;
    const client = supabaseConfiguration.client;
    if (!client || typeof client.rpc !== 'function') return;
    void (async () => {
      try {
        await client.rpc('record_lesson_completion', { p_lesson_id: lesson.id });
      } catch (err) {
        console.warn(err);
      }
    })();
  }, [finished, preview, lesson.id]);
  const [reviewPanel, setReviewPanel] = useState<0 | 1 | 2>(0);
  const [attempts, setAttempts] = useState<Record<string, AttemptState>>({});
  const [inputs, setInputs] = useState<Record<string, AnswerInput>>({});
  const [moved, setMoved] = useState<Record<string, number[]>>({});
  const [coach, setCoach] = useState<Coach | null>(null);
  const [term2Results,setTerm2Results]=useState<Partial<Record<Grade7Skill,{firstCorrect:number;total:number}>>>({});
  const [starterResult, setStarterResult] = useState<{skill:Grade6Skill;firstCorrect:number;total:number}|null>(null);
  const [runKey, setRunKey] = useState(0);
  const [exploreHint, setExploreHint] = useState(0);
  const stepRef = useRef<HTMLHeadingElement>(null);

  const currentActivity = activities[index];
  // On the final screen of Grade 5 Lesson 3, select a fresh question from
  // the lowest observed first-attempt check result. Ties and no misses use a
  // deterministic fallback; the reflection itself does not alter the score.
  const reflectionResults: Record<string, {firstCorrect:number;total:number}> = {};
  if (lesson.id === 'g5-u20-l3' && currentActivity?.id === 'final') {
    for (const item of activities) {
      if (item.kind !== 'question' || item.stage !== 'check' || !item.skill) continue;
      const attempt = attempts[item.id];
      if (!attempt || attempt.attempts === 0) continue;
      const result = reflectionResults[item.skill] ?? {firstCorrect:0,total:0};
      reflectionResults[item.skill] = {firstCorrect:result.firstCorrect+(attempt.firstTry?1:0),total:result.total+1};
    }
  }
  const g7Weak = lesson.id === 'g7-u20-l1' && currentActivity?.id === 'adaptive-practice' ? activities.filter((a):a is QuestionActivity=>a.kind==='question'&&['connect-absolute','connect-opposite','connect-reciprocal','connect-form'].includes(a.id)).find(a=>attempts[a.id] && !attempts[a.id].firstTry)?.skill as Grade7Skill | undefined : undefined;
  // The selected skills depend only on already-finished early practice, so a
  // question never changes while the learner is answering or retrying it.
  const prerequisiteWeak=lesson.id==='g7-u20-l16'&&currentActivity?.id==='prerequisite-review' ? (['warm','warm-substitution'].map(id=>activities.find((a):a is QuestionActivity=>a.id===id&&a.kind==='question')).find(a=>a&&attempts[a.id]&&!attempts[a.id].firstTry)?.skill as Grade7Skill | undefined) : undefined;
  const currentWeak = ['g7-u20-l25','g7-u20-l26'].includes(lesson.id) ? activities.filter((a):a is QuestionActivity=>a.kind==='question' && (a.id.startsWith('station-') || ['diagnostic-a','guided-a','guided-b','second-a'].includes(a.id)) && !!attempts[a.id] && (attempts[a.id].attempts>1 || attempts[a.id].last?.verdict==='incorrect')).map(a=>a.skill as Grade7Skill).filter(s=>GRADE7_TERM1_SKILLS.includes(s)) : [];
  const resolveG7=(item:Activity):Activity=>{
    // A missed guided question is followed by a familiar bank template; a
    // first-try success keeps the varied follow-on question. No claimed
    // numeric difficulty level is inferred from the bank's uncalibrated tags.
    if (term2 && lesson.id==='g7-u20-l45' && item.kind==='question' && item.id==='guided-b' && attempts['guided-a'] && !attempts['guided-a'].firstTry) {
      const replacement=bank7(item.skill as Grade7Skill,45003,'practice',item.id);
      return {...replacement,screen:item.screen};
    }
    if(item.kind!=='question'||!['personal-a','personal-b','target-a'].includes(item.id)) return item;
    const skill=item.id==='personal-b'?currentWeak.find(s=>s!==currentWeak[0])??currentWeak[0]:currentWeak[0];
    return skill?{...bank7(skill,Number(lesson.id.split('-l')[1])*1000+(item.id==='personal-a'?40:item.id==='personal-b'?41:42),item.stage==='check'?'check':'practice',item.id),screen:item.screen}:item;
  };
  const resolvedActivities=activities.map(resolveG7);
  const activity = prerequisiteWeak && currentActivity ? {...bank7(prerequisiteWeak,16099,'practice','prerequisite-review'),screen:currentActivity.screen} : g7Weak && currentActivity ? {...bank7(g7Weak,17031,'practice','adaptive-practice'),screen:currentActivity.screen} : lesson.id === 'g5-u20-l3' && currentActivity?.id === 'final'
    ? grade5WeakestReflection(reflectionResults) : currentActivity ? resolveG7(currentActivity) : currentActivity;
  const total = activities.length;
  const state = (isQuestionLike(activity) && attempts[activity.id]) || initialAttempt();

  const introFor = (i: number): Coach | null => {
    const a = activities[i];
    if (!a) return null;
    if ((lesson.id.startsWith('g8-') || REDESIGNED_G1_NUMBER_IDS.includes(lesson.id) || REDESIGNED_G2_IDS.includes(lesson.id) || ALL_REDESIGNED_G3_IDS.includes(lesson.id) || REDESIGNED_G4_IDS.includes(lesson.id) || REDESIGNED_G5_IDS.includes(lesson.id) || REDESIGNED_G6_IDS.includes(lesson.id) || REDESIGNED_G7_IDS.includes(lesson.id)) && a.mascot?.intro) return { kind: 'intro', text: a.mascot.intro };
    if (a.stage === 'understand' || a.stage === 'check') return null;
    const firstOfStage = a.stage !== 'practice' || activities.findIndex((x) => x.stage === 'practice') === i;
    return firstOfStage ? { kind: 'intro', text: introLine(a) } : null;
  };

  useEffect(() => {
    if (!preview) markStarted(lesson.id);
  }, [lesson.id, preview]);

  useEffect(() => {
    setCoach(introFor(index));
    setExploreHint(0);
    stepRef.current?.focus({ preventScroll: true });
    window.scrollTo?.({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, runKey]);

  useEffect(() => {
    if (reviewPanel) stepRef.current?.focus({ preventScroll: true });
  }, [reviewPanel]);

  const checkIds = useMemo(() => activities.filter((a) => a.stage === 'check' && a.kind === 'question').map((a) => a.id), [activities]);
  const checkCorrect = checkIds.filter((id) => attempts[id]?.status === 'correct').length;
  const skillResults: Partial<Record<LessonSkill, { firstCorrect: number; total: number }>> = {};
  for (const item of resolvedActivities) {
    if (item.kind !== 'question' || item.stage !== 'check' || !item.skill || !(item.skill in PRACTICE_LABELS)) continue;
    const attempt = attempts[item.id];
    if (!attempt || attempt.attempts === 0) continue;
    const skill = item.skill as LessonSkill;
    const result = skillResults[skill] ?? { firstCorrect: 0, total: 0 };
    skillResults[skill] = { firstCorrect: result.firstCorrect + (attempt.firstTry ? 1 : 0), total: result.total + 1 };
  }
  const g7PracticeMisses:Partial<Record<Grade7Skill,number>>={};
  if (['g7-u20-l25','g7-u20-l26','g7-u20-l44','g7-u20-l45','g7-u20-l46'].includes(lesson.id)) for(const item of resolvedActivities){
    if(item.kind!=='question'||item.stage!=='practice'||!item.skill) continue;
    const attempt=attempts[item.id];const skill=item.skill as Grade7Skill;
    if((term2?TERM2_SKILLS:GRADE7_TERM1_SKILLS).includes(skill)&&attempt&&(attempt.attempts>1||attempt.status==='exhausted'||attempt.last?.verdict==='incorrect'))g7PracticeMisses[skill]=(g7PracticeMisses[skill]??0)+1;
  }
  for(const [skill,r] of Object.entries(term2Results)) if(r) skillResults[skill as LessonSkill]=r;
  if (starterResult) { const previous=skillResults[starterResult.skill]??{firstCorrect:0,total:0}; skillResults[starterResult.skill]={firstCorrect:previous.firstCorrect+starterResult.firstCorrect,total:previous.total+starterResult.total}; }
  const isFoundation = [...ADDITIONAL_LESSONS, ...GRADE7_COMPLETION_LESSONS].some(item => item.id === lesson.id) || /^g7-u20-l(?:[1-9]|[1234][0-9]|5[0-7])$/.test(lesson.id) || /^g6-u20-l(?:[1-9]|[123456][0-9]|7[0-2])$/.test(lesson.id) || /^g5-u20-l(?:[1-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9]|6[0-9]|7[0-2])$/.test(lesson.id) || /^g4-u(?:01-l[1-6]|02-l[1-3]|03-l[1-6]|04-l[1-4]|05-l1|06-l1|07-l[1-4]|08-l[1-2]|09-l[1-3]|10-l[1-3]|11-l[1-6]|12-l[1-2]|19-l[1-4]|22-l1|23-l1|24-l[1-3]|25-l1|26-l[1-3]|27-l1|28-l[1-4]|29-l(?:[1-9]|1[0-3])|30-l1|31-l1)$/.test(lesson.id) || /^g3-u01-l[1-4]$|^g3-u02-l[1-3]$|^g3-u03-l[1-8]$|^g3-u04-l[1-6]$|^g3-u05-l[1-3]$|^g3-u06-l[1-3]$|^g3-u07-l[1-4]$|^g3-u08-l[1-2]$|^g3-u09-l[1-2]$|^g3-u12-l[1-5]$|^g3-u10-l[1-5]$|^g3-u11-l[1-3]$|^g3-u13-l[1-2]$|^g3-u14-l[1-4]$|^g3-u15-l[12]$|^g3-u16-l(?:[1-9]|1[0-6])$|^g3-u17-l[1-8]$/.test(lesson.id) || /^g2-u(?:01-l5|02-l[45]|03-l5|05-l5|06-l5|07-l[45]|09-l[3-5]|10-l[45]|12-l5|13-l5|15-l2)$/.test(lesson.id) || /^g2-u01-l[1-4]$/.test(lesson.id) || /^g2-u02-l[1-3]$/.test(lesson.id) || /^g2-u04-l[1-5]$/.test(lesson.id) || /^g2-u06-l[1-4]$/.test(lesson.id) || /^g2-u07-l[1-3]$/.test(lesson.id) || /^g2-u08-l[1-5]$/.test(lesson.id) || /^g2-u10-l[1-3]$/.test(lesson.id) || /^g2-u11-l[1-5]$/.test(lesson.id) || /^g2-u13-l[1-4]$/.test(lesson.id) || /^g2-u14-l[1-5]$/.test(lesson.id) || /^g2-u15-l1$/.test(lesson.id) || /^g2-u12-l[1-4]$/.test(lesson.id) || /^g2-u09-l[1-2]$/.test(lesson.id) || /^g2-u05-l[1-4]$/.test(lesson.id) || /^g2-u03-l[1-4]$/.test(lesson.id) || /^g1-u0[3-9]-l1$/.test(lesson.id) || /^g1-u10-l[1-2]$/.test(lesson.id) || /^g1-u11-l[1-3]$/.test(lesson.id) || /^g1-u12-l[1-5]$/.test(lesson.id) || /^g1-u13-l[1-5]$/.test(lesson.id) || /^g1-u14-l[1-5]$/.test(lesson.id) || /^g1-u15-l[1-4]$/.test(lesson.id) || /^g1-u16-l[1-6]$/.test(lesson.id) || /^g1-u17-l[1-5]$/.test(lesson.id) || /^g1-u18-l[1-4]$/.test(lesson.id) || /^g1-u19-l[1-2]$/.test(lesson.id) || /^g1-u20-l[1-2]$/.test(lesson.id) || /^g1-u21-l[1-4]$/.test(lesson.id) || /^g1-u22-l[1-3]$/.test(lesson.id) || /^g1-u23-l[1-2]$/.test(lesson.id) || lesson.id === 'g1-u25-l1' || /^g1-u24-l[1-2]$/.test(lesson.id) || /^g1-u01-l[1-4]$/.test(lesson.id) || /^g1-u02-l[1-6]$/.test(lesson.id);
  const passed = checkCorrect >= lesson.completion.minCheckCorrect;

  const tileMoved = (a: TilesActivity): number[] => moved[a.id] ?? a.tiles.map(() => 0);
  const allMoved = (a: TilesActivity): boolean => tileMoved(a).every((m, i) => m >= a.tiles[i].count);

  const patch = (id: string, fn: (s: AttemptState) => AttemptState) => setAttempts((all) => ({ ...all, [id]: fn(all[id] ?? initialAttempt()) }));

  const question = (a: QuestionActivity | TilesActivity): Question => a;

  const exploreHints = activity.kind === 'explore' ? (activity.hints ?? []) : [];
  const giveExploreHint = () => {
    if (exploreHints.length === 0) return;
    setCoach({ kind: 'hint', text: exploreHints[exploreHint % exploreHints.length], label: exploreHints.length > 1 ? `მინიშნება ${(exploreHint % exploreHints.length) + 1} / ${exploreHints.length}` : 'მინიშნება' });
    setExploreHint((i) => i + 1);
  };

  const askHint = () => {
    if (exploreHints.length > 0) {
      giveExploreHint();
      return;
    }
    if (!isQuestionLike(activity)) return;
    const hints = question(activity).hints;
    if (state.hintsShown >= hints.length) return;
    patch(activity.id, (s) => showNextHint(s, activity));
    setCoach({ kind: 'hint', text: hints[state.hintsShown], label: `მინიშნება ${state.hintsShown + 1} / ${hints.length}` });
  };

  const requestHelp = () => {
    if (exploreHints.length > 0) {
      giveExploreHint();
      return;
    }
    const hints = isQuestionLike(activity) ? question(activity).hints : [];
    const line = tapLine(activity, hints, state.hintsShown);
    if (line.usedHint && isQuestionLike(activity)) {
      patch(activity.id, (s) => showNextHint(s, activity));
      setCoach({ kind: 'hint', text: line.text, label: `მინიშნება ${state.hintsShown + 1} / ${hints.length}` });
    } else {
      setCoach({ kind: 'intro', text: line.text });
    }
  };

  const submit = () => {
    if (preview || !isQuestionLike(activity) || state.status !== 'answering') return;
    if (state.last?.verdict === 'incorrect') return; // must press "try again" first
    const input = inputs[activity.id] ?? (activity.response.type === 'blanks' ? [] : '');
    const next = submitAnswer(state, activity, activity.stage, input);
    setAttempts((all) => ({ ...all, [activity.id]: next }));
    if (['g6-u20-l23','g6-u20-l24'].includes(lesson.id) && activity.id === 'diagnostic-b' && next.status !== 'answering') {
      const first = activities.find(item=>item.id==='diagnostic-a');
      if (first?.kind === 'question' && first.skill && (!attempts[first.id]?.firstTry || !next.firstTry)) setAdaptiveSecond(first.skill as Grade6Skill);
    }
    if ((['g7-u20-l8','g7-u20-l13','g7-u20-l19','g7-u20-l24','g7-u20-l32','g7-u20-l37','g7-u20-l43','g7-u20-l52','g7-u20-l57'].includes(lesson.id) || ['g6-u20-l10','g6-u20-l17','g6-u20-l22','g6-u20-l31'].includes(lesson.id)) && activity.stage === 'check' && next.status !== 'answering') {
      setCoach(null);
    } else if (next.status === 'correct' && activity.kind === 'tiles') {
      const line = discoveryLine(activity);
      setCoach(line ? { kind: 'discovery', text: line } : null);
    } else if (next.status === 'correct') {
      setCoach(null);
    } else {
      const text = reactionLine(next);
      setCoach(text ? { kind: 'reaction', text } : null);
    }
  };

  const retry = () => {
    if (!isQuestionLike(activity)) return;
    patch(activity.id, clearFeedback);
    setCoach(null);
    window.requestAnimationFrame(() => document.querySelector<HTMLElement>('.lp-question input:not([disabled])')?.focus());
  };

  const next = () => {
    if (index < total - 1) {
      setIndex(index + 1);
    } else {
      if (!preview && (lesson.id === 'g1-u12-l5' || lesson.id === 'g1-u13-l5' || lesson.id === 'g1-u15-l4' || GRADE2_REVIEW_SETS[lesson.id] || GRADE4_REVIEW_SETS[lesson.id] || (GRADE5_REVIEW_SETS[lesson.id] && REDESIGNED_G5_IDS.includes(lesson.id)) || G6_SHORT_REVIEWS.includes(lesson.id) || G7_SHORT_REVIEWS.includes(lesson.id))) {
        if (Object.keys(skillResults).length) recordLessonReview(lesson.id, skillResults);
        setReviewPanel(1); return;
      }
      if (!preview && passed) markCompleted(lesson.id, checkCorrect, checkIds.length, isFoundation ? skillResults : undefined);
      else if (!preview && isFoundation && Object.keys(skillResults).length) recordLessonReview(lesson.id, skillResults);
      setCoach(null);
      setFinished(true);
    }
  };

  const restartCheck = () => {
    setStarterResult(null);
    const firstCheck = activities.findIndex((a) => a.stage === 'check');
    setAttempts((all) => {
      const copy = { ...all };
      for (const id of checkIds) delete copy[id];
      return copy;
    });
    setInputs((all) => {
      const copy = { ...all };
      for (const id of checkIds) delete copy[id];
      return copy;
    });
    setFinished(false);
    setReviewPanel(0);
    setIndex(Math.max(0, firstCheck));
    setRunKey((k) => k + 1);
  };

  const isLast = index === total - 1;

  // what comes after this lesson (completion screen)
  const nextEntry = nextLessonInUnit(lesson.id);
  const nextPlayable = nextEntry && getLessonContent(nextEntry.id) ? nextEntry : undefined;
  // after the last lesson of a unit: the first lesson of the next unit (same grade), when it exists
  const units = allUnits();
  const nextUnit = nextEntry ? undefined : units[units.findIndex((u) => u.id === entry.unitId) + 1];
  const nextUnitStart = nextUnit && nextUnit.grade === entry.grade && nextUnit.lessons[0] && getLessonContent(nextUnit.lessons[0].id) ? nextUnit.lessons[0] : undefined;
  const unitLessons = getUnit(entry.unitId)?.lessons ?? [];
  const unitComplete = passed && unitLessons.length > 0 && unitLessons.every((l) => l.id === lesson.id || getLessonProgress(progress, l.id)?.status === 'completed');

  // ───── the one primary action ─────
  type Action = { label: string; onClick: () => void; disabled?: boolean };
  let primary: Action;
  let showHintButton = false;

  if (reviewPanel === 1) {
    primary = { label: 'შერჩეული სავარჯიშოები', onClick: () => setReviewPanel(2) };
  } else if (reviewPanel === 2) {
    primary = { label: 'გაკვეთილის დასრულება', onClick: () => {
      if (passed) markCompleted(lesson.id, checkCorrect, checkIds.length, skillResults);
      else if (Object.keys(skillResults).length) recordLessonReview(lesson.id, skillResults);
      setReviewPanel(0); setFinished(true); setCoach(null);
    } };
  } else if (preview) {
    primary = { label: isLast ? 'ნახვის დასრულება' : 'შემდეგი ნაბიჯი', onClick: next };
  } else if (!isQuestionLike(activity)) {
    primary = { label: isLast ? 'გაკვეთილის დასრულება' : isFoundation && activity.id === 'welcome' ? 'დაწყება' : 'გაგრძელება', onClick: next };
    showHintButton = exploreHints.length > 0;
  } else if (state.status !== 'answering') {
    primary = { label: isLast ? 'გაკვეთილის დასრულება' : 'გაგრძელება', onClick: next };
  } else if (activity.kind === 'tiles' && !allMoved(activity)) {
    primary = { label: 'გადაიტანე ყველა ფილა', onClick: () => undefined, disabled: true };
  } else if (state.last?.verdict === 'incorrect') {
    primary = { label: 'ხელახლა ცდა', onClick: retry };
    showHintButton = state.hintsShown < activity.hints.length;
  } else {
    primary = { label: 'პასუხის შემოწმება', onClick: submit };
    showHintButton = state.hintsShown < activity.hints.length;
  }

  // In catch-up, ease support only after two successful unassisted practice
  // answers; an incorrect submission immediately makes hints available again.
  if (lesson.id === 'g7-u20-l26' && isQuestionLike(activity) && ['target-a','target-b'].includes(activity.id) && state.attempts===0) {
    const recent=activities.slice(0,index).filter(item=>item.kind==='question'&&item.stage==='practice').slice(-2);
    if(recent.length===2&&recent.every(item=>attempts[item.id]?.firstTry)) showHintButton=false;
  }

  // Fade optional check hints after two unassisted first-try successes; a mistake
  // immediately restores support. Evidence remains the actual first attempt.
  if (isQuestionLike(activity) && activity.stage === 'check' && (lesson.id === 'g1-u16-l3' || lesson.id === 'g1-u17-l4' || lesson.id === 'g1-u17-l5') && state.attempts === 0) {
    const earlier = activities.slice(0, index).filter((item) => item.kind === 'question' && item.stage === 'check');
    const recent = earlier.slice(-2);
    if (recent.length === 2 && recent.every((item) => attempts[item.id]?.firstTry)) showHintButton = false;
  }

  const stepDone = !isQuestionLike(activity) ? false : state.status !== 'answering';
  // Redesigned Grade 5 reviews add two post-quiz panels after screen 9.
  // Preview skips those panels, so only include them in the normal flow.
  const screenCount = !preview && ((GRADE5_REVIEW_SETS[lesson.id] && REDESIGNED_G5_IDS.includes(lesson.id)) || G6_SHORT_REVIEWS.includes(lesson.id) || G7_SHORT_REVIEWS.includes(lesson.id))
    ? Math.max(lesson.screenCount ?? total, 11) : (lesson.screenCount ?? total);
  const screenNumber = reviewPanel ? ((REDESIGNED_G1_NUMBER_IDS.includes(lesson.id) || REDESIGNED_G2_IDS.includes(lesson.id) || REDESIGNED_G4_IDS.includes(lesson.id) || REDESIGNED_G5_IDS.includes(lesson.id) || G6_SHORT_REVIEWS.includes(lesson.id) || G7_SHORT_REVIEWS.includes(lesson.id)) ? 9 : GRADE4_REVIEW_SETS[lesson.id] ? 4 : GRADE2_REVIEW_SETS[lesson.id] ? 6 : lesson.id === 'g1-u13-l5' ? 6 : 7) + reviewPanel : (activity.screen ?? index + 1);
  const screenItems = reviewPanel || activity.screen === undefined ? [] : activities.filter((item) => item.screen === activity.screen);
  const substep = screenItems.findIndex((item) => item.id === activity.id) + 1;
  const progressPct = finished ? 100 : lesson.screenCount
    ? Math.round(((screenNumber - 1 + (reviewPanel ? 0 : (substep - 1 + (stepDone ? 1 : 0)) / Math.max(1, screenItems.length))) / screenCount) * 100)
    : Math.round(((index + (stepDone ? 1 : 0)) / total) * 100);
  const stage = activity.stage;
  const showHelp = !finished && (reviewPanel > 0 || stage !== 'understand' || lesson.id.startsWith('g8-') || REDESIGNED_G1_NUMBER_IDS.includes(lesson.id) || REDESIGNED_G2_IDS.includes(lesson.id) || ALL_REDESIGNED_G3_IDS.includes(lesson.id) || REDESIGNED_G4_IDS.includes(lesson.id) || REDESIGNED_G5_IDS.includes(lesson.id) || REDESIGNED_G6_IDS.includes(lesson.id) || REDESIGNED_G7_IDS.includes(lesson.id));
  const showQuestion = isQuestionLike(activity) && (preview || activity.kind === 'question' || allMoved(activity));

  return (
    <div className="lp-root" data-testid="lesson-player" data-learning-stage={learningStage(entry.grade)}>
      <header className="lp-top">
        <div className="lp-top-row">
          <Link to={backTo} className="lp-back" aria-label="უკან, გაკვეთილების სიაში">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </Link>
          <div className="lp-title">
            <span className="lp-code">
              {entry.code}
              {showDevLabels() && lesson.status !== 'published' && <span className="lp-dev" data-testid="dev-label"> · DEV · {lesson.status === 'placeholder' ? 'დროებითი შინაარსი' : 'სამუშაო ვერსია'}</span>}
            </span>
            <span className="lp-name">{entry.title}</span>
          </div>
          <span className="lp-count" aria-hidden={finished}>
              {finished ? 'დასრულდა' : lesson.screenCount ? `ეკრანი ${screenNumber} / ${screenCount}${screenItems.length > 1 ? ` · დავალება ${substep} / ${screenItems.length}` : ''}` : `ნაბიჯი ${index + 1} / ${total}`}
          </span>
        </div>
        <ProgressTrack className="lp-bar" fillClassName="lp-bar-fill" label="გაკვეთილის პროგრესი" max={screenCount} value={finished ? screenCount : screenNumber} percent={progressPct} valueText={finished ? 'დასრულდა' : lesson.screenCount ? `ეკრანი ${screenNumber} ${screenCount}-დან${screenItems.length > 1 ? `, დავალება ${substep} ${screenItems.length}-დან` : ''}` : `ნაბიჯი ${index + 1} ${total}-დან`} />
      </header>

      <div className="lp-body">
        <div className="lp-inner">
        {preview && <p className="guest-preview-note">სტუმრის რეჟიმი: შეგიძლია დაათვალიერო გაკვეთილი. პასუხისთვის საჭიროა აკადემიის ანგარიში.</p>}
        {showHelp && (
          <aside className="lp-coach" aria-label="გაკვეთილის დახმარება">
            <button type="button" className="lp-help-trigger" onClick={requestHelp}>მინიშნების თხოვნა</button>
            {coach && (
              <div className={`lp-bubble is-${coach.kind}`} role="status" aria-live="polite" key={`${coach.kind}-${coach.text}`}>
                {coach.label && <span className="lp-bubble-label">{coach.label}</span>}
                <RichText text={coach.text.replace(/^\s*(?:აქსი|Axi)\s*:\s*/i, '')} />
                <button type="button" className="lp-bubble-close" onClick={() => setCoach(null)} aria-label="შეტყობინების დახურვა">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                    <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
                  </svg>
                </button>
              </div>
            )}
          </aside>
        )}

        {!finished && reviewPanel === 0 && (
          <section className="lp-stage" key={`${runKey}-${activity.id}`}>
            <p className={`lp-stage-label is-${stage}`}>{STAGE_LABEL[stage]}</p>
            {index === 0 && <p className="lp-lesson-goal"><strong>ამ გაკვეთილის მიზანი:</strong> <RichText text={lesson.objective} /></p>}
            <h1 className="lp-heading" tabIndex={-1} ref={stepRef}>
              {activity.kind === 'explain' || activity.kind === 'tiles' || activity.kind === 'explore' ? activity.title : <RichText text={activity.prompt} />}
            </h1>

            {activity.kind === 'explore' && (
              <>
                <RichText text={activity.prompt} className="lp-lead" />
                {activity.tool.tool === 'g7-term2' && term2 ? <Grade7Term2Progress lessonId={lesson.id} mode={activity.tool.mode} snapshot={term2.snapshot} focus={term2.focus} practiceMisses={g7PracticeMisses} onFocus={(skill)=>{setAttempts({});setInputs({});term2.onFocus(skill)}} results={skillResults} preview={preview}/> : activity.tool.tool === 'g7-term2-game' ? <Grade7Term2Game results={term2Results} onRecord={(skill,correct)=>setTerm2Results(old=>old[skill]?old:{...old,[skill]:{firstCorrect:correct?1:0,total:1}})}/> : activity.tool.tool === 'g7-catchup' ? <Grade7CatchupProgress lessonId={lesson.id} mode={activity.tool.mode} results={skillResults} practiceMisses={g7PracticeMisses} preview={preview}/> : activity.tool.tool === 'g7-review' ? <Grade7Review lessonId={lesson.id} mode={activity.tool.mode} activities={activities} attempts={attempts} results={skillResults} preview={preview}/> : activity.tool.tool === 'g6-year-summary' ? <Grade6YearSummary mode={activity.tool.mode} results={skillResults} preview={preview}/> : activity.tool.tool === 'g6-revision-starter' ? <Grade6RevisionStarter preview={preview} onRecord={(skill,correct)=>setStarterResult({skill,firstCorrect:correct?1:0,total:1})}/> : activity.tool.tool === 'g6-catchup' ? <Grade6CatchupProgress lessonId={lesson.id} mode={activity.tool.mode} results={skillResults} preview={preview}/> : activity.tool.tool === 'g6-review' ? <Grade6Review lessonId={lesson.id} mode={activity.tool.mode} activities={activities} attempts={attempts} results={skillResults} preview={preview}/> : activity.tool.tool === 'g5-year-summary' ? <Grade5YearSummary results={skillResults} preview={preview}/> : activity.tool.tool === 'g5-catchup' ? <Grade5CatchUp mode={activity.tool.mode} scope={activity.tool.scope} results={skillResults} preview={preview}/> : activity.tool.tool === 'g5-review' ? <Grade5Review lessonId={lesson.id} mode={activity.tool.mode} activities={activities} attempts={attempts} results={skillResults} preview={preview}/> : <ExploreToolView tool={activity.tool} />}
              </>
            )}

            {activity.kind === 'question' && activity.visual && <VisualView spec={activity.visual} />}
            {activity.kind === 'question' && activity.hintVisual && (state.attempts > 0 || state.hintsShown > 0) && <VisualView spec={activity.hintVisual} />}

            {activity.kind === 'explain' && <>
              <ExplainView activity={activity} />
              {[...(activity.interactive ? [activity.interactive] : []), ...(activity.additionalInteractives ?? [])].map((interactive,i) => <section key={i} className="lp-exploration" aria-label={interactive.title ?? 'გამოიკვლიე'}>
                {interactive.title && <h2>{interactive.title}</h2>}
                <RichText text={interactive.prompt} className="lp-text" />
                {interactive.tool.tool === 'g6-year-summary' ? <Grade6YearSummary mode={interactive.tool.mode} results={skillResults} preview={preview}/> : interactive.tool.tool === 'g6-revision-starter' ? <Grade6RevisionStarter preview={preview} onRecord={(skill,correct)=>setStarterResult({skill,firstCorrect:correct?1:0,total:1})}/> : interactive.tool.tool === 'g6-catchup' ? <Grade6CatchupProgress lessonId={lesson.id} mode={interactive.tool.mode} results={skillResults} preview={preview}/> : interactive.tool.tool === 'g5-catchup' ? <Grade5CatchUp mode={interactive.tool.mode} scope={interactive.tool.scope} results={skillResults} preview={preview}/> : interactive.tool.tool === 'g5-year-summary' ? <Grade5YearSummary results={skillResults} preview={preview}/> : <ExploreToolView tool={interactive.tool} />}
              </section>)}
            </>}

            {activity.kind === 'tiles' && (
              <>
                <RichText text={activity.prompt} className="lp-lead" />
                <PreviewAnswerGuard preview={preview} key={`tiles-${activity.id}`}>
                <TilesBoard
                  groups={activity.tiles}
                  moved={tileMoved(activity)}
                  onMove={(gi) => !preview && setMoved((all) => ({ ...all, [activity.id]: tileMoved(activity).map((m, i) => (i === gi ? Math.min(m + 1, activity.tiles[gi].count) : m)) }))}
                  onReset={() => !preview && setMoved((all) => ({ ...all, [activity.id]: activity.tiles.map(() => 0) }))}
                  locked={state.status !== 'answering'}
                />
                </PreviewAnswerGuard>
              </>
            )}

            {showQuestion && isQuestionLike(activity) && (
              <div className="lp-question">
                {activity.kind === 'tiles' && <RichText text={activity.askPrompt} className="lp-ask" />}
                <PreviewAnswerGuard preview={preview} key={`response-${activity.id}`}>
                <ResponseInput
                  response={activity.response}
                  value={inputs[activity.id] ?? (activity.response.type === 'blanks' ? [] : '')}
                  onChange={(v) => {
                    if (preview) return;
                    setInputs((all) => ({ ...all, [activity.id]: v }));
                    if (state.last?.verdict === 'incomplete') patch(activity.id, clearFeedback);
                  }}
                  onSubmit={() => (state.last?.verdict === 'incorrect' ? retry() : submit())}
                  disabled={state.status !== 'answering' || state.last?.verdict === 'incorrect'}
                  verdict={(['g7-u20-l8','g7-u20-l13','g7-u20-l19','g7-u20-l24','g7-u20-l32','g7-u20-l37','g7-u20-l43','g7-u20-l52','g7-u20-l57'].includes(lesson.id) || ['g6-u20-l10','g6-u20-l17','g6-u20-l22','g6-u20-l31'].includes(lesson.id)) && activity.stage === 'check' ? undefined : state.last?.verdict}
                  label={plainText(activity.kind === 'tiles' ? activity.askPrompt : activity.prompt)}
                  hintsShown={state.hintsShown}
                  readOnly={preview}
                />
                </PreviewAnswerGuard>
                <Feedback question={activity} state={state} deferVerdict={Boolean(['g7-u20-l8','g7-u20-l13','g7-u20-l19','g7-u20-l24','g7-u20-l32','g7-u20-l37','g7-u20-l43','g7-u20-l52','g7-u20-l57'].includes(lesson.id) || ['g6-u20-l10','g6-u20-l17','g6-u20-l22','g6-u20-l31'].includes(lesson.id)) && activity.stage === 'check'} quizFeedback={['g7-u20-l8','g7-u20-l13','g7-u20-l19','g7-u20-l24','g7-u20-l32','g7-u20-l37','g7-u20-l43','g7-u20-l52','g7-u20-l57'].includes(lesson.id) && activity.stage === 'check' || ['g6-u20-l10','g6-u20-l17','g6-u20-l22','g6-u20-l31','g6-u20-l37','g6-u20-l46','g6-u20-l54','g6-u20-l62','g6-u20-l69','g6-u20-l72'].includes(lesson.id) && activity.stage === 'check' || Boolean(GRADE5_REVIEW_SETS[lesson.id]) && lesson.id !== 'g5-u20-l25' && lesson.id !== 'g5-u20-l45' && !['g5-u20-l64','g5-u20-l69','g5-u20-l70','g5-u20-l71'].includes(lesson.id) && activity.stage === 'check'} />
              </div>
            )}
          </section>
        )}

        {reviewPanel === 1 && <section className="lp-stage">
          <h1 className="lp-heading" tabIndex={-1} ref={stepRef}>შედეგები მიმართულებების მიხედვით</h1>
          <p>პირველი ცდის შედეგები; ეს მცირე შემოწმება არ ადასტურებს თემის ათვისებას.</p>
          {((GRADE2_REVIEW_SETS[lesson.id] && REDESIGNED_G2_IDS.includes(lesson.id)) || (GRADE4_REVIEW_SETS[lesson.id] && REDESIGNED_G4_IDS.includes(lesson.id)) || (GRADE5_REVIEW_SETS[lesson.id] && REDESIGNED_G5_IDS.includes(lesson.id)) || G6_SHORT_REVIEWS.includes(lesson.id) || G7_SHORT_REVIEWS.includes(lesson.id))
            ? <><p>ორი კითხვა ყველა მიმართულების შესაფასებლად საკმარისი არ არის. ნაჩვენებია მხოლოდ ამ ცდაში დასმული კითხვების შედეგები.{lesson.id === 'g6-u20-l70' && starterResult ? ' სურვილისამებრ არჩეული საწყისი ცდაც ამ ჩანაწერებში შედის; ის ორი შემოწმების ქულაში არ ითვლება.' : ''}</p><ul>{Object.entries(skillResults).map(([skill, result]) => result && <li key={skill}>{PRACTICE_LABELS[skill as LessonSkill]}: {result.firstCorrect} / {result.total}</li>)}</ul></>
            : <ul>{(GRADE4_REVIEW_SETS[lesson.id] ?? GRADE2_REVIEW_SETS[lesson.id] ?? (lesson.id === 'g1-u13-l5' ? REVIEW_COMPARE_SKILLS : lesson.id === 'g1-u15-l4' ? REVIEW_ADDITION_SKILLS : REVIEW_100_SKILLS)).map((skill) => { const result = skillResults[skill] ?? {firstCorrect:0,total:0}; return <li key={skill}>{PRACTICE_LABELS[skill]}: {result.firstCorrect} / {result.total}{result.total < 2 ? ' — არასაკმარისი პასუხი; დამატებითი გამეორება' : ''}</li>; })}</ul>}
        </section>}
        {reviewPanel === 2 && <section className="lp-stage"><h1 className="lp-heading" tabIndex={-1} ref={stepRef}>სავარჯიშოების შერჩევა</h1>
          <p>აირჩიე სავარჯიშო ახლავე, ან გააგრძელე და მოგვიანებით ნახე.</p>
          <FoundationPractice lessonId={lesson.id} results={skillResults} />
        </section>}
        {finished && preview && (
          <section className="lp-stage lp-done">
            <h1 className="lp-heading" tabIndex={-1} ref={stepRef}>გაკვეთილის ნახვა დასრულდა</h1>
            <p>პასუხის გასაცემად შედი აკადემიის ანგარიშით.</p>
          </section>
        )}
        {finished && !preview && (
          <section className="lp-stage lp-done" key="done">
            <p className="lp-stage-label is-done">{passed ? 'დასრულებულია' : 'კიდევ ერთი ცდა'}</p>
            <h1 className="lp-heading" tabIndex={-1} ref={stepRef}>
              {passed ? 'გაკვეთილი დასრულდა' : 'ჯერ არ დასრულებულა'}
            </h1>
            <div className="lp-summary">
              {checkIds.length > 0 && <div className="lp-score">
                <strong>
                  {checkCorrect} / {checkIds.length}
                </strong>
                <span>სწორი პასუხი შემოწმებაში</span>
              </div>}
              <p className="lp-objective">
                <span>მიზანი:</span> <RichText text={lesson.objective} />
              </p>
              {lesson.concepts && lesson.concepts.length > 0 && (
                <div className="lp-concepts">
                  <span>ეს გავივარჯიშეთ:</span>
                  <ul>
                    {lesson.concepts.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
              {isFoundation && Object.keys(skillResults).length > 0 && <div className="lp-concepts">
                <span>პირველი ცდის შედეგები:</span>
                <ul>{Object.entries(skillResults).map(([skill, result]) => <li key={skill}>{PRACTICE_LABELS[skill as LessonSkill]}: {result.firstCorrect} / {result.total}</li>)}</ul>
                <p>ეს მცირე შემოწმებაა და არა ცოდნის ათვისების დასტური.</p>
              </div>}
              {unitComplete && (
                <p className="lp-unit-done" role="status">
                  <strong>{entry.unitCode} დასრულდა.</strong> {entry.unitTitle}: ყველა გაკვეთილი გავიარე.
                </p>
              )}
              {passed && lesson.nextPreview && <p className="lp-done-note">შემდეგ: {lesson.nextPreview.lessonId && getLessonEntry(lesson.nextPreview.lessonId) ? <Link to={lessonHref(lesson.nextPreview.lessonId)}>{lesson.nextPreview.label}</Link> : lesson.nextPreview.label}</p>}
              <p className="lp-done-note">{passed ? 'გაკვეთილის დასრულება ამ მოწყობილობაზე შეინახა. თემის ათვისება ცალკე შეფასებას საჭიროებს.' : `დასრულებისთვის საჭიროა მინიმუმ ${lesson.completion.minCheckCorrect} სწორი პასუხი. სცადე შემოწმება ხელახლა.`}</p>
              {isFoundation && lesson.id !== 'g1-u12-l5' && lesson.id !== 'g1-u13-l5' && lesson.id !== 'g1-u15-l4' && !GRADE2_REVIEW_SETS[lesson.id] && !GRADE4_REVIEW_SETS[lesson.id] && !GRADE5_REVIEW_SETS[lesson.id] && !GRADE6_REVIEW_SETS[lesson.id] && !GRADE7_REVIEW_SETS[lesson.id] && lesson.id !== 'g5-u20-l26' && lesson.id !== 'g5-u20-l46' && lesson.id !== 'g5-u20-l72' && lesson.id !== 'g6-u20-l72' && <FoundationPractice lessonId={lesson.id} results={skillResults} />}
              {lesson.id === 'g5-u20-l72' && REDESIGNED_G5_IDS.includes(lesson.id) && <Grade5YearSummary results={skillResults} preview={preview}/>}
              {lesson.id === 'g6-u20-l72' && REDESIGNED_G6_IDS.includes(lesson.id) && <><Grade6ShortRemediation activities={activities} attempts={attempts}/><Grade6YearSummary mode="feedback" results={skillResults} preview={preview}/><Grade6YearSummary mode="plan" results={skillResults} preview={preview}/><Grade6YearSummary mode="celebrate" results={skillResults} preview={preview}/></>}
              {passed && !isFoundation && <LessonFollowup lessonId={lesson.id} />}
            </div>
            <nav className="lp-done-nav" aria-label="გაკვეთილების ნავიგაცია">
              {previousLessonInUnit(entry.id) ? (
                <Link to={lessonHref(previousLessonInUnit(entry.id)!.id)} className="lp-done-link is-previous">
                  <small>← წინა</small>
                  <strong>{previousLessonInUnit(entry.id)!.title}</strong>
                </Link>
              ) : <span />}
              {nextLessonInUnit(entry.id) ? (
                <Link to={lessonHref(nextLessonInUnit(entry.id)!.id)} className="lp-done-link is-next">
                  <small>შემდეგი →</small>
                  <strong>{nextLessonInUnit(entry.id)!.title}</strong>
                </Link>
              ) : <span />}
            </nav>
            <div className="lp-done-coach">
              <div className="lp-bubble is-intro">{passed ? (lesson.mascot?.complete ?? 'კარგი სამუშაო გააკეთე.') : (lesson.mascot?.retry ?? 'სცადე ისევ.')}</div>
            </div>
          </section>
        )}
        </div>
      </div>

      <footer className="lp-actions">
        <div className="lp-actions-inner">
          {!finished && showHintButton && (
            <button type="button" className="btn btn-ghost lp-secondary" onClick={askHint}>
              მინიშნება
            </button>
          )}
          {!finished ? (
            <button type="button" className="btn btn-primary lp-primary" onClick={primary.onClick} disabled={primary.disabled}>
              {primary.label}
            </button>
          ) : preview ? (
            <Link to={backTo} className="btn btn-primary lp-primary">გაკვეთილების სიაში დაბრუნება</Link>
          ) : passed && !isFoundation && nextPlayable ? (
            <>
              <Link to={backTo} className="btn btn-ghost lp-secondary">
                {entry.unitCode}-ზე დაბრუნება
              </Link>
              <Link to={lessonHref(nextPlayable.id)} className="btn btn-primary lp-primary">
                გაგრძელება: {nextPlayable.code}
              </Link>
            </>
          ) : passed && !isFoundation && nextUnitStart && unitComplete ? (
            <>
              <Link to={backTo} className="btn btn-ghost lp-secondary">
                {entry.unitCode}-ზე დაბრუნება
              </Link>
              <Link to={lessonHref(nextUnitStart.id)} className="btn btn-primary lp-primary">
                შემდეგი თემა: {nextUnitStart.code}
              </Link>
            </>
          ) : passed ? (
            <Link to={backTo} className="btn btn-primary lp-primary">
              {entry.unitCode}-ზე დაბრუნება
            </Link>
          ) : (
            <>
              <Link to={backTo} className="btn btn-ghost lp-secondary">
                სიაში დაბრუნება
              </Link>
              <button type="button" className="btn btn-primary lp-primary" onClick={restartCheck}>
                შემოწმების გამეორება
              </button>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}
