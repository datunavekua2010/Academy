import { useEffect, useRef, useState } from 'react';
import { supabaseConfiguration } from '../lib/supabase';
import type { GradeId } from '../practice/types';
import { getGrade } from '../practice/curriculum';
import { createPath, readPath } from './store';
import { snapshotMatchesCurriculum, type PathSnapshot, type PathTopic } from './path';
import { Diagnostic } from './Diagnostic';
import { Grade1Diagnostic } from './Grade1Diagnostic';
import { Grade2Diagnostic } from './Grade2Diagnostic';
import { Grade3Diagnostic } from './Grade3Diagnostic';
import { Grade4Diagnostic } from './Grade4Diagnostic';
import { Link } from '../router';
import { getUnit } from '../lessons/catalog';
import './learning-path.css';
import type { ReactNode } from 'react';

interface Props { grade: GradeId; studentId: string; preview: boolean; adaptive?: ReactNode }
type State = { kind: 'loading' | 'empty' | 'error' } | { kind: 'ready'; snapshot: PathSnapshot };

function PathTrack({ topics, baseline, grade }: { topics: PathTopic[]; baseline?: PathSnapshot['baseline']; grade: GradeId }) {
  const units: Record<string, string> = grade === 1 ? { mdebareoba: 'g1-u01', ricxvebi20: 'g1-u02', datvla: 'g1-u11', ricxvebi100: 'g1-u12', Sedareba: 'g1-u13', Sekreba: 'g1-u14', Gamokleba: 'g1-u16', 'ateulebi-orcifra': 'g1-u17', 'Sereuli-amocanebi': 'g1-u18', 'raodenobis-modeli': 'g1-u19', 'kanonzomiereba': 'g1-u20', 'geometria': 'g1-u21', 'dro': 'g1-u22', 'fasebi': 'g1-u23', 'toli-nawilebi': 'g1-u25', 'logikuri-azrovneba': 'g1-u24' } : grade === 2 ? { 'g2-ricxvebi100': 'g2-u01', 'g2-datvla-mimdevroba': 'g2-u02', 'g2-ertnishna-moqmedebebi': 'g2-u03', 'g2-ornishna-sekreba': 'g2-u04', 'g2-ornishna-gamokleba': 'g2-u05', 'g2-shedareba-dalageba': 'g2-u06', 'g2-raodenobis-modelebi': 'g2-u07', 'g2-mravalnabijiani-amocanebi': 'g2-u08', 'g2-damrgvaleba': 'g2-u09', 'g2-monacemebi-albatoba': 'g2-u10', 'g2-gazomva-geometria': 'g2-u11', 'g2-fuli': 'g2-u12', 'g2-dro': 'g2-u13', 'g2-kanonzomiereba-logika': 'g2-u14', 'g2-wiladebi': 'g2-u15' } : grade === 3 ? { 'g3-ricxvebi100':'g3-u01', 'g3-tvla-mimdevrobebi':'g3-u02', 'g3-ertnishna-moqmedebebi':'g3-u03', 'g3-raodenobis-shedareba':'g3-u06', 'g3-gamravleba':'g3-u04', 'g3-gayofa':'g3-u05', 'g3-mravalmoqmedebiani':'g3-u07', 'g3-gantolebebi':'g3-u08', 'g3-damrgvaleba':'g3-u09', 'g3-monacemebi-albatoba':'g3-u12', 'g3-gazomva-geometria':'g3-u10', 'g3-fuli':'g3-u11', 'g3-dro-kalendari':'g3-u13', 'g3-kanonzomiereba-logika':'g3-u14', 'g3-wiladebi-shesavali':'g3-u15' } : grade === 4 ? { 'g4-ricxvebi-sistemebi':'g4-u01', 'g4-shekreba-gamokleba':'g4-u02', 'g4-gamravleba':'g4-u03', 'g4-gayofa':'g4-u04', 'g4-algebra':'g4-u05', 'g4-shedarebiti-amocanebi':'g4-u06', 'g4-mravalsapexuriani-amocanebi':'g4-u07', 'g4-monacemta-analizi':'g4-u08', 'g4-finansuri-tsigniereba-fuli':'g4-u09', 'g4-gazomva':'g4-u10', 'g4-geometria':'g4-u11', 'g4-dro':'g4-u12', 'g4-sichkare-mandzili':'g4-u22', 'g4-albatoba':'g4-u23', 'g4-tsiladebi':'g4-u24', 'g4-atwiladebi':'g4-u25', 'g4-logika':'g4-u26', 'g4-kanonzomierebebi':'g4-u27' } : grade === 5 ? {'g5-numbers-place-value':'g5-u20','g5-divisibility':'g5-u20','g5-add-sub-whole':'g5-u20','g5-multiplication':'g5-u20','g5-division':'g5-u20','g5-multi-step-speed':'g5-u20','g5-fractions-mixed':'g5-u20','g5-add-sub-fractions':'g5-u20','g5-multiply-fractions':'g5-u20','g5-divide-fractions':'g5-u20','g5-decimals':'g5-u20','g5-percents':'g5-u20','g5-measurement-scale':'g5-u20','g5-coordinate-plane':'g5-u20','g5-geometry':'g5-u20','g5-algebra-powers':'g5-u20','g5-data-chance':'g5-u20','g5-time-money':'g5-u20','g5-patterns-logic':'g5-u20'} : grade === 6 ? {'g6-numbers':'g6-u20','g6-whole-ops':'g6-u20','g6-negative-rational':'g6-u20','g6-fractions':'g6-u20','g6-decimals':'g6-u20','g6-fraction-decimal':'g6-u20','g6-percent':'g6-u20','g6-money':'g6-u20','g6-multistep':'g6-u20','g6-algebra':'g6-u20','g6-measure-time':'g6-u20','g6-coordinates':'g6-u20','g6-powers-roots':'g6-u20','g6-patterns-chance':'g6-u20','g6-statistics':'g6-u20','g6-angles-circles':'g6-u20','g6-triangles-quads':'g6-u20','g6-area-volume':'g6-u20'} : grade === 7 ? {'g7-numbers-ops':'g7-u20','g7-comparing':'g7-u20','g7-sets':'g7-u20','g7-sequences':'g7-u20','g7-powers-roots':'g7-u20','g7-expressions':'g7-u20','g7-equations':'g7-u20','g7-proportion-percent':'g7-u20','g7-multistep':'g7-u20','g7-number-line':'g7-u20','g7-data':'g7-u20','g7-probability':'g7-u20','g7-logic':'g7-u20','g7-lines-circles':'g7-u20','g7-triangles':'g7-u20','g7-quadrilaterals':'g7-u20'} : grade === 8 ? {'g8-real-numbers':'g8-u01','g8-exponents':'g8-u02','g8-roots-scientific-notation':'g8-u03','g8-expressions-polynomials':'g8-u04','g8-identities-factorization':'g8-u05','g8-linear-equations':'g8-u06','g8-inequalities':'g8-u07','g8-ratios-proportions-percentages':'g8-u08','g8-functions':'g8-u09','g8-linear-coordinate-geometry':'g8-u10','g8-linear-systems':'g8-u11','g8-angles-lines-polygons':'g8-u12','g8-triangles-congruence':'g8-u13','g8-similarity-transformations':'g8-u14','g8-pythagorean-measurement':'g8-u15','g8-statistics-probability-review':'g8-u16'} : {};
  return <ol className="learning-path-track" aria-label={baseline ? 'შენახული თემების რიგი' : 'პროგრამის სანახავი რიგი'} tabIndex={0}>
    {topics.map((topic, index) => <li key={topic.id} className={`learning-path-step step-${index % 4}`}>
      <span className="learning-path-node" aria-hidden="true"><span>{index + 1}</span></span>
      <span className="learning-path-label"><strong>{topic.title}</strong><small>{baseline?.status === 'complete' ? `საწყისი შეფასება: ${baseline.scores[topic.id].percent}%` : baseline ? 'შეფასება მიუწვდომელია' : 'სანახავი თემა'}</small>{units[topic.id] && getUnit(units[topic.id]) && <Link to={`/student/lessons/${units[topic.id]}`}>გაკვეთილები →</Link>}{grade === 1 && topic.id === 'Sekreba' && <Link to="/student/lessons/g1-u15">შეკრების გაგრძელება →</Link>}</span>
    </li>)}
  </ol>;
}

/** An explicitly provisional overview, never an assertion of verified mastery. */
export function LearningPath(props: Props) {
  // The fixed Grade 1–4 assessments are preview-only. Signed-in students use
  // the account-connected diagnostic RPC, like Grades 5–8, so results persist.
  if (props.preview && props.grade === 1) return <Grade1Diagnostic key={props.studentId} preview />;
  if (props.preview && props.grade === 2) return <Grade2Diagnostic key={props.studentId} preview />;
  if (props.preview && props.grade === 3) return <Grade3Diagnostic key={props.studentId} preview />;
  if (props.preview && props.grade === 4) return <Grade4Diagnostic key={props.studentId} preview />;
  return <LegacyLearningPath {...props} />;
}

function LegacyLearningPath({ grade, studentId, preview, adaptive }: Props) {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const generation = useRef(0);
  const client = preview ? null : supabaseConfiguration.client;

  useEffect(() => {
    const current = ++generation.current;
    setState({ kind: 'loading' });
    setBusy(false);
    readPath(client, preview).then((snapshot) => {
      if (generation.current === current) setState(snapshot ? { kind: 'ready', snapshot } : { kind: 'empty' });
    }).catch(() => { if (generation.current === current) setState({ kind: 'error' }); });
    return () => { generation.current++; };
  }, [client, preview, studentId, retry]);

  const start = async () => {
    const current = generation.current;
    setBusy(true);
    try {
      const snapshot = await createPath(client, preview, grade);
      if (generation.current === current) setState({ kind: 'ready', snapshot });
    } catch { if (generation.current === current) setState({ kind: 'error' }); }
    finally { if (generation.current === current) setBusy(false); }
  };

  return <section className="learning-path" aria-labelledby="learning-path-title">
    <div className="learning-path-heading">
      <div><p className="dash-overline">ნაბიჯ-ნაბიჯ</p><h2 id="learning-path-title">შენი სასწავლო გზა</h2></div>
      {(state.kind === 'ready' || state.kind === 'empty') && <span className="learning-path-grade">{state.kind === 'ready' ? state.snapshot.grade : grade} კლასი</span>}
    </div>
    {adaptive}
    {state.kind === 'loading' && <p role="status">სასწავლო გზა იტვირთება…</p>}
    {state.kind === 'error' && <div role="alert" className="learning-path-message"><p>სასწავლო გზა ახლა მიუწვდომელია. შენი შედეგები არ შეცვლილა.</p><button type="button" className="btn btn-ghost btn-small" onClick={() => setRetry((n) => n + 1)}>ხელახლა ცდა</button></div>}
    {state.kind === 'empty' && <>
      <p className="learning-path-track-caption" role="status"><strong>პროგრამის სანახავი რიგი</strong> · ჯერ არ არის შენახული და არ აჩვენებს სისუსტეებს ან ათვისებას.</p>
      <PathTrack grade={grade} topics={getGrade(grade).topics.map((topic, position) => ({ id: topic.id, title: topic.title, position }))} />
      <div className="learning-path-message">
        <p>საწყისი შეფასება ჯერ არ დასრულებულა. ეს სანახავი სია აპის პროგრამას იყენებს; შენახული გზა შეიძლება განსხვავდებოდეს. შეგიძლია შექმნა დროებითი გზა პროგრამის რიგით — ეს არ არის სისუსტეების მიხედვით შედგენილი გეგმა.</p>
        <p>გზის რიგი შეინახება და შეფასების შედეგების მიხედვით ავტომატურად არ შეიცვლება. ახალი ციკლის დაწყება ჯერ მიუწვდომელია.</p>
        {preview && <p>ეს სანიმუშო გზა ინახება მხოლოდ ამ მოწყობილობაზე.</p>}
        <button type="button" className="btn btn-primary btn-small" disabled={busy} onClick={start}>{busy ? 'ინახება…' : 'დროებითი გზის შექმნა'}</button>
      </div>
    </>}
    {state.kind === 'ready' && <>
      <p className="learning-path-track-caption"><strong>{state.snapshot.baseline.status === 'complete' ? 'შეფასების საფუძველზე შედგენილი რიგი' : 'დროებითი რიგი · შეფასება არასრულია'}</strong></p>
      <PathTrack grade={state.snapshot.grade} topics={state.snapshot.topics} baseline={state.snapshot.baseline} />
      <div className="learning-path-notice" role="status">
        <strong>{state.snapshot.baseline.status === 'complete' ? 'შეფასების საფუძველზე შედგენილი გზა' : 'დროებითი გზა · შეფასება არასრულია'}</strong>
        <p>{state.snapshot.baseline.status === 'complete' ? 'თემები დალაგებულია საწყისი შეფასების შედეგებით — ყველაზე დაბალი პროცენტი პირველია.' : 'თემები პროგრამის რიგითაა, არა სისუსტის მიხედვით.'} წინაპირობების შემოწმება და ცოდნის დადასტურება ჯერ მიუწვდომელია; ეს სია არ ნიშნავს, რომ თემები ათვისებულია.</p>
        {preview && <p>სანიმუშო გზა ინახება მხოლოდ ამ მოწყობილობაზე.</p>}
        {(!snapshotMatchesCurriculum(state.snapshot) || grade !== state.snapshot.grade) && <p><strong>სასწავლო პროგრამა ან არჩეული კლასი შეიცვალა.</strong> შენახული რიგი არ შეცვლილა; დაუკავშირდი აკადემიას გზის გადასახედად.</p>}
      </div>
    </>}
    {!preview && client && (state.kind === 'empty' || (state.kind === 'ready' && state.snapshot.baseline.status === 'incomplete')) &&
      <Diagnostic client={client} onFinished={() => setRetry((value) => value + 1)} />}
  </section>;
}
